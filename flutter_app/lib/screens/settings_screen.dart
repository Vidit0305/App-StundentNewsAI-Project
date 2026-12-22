import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../options.dart' as options;
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'personalize_screen.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final p = store.profile;

    Future<void> editName() async {
      final name = await showDialog<String>(
        context: context,
        builder: (_) => _NameDialog(p.name),
      );
      if (name != null) store.updateProfile(p.copyWith(name: name));
    }

    Future<List<String>?> pick(
      String title,
      List<options.Option> choices,
      List<String> selected, {
      bool single = false,
    }) => showDialog<List<String>>(
      context: context,
      builder: (_) => _PickDialog(title, choices, selected, single: single),
    );

    Future<void> editBranch() async {
      final result = await pick('Edit Branch', options.branches, [
        if (p.branch.isNotEmpty) p.branch,
      ], single: true);
      if (result != null) {
        store.updateProfile(p.copyWith(branch: result.firstOrNull ?? ''));
      }
    }

    Future<void> editInterests() async {
      final result = await pick(
        'Edit Interests',
        options.interests,
        p.interests,
      );
      if (result != null) store.updateProfile(p.copyWith(interests: result));
    }

    Future<void> editGoals() async {
      final result = await pick('Edit Goals', options.goals, p.goals);
      if (result != null) store.updateProfile(p.copyWith(goals: result));
    }

    Future<void> clearData() async {
      final confirmed = await showDialog<bool>(
        context: context,
        builder: (_) => const _ClearDialog(),
      );
      if (confirmed ?? false) await store.clearAll();
    }

    String orNotSet(String value) => value.isEmpty ? 'Not set' : value;

    return Column(
      children: [
        Container(
          width: double.infinity,
          padding: EdgeInsets.fromLTRB(
            screenPadding,
            MediaQuery.paddingOf(context).top + 16,
            screenPadding,
            20,
          ),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: const BorderRadius.vertical(
              bottom: Radius.circular(24),
            ),
            boxShadow: shadowSmall,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    width: 56,
                    height: 56,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: AppColors.primarySoft,
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Text(
                      p.displayName.characters.first.toUpperCase(),
                      style: ts(24, weight: bold, color: AppColors.primary),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Text(
                      p.displayName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: ts(20, weight: bold),
                    ),
                  ),
                ],
              ),
              if (p.branch.isNotEmpty || p.interests.isNotEmpty) ...[
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    if (p.branch.isNotEmpty)
                      Pill(p.branch, icon: Ionicons.schoolOutline),
                    if (p.interests.isNotEmpty)
                      Pill(
                        '${p.interests.length} '
                        '${p.interests.length == 1 ? 'Interest' : 'Interests'}',
                        icon: Ionicons.heartOutline,
                      ),
                  ],
                ),
              ],
            ],
          ),
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(screenPadding),
            children: [
              const _SectionLabel('Profile'),
              _Group([
                _Row(
                  icon: Ionicons.optionsOutline,
                  label: 'Personalize Your Feed',
                  value: 'Guided setup in 3 quick steps',
                  onTap: () => Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => PersonalizeScreen(store: store),
                    ),
                  ),
                ),
                _Row(
                  icon: Ionicons.personOutline,
                  label: 'Full Name',
                  value: orNotSet(p.name),
                  onTap: editName,
                ),
                _Row(
                  icon: Ionicons.schoolOutline,
                  label: 'Branch',
                  value: orNotSet(p.branch),
                  onTap: editBranch,
                ),
                _Row(
                  icon: Ionicons.heartOutline,
                  label: 'Interests',
                  value: orNotSet(p.interests.join(', ')),
                  onTap: editInterests,
                ),
                _Row(
                  icon: Ionicons.flagOutline,
                  label: 'Goals',
                  value: orNotSet(p.goals.join(', ')),
                  onTap: editGoals,
                ),
              ]),
              const _SectionLabel('Data'),
              _Group([
                _Row(
                  icon: Ionicons.trashOutline,
                  label: 'Clear All Data',
                  value: 'Everything is stored only on this device',
                  danger: true,
                  onTap: clearData,
                ),
              ]),
            ],
          ),
        ),
      ],
    );
  }
}

class _SectionLabel extends StatelessWidget {
  const _SectionLabel(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 8, bottom: 10),
    child: Text(
      text.toUpperCase(),
      style: ts(
        14,
        weight: semiBold,
        color: AppColors.textSecondary,
        spacing: 0.5,
      ),
    ),
  );
}

class _Group extends StatelessWidget {
  const _Group(this.rows);
  final List<Widget> rows;

  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(bottom: 20),
    decoration: BoxDecoration(
      borderRadius: BorderRadius.circular(12),
      boxShadow: shadowSmall,
    ),
    child: Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(12),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          for (final (i, row) in rows.indexed) ...[
            if (i > 0)
              const Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: AppColors.divider,
              ),
            row,
          ],
        ],
      ),
    ),
  );
}

