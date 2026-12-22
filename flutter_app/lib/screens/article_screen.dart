import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import '../article_widgets.dart';
import '../ionicons.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// Opens [url] in an in-app browser tab, with a message if that fails.
Future<void> openLink(BuildContext context, String url) async {
  final messenger = ScaffoldMessenger.of(context);
  var opened = false;
  try {
    opened = await launchUrl(Uri.parse(url), mode: LaunchMode.inAppBrowserView);
  } catch (error) {
    debugPrint('Could not open $url: $error');
  }
  if (!opened) {
    messenger.showSnackBar(
      const SnackBar(content: Text("Couldn't open this link")),
    );
  }
}

class ArticleScreen extends StatefulWidget {
  const ArticleScreen({
    super.key,
    required this.article,
    required this.heroTag,
  });

  final Article article;
  final String heroTag;

  @override
  State<ArticleScreen> createState() => _ArticleScreenState();
}

class _ArticleScreenState extends State<ArticleScreen> {
  final _scroll = ScrollController();
  final _progress = ValueNotifier<double>(0);

  /// Null while loading; empty when the publisher's page can't be read.
  List<String>? _body;

  Article get _article => widget.article;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      final max = _scroll.position.maxScrollExtent;
      _progress.value = max <= 0 ? 0 : (_scroll.offset / max).clamp(0, 1);
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  Future<void> _load() async {
    final body = await StoreScope.of(context).loadBody(_article);
    if (mounted) setState(() => _body = body);
  }

  @override
  void dispose() {
    _scroll.dispose();
    _progress.dispose();
    super.dispose();
  }

  void _share() => SharePlus.instance.share(
    ShareParams(
      text: '${_article.title}\n${_article.sourceUrl}',
      subject: _article.title,
    ),
  );

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Colors.white,
    body: Stack(
      children: [
        CustomScrollView(
          controller: _scroll,
          slivers: [
            _appBar(),
            SliverToBoxAdapter(child: _content()),
            SliverToBoxAdapter(child: _related()),
          ],
        ),
        Positioned(
          top: 0,
          left: 0,
          right: 0,
          child: SafeArea(
            bottom: false,
            child: ExcludeSemantics(
              child: ValueListenableBuilder(
                valueListenable: _progress,
                builder: (_, value, _) => LinearProgressIndicator(
                  value: value,
                  minHeight: 3,
                  backgroundColor: Colors.transparent,
                ),
              ),
            ),
          ),
        ),
      ],
    ),
  );

  Widget _appBar() => SliverAppBar(
    pinned: true,
    expandedHeight: 300,
    toolbarHeight: 60,
    leadingWidth: 68,
    backgroundColor: Colors.white,
    surfaceTintColor: Colors.transparent,
    leading: Center(
      child: _RoundButton(
        child: IconButton(
          tooltip: 'Back',
          onPressed: () => Navigator.pop(context),
          icon: const Icon(Ionicons.arrowBack, size: 20),
        ),
      ),
    ),
    actions: [
      _RoundButton(child: BookmarkButton(_article, color: AppColors.text)),
      const SizedBox(width: 10),
      _RoundButton(
        child: IconButton(
          tooltip: 'Share',
          onPressed: _share,
          icon: const Icon(Ionicons.shareSocialOutline, size: 20),
        ),
      ),
      const SizedBox(width: 14),
    ],
    flexibleSpace: FlexibleSpaceBar(
      background: Hero(
        tag: widget.heroTag,
        child: ArticleImage(_article, iconSize: 64),
      ),
    ),
    // Rounded sheet edge over the photo.
    bottom: PreferredSize(
      preferredSize: const Size.fromHeight(22),
      child: Container(
        height: 23,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
      ),
    ),
  );

  Widget _content() {
    final body = _body;
    final color = categoryColor(_article.category);
    final words = body == null
        ? 0
        : body.fold(0, (sum, p) => sum + p.split(' ').length);
    return Padding(
      padding: const EdgeInsets.fromLTRB(22, 4, 22, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Pill(
            _article.category,
            color: color,
            background: color.withValues(alpha: 0.09),
          ),
          const SizedBox(height: 14),
          Text(
            _article.title,
            style: ts(26, weight: bold, line: 33, spacing: -0.4),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              CircleAvatar(
                radius: 18,
                backgroundColor: AppColors.primarySoft,
                child: Text(
                  _article.source.isEmpty
                      ? 'N'
                      : _article.source.characters.first.toUpperCase(),
                  textScaler: TextScaler.noScaling,
                  style: ts(15, weight: bold, color: AppColors.primary),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(_article.source, style: ts(14, weight: semiBold)),
                    Text(
                      [
                        timeAgo(_article.publishedAt),
                        if (words > 0) '${(words / 200).ceil()} min read',
                      ].where((part) => part.isNotEmpty).join('  ·  '),
                      style: ts(12, color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Text(_article.description, style: ts(17, weight: medium, line: 26)),
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 20),
            child: Divider(height: 1, color: AppColors.divider),
          ),
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 300),
            layoutBuilder: (current, previous) => Stack(
              alignment: Alignment.topLeft,
              children: [...previous, ?current],
            ),
            child: body == null
                ? const _LoadingLines()
                : _BodyText(
                    paragraphs: body.isNotEmpty
                        ? body
                        : [if (_article.preview.isNotEmpty) _article.preview],
                  ),
          ),
          if (body != null && body.isEmpty)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text(
                "The full story can't be shown here. Read it on "
                "${_article.source}'s site.",
                style: ts(14, color: AppColors.textSecondary, line: 20),
              ),
            ),
          const SizedBox(height: 4),
          PrimaryButton(
            label: body != null && body.isEmpty
                ? 'Read Full Story'
                : 'View Original Article',
            icon: Ionicons.openOutline,
            onTap: () => openLink(context, _article.sourceUrl),
          ),
        ],
      ),
    );
  }

  Widget _related() {
    final more = [
      for (final a
          in StoreScope.of(context).mainFeed?.articles ?? const <Article>[])
        if (a.id != _article.id) a,
    ].take(3).toList();
    if (more.isEmpty) return const SizedBox.shrink();
    return Container(
      color: AppColors.background,
      padding: EdgeInsets.only(
        top: 24,
        bottom: MediaQuery.paddingOf(context).bottom + 20,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(22, 0, 22, 8),
            child: Text('More for You', style: ts(20, weight: bold)),
          ),
          for (final article in more)
            ArticleTile(article: article, origin: 'more ${widget.heroTag}'),
        ],
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  const _RoundButton({required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) => Container(
    width: 42,
    height: 42,
    decoration: BoxDecoration(
      color: Colors.white.withValues(alpha: 0.94),
      shape: BoxShape.circle,
      boxShadow: shadowSmall,
    ),
    child: child,
  );
}

class _BodyText extends StatelessWidget {
  const _BodyText({required this.paragraphs});
  final List<String> paragraphs;

  @override
  Widget build(BuildContext context) => SelectionArea(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final paragraph in paragraphs)
          Padding(
            padding: const EdgeInsets.only(bottom: 18),
            child: Text(
              paragraph,
              style: ts(16.5, line: 28, color: const Color(0xFF33364A)),
            ),
          ),
      ],
    ),
  );
}

class _LoadingLines extends StatelessWidget {
  const _LoadingLines();

  @override
  Widget build(BuildContext context) => Shimmer(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final width in const [1.0, 0.94, 0.98, 0.6, 1.0, 0.9, 0.7])
          SkeletonBar(widthFactor: width, height: 14),
        const SizedBox(height: 16),
      ],
    ),
  );
}
