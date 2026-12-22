import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

class SavedScreen extends StatelessWidget {
  const SavedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final articles = store.saved;
    return Column(
      children: [
        ScreenHeader(
          icon: Ionicons.bookmarks,
          title: 'Saved Articles',
          subtitle: articles.isEmpty
              ? 'Your bookmarked reads'
              : '${articles.length} bookmarked',
        ),
        Expanded(
          child: articles.isEmpty
              ? const SingleChildScrollView(
                  child: EmptyState(
                    icon: Ionicons.bookmarksOutline,
                    title: 'No saved articles',
                    message: 'Bookmark articles from your feed to read later',
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(screenPadding),
                  itemCount: articles.length,
                  itemBuilder: (_, i) => _SavedCard(
                    key: ValueKey(articles[i].id),
                    article: articles[i],
                    onRemove: () => store.toggleSaved(articles[i]),
                  ),
                ),
        ),
      ],
    );
  }
}

class _SavedCard extends StatelessWidget {
  const _SavedCard({super.key, required this.article, required this.onRemove});
  final Article article;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) => Pressable(
    child: Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: shadowMedium,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Pill(article.category),
              IconButton(
                tooltip: 'Remove bookmark',
                onPressed: onRemove,
                icon: const Icon(
                  Ionicons.bookmark,
                  size: 20,
                  color: AppColors.primary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            article.title,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: ts(16, weight: bold, line: 24),
          ),
          if (article.summary.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              article.summary.first,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: ts(14, color: AppColors.textSecondary, line: 20),
            ),
          ],
          const SizedBox(height: 10),
          Row(
            children: [
              const Icon(
                Ionicons.globeOutline,
                size: 12,
                color: AppColors.textLight,
              ),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  article.source,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: ts(11, weight: medium, color: AppColors.textLight),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final tag in article.tags.take(3))
                Pill(
                  tag,
                  color: AppColors.textSecondary,
                  background: AppColors.background,
                  fontSize: 10,
                ),
            ],
          ),
        ],
      ),
    ),
  );
}
