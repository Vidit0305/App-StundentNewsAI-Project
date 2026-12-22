import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'screens/shell.dart';
import 'screens/splash_screen.dart';
import 'store.dart';
import 'theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  LicenseRegistry.addLicense(() async* {
    yield LicenseEntryWithLineBreaks([
      'Ionicons',
    ], await rootBundle.loadString('assets/fonts/Ionicons-LICENSE.txt'));
  });
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  runApp(
    StudentNewsApp(store: AppStore(await SharedPreferences.getInstance())),
  );
}

class StudentNewsApp extends StatelessWidget {
  const StudentNewsApp({super.key, required this.store});
  final AppStore store;

  @override
  Widget build(BuildContext context) => StoreScope(
    store: store,
    child: MaterialApp(
      title: 'StudentAI News',
      debugShowCheckedModeBanner: false,
      theme: appTheme,
      home: const AnnotatedRegion<SystemUiOverlayStyle>(
        value: SystemUiOverlayStyle(
          statusBarColor: Colors.transparent,
          statusBarIconBrightness: Brightness.dark,
          statusBarBrightness: Brightness.light,
          systemNavigationBarColor: Colors.white,
          systemNavigationBarIconBrightness: Brightness.dark,
        ),
        child: _Root(),
      ),
    ),
  );
}

/// The loading screen crossfades straight into the app: no login step. The
/// app is mounted underneath from the start, so news loads meanwhile.
class _Root extends StatefulWidget {
  const _Root();

  @override
  State<_Root> createState() => _RootState();
}

class _RootState extends State<_Root> {
  bool _leaving = false;
  bool _gone = false;

  @override
  Widget build(BuildContext context) => Stack(
    children: [
      const AppShell(),
      if (!_gone)
        AnimatedOpacity(
          opacity: _leaving ? 0 : 1,
          duration: const Duration(milliseconds: 500),
          onEnd: () => setState(() => _gone = true),
          child: SplashScreen(onFinish: () => setState(() => _leaving = true)),
        ),
    ],
  );
}
