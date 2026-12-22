import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:news/main.dart';
import 'package:news/screens/article_screen.dart';
import 'package:news/screens/splash_screen.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'helpers.dart';

Future<void> launch(WidgetTester tester, FakeNews news) async {
  tester.view.physicalSize = const Size(1080, 2340);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(StudentNewsApp(store: await makeStore(news)));
}

Future<void> passSplash(WidgetTester tester) async {
  await tester.pump(const Duration(milliseconds: 2500));
  await tester.pumpAndSettle();
}

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('loading screen opens straight into the news feed', (
    tester,
  ) async {
    await launch(tester, FakeNews());
    expect(find.byType(SplashScreen), findsOneWidget);
    await passSplash(tester);
    expect(find.byType(SplashScreen), findsNothing);
    expect(find.textContaining(', Student'), findsOneWidget);
    expect(find.textContaining('part 1'), findsWidgets);
    expect(
      find.textContaining(RegExp('log ?in|sign', caseSensitive: false)),
      findsNothing,
    );
  });

  testWidgets('bookmarking shows up in Saved', (tester) async {
    await launch(tester, FakeNews());
    await passSplash(tester);
    await tester.tap(find.byTooltip('Bookmark').first);
    await tester.tap(find.byTooltip('Saved'));
    await tester.pumpAndSettle();
    expect(find.text('1 bookmarked'), findsOneWidget);
    await tester.tap(find.byTooltip('Remove bookmark').hitTestable());
    await tester.pumpAndSettle();
    expect(find.text('No saved articles'), findsOneWidget);
  });

  testWidgets('offline first launch explains itself and recovers', (
    tester,
  ) async {
    final news = FakeNews()..online = false;
    await launch(tester, news);
    await passSplash(tester);
    expect(find.text("Couldn't load the news"), findsOneWidget);
    news.online = true;
    await tester.fling(
      find.text("Couldn't load the news"),
      const Offset(0, 400),
      1000,
    );
    await tester.pumpAndSettle();
    expect(find.textContaining('part 1'), findsWidgets);
  });

  testWidgets('assistant replies to a suggestion', (tester) async {
    await launch(tester, FakeNews());
    await passSplash(tester);
    await tester.tap(find.byTooltip('AI Assistant'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Help me with my resume'));
    await tester.pump(const Duration(milliseconds: 300));
    await tester.pump(const Duration(seconds: 1));
    await tester.pumpAndSettle();
    expect(find.textContaining('Resume Structure'), findsOneWidget);
  });

  testWidgets('guided setup personalises the feed', (tester) async {
    final news = FakeNews();
    await launch(tester, news);
    await passSplash(tester);
    await tester.tap(find.byTooltip('Settings'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Personalize Your Feed'));
    await tester.pumpAndSettle();
    for (final (choice, next) in [
      (null, "Let's Get Started"),
      ('Law', 'Next'),
      ('Data Science', 'Next'),
      ('Higher Studies', 'Complete Setup'),
    ]) {
      if (choice != null) {
        await tester.ensureVisible(find.text(choice));
        await tester.tap(find.text(choice));
        await tester.pumpAndSettle();
      }
      await tester.tap(find.text(next));
      await tester.pump(const Duration(milliseconds: 400));
    }
    await tester.pump(const Duration(seconds: 2));
    await tester.pumpAndSettle();
    expect(find.text('Higher Studies'), findsOneWidget);
    expect(news.queries.last, '("Law" OR "Data Science") AND students');
  });

  testWidgets('small screen with large text does not overflow', (tester) async {
    SharedPreferences.setMockInitialValues({
      'profile': '{"name":"Asha","branch":"Architecture","interests":["AI"]}',
    });
    await launch(tester, FakeNews());
    tester.view.physicalSize = const Size(960, 1700);
    tester.platformDispatcher.textScaleFactorTestValue = 1.6;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await passSplash(tester);
    await tester.tap(find.textContaining('part 1'));
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Back'));
    await tester.pumpAndSettle();
    for (final tab in ['Weekly Report', 'AI Assistant', 'Saved', 'Settings']) {
      await tester.tap(find.byTooltip(tab));
      await tester.pumpAndSettle();
    }
    await tester.ensureVisible(find.text('Interests'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Interests'));
    await tester.pumpAndSettle();
    expect(find.text('Edit Interests'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('tapping a story opens the full article', (tester) async {
    await launch(tester, FakeNews());
    await passSplash(tester);
    await tester.tap(find.textContaining('part 1'));
    await tester.pumpAndSettle();
    expect(find.byType(ArticleScreen), findsOneWidget);
    expect(
      find.text('Free courses help students learn skills.'),
      findsOneWidget,
    );
    expect(find.textContaining('the final lesson is free'), findsOneWidget);
    expect(find.textContaining('newsletter'), findsNothing);
    expect(find.text('View Original Article'), findsOneWidget);
    await tester.tap(find.byTooltip('Bookmark').first);
    await tester.tap(find.byTooltip('Back'));
    await tester.pumpAndSettle();
    expect(find.byType(ArticleScreen), findsNothing);
    expect(find.byTooltip('Remove bookmark'), findsOneWidget);
  });

  testWidgets('unreadable story shows the preview and links out', (
    tester,
  ) async {
    final news = FakeNews()
      ..page = articlePage(
        head: '<script>{"isAccessibleForFree": "False"}</script>',
      );
    await launch(tester, news);
    await passSplash(tester);
    await tester.tap(find.textContaining('part 1'));
    await tester.pumpAndSettle();
    expect(find.text('Opening lines of the story…'), findsOneWidget);
    expect(find.text('Read Full Story'), findsOneWidget);
  });

  testWidgets('swiping a saved story removes it, with undo', (tester) async {
    await launch(tester, FakeNews());
    await passSplash(tester);
    await tester.tap(find.byTooltip('Bookmark').first);
    await tester.tap(find.byTooltip('Saved'));
    await tester.pumpAndSettle();
    await tester.drag(find.byType(Dismissible), const Offset(-600, 0));
    await tester.pumpAndSettle();
    expect(find.text('No saved articles'), findsOneWidget);
    await tester.tap(find.text('Undo'));
    await tester.pumpAndSettle();
    expect(find.text('1 bookmarked'), findsOneWidget);
  });
}
