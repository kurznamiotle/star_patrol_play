mkdir -p o; P=pl.kurznamiotle.starpatrol.test
adb shell settings put secure immersive_mode_confirmations confirmed; adb install -r StarPatrol-test.apk; adb logcat -c
adb shell am start -W -n $P/pl.kurznamiotle.starpatrol.MainActivity; sleep 25
adb exec-out screencap -p > o/1.png
PID=$(adb shell pidof $P | tr -d '\r'); echo "pid $PID" > o/w.txt
adb forward tcp:9222 localabstract:webview_devtools_remote_$PID
timeout 240 node proba.js >> o/w.txt 2>&1
adb logcat -d | grep -iE "FATAL|AndroidRuntime|Capacitor|chromium|Ads |UserMessaging|NativePurch" | tail -150 > o/log.txt
exit 0
