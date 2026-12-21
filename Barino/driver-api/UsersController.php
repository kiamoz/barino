<?php
use yii\db\ActiveRecord;
use yii\web\Controller;

final class User extends ActiveRecord {
    public static function tableName(){ return '{{%user}}'; }
    public function setPassword($pw){ $this->password_hash=Yii::$app->security->generatePasswordHash($pw); }
    public function validatePassword($pw){return Yii::$app->security->validatePassword($pw,$this->password_hash);}
}
final class UsersController extends Controller {
    public $enableCsrfValidation=false; // JSON only, no cookie-based authentication
    private $body, $user, $db;
    private const CLEAR_POINT=['latitude'=>null,'longitude'=>null,'accuracy'=>null,'seen'=>null];
    private function fail($message,$code=400){
        http_response_code($code);
        echo json_encode(['success'=>false,'message'=>$message],JSON_UNESCAPED_UNICODE);
        exit;
    }
    private function ok($data=[]){return ['success'=>true,'data'=>$data];}
    private function text($field){
        $v=$this->body[$field]??'';
        return is_string($v)?$v:'';
    }
    private function normalizeDigits($value){
        return strtr($value,['۰'=>'0','۱'=>'1','۲'=>'2','۳'=>'3','۴'=>'4','۵'=>'5','۶'=>'6','۷'=>'7','۸'=>'8','۹'=>'9','٠'=>'0','١'=>'1','٢'=>'2','٣'=>'3','٤'=>'4','٥'=>'5','٦'=>'6','٧'=>'7','٨'=>'8','٩'=>'9']);
    }
    private function bootstrap(){
        $base=Yii::$app->basePath;
        if(!is_file($base.'/initial.hash') && !is_file($base.'/vehicle.migrate') && !is_file($base.'/waybill.migrate'))return;
        if($this->db->driverName==='mysql'){
            foreach(explode(';',file_get_contents($base.'/schema.sql')) as $sql)
                if(trim($sql)!=='') $this->db->createCommand($sql)->execute();
        }
        if(is_file($base.'/vehicle.migrate'))unlink($base.'/vehicle.migrate');
        if(is_file($base.'/waybill.migrate'))unlink($base.'/waybill.migrate');
        if(!is_file($base.'/initial.hash'))return;
        $this->db->createCommand()->upsert('user',[
            'username'=>'manager','name_and_fam'=>'مدیر','is_backend'=>1,'register_type'=>'admin',
            'password_hash'=>trim(file_get_contents($base.'/initial.hash')),
            'created_at'=>time(),'updated_at'=>time()
        ],false)->execute();
        unlink($base.'/initial.hash');
    }
    public function beforeAction($action){
        if($_SERVER['REQUEST_METHOD']!=='POST' || stripos($_SERVER['CONTENT_TYPE']??'','application/json')!==0)
            $this->fail('درخواست نامعتبر',405);
        $maxBody=$action->id==='upload-waybill'?7*1024*1024:8192;
        $raw=file_get_contents('php://input',false,null,0,$maxBody+1);
        if(strlen($raw)>$maxBody || !is_array($this->body=json_decode($raw,true)))$this->fail('داده نامعتبر یا بیش از حد مجاز است');
        $this->db=Yii::$app->db;
        $this->bootstrap();
        if(in_array($action->id,['sign-in','register'],true))return true;
        $token=$_SERVER['HTTP_X_DRIVER_TOKEN']??'';
        if(!preg_match('/^[a-f0-9]{64}$/D',$token))$this->fail('ابتدا وارد شوید',401);
        $this->user=User::findOne(['session_hash'=>hash('sha256',$token),'status'=>10]);
        if(!$this->user || $this->user->expires<=time())$this->fail('دوباره وارد شوید',401);
        $admin=in_array($action->id,['signup','drivers','disable','approve','reject','suspend','resume','waybill'],true);
        if(!in_array($action->id,['logout','me'],true) && $admin!==(bool)$this->user->is_backend)
            $this->fail('دسترسی ندارید',403);
        return true;
    }
    private function profile($u){return ['user_id'=>(int)$u->id,'plate'=>(new yii\db\Query)->select('num')->from('vehicle')->where(['user_id'=>$u->id])->scalar()?:null,'fullname'=>$u->name_and_fam,'username'=>$u->username,'admin'=>(bool)$u->is_backend,'has_waybill'=>(bool)(new yii\db\Query)->from('driver_waybill')->where(['user_id'=>$u->id])->exists()];}
    public function actionMe(){return $this->ok($this->profile($this->user));}
    public function actionSignIn(){
        $name=trim($this->text('username'));
        if($this->text('client')!=='admin'){
            $name=$this->normalizeDigits($name);
            if(!preg_match('/^09[0-9]{9}$/D',$name))$this->fail('شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود');
        }else $name=strtolower($name);
        $pw=$this->text('password');
        $now=time();
        $this->rateLimit('login',25);
        $u=User::findOne(['username'=>$name,'status'=>[9,10]]);
        if(!$u || strlen($pw)>72 || !$u->validatePassword($pw) || (bool)$u->is_backend!==($this->text('client')==='admin'))
            $this->fail('نام کاربری یا رمز اشتباه است',401);
        if((int)$u->status===9)$this->fail('ثبت‌نام شما در انتظار تأیید مدیر است.',403);
        $token=bin2hex(random_bytes(32));
        $u->updateAttributes(['session_hash'=>hash('sha256',$token),'expires'=>$now+($u->is_backend?28800:604800),'stream'=>null]+self::CLEAR_POINT);
        return $this->ok(['token'=>$token]+$this->profile($u));
    }
    private function rateLimit($scope,$limit){
        $now=time();
        $bucket=hash('sha256',$scope.'|'.$_SERVER['REMOTE_ADDR'].'|'.floor($now/300));
        $this->db->createCommand()->delete('login_limit',['<','until_time',$now])->execute();
        $this->db->createCommand()->upsert('login_limit',['bucket'=>$bucket,'until_time'=>$now+300,'attempts'=>1],
            ['attempts'=>new yii\db\Expression('attempts+1')])->execute();
        $count=(new yii\db\Query)->select('attempts')->from('login_limit')->where(['bucket'=>$bucket])->scalar();
        if($count>$limit)$this->fail('چند دقیقه دیگر تلاش کنید',429);
    }
    public function actionRegister(){
        $this->rateLimit('register',10);
        return $this->createDriver(9);
    }
    public function actionSignup(){return $this->createDriver(10);}
    private function createDriver($status){
        $name=$this->normalizeDigits(trim($this->text('username')));
        $full=trim($this->text('fullname'));
        $pw=$this->text('password');
        if(!preg_match('/^09[0-9]{9}$/D',$name))
            $this->fail('شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود');
        if(mb_strlen($full)<2||mb_strlen($full)>100)
            $this->fail('نام و نام خانوادگی باید بین ۲ تا ۱۰۰ نویسه باشد');
        if(mb_strlen($pw)<6||strlen($pw)>72)
            $this->fail('رمز عبور باید حداقل ۶ نویسه و حداکثر ۷۲ بایت باشد');
        $num=$this->normalizeDigits(trim($this->text('plate')));
        $compact=preg_replace('/[\s\x{200c}\x{200e}\x{200f}-]+/u','',$num);
        if(!preg_match('/^([0-9]{2})ع([0-9]{3})(?:ایران)?([0-9]{2})$/uD',$compact,$parts))
            $this->fail('پلاک کامیون را به‌شکل ۱۲ع۳۴۵ ایران ۶۷ وارد کنید (۲ رقم، ع، ۳ رقم، کد ۲ رقمی)');
        $num=$parts[1].'ع'.$parts[2].' ایران '.$parts[3];
        $u=new User;
        $u->status=$status;
        $u->is_backend=0;
        $u->username=$name; $u->name_and_fam=$full; $u->setPassword($pw);
        $u->created_at=$u->updated_at=time();
        try{
            $this->db->transaction(function() use ($u,$num){
                $u->insert(false);
                $this->db->createCommand()->insert('vehicle',['user_id'=>$u->id,'num'=>$num])->execute();
            });
        }catch(yii\db\IntegrityException $e){$this->fail('این شماره موبایل قبلاً ثبت شده است',409);}
        return $this->ok(['id'=>$u->id,'pending'=>$status===9]);
    }
    public function actionApprove(){
        $id=(int)($this->body['id']??0);
        $updated=User::updateAll(['status'=>10,'updated_at'=>time()],['id'=>$id,'status'=>9,'is_backend'=>0]);
        if(!$updated)$this->fail('درخواست در حال انتظار پیدا نشد',409);
        return $this->ok();
    }
    public function actionReject(){
        $id=(int)($this->body['id']??0);
        $updated=User::updateAll(['status'=>-1,'session_hash'=>null,'stream'=>null]+self::CLEAR_POINT,
            ['id'=>$id,'status'=>9,'is_backend'=>0]);
        if(!$updated)$this->fail('درخواست در انتظار پیدا نشد',409);
        return $this->ok();
    }
    public function actionSuspend(){
        $id=(int)($this->body['id']??0);
        $updated=User::updateAll(['status'=>0,'session_hash'=>null,'stream'=>null]+self::CLEAR_POINT,
            ['id'=>$id,'status'=>10,'is_backend'=>0]);
        if(!$updated)$this->fail('رانندهٔ فعال پیدا نشد',409);
        return $this->ok();
    }
    public function actionResume(){
        $id=(int)($this->body['id']??0);
        $updated=User::updateAll(['status'=>10,'updated_at'=>time()],['id'=>$id,'status'=>0,'is_backend'=>0]);
        if(!$updated)$this->fail('رانندهٔ معلق پیدا نشد',409);
        return $this->ok();
    }
    public function actionDrivers(){
        $rows=User::find()->leftJoin('vehicle v','v.user_id=user.id')->leftJoin('driver_waybill w','w.user_id=user.id')
            ->select(['user.id','status','plate'=>'v.num','username','name_and_fam','seen','latitude','longitude','accuracy','has_waybill'=>'w.id'])
            ->where(['is_backend'=>0,'status'=>[-1,0,9,10]])->orderBy(['status'=>SORT_ASC,'seen'=>SORT_DESC,'user.id'=>SORT_DESC])->asArray()->all();
        foreach($rows as &$row){
            $row['pending']=(int)$row['status']===9;
            $row['suspended']=(int)$row['status']===0;
            $row['rejected']=(int)$row['status']===-1;
            $row['has_waybill']=(bool)$row['has_waybill'];
            $row['active']=!$row['pending'] && $row['seen'] && $row['seen']>time()-90;
            if(!$row['active'])$row=array_replace($row,self::CLEAR_POINT);
        }
        return $this->ok($rows);
    }
    public function actionUploadWaybill(){
        if($this->user->is_backend)$this->fail('فقط راننده می‌تواند بارنامه بارگذاری کند',403);
        $encoded=$this->text('image');
        if(strlen($encoded)>7*1024*1024)$this->fail('حجم تصویر بارنامه بیش از حد مجاز است');
        $bytes=base64_decode($encoded,true);
        if($bytes===false||strlen($bytes)<100||strlen($bytes)>5*1024*1024)$this->fail('فایل تصویر بارنامه معتبر نیست');
        $mime=(new finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
        $extensions=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
        if(!isset($extensions[$mime]))$this->fail('فقط تصویر JPG، PNG یا WebP پذیرفته می‌شود');
        $base=Yii::$app->basePath.'/waybills';
        if(!is_dir($base)&&!mkdir($base,0700,true)&&!is_dir($base))$this->fail('ذخیره‌سازی بارنامه در دسترس نیست',500);
        $name=(int)$this->user->id.'-'.bin2hex(random_bytes(16)).'.'.$extensions[$mime];
        if(file_put_contents($base.'/'.$name,$bytes,LOCK_EX)===false)$this->fail('ذخیرهٔ تصویر بارنامه انجام نشد',500);
        $old=(new yii\db\Query)->select('file_name')->from('driver_waybill')->where(['user_id'=>$this->user->id])->scalar();
        try{
            $this->db->createCommand()->upsert('driver_waybill',['user_id'=>$this->user->id,'file_name'=>$name,'mime_type'=>$mime,'uploaded_at'=>time()],
                ['file_name'=>$name,'mime_type'=>$mime,'uploaded_at'=>time()])->execute();
        }catch(Throwable $e){@unlink($base.'/'.$name);throw $e;}
        if($old&&$old!==$name)@unlink($base.'/'.$old);
        return $this->ok(['has_waybill'=>true]);
    }
    public function actionWaybill(){
        $id=(int)($this->body['id']??0);
        $row=(new yii\db\Query)->from('driver_waybill w')->innerJoin('user u','u.id=w.user_id')
            ->where(['w.user_id'=>$id,'u.is_backend'=>0])->one();
        if(!$row)$this->fail('تصویر بارنامه‌ای برای این راننده ثبت نشده',404);
        $path=Yii::$app->basePath.'/waybills/'.$row['file_name'];
        $bytes=@file_get_contents($path);
        if($bytes===false)$this->fail('فایل بارنامه پیدا نشد',404);
        return $this->ok(['mime'=>$row['mime_type'],'image'=>base64_encode($bytes)]);
    }
    public function actionDisable(){
        User::updateAll(['status'=>0,'session_hash'=>null,'stream'=>null]+self::CLEAR_POINT,
            ['id'=>(int)($this->body['id']??0),'is_backend'=>0]);
        return $this->ok();
    }
    private function updateSelf($values,$stream=false){
        $where=['id'=>$this->user->id,'session_hash'=>$this->user->session_hash,'status'=>10];
        if($stream){
            $where['stream']=$this->text('stream');
            if(!$where['stream']||$where['stream']!==$this->user->stream)$this->fail('ارسال موقعیت متوقف شده است',409);
        }
        User::updateAll($values,$where);
        return $this->ok();
    }
    public function actionStart(){
        if(!(new yii\db\Query)->from('driver_waybill')->where(['user_id'=>$this->user->id])->exists())
            $this->fail('برای شروع ارسال موقعیت، ابتدا عکس بارنامه را بارگذاری کنید',403);
        $key=bin2hex(random_bytes(16));
        $this->updateSelf(['stream'=>$key]+self::CLEAR_POINT);
        return $this->ok(['stream'=>$key]);
    }
    public function actionLocation(){
        $point=[];
        foreach(['latitude'=>90,'longitude'=>180,'accuracy'=>100000] as $k=>$max){
            $v=$this->body[$k]??null;
            if((!is_float($v)&&!is_int($v))||!is_finite($v)||abs($v)>$max||($k==='accuracy'&&$v<0))$this->fail('مختصات نامعتبر');
            $point[$k]=$v;
        }
        return $this->updateSelf($point+['seen'=>time()],true);
    }
    public function actionStop(){return $this->updateSelf(['stream'=>null]+self::CLEAR_POINT,true);}
    public function actionLogout(){return $this->updateSelf(['session_hash'=>null,'stream'=>null]+self::CLEAR_POINT);}
}
