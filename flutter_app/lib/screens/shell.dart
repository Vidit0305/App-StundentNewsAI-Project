import 'package:flutter/material.dart';

import '../nav_bar.dart';
import 'assistant_screen.dart';
import 'home_screen.dart';
import 'report_screen.dart';
import 'saved_screen.dart';
import 'settings_screen.dart';

class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  int _index = 0;

  void _select(int index) {
    FocusScope.of(context).unfocus();
    setState(() => _index = index);
  }

  @override
  Widget build(BuildContext context) => PopScope(
    // Back returns to Home before leaving the app.
    canPop: _index == 0,
    onPopInvokedWithResult: (didPop, _) {
      if (!didPop) _select(0);
    },
    child: Scaffold(
      body: IndexedStack(
        index: _index,
        children: const [
          HomeScreen(),
          ReportScreen(),
          AssistantScreen(),
          SavedScreen(),
          SettingsScreen(),
        ],
      ),
      bottomNavigationBar: AppNavBar(index: _index, onSelect: _select),
    ),
  );
}
