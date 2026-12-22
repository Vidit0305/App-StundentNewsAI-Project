import 'package:html/dom.dart';
import 'package:html/parser.dart' as html;

const _noise =
    'script,style,noscript,nav,footer,aside,header,form,button,figure,'
    'figcaption,iframe,svg,template,[hidden],[aria-hidden="true"]';

final _paywall = RegExp(
  r'"isAccessibleForFree"\s*:\s*"?false',
  caseSensitive: false,
);
final _boilerplate = RegExp(
  r'^(also read|read (more|also|next)|advertisement|subscribe|sign (up|in)|'
  r'log ?in|follow us|share this|copyright|©|all rights reserved|click here|'
  r'related|recommended|download (the|our)|join (our|us)|get the latest)|'
  r'\b(newsletter|cookies?|privacy policy|terms of (use|service)|'
  r'subscribe (now|today)|already a subscriber|javascript)\b',
  caseSensitive: false,
);
final _space = RegExp(r'\s+');

String _text(Element e) => e.text.replaceAll(_space, ' ').trim();

/// The readable paragraphs of a news page, or an empty list if the story
/// can't be found with confidence. Pages marked as paywalled are not read.
List<String> extractParagraphs(({String page, String title}) input) {
  if (_paywall.hasMatch(input.page)) return const [];
  final document = html.parse(input.page);
  for (final e in document.querySelectorAll(_noise)) {
    e.remove();
  }

  // The story is wherever most paragraph text sits. Grandparents get half
  // credit because some sites wrap each paragraph in its own element.
  final scores = <Element, double>{};
  for (final p in document.querySelectorAll('p')) {
    final length = _isProse(p) ? _text(p).length : 0;
    final parent = p.parent;
    if (length == 0 || parent == null) continue;
    scores[parent] = (scores[parent] ?? 0) + length;
    final grandparent = parent.parent;
    if (grandparent != null) {
      scores[grandparent] = (scores[grandparent] ?? 0) + length / 2;
    }
  }
  if (scores.isEmpty) return const [];
  final story = scores.entries.reduce((a, b) => b.value > a.value ? b : a).key;

  final seen = <String>{};
  final paragraphs = [
    for (final p in story.querySelectorAll('p'))
      if (_isProse(p) && seen.add(_text(p))) _text(p),
  ];
  final body = paragraphs.join(' ').toLowerCase();
  final keywords = input.title
      .toLowerCase()
      .split(RegExp(r'[^\p{L}\p{N}]+', unicode: true))
      .where((word) => word.length > 4);
  final onTopic = keywords.isEmpty || keywords.any(body.contains);
  return body.length >= 400 && onTopic ? paragraphs : const [];
}

bool _isProse(Element p) {
  final text = _text(p);
  if (text.length < 40) return false;
  if (text.length < 220 && _boilerplate.hasMatch(text)) return false;
  final linked = p
      .querySelectorAll('a')
      .fold(0, (sum, a) => sum + _text(a).length);
  return linked < text.length * 0.6;
}
