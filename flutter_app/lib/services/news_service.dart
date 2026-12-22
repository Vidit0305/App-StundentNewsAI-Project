import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

import '../models.dart';
import 'reader.dart';

/// Same GNews key the Node backend uses. Override at build time with
/// `--dart-define=GNEWS_API_KEY=...`. Any key shipped in an APK is extractable.
const _apiKey = String.fromEnvironment(
  'GNEWS_API_KEY',
  defaultValue: '1a90f1c16c06d271fe46882fe33ae941',
);

const _categoryQueries = {
  'Technology': 'technology students',
  'AI': 'artificial intelligence students',
  'Internships': 'internship students',
  'Startups': 'startup students',
  'Exams': 'exam students education',
  'Finance': 'finance students',
  'Career': 'career jobs students',
  'Education': 'education university students',
};

/// Search phrases for profile ids that are abbreviations or too ambiguous.
const _searchTerms = {
  'CS': 'computer science',
  'IT': 'information technology',
  'ECE': 'electronics',
  'EE': 'electrical engineering',
  'ME': 'mechanical engineering',
  'CE': 'civil engineering',
  'BBA': 'business management',
  'AI': 'artificial intelligence',
  'ML': 'machine learning',
  'Startups': 'startup',
  'Internships': 'internship',
  'Exams': 'exam',
  'Cloud': 'cloud computing',
  'Mobile Dev': 'mobile app development',
};

class NewsException implements Exception {
  const NewsException(this.message);
  final String message;
  @override
  String toString() => 'NewsException: $message';
}

class NewsService {
  /// Pages are parsed off the UI thread; tests pass a synchronous [extract].
  NewsService({
    http.Client? client,
    Future<List<String>> Function(({String page, String title}))? extract,
  }) : _client = client ?? http.Client(),
       _extract = extract ?? ((input) => compute(extractParagraphs, input));

  final http.Client _client;
  final Future<List<String>> Function(({String page, String title})) _extract;

  /// The story's paragraphs from the publisher's page. Empty when the page
  /// can't be read, in which case the caller links to the original.
  Future<List<String>> fetchBody(Article article) async {
    final response = await _client
        .get(
          Uri.parse(article.sourceUrl),
          headers: const {
            'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Mobile) AINews/1.2',
            'Accept': 'text/html',
          },
        )
        .timeout(const Duration(seconds: 12));
    if (response.statusCode != 200) return const [];
    final type = response.headers['content-type']?.toLowerCase() ?? '';
    final page = type.contains('8859-1') || type.contains('1252')
        ? latin1.decode(response.bodyBytes)
        : utf8.decode(response.bodyBytes, allowMalformed: true);
    return _extract((page: page, title: article.title));
  }

  /// The query for [category], personalised from [profile] for "All".
  static String queryFor(String category, Profile profile) {
    final fixed = _categoryQueries[category];
    if (fixed != null) return fixed;
    final terms = {
      if (profile.branch.isNotEmpty && profile.branch != 'Other')
        profile.branch,
      ...profile.interests.take(2),
    }.map((id) => '"${_searchTerms[id] ?? id}"');
    return terms.isEmpty
        ? 'technology education students'
        : '(${terms.join(' OR ')}) AND students';
  }

  Future<List<Article>> search(String query, {required String category}) async {
    final uri = Uri.https('gnews.io', '/api/v4/search', {
      'q': query,
      'lang': 'en',
      'max': '10',
      'apikey': _apiKey,
    });
    final response = await _client
        .get(uri)
        .timeout(const Duration(seconds: 15));
    if (response.statusCode != 200) {
      throw NewsException('GNews returned ${response.statusCode}');
    }
    final body = jsonDecode(utf8.decode(response.bodyBytes)) as Map;
    final seen = <String>{};
    return [
      for (final raw in (body['articles'] as List? ?? const []))
        if (raw is Map && raw['title'] is String && raw['url'] is String)
          if (seen.add(raw['title'] as String)) _toArticle(raw, category),
    ];
  }

  Article _toArticle(Map raw, String category) {
    final title = raw['title'] as String;
    final description = raw['description'] as String? ?? '';
    final all = category == 'All';
    return Article(
      id: raw['url'] as String,
      title: title,
      summary: [
        description.isEmpty ? 'Read more about this topic.' : description,
      ],
      studentImpact:
          'Stay informed about ${all ? 'this topic' : category} '
          'to stay ahead in your career.',
      category: all ? detectCategory(title) : category,
      tags: detectTags('$title $description'),
      source: (raw['source'] as Map?)?['name'] as String? ?? 'News',
      sourceUrl: raw['url'] as String,
      // Android blocks plain http images.
      image: (raw['image'] as String? ?? '').replaceFirst(
        RegExp('^http:'),
        'https:',
      ),
      preview: (raw['content'] as String? ?? '')
          .replaceFirst(RegExp(r'\s*(\.\.\.|…)?\s*\[\d+ chars\]$'), '…')
          .trim(),
      publishedAt: DateTime.tryParse(raw['publishedAt'] as String? ?? ''),
    );
  }
}

bool _has(String text, String words) =>
    RegExp('\\b($words)\\b', caseSensitive: false).hasMatch(text);

/// Matches whole words, so "said" is not AI and "latest" is not Exams.
String detectCategory(String title) {
  if (_has(title, 'ai|artificial intelligence|machine learning|chatgpt')) {
    return 'AI';
  }
  if (_has(title, 'startups?|funding|ventures?')) return 'Startups';
  if (_has(title, 'interns?|internships?|jobs?|hir(e|es|ed|ing)')) {
    return 'Internships';
  }
  if (_has(title, 'exams?|tests?|gate|upsc')) return 'Exams';
  if (_has(title, 'financ(e|es|ial)|stocks?|markets?|banks?|banking')) {
    return 'Finance';
  }
  if (_has(title, 'careers?|salary|salaries|placements?')) return 'Career';
  if (_has(title, 'university|universities|colleges?|education|schools?')) {
    return 'Education';
  }
  return 'Technology';
}

List<String> detectTags(String text) {
  final tags = [
    if (_has(text, 'placements?|jobs?|hir(e|es|ed|ing)')) 'Placement',
    if (_has(text, 'learn|learning|skills?|courses?')) 'Upskilling',
    if (_has(text, 'trends?|trending|new|launch(es|ed)?')) 'Trending Tech',
    if (_has(text, 'startups?|founders?|ventures?')) 'Startup',
  ];
  return tags.isEmpty ? ['Trending Tech'] : tags.take(3).toList();
}
