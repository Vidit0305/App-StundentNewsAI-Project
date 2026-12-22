import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../theme.dart';
import 'assistant_screen.dart';
import 'home_screen.dart';
import 'report_screen.dart';
import 'saved_screen.dart';
import 'settings_screen.dart';

const _tabs = [
  (label: 'Home', icon: Ionicons.homeOutline, active: Ionicons.home),
  (
    label: 'Weekly Report',
    icon: Ionicons.analyticsOutline,
    active: Ionicons.analytics,
  ),
  (
    label: 'AI Assistant',
    icon: Ionicons.sparklesOutline,
    active: Ionicons.sparkles,
  ),
  (label: 'Saved', icon: Ionicons.bookmarkOutline, active: Ionicons.bookmark),
  (
    label: 'Settings',
    icon: Ionicons.settingsOutline,
    active: Ionicons.settings,
  ),
];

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
      bottomNavigationBar: DecoratedBox(
        decoration: BoxDecoration(
          color: Colors.white,
          border: const Border(top: BorderSide(color: AppColors.borderLight)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.08),
              offset: const Offset(0, -4),
              blurRadius: 12,
            ),
          ],
        ),
        child: SafeArea(
          top: false,
          child: Row(
            children: [
              for (final (i, tab) in _tabs.indexed)
                Expanded(
                  child: Semantics(
                    button: true,
                    selected: i == _index,
                    child: InkResponse(
                      onTap: () => _select(i),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(vertical: 10),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            _TabIcon(
                              i == _index ? tab.active : tab.icon,
                              selected: i == _index,
                            ),
                            const SizedBox(height: 3),
                            Text(
                              tab.label,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              textScaler: MediaQuery.textScalerOf(context)
                                  .clamp(maxScaleFactor: 1.2),
                              style: ts(
                                11,
                                weight: medium,
                                color: i == _index
                                    ? AppColors.primary
                                    : AppColors.textLight,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}

class _TabIcon extends StatelessWidget {
  const _TabIcon(this.icon, {required this.selected});
  final IconData icon;
  final bool selected;

  @override
  Widget build(BuildContext context) => Container(
    width: 36,
    height: 28,
    alignment: Alignment.center,
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(8),
      color: selected ? AppColors.primary.withValues(alpha: 0.09) : null,
    ),
    child: Icon(
      icon,
      size: 22,
      color: selected ? AppColors.primary : AppColors.textLight,
    ),
  );
}
