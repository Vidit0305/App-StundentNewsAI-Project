import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../article_widgets.dart';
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
String formatDate(DateTime d) =>
    '${_weekdays[d.weekday - 1]}, ${months[d.month - 1]} ${d.day}';

String greeting(int hour) => switch (hour) {
  >= 5 && < 12 => 'Good morning',
  >= 12 && < 17 => 'Good afternoon',
  _ => 'Good evening',
};

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.scroll});
  final ScrollController scroll;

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
    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: () => _load(force: true),
        child: CustomScrollView(
          controller: widget.scroll,
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverToBoxAdapter(child: _greeting(store.profile)),
            PinnedHeaderSliver(child: _filters()),
            SliverPadding(
              padding: const EdgeInsets.only(bottom: 16),
              sliver: SliverList.list(
                children: [
                  if (feed != null && feed.stale)
                    const Padding(
                      padding: EdgeInsets.fromLTRB(20, 0, 20, 12),
                      child: _OfflineNote(),
                    ),
                  if (_loading)
                    const _Skeleton()
                  else if (feed == null)
                    const EmptyState(
                      icon: Ionicons.cloudOfflineOutline,
                      title: "Couldn't load the news",
                      message:
                          'Check your connection, then pull down to try again',
                    )
                  else if (articles.isEmpty)
                    const EmptyState(
                      icon: Ionicons.newspaperOutline,
                      title: 'No articles for today',
                      message:
                          'Pull down to refresh or try a different category',
                    )
                  else
                    for (final (i, article) in articles.indexed)
                      Entrance(
                        key: ValueKey('$_query ${article.id}'),
                        child: i == 0
                            ? FeaturedCard(article: article, origin: 'home')
                            : ArticleTile(article: article, origin: 'home'),
                      ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _greeting(Profile profile) {
    final now = DateTime.now();
    return Padding(
      padding: const EdgeInsets.fromLTRB(screenPadding, 18, screenPadding, 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            formatDate(now),
            style: ts(13, weight: medium, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 4),
          Text(
            '${greeting(now.hour)}, ${profile.firstName}',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: ts(26, weight: bold, spacing: -0.5),
          ),
        ],
      ),
    );
  }

  Widget _filters() => ColoredBox(
    color: AppColors.background,
    child: SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(
        horizontal: screenPadding,
        vertical: 10,
      ),
      child: Row(
        spacing: 8,
        children: [for (final c in categories) _filterChip(c)],
      ),
    ),
  );

  Widget _filterChip(String category) {
    final selected = category == _category;
    return Semantics(
      button: true,
      selected: selected,
      child: Pressable(
        onTap: () {
          HapticFeedback.selectionClick();
          setState(() {
            _category = category;
            _loadIfChanged();
          });
        },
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

class _Skeleton extends StatelessWidget {
  const _Skeleton();

  @override
  Widget build(BuildContext context) => Shimmer(
    child: Padding(
      padding: const EdgeInsets.fromLTRB(screenPadding, 4, screenPadding, 0),
      child: Column(
        children: [
          for (final height in const [260.0, 136.0, 136.0])
            Container(
              height: height,
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(
                color: AppColors.skeleton,
                borderRadius: BorderRadius.circular(22),
              ),
            ),
        ],
      ),
    ),
  );
}
