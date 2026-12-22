import 'package:flutter_test/flutter_test.dart';
import 'package:news/models.dart';
import 'package:news/services/assistant.dart';
import 'package:news/services/news_service.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'helpers.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test('queries are personalised only for All', () {
    const profile = Profile(branch: 'CS', interests: ['AI', 'Startups', 'ML']);
    expect(
      NewsService.queryFor('All', profile),
      '("computer science" OR "artificial intelligence" OR "startup") '
      'AND students',
    );
    expect(NewsService.queryFor('Finance', profile), 'finance students');
    expect(
      NewsService.queryFor('All', const Profile()),
      'technology education students',
    );
  });

  test('categories match whole words', () {
    expect(detectCategory('Minister said latest trains run'), 'Technology');
    expect(detectCategory('AI tutors arrive'), 'AI');
    expect(detectCategory('International university ranking'), 'Education');
    expect(detectCategory('Board exams postponed'), 'Exams');
  });

  test('profile and bookmarks survive a restart; clear removes them', () async {
    final news = FakeNews();
    final store = await makeStore(news);
    final article = (await store.loadFeed('All')).articles.first;
    expect(article.title, contains('’'));
    store
      ..updateProfile(const Profile(name: 'Asha Rao', branch: 'CS'))
      ..toggleSaved(article);

    final restarted = await makeStore(news);
    expect(restarted.profile.firstName, 'Asha');
    expect(restarted.isSaved(article.id), isTrue);

    await restarted.clearAll();
    final cleared = await makeStore(news);
    expect(cleared.profile.name, isEmpty);
    expect(cleared.saved, isEmpty);
  });

  test('feed is reused, refetched on force, and stale when offline', () async {
    final news = FakeNews();
    final store = await makeStore(news);
    await store.loadFeed('AI');
    await store.loadFeed('AI');
    expect(news.queries, hasLength(1));
    await store.loadFeed('AI', force: true);
    expect(news.queries, hasLength(2));

    news.online = false;
    final offline = await (await makeStore(news)).loadFeed('AI', force: true);
    expect(offline.stale, isTrue);
    expect(offline.articles, hasLength(6));
    await expectLater(store.loadFeed('Exams'), throwsException);
  });

  test('corrupt storage falls back to defaults', () async {
    SharedPreferences.setMockInitialValues({'profile': '{', 'saved': '{}'});
    final store = await makeStore(FakeNews());
    expect(store.profile.firstName, 'Student');
    expect(store.saved, isEmpty);
  });

  test('assistant answers each topic with its own guide', () {
    const user = Profile(name: 'Asha Rao', branch: 'IT', goals: ['Placement']);
    final expected = {
      'Hi! 👋': 'Asha',
      'What should I learn this week?': 'DevOps Fundamentals',
      'Any new AI tools for students?': 'GitHub Copilot',
      'Tips for getting an internship': 'career steps',
      'Help me with my resume': 'resume and portfolio tips',
      'How to manage time better?': 'time management strategies',
      'Interview preparation guide': 'interview preparation guide',
      'How do I start freelancing': r'$200-500/month',
      'what can I ask': 'everything I can help you with',
      'Tell me about penguins': 'career guidance for IT students',
    };
    expected.forEach((question, answer) {
      expect(generateSmartResponse(question, user), contains(answer));
    });
  });
}
