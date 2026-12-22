import 'dart:async';
import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'models.dart';
import 'services/news_service.dart';

/// A loaded feed. [stale] means the network failed and this is an older copy.
class Feed {
  const Feed(this.articles, this.fetchedAt, {this.stale = false});
  final List<Article> articles;
  final DateTime fetchedAt;
  final bool stale;
}

/// All app state. Everything lives on the device; there is no account.
class AppStore extends ChangeNotifier {
  AppStore(this._prefs, {NewsService? news}) : _news = news ?? NewsService() {
    _profile = _read(
      'profile',
      const Profile(),
      (json) => Profile.fromJson(json as Map<String, dynamic>),
    );
    _saved = _read('saved', <Article>[], _articles);
    _feeds = _read('feeds', <String, Feed>{}, (json) {
      return (json as Map<String, dynamic>).map(
        (query, feed) => MapEntry(
          query,
          Feed(
            _articles((feed as Map)['articles']),
            DateTime.fromMillisecondsSinceEpoch(feed['at'] as int),
          ),
        ),
      );
    });
  }

  /// The GNews free tier allows 100 requests a day, so tab and category
  /// switches reuse recent results. Pull-to-refresh always refetches.
  static const _maxAge = Duration(minutes: 15);
  static const _maxFeeds = 12;

  final SharedPreferences _prefs;
  final NewsService _news;
  late Profile _profile;
  late List<Article> _saved;
  late Map<String, Feed> _feeds;

  Profile get profile => _profile;
  List<Article> get saved => List.unmodifiable(_saved);
  bool isSaved(String id) => _saved.any((a) => a.id == id);

  /// The personalised feed as last loaded, used by the weekly report.
  Feed? get mainFeed => _feeds[NewsService.queryFor('All', _profile)];

  static List<Article> _articles(Object? json) => [
    for (final item in json as List)
      Article.fromJson(item as Map<String, dynamic>),
  ];

  T _read<T>(String key, T fallback, T Function(Object? json) parse) {
    final raw = _prefs.getString(key);
    if (raw == null) return fallback;
    try {
      return parse(jsonDecode(raw));
    } catch (error) {
      debugPrint('Ignoring unreadable "$key": $error');
      return fallback;
    }
  }

  void _write(String key, Object value) =>
      unawaited(_prefs.setString(key, jsonEncode(value)));

  void updateProfile(Profile profile) {
    _profile = profile;
    _write('profile', profile.toJson());
    notifyListeners();
  }

  void toggleSaved(Article article) {
    if (isSaved(article.id)) {
      _saved.removeWhere((a) => a.id == article.id);
    } else {
      _saved.insert(0, article);
    }
    _write('saved', [for (final a in _saved) a.toJson()]);
    notifyListeners();
  }

  final _bodies = <String, List<String>>{};

  /// Full text of [article], kept for the session. Empty if unavailable.
  Future<List<String>> loadBody(Article article) async {
    final cached = _bodies[article.id];
    if (cached != null) return cached;
    try {
      final body = await _news.fetchBody(article);
      if (body.isNotEmpty) _bodies[article.id] = body;
      return body;
    } catch (error) {
      debugPrint('Article fetch failed: $error');
      return const [];
    }
  }

  Future<void> clearAll() async {
    _profile = const Profile();
    _saved = [];
    // Keep only the generic feed: other queries reveal the old profile.
    final generic = NewsService.queryFor('All', _profile);
    _feeds.removeWhere((query, _) => query != generic);
    await _prefs.clear();
    notifyListeners();
  }

  /// Loads [category]. When offline, returns the last copy marked stale, or
  /// throws if there has never been one.
  Future<Feed> loadFeed(String category, {bool force = false}) async {
    final query = NewsService.queryFor(category, _profile);
    final cached = _feeds[query];
    if (!force &&
        cached != null &&
        DateTime.now().difference(cached.fetchedAt) < _maxAge) {
      return cached;
    }
    try {
      final articles = await _news.search(query, category: category);
      final feed = Feed(articles, DateTime.now());
      _feeds
        ..remove(query)
        ..[query] = feed;
      while (_feeds.length > _maxFeeds) {
        _feeds.remove(_feeds.keys.first);
      }
      _write('feeds', {
        for (final MapEntry(:key, :value) in _feeds.entries)
          key: {
            'at': value.fetchedAt.millisecondsSinceEpoch,
            'articles': [for (final a in value.articles) a.toJson()],
          },
      });
      notifyListeners();
      return feed;
    } catch (error) {
      debugPrint('News fetch failed: $error');
      if (cached == null) rethrow;
      return Feed(cached.articles, cached.fetchedAt, stale: true);
    }
  }
}

class StoreScope extends InheritedNotifier<AppStore> {
  const StoreScope({super.key, required AppStore store, required super.child})
    : super(notifier: store);

  static AppStore of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<StoreScope>()!.notifier!;
}
