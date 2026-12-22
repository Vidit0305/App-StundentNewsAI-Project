import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../options.dart' as options;
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// The original onboarding flow, now optional and opened from Settings.
class PersonalizeScreen extends StatefulWidget {
  const PersonalizeScreen({super.key, required this.store});
  final AppStore store;

  @override
  State<PersonalizeScreen> createState() => _PersonalizeScreenState();
}

class _PersonalizeScreenState extends State<PersonalizeScreen> {
  static const _lastStep = 3;

  int _step = 0;
  bool _done = false;
  late String _branch = widget.store.profile.branch;
  late final _interests = {...widget.store.profile.interests};
  late final _goals = {...widget.store.profile.goals};

  bool get _canProceed => switch (_step) {
    1 => _branch.isNotEmpty,
    2 => _interests.isNotEmpty,
    3 => _goals.isNotEmpty,
    _ => true,
  };

  void _back() {
    if (_step == 0 || _done) {
      Navigator.pop(context);
    } else {
      setState(() => _step--);
    }
  }

  Future<void> _next() async {
    if (_step < _lastStep) return setState(() => _step++);
    widget.store.updateProfile(
      widget.store.profile.copyWith(
        branch: _branch,
        interests: _interests.toList(),
        goals: _goals.toList(),
      ),
    );
    setState(() => _done = true);
    await Future<void>.delayed(const Duration(milliseconds: 1400));
    if (mounted) Navigator.pop(context);
  }

  void _toggle(Set<String> set, String id) =>
      setState(() => set.contains(id) ? set.remove(id) : set.add(id));

