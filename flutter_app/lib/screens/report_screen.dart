import 'package:flutter/material.dart';

import '../article_widgets.dart';
import '../ionicons.dart';
import '../models.dart';
import '../services/report.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'article_screen.dart';

class ReportScreen extends StatelessWidget {
  const ReportScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final top = store.mainFeed?.articles.take(5) ?? const <Article>[];
    return Column(
      children: [
        const ScreenHeader(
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
              padding: const EdgeInsets.symmetric(vertical: 8),
              physics: const AlwaysScrollableScrollPhysics(),
              children: [
                const _SectionTitle(
                  Ionicons.newspaperOutline,
                  'Top 5 Important News',
                ),
                if (top.isEmpty)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
                    child: Text(
                      'No news loaded yet. Pull down to refresh.',
                      style: ts(14, color: AppColors.textSecondary),
                    ),
                  ),
                for (final (i, article) in top.indexed)
                  ArticleTile(
                    article: article,
                    origin: 'report',
                    number: i + 1,
                  ),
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
                  Ionicons.rocketOutline,
                  'Opportunities to Explore',
                  color: AppColors.amber,
                  background: AppColors.amberSoft,
                ),
                for (final item in opportunities)
                  _Card(
                    leading: const IconTile(
                      Ionicons.openOutline,
                      color: AppColors.amber,
                      background: AppColors.amberSoft,
                    ),
                    onTap: () => openLink(context, item.url),
                    title: item.title,
                    detail: item.detail,
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }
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
    padding: const EdgeInsets.fromLTRB(20, 4, 20, 10),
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
    this.onTap,
  });

  final Widget leading;
  final String title, detail;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final card = Container(
      margin: const EdgeInsets.fromLTRB(20, 5, 20, 5),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        boxShadow: shadowSmall,
      ),
      child: Row(
        children: [
          leading,
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: ts(15, weight: semiBold)),
                const SizedBox(height: 3),
                Text(
                  detail,
                  style: ts(13, color: AppColors.textSecondary, line: 18),
                ),
              ],
            ),
          ),
          if (onTap != null)
            const Icon(
              Ionicons.chevronForward,
              size: 18,
              color: AppColors.textLight,
            ),
        ],
      ),
    );
    return onTap == null
        ? card
        : Semantics(
            button: true,
            child: Pressable(onTap: onTap, child: card),
          );
  }
}
