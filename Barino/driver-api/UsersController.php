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
    private function bootstrap(){
        $base=Yii::$app->basePath;
        if(!is_file($base.'/initial.hash') && !is_file($base.'/vehicle.migrate'))return;
        if($this->db->driverName==='mysql'){
            foreach(explode(';',file_get_contents($base.'/schema.sql')) as $sql)
                if(trim($sql)!=='') $this->db->createCommand($sql)->execute();
        }
        if(is_file($base.'/vehicle.migrate'))unlink($base.'/vehicle.migrate');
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
        $raw=file_get_contents('php://input',false,null,0,8193);
        if(strlen($raw)>8192 || !is_array($this->body=json_decode($raw,true)))$this->fail('داده نامعتبر');
        $this->db=Yii::$app->db;
        $this->bootstrap();
        if(in_array($action->id,['sign-in','register'],true))return true;
        $token=$_SERVER['HTTP_X_DRIVER_TOKEN']??'';
        if(!preg_match('/^[a-f0-9]{64}$/D',$token))$this->fail('ابتدا وارد شوید',401);
        $this->user=User::findOne(['session_hash'=>hash('sha256',$token),'status'=>10]);
        if(!$this->user || $this->user->expires<=time())$this->fail('دوباره وارد شوید',401);
        $admin=in_array($action->id,['signup','drivers','disable','approve'],true);
        if(!in_array($action->id,['logout','me'],true) && $admin!==(bool)$this->user->is_backend)
            $this->fail('دسترسی ندارید',403);
        return true;
    }
    private function profile($u){return ['user_id'=>(int)$u->id,'plate'=>(new yii\db\Query)->select('num')->from('vehicle')->where(['user_id'=>$u->id])->scalar()?:null,'fullname'=>$u->name_and_fam,'username'=>$u->username,'admin'=>(bool)$u->is_backend];}
    public function actionMe(){return $this->ok($this->profile($this->user));}
    public function actionSignIn(){
        $name=strtolower(trim($this->text('username')));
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
        $name=strtolower(trim($this->text('username')));
        $full=trim($this->text('fullname'));
        $pw=$this->text('password');
        if(!preg_match('/^[a-z0-9._-]{3,48}$/D',$name))
            $this->fail('نام کاربری باید ۳ تا ۴۸ نویسهٔ انگلیسی، عدد یا نقطه باشد');
        if(mb_strlen($full)<2||mb_strlen($full)>100)
            $this->fail('نام و نام خانوادگی باید بین ۲ تا ۱۰۰ نویسه باشد');
        if(mb_strlen($pw)<6||strlen($pw)>72)
            $this->fail('رمز عبور باید حداقل ۶ نویسه و حداکثر ۷۲ بایت باشد');
        $num=preg_replace('/[\s\x{200c}\x{200e}\x{200f}]+/u',' ',trim($this->text('plate')));
        if(!preg_match('/^(?=.*\p{Nd})[\p{L}\p{Nd} -]{3,32}$/uD',$num)||mb_strlen(str_replace([' ','-'],'',$num))<3)
            $this->fail('پلاک خودرو الزامی است و باید شامل عدد باشد');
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
        }catch(yii\db\IntegrityException $e){$this->fail('نام کاربری تکراری است',409);}
        return $this->ok(['id'=>$u->id,'pending'=>$status===9]);
    }
    public function actionApprove(){
        $id=(int)($this->body['id']??0);
        $updated=User::updateAll(['status'=>10,'updated_at'=>time()],['id'=>$id,'status'=>9,'is_backend'=>0]);
        if(!$updated)$this->fail('درخواست در حال انتظار پیدا نشد',409);
        return $this->ok();
    }
    public function actionDrivers(){
        $rows=User::find()->leftJoin('vehicle v','v.user_id=user.id')->select(['user.id','status','plate'=>'v.num','username','name_and_fam','seen','latitude','longitude','accuracy'])
            ->where(['is_backend'=>0,'status'=>[9,10]])->orderBy(['status'=>SORT_ASC,'seen'=>SORT_DESC,'user.id'=>SORT_DESC])->asArray()->all();
        foreach($rows as &$row){
            $row['pending']=(int)$row['status']===9;
            $row['active']=!$row['pending'] && $row['seen'] && $row['seen']>time()-90;
            if(!$row['active'])$row=array_replace($row,self::CLEAR_POINT);
        }
        return $this->ok($rows);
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
