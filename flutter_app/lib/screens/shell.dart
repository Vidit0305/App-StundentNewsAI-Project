import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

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

class _AppShellState extends State<AppShell>
    with SingleTickerProviderStateMixin {
  int _index = 0;
  final _homeScroll = ScrollController();
  late final _fade = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 220),
    value: 1,
  );

  @override
  void dispose() {
    _homeScroll.dispose();
    _fade.dispose();
    super.dispose();
  }

  void _select(int index) {
    HapticFeedback.selectionClick();
    if (index == _index) {
      // Tapping Home again returns to the top of the feed.
      if (index == 0 && _homeScroll.hasClients) {
        _homeScroll.animateTo(
          0,
          duration: const Duration(milliseconds: 400),
          curve: Curves.easeOutCubic,
        );
      }
      return;
    }
    FocusScope.of(context).unfocus();
    setState(() => _index = index);
    _fade.forward(from: 0);
  }

  @override
  Widget build(BuildContext context) => PopScope(
    // Back returns to Home before leaving the app.
    canPop: _index == 0,
    onPopInvokedWithResult: (didPop, _) {
      if (!didPop) _select(0);
    },
    child: Scaffold(
      body: FadeTransition(
        opacity: _fade,
        child: IndexedStack(
          index: _index,
          children: [
            HomeScreen(scroll: _homeScroll),
            const ReportScreen(),
            const AssistantScreen(),
            const SavedScreen(),
            const SettingsScreen(),
          ],
        ),
      ),
      bottomNavigationBar: AppNavBar(index: _index, onSelect: _select),
    ),
  );
}
