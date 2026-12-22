import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'ionicons.dart';
import 'models.dart';
import 'screens/article_screen.dart';
import 'store.dart';
import 'theme.dart';
import 'widgets.dart';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/// "5m ago", "3h ago", "2d ago", then a date.
String timeAgo(DateTime? time, {DateTime? now}) {
  if (time == null) return '';
  final age = (now ?? DateTime.now()).difference(time);
  if (age.inMinutes < 1) return 'Just now';
  if (age.inHours < 1) return '${age.inMinutes}m ago';
  if (age.inDays < 1) return '${age.inHours}h ago';
  if (age.inDays < 7) return '${age.inDays}d ago';
  final local = time.toLocal();
  return '${months[local.month - 1].substring(0, 3)} ${local.day}';
}

String byline(Article article) => [
  article.source,
  timeAgo(article.publishedAt),
].where((part) => part.isNotEmpty).join('  ·  ');

/// [origin] keeps hero tags unique when several lists show the same story.
void openArticle(BuildContext context, Article article, String origin) {
  HapticFeedback.selectionClick();
  Navigator.of(context).push(
    PageRouteBuilder<void>(
      transitionDuration: const Duration(milliseconds: 380),
      reverseTransitionDuration: const Duration(milliseconds: 300),
      pageBuilder: (_, _, _) =>
          ArticleScreen(article: article, heroTag: '$origin ${article.id}'),
      transitionsBuilder: (_, animation, _, child) => FadeTransition(
        opacity: CurvedAnimation(parent: animation, curve: Curves.easeOut),
        child: child,
      ),
    ),
  );
}

/// The story's photo, or a tinted panel while loading or if there is none.
class ArticleImage extends StatelessWidget {
  const ArticleImage(
    this.article, {
    super.key,
    this.iconSize = 28,
    this.iconAlignment = Alignment.center,
  });
  final Article article;
  final double iconSize;
  final Alignment iconAlignment;

  @override
  Widget build(BuildContext context) {
    final color = categoryColor(article.category);
    final placeholder = DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            Color.lerp(color, Colors.white, 0.35)!,
            Color.lerp(color, Colors.black, 0.15)!,
          ],
        ),
      ),
      child: Align(
        alignment: iconAlignment,
        child: Icon(
          Ionicons.newspaperOutline,
          size: iconSize,
          color: Colors.white70,
        ),
      ),
    );
    if (article.image.isEmpty) return placeholder;
    return Stack(
      fit: StackFit.expand,
      children: [
        placeholder,
        Image.network(
          article.image,
          fit: BoxFit.cover,
          // One size everywhere, so the thumbnail, the opening animation and
          // the article share a single download.
          cacheWidth: 1080,
          errorBuilder: (_, _, _) => const SizedBox.shrink(),
          frameBuilder: (_, child, frame, sync) => sync
              ? child
              : AnimatedOpacity(
                  opacity: frame == null ? 0 : 1,
                  duration: const Duration(milliseconds: 300),
                  child: child,
                ),
        ),
      ],
    );
  }
}

class BookmarkButton extends StatelessWidget {
  const BookmarkButton(
    this.article, {
    super.key,
    this.color = AppColors.textLight,
    this.activeColor = AppColors.primary,
  });

  final Article article;
  final Color color, activeColor;

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final saved = store.isSaved(article.id);
    return IconButton(
      tooltip: saved ? 'Remove bookmark' : 'Bookmark',
      onPressed: () {
        HapticFeedback.lightImpact();
        store.toggleSaved(article);
      },
      icon: AnimatedSwitcher(
        duration: const Duration(milliseconds: 250),
        switchInCurve: Curves.easeOutBack,
        transitionBuilder: (child, animation) =>
            ScaleTransition(scale: animation, child: child),
        child: Icon(
          saved ? Ionicons.bookmark : Ionicons.bookmarkOutline,
          key: ValueKey(saved),
          size: 20,
          color: saved ? activeColor : color,
        ),
      ),
    );
  }
}

/// Large photo card for the top story.
class FeaturedCard extends StatelessWidget {
  const FeaturedCard({super.key, required this.article, required this.origin});
  final Article article;
  final String origin;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: Pressable(
      onTap: () => openArticle(context, article, origin),
      child: Container(
        margin: const EdgeInsets.fromLTRB(screenPadding, 4, screenPadding, 8),
        constraints: const BoxConstraints(minHeight: 260),
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(24),
          boxShadow: shadowMedium,
        ),
        child: Stack(
          children: [
            Positioned.fill(
              child: Hero(
                tag: '$origin ${article.id}',
                child: ArticleImage(
                  article,
                  iconSize: 48,
                  iconAlignment: const Alignment(0, -0.65),
                ),
              ),
            ),
            const Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    stops: [0.15, 1],
                    colors: [Color(0x00000000), Color(0xE6000000)],
                  ),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 100, 8, 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Pill(
                    article.category,
                    color: categoryColor(article.category),
                    background: Colors.white,
                  ),
                  const SizedBox(height: 10),
                  Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: Text(
                      article.title,
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: ts(
                        21,
                        weight: bold,
                        color: Colors.white,
                        line: 27,
                        spacing: -0.2,
                      ),
                    ),
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          byline(article),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: ts(12, weight: medium, color: Colors.white70),
                        ),
                      ),
                      BookmarkButton(
                        article,
                        color: Colors.white,
                        activeColor: Colors.white,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

/// Compact story row: text on the left, thumbnail on the right.
class ArticleTile extends StatelessWidget {
  const ArticleTile({
    super.key,
    required this.article,
    required this.origin,
    this.number,
  });

  final Article article;
  final String origin;

  /// Rank shown on the thumbnail in the weekly report.
  final int? number;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: Pressable(
      onTap: () => openArticle(context, article, origin),
      child: Container(
        margin: const EdgeInsets.fromLTRB(screenPadding, 6, screenPadding, 6),
        padding: const EdgeInsets.fromLTRB(16, 14, 14, 4),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          boxShadow: shadowSmall,
        ),
        child: Column(
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        article.category,
                        style: ts(
                          12,
                          weight: bold,
                          color: categoryColor(article.category),
                        ),
                      ),
                      const SizedBox(height: 5),
                      Text(
                        article.title,
                        maxLines: 3,
                        overflow: TextOverflow.ellipsis,
                        style: ts(15.5, weight: semiBold, line: 21),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 14),
                SizedBox.square(
                  dimension: 88,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      Hero(
                        tag: '$origin ${article.id}',
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(14),
                          child: ArticleImage(article),
                        ),
                      ),
                      if (number != null)
                        Positioned(
                          top: 6,
                          left: 6,
                          child: Container(
                            width: 24,
                            height: 24,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              '$number',
                              textScaler: TextScaler.noScaling,
                              style: ts(
                                13,
                                weight: bold,
                                color: AppColors.primary,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
            Row(
              children: [
                Expanded(
                  child: Text(
                    byline(article),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: ts(12, color: AppColors.textSecondary),
                  ),
                ),
                BookmarkButton(article),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
