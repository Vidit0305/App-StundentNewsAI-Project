import 'dart:async';

import 'package:flutter/material.dart';

import '../ionicons.dart';
import '../theme.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key, required this.onFinish});
  final VoidCallback onFinish;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1200),
  )..forward();
  late final Timer _timer;

  Animation<double> _phase(double begin, double end, [Curve? curve]) =>
      CurvedAnimation(
        parent: _controller,
        curve: Interval(begin, end, curve: curve ?? Curves.easeOut),
      );

  late final _logo = _phase(0, 0.67);
  late final _scale = Tween(
    begin: 0.8,
    end: 1.0,
  ).animate(_phase(0, 0.67, Curves.easeOutBack));
  late final _tagline = _phase(0.42, 0.92);
  late final _spinner = _phase(0.67, 1);

  @override
  void initState() {
    super.initState();
    _timer = Timer(const Duration(milliseconds: 2500), widget.onFinish);
  }

  @override
  void dispose() {
    _timer.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Material(
    child: DecoratedBox(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFFFFFFF), Color(0xFFEBF3FF), Color(0xFFD6E8FF)],
        ),
      ),
      child: SizedBox.expand(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            FadeTransition(
              opacity: _logo,
              child: ScaleTransition(
                scale: _scale,
                child: Column(
                  children: [
                    Container(
                      width: 80,
                      height: 80,
                      decoration: BoxDecoration(
                        gradient: logoGradient,
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Icon(
                        Ionicons.newspaper,
                        size: 40,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 20),
                    Text(
                      'StudentAI News',
                      textAlign: TextAlign.center,
                      style: ts(32, weight: bold, spacing: 0.5),
                    ),
                    const SizedBox(height: 8),
                    FadeTransition(
                      opacity: _tagline,
                      child: Text(
                        'Your Personalized AI News Platform',
                        textAlign: TextAlign.center,
                        style: ts(
                          14,
                          color: AppColors.textSecondary,
                          spacing: 0.3,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 48),
            FadeTransition(
              opacity: _spinner,
              child: const CircularProgressIndicator(strokeWidth: 3),
            ),
          ],
        ),
      ),
    ),
  );
}
