# Neta App for Android

The app shows the website (`netaSite` in `gradle.properties`) in Android's own web view, so every screen is the same code as on
the web and changes there reach the app at once. A new version of the app is needed only when something in this folder changes.

## What the Android side adds

| What | Where |
| --- | --- |
| The one screen: status bar in the office's colour, keyboard, Back, links, "no network" | `MainActivity.kt`, `SiteWebView.kt`, `Links.kt`, `Panels.kt` |
| Things Chrome has and the web view does not, under their standard browser names: printing, speech, saving and sharing files, copying, contact picker, payment window | `assets/bridge.js` (page side), `Bridge.kt` (phone side) |
| Reminders: morning summary, one hour before a programme, new complaints from the public link | `Reminders.kt`, `Sync.kt`, `Notices.kt` |
| Entries made without network upload when the network is back, also when the app is closed or the phone was restarted | `Uploads.kt` (opens the website's `/?sync=1` out of sight; what waits is kept by `src/lib/offline.ts`) |
| App lock with fingerprint, face or phone lock; the Tijori never shows in screenshots | `AppLock.kt` |
| Home screen widget and icon shortcuts | `TodayWidget.kt`, `Shortcuts.kt` |
| Photos and PDFs shared into the app go to Scan or the inward register | `SharedFiles.kt` |
| The app's own settings | `PhoneSettingsActivity.kt` |
| Every Android text, in English, Marathi and Hindi | `Words.kt` |

Only the website's own address can talk to the phone side, and only from its main page, not from frames inside it.

`window.NetaAndroid` (typed in `src/lib/phone.ts`) is how the website knows it runs in the app.

## Build

Needs JDK 17 or newer, the Android SDK (platform 36) and Gradle 8.14 (`./gradlew` downloads it).

```bash
cd android
./gradlew :app:assembleDirectDebug                                      # test app, installs next to the real one
./gradlew :app:assembleDirectDebug -PnetaSite=http://127.0.0.1:8788     # test app on a local copy of the website:
                                                                  # scripts/dev/serve.sh 8788, then adb reverse tcp:8788 tcp:8788
./gradlew :app:assembleDirectRelease                              # the app to send to people (.apk)
./gradlew :app:bundlePlayRelease                                  # the file for the Play Store (.aab)
```

`direct` and `play` are the same app, except that in `play` Neta App's own plan (Plan and billing, prices, Razorpay) is not shown or
sold: Google Play asks for its own billing when an app sells a software subscription. People sign in to the plan they already have.
Razorpay's code and permissions are only in `direct` (`src/direct`).

For a release, raise `versionCode` and `versionName` in `app/build.gradle.kts` and put `keystore.properties` in this folder:

```properties
storeFile=/path/to/neta-app-release.jks
storePassword=...
keyAlias=neta
keyPassword=...
```

The key and this file are never committed (this repository is public). Without the same key, phones refuse the update, so keep a
copy in a safe place. The key's fingerprint is in `public/.well-known/assetlinks.json`, which lets invitation links open the app;
if the Play Store signs the app with its own key, add that fingerprint there too.

## Check

`node android/tests/bridge.mjs http://127.0.0.1:8788 /tmp/neta-state.json` runs `bridge.js` against the real screens with a
stand-in for the phone (the file's first lines say how to start the test website).

`./gradlew :app:testDirectDebugUnitTest` runs the reminders, their notifications and the address rules on Android's own code, without a
phone.
