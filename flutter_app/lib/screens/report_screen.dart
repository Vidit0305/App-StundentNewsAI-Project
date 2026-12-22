import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../models.dart';
import '../services/report.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

class ReportScreen extends StatelessWidget {
  const ReportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final top = store.mainFeed?.articles.take(5) ?? const <Article>[];
    return Column(
      children: [
        const ScreenHeader(
          icon: Ionicons.analytics,
          title: 'Weekly Report',
          subtitle: 'Insights for you',
        ),
        Expanded(
          child: RefreshIndicator(
            onRefresh: () async {
              try {
                await store.loadFeed('All', force: true);
              } catch (_) {
                // The section below already says there is no news loaded.
              }
            },
            child: ListView(
              padding: const EdgeInsets.all(screenPadding),
              physics: const AlwaysScrollableScrollPhysics(),
              children: [
                const _SectionTitle(
                  Ionicons.newspaperOutline,
                  'Top 5 Important News',
                ),
                if (top.isEmpty)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Text(
                      'No news loaded yet. Pull down to refresh.',
                      style: ts(14, color: AppColors.textSecondary),
                    ),
                  ),
                for (final (i, article) in top.indexed) _news(i + 1, article),
                const SizedBox(height: 14),
                const _SectionTitle(
                  Ionicons.schoolOutline,
                  'Skills You Should Learn',
                  color: Color(0xFF16A34A),
                  background: Color(0xFFDCFCE7),
                ),
                for (final skill in skillsToLearn)
                  _Card(
                    leading: const Icon(
                      Ionicons.checkmarkCircle,
                      size: 20,
                      color: AppColors.success,
                    ),
                    title: skill.title,
                    detail: skill.detail,
                  ),
                const SizedBox(height: 14),
                const _SectionTitle(
                  Ionicons.alertCircleOutline,
                  'Opportunities Missed',
                  color: AppColors.amber,
                  background: AppColors.amberSoft,
                ),
                for (final missed in missedOpportunities)
                  _Card(
                    accent: const Color(0xFFFBBF24),
                    leading: const IconTile(
                      Ionicons.timeOutline,
                      iconSize: 20,
                      color: AppColors.amber,
                      background: AppColors.amberSoft,
                    ),
                    title: missed.title,
                    detail: missed.detail,
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _news(int number, Article article) => _Card(
    leading: Container(
      width: 32,
      height: 32,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: AppColors.primarySoft,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        '$number',
        style: ts(14, weight: bold, color: AppColors.primary),
      ),
    ),
    title: article.title,
    detail: article.summary.firstOrNull ?? '',
    footer: Pill(article.category, fontSize: 10),
  );
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle(
    this.icon,
    this.title, {
    this.color = AppColors.primary,
    this.background = AppColors.primarySoft,
  });

  final IconData icon;
  final String title;
  final Color color, background;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 16),
    child: Row(
      children: [
        IconTile(icon, color: color, background: background),
        const SizedBox(width: 12),
        Expanded(
          child: Text(title, style: ts(18, weight: bold)),
        ),
      ],
    ),
  );
}

class _Card extends StatelessWidget {
  const _Card({
    required this.leading,
    required this.title,
    required this.detail,
    this.footer,
    this.accent,
  });

  final Widget leading;
  final String title, detail;
  final Widget? footer;
  final Color? accent;

  @override
  Widget build(BuildContext context) => Pressable(
    child: Container(
      margin: const EdgeInsets.only(bottom: 10),
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: shadowSmall,
      ),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: accent == null
            ? null
            : BoxDecoration(
                border: Border(left: BorderSide(color: accent!, width: 3)),
              ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            leading,
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: ts(14, weight: semiBold, line: 20)),
                  const SizedBox(height: 4),
                  Text(
                    detail,
                    maxLines: 3,
                    overflow: TextOverflow.ellipsis,
                    style: ts(12, color: AppColors.textSecondary, line: 18),
                  ),
                  if (footer != null) ...[const SizedBox(height: 8), footer!],
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
