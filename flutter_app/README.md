# StudentAI News (Flutter)

Flutter version of the StudentAI News app. It opens straight into the news feed
after the loading screen: there is no login, and no server to run.

| Feature | How it works |
| --- | --- |
| News feed | Calls the GNews API from the device; the last results stay available offline |
| Personalization, bookmarks | Stored on the device |
| AI Assistant | On-device keyword-matched guides (ported from `backend/routes/ai.js`) |
| Weekly report | Top stories from your feed plus static guidance |

## Build

```sh
flutter pub get
flutter test
flutter build apk --release
```

The APK is written to `build/app/outputs/flutter-apk/app-release.apk`.

To use your own GNews key, add `--dart-define=GNEWS_API_KEY=your_key`. Keys
built into an APK can be extracted, so do not use a paid key this way.

Release builds are currently signed with the debug key. Add a release signing
config in `android/app/build.gradle.kts` before publishing to the Play Store.
