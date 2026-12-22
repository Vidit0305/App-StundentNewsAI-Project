import 'package:flutter/material.dart';

abstract final class AppColors {
  static const primary = Color(0xFF1A73E8);
  static const primaryDark = Color(0xFF1557B0);
  static const primaryLight = Color(0xFF4A9AF5);
  static const primarySoft = Color(0xFFE8F0FE);
  static const background = Color(0xFFF5F7FA);
  static const text = Color(0xFF1A1A2E);
  static const textSecondary = Color(0xFF5F6368);
  static const textLight = Color(0xFF9AA0A6);
  static const border = Color(0xFFE0E0E0);
  static const borderLight = Color(0xFFF0F0F0);
  static const divider = Color(0xFFEEEEEE);
  static const inputBorder = Color(0xFFD1D5DB);
  static const success = Color(0xFF34A853);
  static const error = Color(0xFFEA4335);
  static const errorSoft = Color(0xFFFEE2E2);
  static const amber = Color(0xFFD97706);
  static const amberSoft = Color(0xFFFEF3C7);
  static const skeleton = Color(0xFFE8ECF0);
}

const screenPadding = 20.0;

const _black = Color(0xFF000000);
final shadowSmall = [
  BoxShadow(
    color: _black.withValues(alpha: 0.06),
    offset: const Offset(0, 1),
    blurRadius: 4,
  ),
];
final shadowMedium = [
  BoxShadow(
    color: _black.withValues(alpha: 0.08),
    offset: const Offset(0, 2),
    blurRadius: 10,
  ),
];

/// Text style; [line] is the absolute line height in logical pixels.
TextStyle ts(
  double size, {
  FontWeight weight = FontWeight.w400,
  Color color = AppColors.text,
  double? line,
  double? spacing,
}) => TextStyle(
  fontSize: size,
  fontWeight: weight,
  color: color,
  height: line == null ? null : line / size,
  letterSpacing: spacing ?? 0,
);

const medium = FontWeight.w500;
const semiBold = FontWeight.w600;
const bold = FontWeight.w700;

const primaryGradient = LinearGradient(
  colors: [AppColors.primary, AppColors.primaryDark],
);
const logoGradient = LinearGradient(
  begin: Alignment.topLeft,
  end: Alignment.bottomRight,
  colors: [AppColors.primary, AppColors.primaryLight],
);

final appTheme = ThemeData(
  colorScheme: ColorScheme.fromSeed(
    seedColor: AppColors.primary,
    primary: AppColors.primary,
    surface: Colors.white,
  ),
  scaffoldBackgroundColor: AppColors.background,
  snackBarTheme: SnackBarThemeData(
    behavior: SnackBarBehavior.floating,
    backgroundColor: AppColors.text,
    actionTextColor: AppColors.primaryLight,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
  ),
);

Color categoryColor(String category) => switch (category) {
  'Technology' => const Color(0xFF1A73E8),
  'AI' => const Color(0xFF7C3AED),
  'Internships' => const Color(0xFF059669),
  'Startups' => const Color(0xFFEA580C),
  'Exams' => const Color(0xFFDC2626),
  'Finance' => const Color(0xFF0891B2),
  'Career' => const Color(0xFF4338CA),
  'Education' => const Color(0xFF2563EB),
  'General' => const Color(0xFF6B7280),
  _ => AppColors.primary,
};
