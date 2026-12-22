import 'package:flutter/material.dart';

import '../article_widgets.dart';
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
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  itemCount: articles.length,
                  itemBuilder: (_, i) => _SwipeToRemove(
                    key: ValueKey(articles[i].id),
                    article: articles[i],
                    store: store,
                  ),
                ),
        ),
      ],
    );
  }
}

class _SwipeToRemove extends StatelessWidget {
  const _SwipeToRemove({super.key, required this.article, required this.store});

  final Article article;
  final AppStore store;

  @override
  Widget build(BuildContext context) => Dismissible(
    key: ValueKey(article.id),
    direction: DismissDirection.endToStart,
    background: Container(
      margin: const EdgeInsets.fromLTRB(20, 6, 20, 6),
      padding: const EdgeInsets.only(right: 24),
      alignment: Alignment.centerRight,
      decoration: BoxDecoration(
        color: AppColors.errorSoft,
        borderRadius: BorderRadius.circular(20),
      ),
      child: const Icon(Ionicons.trashOutline, color: AppColors.error),
    ),
    onDismissed: (_) {
      store.toggleSaved(article);
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            content: const Text('Removed from Saved'),
            persist: false,
            action: SnackBarAction(
              label: 'Undo',
              onPressed: () {
                if (!store.isSaved(article.id)) store.toggleSaved(article);
              },
            ),
          ),
        );
    },
    child: ArticleTile(article: article, origin: 'saved'),
  );
}
