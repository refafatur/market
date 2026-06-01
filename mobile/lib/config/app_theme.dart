import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTheme {
  // Primary Colors - Light Theme
  static const Color primaryDark = Color(0xFF1E293B);
  static const Color primaryBg = Color(0xFFFAFAFA); // Light background
  static const Color cardBg = Color(0xFFFFFFFF); // White cards
  static const Color cardBgLight = Color(0xFFF8FAFC); // Very light gray
  static const Color surfaceBg = Color(0xFFF1F5F9); // Light surface

  // Accent Colors - Match web indigo theme
  static const Color accentPurple = Color(0xFF4F46E5); // Indigo-600
  static const Color accentIndigo = Color(0xFF4F46E5); // Web primary indigo
  static const Color accentBlue = Color(0xFF3B82F6);
  static const Color accentCyan = Color(0xFF06B6D4);
  static const Color accentGreen = Color(0xFF10B981);
  static const Color accentOrange = Color(0xFFF59E0B);
  static const Color accentRed = Color(0xFFEF4444);
  static const Color accentPink = Color(0xFFEC4899);

  // Text Colors - Light theme (dark text)
  static const Color textPrimary = Color(0xFF1E293B); // Dark text
  static const Color textSecondary = Color(0xFF64748B); // Medium gray
  static const Color textMuted = Color(0xFF94A3B8); // Light gray

  // Gradients - Updated with indigo colors
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [accentIndigo, Color(0xFF6366F1)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient cardGradient = LinearGradient(
    colors: [Color(0xFF21262D), Color(0xFF1C2128)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient splashGradient = LinearGradient(
    colors: [Color(0xFF0F172A), Color(0xFF1E293B), Color(0xFF312E81)],
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
  );

  // Light theme gradient for containers
  static const LinearGradient lightGradient = LinearGradient(
    colors: [Color(0xFFF8FAFC), Color(0xFFF1F5F9)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  // Border Radius
  static const double radiusSmall = 8.0;
  static const double radiusMedium = 12.0;
  static const double radiusLarge = 16.0;
  static const double radiusXL = 24.0;

  // Shadows - Light theme
  static List<BoxShadow> cardShadow = [
    BoxShadow(
      color: Colors.black.withOpacity(0.08),
      blurRadius: 8,
      offset: const Offset(0, 2),
    ),
  ];

  // Text Styles
  static TextStyle get headingLarge => GoogleFonts.poppins(
      fontSize: 28, fontWeight: FontWeight.w700, color: textPrimary);

  static TextStyle get headingMedium => GoogleFonts.poppins(
      fontSize: 22, fontWeight: FontWeight.w600, color: textPrimary);

  static TextStyle get headingSmall => GoogleFonts.poppins(
      fontSize: 18, fontWeight: FontWeight.w600, color: textPrimary);

  static TextStyle get bodyLarge => GoogleFonts.poppins(
      fontSize: 16, fontWeight: FontWeight.w400, color: textPrimary);

  static TextStyle get bodyMedium => GoogleFonts.poppins(
      fontSize: 14, fontWeight: FontWeight.w400, color: textSecondary);

  static TextStyle get bodySmall => GoogleFonts.poppins(
      fontSize: 12, fontWeight: FontWeight.w400, color: textMuted);

  static TextStyle get labelMedium => GoogleFonts.poppins(
      fontSize: 14, fontWeight: FontWeight.w500, color: textPrimary);

  static TextStyle get priceLarge => GoogleFonts.poppins(
      fontSize: 20, fontWeight: FontWeight.w700, color: accentGreen);

  static TextStyle get priceSmall => GoogleFonts.poppins(
      fontSize: 14, fontWeight: FontWeight.w600, color: accentGreen);

  // Input Decoration
  static InputDecoration inputDecoration(String label, {IconData? icon}) {
    return InputDecoration(
      labelText: label,
      labelStyle: GoogleFonts.poppins(color: textSecondary, fontSize: 14),
      prefixIcon:
          icon != null ? Icon(icon, color: textSecondary, size: 20) : null,
      filled: true,
      fillColor: cardBgLight,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusMedium),
        borderSide: const BorderSide(color: Color(0xFFE2E8F0), width: 1),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusMedium),
        borderSide: const BorderSide(color: accentIndigo, width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusMedium),
        borderSide: const BorderSide(color: accentRed, width: 1),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(radiusMedium),
        borderSide: const BorderSide(color: accentRed, width: 1.5),
      ),
      errorStyle: GoogleFonts.poppins(color: accentRed, fontSize: 12),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    );
  }

  // ThemeData
  static ThemeData get darkTheme {
    return ThemeData(
      brightness: Brightness.dark,
      scaffoldBackgroundColor: primaryBg,
      colorScheme: const ColorScheme.dark(
        primary: accentIndigo,
        secondary: accentIndigo,
        surface: cardBg,
        error: accentRed,
      ),
      textTheme: GoogleFonts.poppinsTextTheme(ThemeData.dark().textTheme),
      appBarTheme: AppBarTheme(
        backgroundColor: primaryDark,
        elevation: 0,
        titleTextStyle: GoogleFonts.poppins(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: textPrimary,
        ),
        iconTheme: const IconThemeData(color: textPrimary),
      ),
      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: Colors.white,
        selectedItemColor: accentIndigo,
        unselectedItemColor: const Color(0xFFCBD5E1),
        selectedLabelStyle:
            GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w600),
        unselectedLabelStyle: GoogleFonts.poppins(fontSize: 11),
        type: BottomNavigationBarType.fixed,
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: accentIndigo,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(radiusMedium),
          ),
          textStyle:
              GoogleFonts.poppins(fontSize: 16, fontWeight: FontWeight.w600),
          elevation: 0,
        ),
      ),
      cardTheme: CardTheme(
        color: cardBg,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radiusMedium),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: cardBg,
        contentTextStyle: GoogleFonts.poppins(color: textPrimary, fontSize: 14),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radiusSmall),
        ),
        behavior: SnackBarBehavior.floating,
      ),
    );
  }
}
