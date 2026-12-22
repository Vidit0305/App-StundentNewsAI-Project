import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../models.dart';
import '../options.dart';
import '../services/news_service.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

const _weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const _months = [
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

String formatDate(DateTime d) =>
    '${_weekdays[d.weekday - 1]}, ${_months[d.month - 1]} ${d.day}, ${d.year}';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String _category = 'All';
  String? _query;
  Feed? _feed;
  bool _loading = true;
  int _request = 0;

  /// Runs on category and profile changes; reloads only if the query changed.
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _loadIfChanged();
  }

  void _loadIfChanged() {
    final query = NewsService.queryFor(
      _category,
      StoreScope.of(context).profile,
    );
    if (query == _query) return;
    _query = query;
    _feed = null;
    _loading = true;
    _load();
  }

  Future<void> _load({bool force = false}) async {
    final request = ++_request;
    final store = StoreScope.of(context);
    Feed? feed;
    try {
      feed = await store.loadFeed(_category, force: force);
    } catch (_) {
      // No network and nothing cached: the empty state explains it.
    }
    // Ignore a slow response for a category the user has already left.
    if (!mounted || request != _request) return;
    setState(() {
      _feed = feed ?? _feed;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final feed = _feed;
    final articles = feed?.articles ?? const <Article>[];
    return RefreshIndicator(
      edgeOffset: MediaQuery.paddingOf(context).top,
      onRefresh: () => _load(force: true),
      child: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          _header(store.profile),
          if (feed != null && feed.stale)
            const Padding(
              padding: EdgeInsets.fromLTRB(screenPadding, 8, screenPadding, 0),
              child: _OfflineNote(),
            ),
          if (_loading)
            for (var i = 0; i < 4; i++) const _SkeletonCard()
          else if (feed == null)
            const EmptyState(
              icon: Ionicons.cloudOfflineOutline,
              title: "Couldn't load the news",
              message: 'Check your connection, then pull down to try again',
            )
          else if (articles.isEmpty)
            const EmptyState(
              icon: Ionicons.newspaperOutline,
              title: 'No articles for today',
              message: 'Pull down to refresh or try a different category',
            )
          else
            for (final article in articles)
              Entrance(
                key: ValueKey('$_query ${article.id}'),
                child: NewsCard(
                  article: article,
                  saved: store.isSaved(article.id),
                  onSave: () => store.toggleSaved(article),
                ),
              ),
        ],
      ),
    );
  }

  Widget _header(Profile profile) => Container(
    padding: EdgeInsets.only(
      top: MediaQuery.paddingOf(context).top + 16,
      bottom: 16,
    ),
    margin: const EdgeInsets.only(bottom: 8),
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: const BorderRadius.vertical(bottom: Radius.circular(24)),
      boxShadow: shadowSmall,
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: screenPadding),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Hello, ${profile.firstName}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: ts(20, weight: bold),
              ),
              const SizedBox(height: 2),
              Text(
                formatDate(DateTime.now()),
                style: ts(14, color: AppColors.textSecondary),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: screenPadding),
          child: Row(
            spacing: 8,
            children: [for (final c in categories) _filterChip(c)],
          ),
        ),
      ],
    ),
  );

  Widget _filterChip(String category) {
    final selected = category == _category;
    return Semantics(
      button: true,
      selected: selected,
      child: Pressable(
        onTap: () => setState(() {
          _category = category;
          _loadIfChanged();
        }),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            gradient: selected ? primaryGradient : null,
            border: Border.all(
              color: selected ? Colors.transparent : AppColors.border,
            ),
            borderRadius: BorderRadius.circular(999),
          ),
          child: Text(
            category,
            style: ts(
              14,
              weight: selected ? semiBold : medium,
              color: selected ? Colors.white : AppColors.textSecondary,
            ),
          ),
        ),
      ),
    );
  }
}

class _OfflineNote extends StatelessWidget {
  const _OfflineNote();

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: AppColors.amberSoft,
      borderRadius: BorderRadius.circular(8),
    ),
    child: Row(
      children: [
        const Icon(
          Ionicons.cloudOfflineOutline,
          size: 18,
          color: AppColors.amber,
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            "Couldn't refresh. Showing the last news you loaded.",
            style: ts(13, weight: medium, color: AppColors.amber),
          ),
        ),
      ],
    ),
  );
}

class NewsCard extends StatelessWidget {
  const NewsCard({
    super.key,
    required this.article,
    required this.saved,
    required this.onSave,
  });

  final Article article;
  final bool saved;
  final VoidCallback onSave;

  @override
  Widget build(BuildContext context) {
    final color = categoryColor(article.category);
    return Pressable(
      child: Container(
        margin: const EdgeInsets.fromLTRB(screenPadding, 12, screenPadding, 0),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          boxShadow: shadowMedium,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Pill(
                  article.category,
                  color: color,
                  background: color.withValues(alpha: 0.08),
                  dot: true,
                ),
                IconButton(
                  tooltip: saved ? 'Remove bookmark' : 'Bookmark',
                  onPressed: onSave,
                  icon: Icon(
                    saved ? Ionicons.bookmark : Ionicons.bookmarkOutline,
                    size: 22,
                    color: saved ? AppColors.primary : AppColors.textLight,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              article.title,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: ts(18, weight: bold, line: 26),
            ),
            const SizedBox(height: 12),
            for (final point in article.summary)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 5,
                      height: 5,
                      margin: const EdgeInsets.only(top: 7, right: 10),
                      decoration: const BoxDecoration(
                        color: AppColors.primary,
                        shape: BoxShape.circle,
                      ),
                    ),
                    Expanded(
                      child: Text(
                        point,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: ts(14, color: AppColors.textSecondary, line: 20),
                      ),
                    ),
                  ],
                ),
              ),
            if (article.studentImpact.isNotEmpty)
              Container(
                margin: const EdgeInsets.only(top: 6),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.primarySoft,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(
                      Ionicons.bulbOutline,
                      size: 16,
                      color: AppColors.primary,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        article.studentImpact,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: ts(
                          14,
                          weight: medium,
                          color: AppColors.primary,
                          line: 20,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            const SizedBox(height: 12),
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
}

class _SkeletonCard extends StatefulWidget {
  const _SkeletonCard();

  @override
  State<_SkeletonCard> createState() => _SkeletonCardState();
}

class _SkeletonCardState extends State<_SkeletonCard>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 1),
  )..repeat(reverse: true);
  late final _opacity = Tween(begin: 0.4, end: 0.9).animate(_controller);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Widget _bar(double widthFactor, double height) => FractionallySizedBox(
    widthFactor: widthFactor,
    child: Container(
      height: height,
      margin: const EdgeInsets.only(bottom: 10),
      decoration: BoxDecoration(
        color: AppColors.skeleton,
        borderRadius: BorderRadius.circular(6),
      ),
    ),
  );

  @override
  Widget build(BuildContext context) => FadeTransition(
    opacity: _opacity,
    child: Container(
      margin: const EdgeInsets.fromLTRB(screenPadding, 12, screenPadding, 0),
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 6),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _bar(0.3, 24),
          _bar(0.85, 22),
          _bar(1, 14),
          _bar(0.6, 14),
          _bar(1, 48),
        ],
      ),
    ),
  );
}