  @override
  Widget build(BuildContext context) => PopScope(
    canPop: _step == 0 || _done,
    onPopInvokedWithResult: (didPop, _) {
      if (!didPop) _back();
    },
    child: Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(child: _done ? _success() : _form()),
    ),
  );

  Widget _success() => Center(
    child: Entrance(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 100,
            height: 100,
            decoration: const BoxDecoration(
              gradient: logoGradient,
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Ionicons.checkmark,
              size: 48,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 24),
          Text("You're all set!", style: ts(24, weight: bold)),
          const SizedBox(height: 8),
          Text(
            'Your personalized news feed is ready',
            textAlign: TextAlign.center,
            style: ts(16, color: AppColors.textSecondary),
          ),
        ],
      ),
    ),
  );

  Widget _form() => Column(
    children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(8, 8, screenPadding, 0),
        child: Row(
          children: [
            IconButton(
              tooltip: 'Back',
              onPressed: _back,
              icon: const Icon(Ionicons.arrowBack, size: 24),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(2),
                child: TweenAnimationBuilder<double>(
                  tween: Tween(end: (_step + 1) / (_lastStep + 1)),
                  duration: const Duration(milliseconds: 250),
                  builder: (_, value, _) => LinearProgressIndicator(
                    value: value,
                    minHeight: 4,
                    backgroundColor: AppColors.borderLight,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Text(
              _step == 0 ? 'Welcome' : 'Step $_step of $_lastStep',
              style: ts(12, weight: medium, color: AppColors.textLight),
            ),
          ],
        ),
      ),
      Expanded(
        child: SingleChildScrollView(
          key: ValueKey(_step),
          padding: const EdgeInsets.all(screenPadding),
          child: Entrance(
            offset: const Offset(30, 0),
            duration: const Duration(milliseconds: 250),
            child: SizedBox(
              width: double.infinity,
              child: switch (_step) {
                1 => _branchStep(),
                2 => _interestStep(),
                3 => _goalStep(),
                _ => _welcome(),
              },
            ),
          ),
        ),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 20),
        child: PrimaryButton(
          label: switch (_step) {
            0 => "Let's Get Started",
            _lastStep => 'Complete Setup',
            _ => 'Next',
          },
          icon: _step == _lastStep ? Ionicons.checkmark : Ionicons.arrowForward,
          onTap: _canProceed ? _next : null,
        ),
      ),
    ],
  );

  Widget _titled(String title, String subtitle, Widget child) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Text(title, style: ts(24, weight: bold)),
      const SizedBox(height: 8),
      Text(subtitle, style: ts(16, color: AppColors.textSecondary, line: 24)),
      const SizedBox(height: 24),
      child,
    ],
  );

  Widget _welcome() => Column(
    children: [
      const SizedBox(height: 12),
      Container(
        width: 80,
        height: 80,
        decoration: BoxDecoration(
          gradient: logoGradient,
          borderRadius: BorderRadius.circular(24),
        ),
        child: const Icon(Ionicons.sparkles, size: 40, color: Colors.white),
      ),
      const SizedBox(height: 24),
      Text(
        'Welcome to StudentAI News!',
        textAlign: TextAlign.center,
        style: ts(24, weight: bold),
      ),
      const SizedBox(height: 12),
      Text(
        "Let's personalize your experience by answering a few quick "
        'questions. This helps us show you the most relevant news, '
        'opportunities, and career insights.',
        textAlign: TextAlign.center,
        style: ts(16, color: AppColors.textSecondary, line: 24),
      ),
      const SizedBox(height: 32),
      for (final (icon, text) in const [
        (Ionicons.newspaperOutline, 'Personalized daily news feed'),
        (Ionicons.bulbOutline, 'AI-powered career guidance'),
        (Ionicons.schoolOutline, 'Curated learning resources'),
        (Ionicons.trendingUpOutline, 'Weekly progress reports'),
      ])
        Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            boxShadow: shadowMedium,
          ),
          child: Row(
            children: [
              Icon(icon, size: 20, color: AppColors.primary),
              const SizedBox(width: 12),
              Expanded(
                child: Text(text, style: ts(16, weight: medium)),
              ),
            ],
          ),
        ),
    ],
  );

  Widget _branchStep() => _titled(
    'Select Your Branch',
    'This helps us personalize your news feed',
    GridView.count(
      crossAxisCount: 3,
      mainAxisSpacing: 8,
      crossAxisSpacing: 8,
      childAspectRatio: 0.95,
      shrinkWrap: true,
      padding: EdgeInsets.zero,
      physics: const NeverScrollableScrollPhysics(),
      children: [
        for (final item in options.branches)
          _tile(
            selected: _branch == item.id,
            onTap: () => setState(() => _branch = item.id),
            selectedColor: AppColors.primarySoft,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconTile(
                  item.icon!,
                  size: 38,
                  iconSize: 20,
                  radius: 12,
                  color: _branch == item.id ? Colors.white : AppColors.primary,
                  background: _branch == item.id
                      ? AppColors.primary
                      : AppColors.primarySoft,
                ),
                const SizedBox(height: 8),
                Flexible(
                  child: Text(
                    item.label,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                    style: ts(
                      11,
                      weight: _branch == item.id ? semiBold : medium,
                      color: _branch == item.id
                          ? AppColors.primary
                          : AppColors.text,
                      line: 15,
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    ),
  );

  Widget _interestStep() => _titled(
    'Choose Your Interests',
    'Select topics you want to follow (pick at least one)',
    Wrap(
      spacing: 10,
      runSpacing: 10,
      children: [
        for (final item in options.interests)
          SelectChip(
            label: item.label,
            selected: _interests.contains(item.id),
            onTap: () => _toggle(_interests, item.id),
          ),
      ],
    ),
  );

  Widget _goalStep() => _titled(
    'Set Your Goals',
    'What are you working towards? (select all that apply)',
    Column(
      spacing: 10,
      children: [
        for (final item in options.goals)
          _tile(
            selected: _goals.contains(item.id),
            onTap: () => _toggle(_goals, item.id),
            selectedColor: AppColors.primary,
            padding: 16,
            child: Row(
              children: [
                IconTile(
                  item.icon!,
                  size: 44,
                  iconSize: 24,
                  radius: 12,
                  color: _goals.contains(item.id)
                      ? Colors.white
                      : AppColors.primary,
                  background: _goals.contains(item.id)
                      ? Colors.white24
                      : AppColors.primarySoft,
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Text(
                    item.label,
                    style: ts(
                      16,
                      weight: semiBold,
                      color: _goals.contains(item.id)
                          ? Colors.white
                          : AppColors.text,
                    ),
                  ),
                ),
                if (_goals.contains(item.id))
                  const Icon(
                    Ionicons.checkmarkCircle,
                    size: 20,
                    color: Colors.white,
                  ),
              ],
            ),
          ),
      ],
    ),
  );

  Widget _tile({
    required bool selected,
    required VoidCallback onTap,
    required Color selectedColor,
    required Widget child,
    double padding = 6,
  }) => Semantics(
    button: true,
    selected: selected,
    child: Pressable(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: EdgeInsets.all(padding),
        decoration: BoxDecoration(
          color: selected ? selectedColor : Colors.white,
          border: Border.all(
            color: selected ? AppColors.primary : AppColors.borderLight,
            width: 1.5,
          ),
          borderRadius: BorderRadius.circular(14),
          boxShadow: shadowSmall,
        ),
        child: child,
      ),
    ),
  );
}
