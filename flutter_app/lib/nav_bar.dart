import 'dart:math';

import 'package:flutter/material.dart';

import 'theme.dart';

enum NavIcon { home, report, assistant, saved, settings }

/// [flex] shares the width by label length so long labels stay full size.
const _items = [
  (label: 'Home', icon: NavIcon.home, flex: 10),
  (label: 'Weekly Report', icon: NavIcon.report, flex: 14),
  (label: 'AI Assistant', icon: NavIcon.assistant, flex: 13),
  (label: 'Saved', icon: NavIcon.saved, flex: 10),
  (label: 'Settings', icon: NavIcon.settings, flex: 10),
];

/// Floating white pill with illustrated icons.
class AppNavBar extends StatelessWidget {
  const AppNavBar({super.key, required this.index, required this.onSelect});

  final int index;
  final ValueChanged<int> onSelect;

  @override
  Widget build(BuildContext context) => SafeArea(
    top: false,
    minimum: const EdgeInsets.only(bottom: 10),
    child: Container(
      margin: const EdgeInsets.fromLTRB(10, 6, 10, 0),
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border.all(color: const Color(0xFFD6E8F7), width: 1.5),
        borderRadius: BorderRadius.circular(32),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF1A3C6E).withValues(alpha: 0.10),
            offset: const Offset(0, 4),
            blurRadius: 16,
          ),
        ],
      ),
      child: Row(
        children: [
          for (final (i, item) in _items.indexed)
            Expanded(
              flex: item.flex,
              child: _NavButton(
                label: item.label,
                icon: item.icon,
                selected: i == index,
                onTap: () => onSelect(i),
              ),
            ),
        ],
      ),
    ),
  );
}

