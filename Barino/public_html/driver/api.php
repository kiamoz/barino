<?php
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
define('YII_DEBUG',false);
define('YII_ENABLE_ERROR_HANDLER',false);
try {
    $home = dirname(__DIR__,2);
    $base = $home.'/driver-api';
    require $base.'/vendor/autoload.php';
    require $base.'/vendor/yiisoft/yii2/Yii.php';
    require $base.'/UsersController.php';
    $local = PHP_SAPI==='cli-server' && getenv('DRIVER_TEST_DB');
    $db = $local ? ['dsn'=>'sqlite:'.getenv('DRIVER_TEST_DB')] : [
        'dsn'=>'mysql:host=localhost;dbname=barino_drivers',
        'username'=>'barino_driverapp','password'=>trim(file_get_contents($home.'/driver-db.txt')),
        'charset'=>'utf8mb4'
    ];
    $app = new yii\web\Application([
        'id'=>'barino-drivers','basePath'=>$base,
        'components'=>['db'=>['class'=>yii\db\Connection::class]+$db,
          'request'=>['enableCookieValidation'=>false]],
        'controllerMap'=>['users'=>['class'=>UsersController::class]]
    ]);
    $path = $_GET['route'] ?? '';
    if (!is_string($path) || !preg_match('~^v1/users/(sign-in|signup|register|approve|reject|suspend|resume|drivers|upload-waybill|waybill|start|location|stop|logout|disable|me)$~D',$path)) {
        http_response_code(404); echo '{"success":false,"message":"مسیر API پیدا نشد"}'; exit;
    }
    $result=$app->runAction(substr($path,3));
    echo json_encode($result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch(Throwable $e) {
    error_log('Driver API '.get_class($e).' '.$e->getCode().' '.basename($e->getFile()).':'.$e->getLine());
    http_response_code(500);
    echo '{"success":false,"message":"خطای داخلی سرویس"}';
}

