import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:news/services/news_service.dart';
import 'package:news/services/reader.dart';
import 'package:news/store.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// A fake GNews. Set [online] to false to simulate no connection.
class FakeNews {
  bool online = true;
  final queries = <String>[];

  /// What the publisher's site serves for every story.
  String page = articlePage();
  String image = '';

  late final service = NewsService(
    extract: (input) async => extractParagraphs(input),
    client: MockClient((request) async {
      if (request.url.host == 'example.com') {
        if (!online) throw http.ClientException('offline');
        return http.Response.bytes(utf8.encode(page), 200);
      }
      queries.add(request.url.queryParameters['q']!);
      if (!online) throw http.ClientException('offline');
      return http.Response.bytes(
        utf8.encode(
          jsonEncode({
            'articles': [
              for (var i = 1; i <= 6; i++)
                {
                  'title': 'Students’ guide to new AI courses, part $i',
                  'description': 'Free courses help students learn skills.',
                  'url': 'https://example.com/$i',
                  'image': image.isEmpty ? null : '$image$i/900/600',
                  'content': 'Opening lines of the story... [2000 chars]',
                  'publishedAt': '2026-12-20T08:00:00Z',
                  'source': {'name': 'Example News'},
                },
            ],
          }),
        ),
        200,
      );
    }),
  );
}

Future<AppStore> makeStore(FakeNews news) async =>
    AppStore(await SharedPreferences.getInstance(), news: news.service);

String articlePage({String head = ''}) =>
    '''
<html><head>$head</head><body>
<nav><p>Home and world and sport and business and more sections here</p></nav>
<article>
<p>Universities are opening their AI courses to every student this year.</p>
<p>${'The programme covers practical skills and runs for ten weeks. ' * 6}</p>
<p>Subscribe to our newsletter to get the latest stories every day.</p>
<p>Enrolment closes in the spring, and the final lesson is free.</p>
</article></body></html>''';