class _NavButton extends StatelessWidget {
  const _NavButton({
    required this.label,
    required this.icon,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final NavIcon icon;
  final bool selected;
  final VoidCallback onTap;

  static const _duration = Duration(milliseconds: 200);

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: selected,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          AnimatedContainer(
            duration: _duration,
            width: 54,
            height: 38,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: selected
                  ? const Color(0xFFE3ECF8)
                  : const Color(0x00E3ECF8),
              borderRadius: BorderRadius.circular(16),
            ),
            child: AnimatedOpacity(
              duration: _duration,
              opacity: selected ? 1 : 0.5,
              child: CustomPaint(
                size: const Size.square(32),
                painter: _NavIconPainter(icon),
              ),
            ),
          ),
          const SizedBox(height: 5),
          FittedBox(
            fit: BoxFit.scaleDown,
            child: Text(
              label,
              maxLines: 1,
              textScaler: MediaQuery.textScalerOf(context)
                  .clamp(maxScaleFactor: 1.2),
              style: ts(
                11.5,
                weight: selected ? bold : medium,
                color: selected
                    ? const Color(0xFF1B6FC2)
                    : const Color(0xFF546E7A),
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

const _ink = Color(0xFF14134F);
const _white = Color(0xFFFFFFFF);
const _lilac = Color(0xFFD5DBFB);
const _periwinkle = Color(0xFF9DB2F5);
const _violet = Color(0xFFB79BF0);
const _indigo = Color(0xFF6A5BE8);
const _pink = Color(0xFFF7758F);
const _rose = Color(0xFFD9558A);
const _yellow = Color(0xFFFFCB57);
const _orange = Color(0xFFFFA53D);
const _teal = Color(0xFF4DBFC6);

/// Draws each icon on a 48x48 grid: flat two-tone fills, then a dark outline.
class _NavIconPainter extends CustomPainter {
  const _NavIconPainter(this.icon);
  final NavIcon icon;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 48);
    switch (icon) {
      case NavIcon.home:
        _home(canvas);
      case NavIcon.report:
        _report(canvas);
      case NavIcon.assistant:
        _assistant(canvas);
      case NavIcon.saved:
        _saved(canvas);
      case NavIcon.settings:
        _settings(canvas);
    }
  }

  static Paint _fill(Color color) => Paint()..color = color;

  static Paint _line(Color color, [double width = 2]) => Paint()
    ..color = color
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = StrokeCap.round
    ..strokeJoin = StrokeJoin.round;

  static Path _poly(List<(double, double)> points) =>
      Path()..addPolygon([for (final (x, y) in points) Offset(x, y)], true);

  static Path _round(double l, double t, double r, double b, double radius) =>
      Path()..addRRect(RRect.fromLTRBR(l, t, r, b, Radius.circular(radius)));

  /// Fills [shape], tints the part left of [split] with [shade], outlines it.
  static void _twoTone(
    Canvas canvas,
    Path shape,
    Color color,
    Color shade,
    double split,
  ) {
    canvas
      ..drawPath(shape, _fill(color))
      ..save()
      ..clipPath(shape)
      ..drawRect(Rect.fromLTRB(0, 0, split, 48), _fill(shade))
      ..restore()
      ..drawPath(shape, _line(_ink));
  }

  void _home(Canvas canvas) {
    _twoTone(
      canvas,
      _poly([(8, 20), (24, 8), (40, 20), (40, 45), (8, 45)]),
      _white,
      _lilac,
      19,
    );
    _twoTone(canvas, _round(18.5, 28, 30.5, 45, 1), _violet, _indigo, 23);
    _twoTone(
      canvas,
      _poly([(33, 6), (39, 6), (39, 17), (33, 13)]),
      _pink,
      _pink,
      0,
    );
    _twoTone(
      canvas,
      _poly([
        (24, 3),
        (45, 19),
        (45, 23),
        (42, 25),
        (24, 11.5),
        (6, 25),
        (3, 23),
        (3, 19),
      ]),
      _pink,
      _rose,
      14,
    );
  }

  void _report(Canvas canvas) {
    _twoTone(canvas, _round(6, 3, 34, 40, 2), _periwinkle, _periwinkle, 0);
    _twoTone(
      canvas,
      _poly([(12, 8), (41, 8), (41, 37), (33, 45), (12, 45)]),
      _white,
      _lilac,
      19,
    );
    _twoTone(
      canvas,
      _poly([(41, 37), (33, 37), (33, 45)]),
      _periwinkle,
      _periwinkle,
      0,
    );
    canvas
      ..drawLine(const Offset(17, 14), const Offset(27, 14), _line(_rose, 2.4))
      ..drawRect(const Rect.fromLTRB(17, 28, 21, 37), _fill(_teal))
      ..drawRect(const Rect.fromLTRB(23, 23, 27, 37), _fill(_orange))
      ..drawRect(const Rect.fromLTRB(29, 18, 33, 34), _fill(_pink));
  }

  void _assistant(Canvas canvas) {
    canvas.drawLine(const Offset(22, 9), const Offset(22, 15), _line(_ink));
    _twoTone(
      canvas,
      Path()..addOval(const Rect.fromLTRB(18.5, 3, 25.5, 10)),
      _yellow,
      _orange,
      21,
    );
    _twoTone(canvas, _round(2, 23, 9, 34, 3), _teal, _teal, 0);
    _twoTone(canvas, _round(35, 23, 42, 34, 3), _teal, _teal, 0);
    _twoTone(canvas, _round(6, 15, 38, 42, 9), _white, _lilac, 15);
    _twoTone(canvas, _round(11, 21, 33, 33, 6), _violet, _indigo, 18);
    canvas
      ..drawCircle(const Offset(17.5, 27), 2.3, _fill(_white))
      ..drawCircle(const Offset(26.5, 27), 2.3, _fill(_white))
      ..drawLine(const Offset(19, 37.5), const Offset(25, 37.5), _line(_rose));
    // Sparkle.
    const c = Offset(39, 11);
    final star = Path()..moveTo(c.dx, c.dy - 8);
    for (final (x, y) in [(7.0, 0.0), (0.0, 8.0), (-7.0, 0.0), (0.0, -8.0)]) {
      star.quadraticBezierTo(c.dx, c.dy, c.dx + x, c.dy + y);
    }
    _twoTone(canvas, star..close(), _yellow, _yellow, 0);
  }

  void _saved(Canvas canvas) {
    _twoTone(
      canvas,
      Path()
        ..moveTo(10, 45)
        ..lineTo(10, 7)
        ..quadraticBezierTo(10, 3, 14, 3)
        ..lineTo(34, 3)
        ..quadraticBezierTo(38, 3, 38, 7)
        ..lineTo(38, 45)
        ..lineTo(24, 34.5)
        ..close(),
      _yellow,
      _orange,
      18,
    );
    final star = Path();
    for (var i = 0; i < 10; i++) {
      final radius = i.isEven ? 7.5 : 3.4;
      final angle = -pi / 2 + i * pi / 5;
      final x = 24 + radius * cos(angle), y = 18 + radius * sin(angle);
      i == 0 ? star.moveTo(x, y) : star.lineTo(x, y);
    }
    star.close();
    canvas
      ..drawPath(star, _fill(_white))
      ..drawPath(star, _line(_white, 1.2));
  }

  void _settings(Canvas canvas) {
    const teeth = 8;
    const step = 2 * pi / teeth;
    final gear = Path();
    for (var i = 0; i < teeth; i++) {
      for (final (offset, radius) in [
        (-0.30, 15.5),
        (-0.19, 21.0),
        (0.19, 21.0),
        (0.30, 15.5),
      ]) {
        final angle = (i + offset) * step - pi / 2;
        final x = 24 + radius * cos(angle), y = 24 + radius * sin(angle);
        i == 0 && offset == -0.30 ? gear.moveTo(x, y) : gear.lineTo(x, y);
      }
    }
    _twoTone(canvas, gear..close(), _periwinkle, _indigo, 17);
    _twoTone(
      canvas,
      Path()..addOval(const Rect.fromLTRB(16.5, 16.5, 31.5, 31.5)),
      _yellow,
      _orange,
      21,
    );
  }

  @override
  bool shouldRepaint(_NavIconPainter old) => old.icon != icon;
}
