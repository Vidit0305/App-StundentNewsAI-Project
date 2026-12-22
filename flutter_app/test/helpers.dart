import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:news/services/news_service.dart';
import 'package:news/store.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// A fake GNews. Set [online] to false to simulate no connection.
class FakeNews {
  bool online = true;
  final queries = <String>[];

  late final service = NewsService(
    client: MockClient((request) async {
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
