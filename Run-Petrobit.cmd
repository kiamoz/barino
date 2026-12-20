@echo off
setlocal
cd /d "%~dp0..\work"
set "ANDROID_HOME=%CD%\sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
set "ANDROID_AVD_HOME=%CD%\avd"
set "PATH=%ANDROID_HOME%\platform-tools;%PATH%"
set "ANDROID_I_WANT_MY_TCG=yes"
set "EXPO_OFFLINE=1"
set "EXPO_NO_TELEMETRY=1"
set "ANDROID_SERIAL=emulator-5554"
if not exist "sdk\legacy\emulator\emulator.exe" goto fail
curl.exe -fsS --max-time 4 http://127.0.0.1:19000/status 2>nul | findstr /C:"packager-status:running" >nul
if errorlevel 1 start "Petrobit Metro" /min /D "%~dp0petrobit_driver-main" node node_modules/expo/bin/cli start --localhost --port 19000 --max-workers 1 --no-dev --minify
adb devices | findstr /C:"emulator-5554" >nul
if errorlevel 1 start "Petrobit Android" "sdk\legacy\emulator\emulator.exe" -avd Petrobit -port 5554 -accel off -no-snapshot -no-boot-anim -no-audio -gpu swiftshader_indirect -cores 1 -memory 768 -feature -Vulkan -partition-size 1200
echo Waiting for Android. Software emulation may take several minutes.
set /a tries=0
:wait
set /a tries+=1
if %tries% GTR 180 goto fail
timeout /t 6 /nobreak >nul
adb shell getprop sys.boot_completed 2>nul | findstr "1" >nul
if errorlevel 1 goto wait
curl.exe -fsS --max-time 4 http://127.0.0.1:19000/status | findstr /C:"packager-status:running" >nul
if errorlevel 1 goto wait
adb shell input keyevent 82
adb shell pm path host.exp.exponent | findstr "package:" >nul
if errorlevel 1 adb install --streaming -r ExpoGo.apk
adb reverse tcp:19000 tcp:19000 || goto fail
adb shell am start -a android.intent.action.VIEW -d exp://127.0.0.1:19000 host.exp.exponent || goto fail
exit /b 0
:fail
echo Could not launch Petrobit. Check disk space, Metro and Android.
pause
exit /b 1