class _Row extends StatelessWidget {
  const _Row({
    required this.icon,
    required this.label,
    required this.value,
    required this.onTap,
    this.danger = false,
  });

  final IconData icon;
  final String label, value;
  final VoidCallback onTap;
  final bool danger;

  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    child: Padding(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          IconTile(
            icon,
            color: danger ? AppColors.error : AppColors.primary,
            background: danger ? AppColors.errorSoft : AppColors.primarySoft,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: ts(
                    14,
                    weight: semiBold,
                    color: danger ? AppColors.error : AppColors.text,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: ts(12, color: AppColors.textSecondary),
                ),
              ],
            ),
          ),
          const Icon(
            Ionicons.chevronForward,
            size: 18,
            color: AppColors.textLight,
          ),
        ],
      ),
    ),
  );
}

class _DialogFrame extends StatelessWidget {
  const _DialogFrame({
    required this.title,
    required this.children,
    this.titleColor = AppColors.text,
  });

  final String title;
  final Color titleColor;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Dialog(
    backgroundColor: Colors.white,
    insetPadding: const EdgeInsets.all(screenPadding),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    child: Container(
      constraints: const BoxConstraints(maxWidth: 400),
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  title,
                  style: ts(20, weight: bold, color: titleColor),
                ),
              ),
              IconButton(
                tooltip: 'Close',
                onPressed: () => Navigator.pop(context),
                icon: const Icon(
                  Ionicons.close,
                  size: 24,
                  color: AppColors.textSecondary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    ),
  );
}

class _NameDialog extends StatefulWidget {
  const _NameDialog(this.initial);
  final String initial;

  @override
  State<_NameDialog> createState() => _NameDialogState();
}

class _NameDialogState extends State<_NameDialog> {
  late final _controller = TextEditingController(text: widget.initial);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _save() => Navigator.pop(context, _controller.text.trim());

  @override
  Widget build(BuildContext context) => _DialogFrame(
    title: 'Edit Name',
    children: [
      TextField(
        controller: _controller,
        autofocus: true,
        maxLength: 60,
        textCapitalization: TextCapitalization.words,
        onSubmitted: (_) => _save(),
        style: ts(14),
        decoration: InputDecoration(
          hintText: 'Enter name',
          hintStyle: ts(14, color: AppColors.textLight),
          counterText: '',
          filled: true,
          fillColor: AppColors.background,
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: AppColors.inputBorder),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: const BorderSide(color: AppColors.primary),
          ),
        ),
      ),
      const SizedBox(height: 20),
      PrimaryButton(label: 'Save Changes', onTap: _save),
    ],
  );
}

class _PickDialog extends StatefulWidget {
  const _PickDialog(
    this.title,
    this.choices,
    this.initial, {
    required this.single,
  });

  final String title;
  final List<options.Option> choices;
  final List<String> initial;
  final bool single;

  @override
  State<_PickDialog> createState() => _PickDialogState();
}

class _PickDialogState extends State<_PickDialog> {
  late final _selected = [...widget.initial];

  void _toggle(String id) => setState(() {
    if (_selected.remove(id)) return;
    if (widget.single) _selected.clear();
    _selected.add(id);
  });

  @override
  Widget build(BuildContext context) => _DialogFrame(
    title: widget.title,
    children: [
      Flexible(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxHeight: 340),
          child: SingleChildScrollView(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final choice in widget.choices)
                  SelectChip(
                    label: choice.label,
                    selected: _selected.contains(choice.id),
                    onTap: () => _toggle(choice.id),
                  ),
              ],
            ),
          ),
        ),
      ),
      const SizedBox(height: 20),
      PrimaryButton(
        label: 'Save Changes',
        onTap: () => Navigator.pop(context, _selected),
      ),
    ],
  );
}

class _ClearDialog extends StatelessWidget {
  const _ClearDialog();

  @override
  Widget build(BuildContext context) => _DialogFrame(
    title: 'Clear All Data',
    titleColor: AppColors.error,
    children: [
      Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.errorSoft,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Icon(
              Ionicons.warningOutline,
              size: 20,
              color: AppColors.error,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                'This action is permanent. Your profile and saved articles '
                'will be deleted from this device.',
                style: ts(14, color: AppColors.error, line: 20),
              ),
            ),
          ],
        ),
      ),
      const SizedBox(height: 20),
      PrimaryButton(
        label: 'Delete Everything',
        color: AppColors.error,
        onTap: () => Navigator.pop(context, true),
      ),
    ],
  );
}
