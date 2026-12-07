package com.milomath.grade6.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.core.view.WindowCompat

@Immutable
data class MiloPalette(
    val isDark: Boolean,
    // Core 3D Brand Accents
    val cobalt: Color = Color(0xFF2563EB),
    val cobaltLip: Color = Color(0xFF1D4ED8),
    val cobaltSoft: Color,
    val cobaltText: Color,
    val emerald: Color = Color(0xFF10B981),
    val emeraldLip: Color = Color(0xFF059669),
    val emeraldSoft: Color,
    val emeraldText: Color,
    val amber: Color = Color(0xFFF59E0B),
    val amberLip: Color = Color(0xFFD97706),
    val amberSoft: Color,
    val amberText: Color,
    val coral: Color = Color(0xFFEF4444),
    val coralLip: Color = Color(0xFFDC2626),
    val coralSoft: Color,
    val coralText: Color,
    val purple: Color = Color(0xFF8B5CF6),
    val purpleLip: Color = Color(0xFF6D28D9),
    val purpleSoft: Color,
    val purpleText: Color,
    val iceCyan: Color = Color(0xFF06B6D4),
    val iceCyanLip: Color = Color(0xFF0891B2),
    val iceCyanSoft: Color,
    val teal: Color = Color(0xFF14B8A6),
    val tealLip: Color = Color(0xFF0F766E),
    val foxOrange: Color = Color(0xFFF97316),
    val foxCream: Color = Color(0xFFFFFBEB),
    // Surfaces & Borders
    val background: Color,
    val cardSurface: Color,
    val subtleSurface: Color,
    val cardBorder: Color,
    val cardLip: Color,
    val gridLine: Color,
    val axisLine: Color,
    // Navigation High-Contrast Tokens
    val navSelectedText: Color,
    val navSelectedBg: Color,
    val navUnselected: Color,
    // Text
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color
)

val LightMiloPalette = MiloPalette(
    isDark = false,
    cobaltSoft = Color(0xFFDBEAFE),
    cobaltText = Color(0xFF1D4ED8),
    emeraldSoft = Color(0xFFD1FAE5),
    emeraldText = Color(0xFF047857),
    amberSoft = Color(0xFFFEF3C7),
    amberText = Color(0xFFB45309),
    coralSoft = Color(0xFFFEE2E2),
    coralText = Color(0xFFB91C1C),
    purpleSoft = Color(0xFFEDE9FE),
    purpleText = Color(0xFF6D28D9),
    iceCyanSoft = Color(0xFFCFFAFE),
    background = Color(0xFFF6F8FC),
    cardSurface = Color(0xFFFFFFFF),
    subtleSurface = Color(0xFFEEF2F8),
    cardBorder = Color(0xFFE2E8F0),
    cardLip = Color(0xFFCBD5E1),
    gridLine = Color(0xFFE2E8F0),
    axisLine = Color(0xFF334155),
    navSelectedText = Color(0xFF1D4ED8),
    navSelectedBg = Color(0xFFDBEAFE),
    navUnselected = Color(0xFF64748B),
    textPrimary = Color(0xFF0F172A),
    textSecondary = Color(0xFF475569),
    textMuted = Color(0xFF64748B)
)

val DarkMiloPalette = MiloPalette(
    isDark = true,
    cobaltSoft = Color(0xFF132247),
    cobaltText = Color(0xFF60A5FA),
    emeraldSoft = Color(0xFF063D30),
    emeraldText = Color(0xFF6EE7B7),
    amberSoft = Color(0xFF3A1A04),
    amberText = Color(0xFFFCD34D),
    coralSoft = Color(0xFF3E0A0C),
    coralText = Color(0xFFFCA5A5),
    purpleSoft = Color(0xFF271054),
    purpleText = Color(0xFFC4B5FD),
    iceCyanSoft = Color(0xFF082E3E),
    background = Color(0xFF070B14),
    cardSurface = Color(0xFF101726),
    subtleSurface = Color(0xFF182236),
    cardBorder = Color(0xFF24314A),
    cardLip = Color(0xFF04070D),
    gridLine = Color(0xFF24314A),
    axisLine = Color(0xFFCBD5E1),
    navSelectedText = Color(0xFF38BDF8),
    navSelectedBg = Color(0xFF162C4E),
    navUnselected = Color(0xFF94A3B8),
    textPrimary = Color(0xFFF8FAFC),
    textSecondary = Color(0xFFCBD5E1),
    textMuted = Color(0xFF94A3B8)
)

val LocalMiloPalette = staticCompositionLocalOf { LightMiloPalette }

private val LightColorScheme = lightColorScheme(
    primary = Color(0xFF2563EB),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDBEAFE),
    onPrimaryContainer = Color(0xFF1E3A8A),
    secondary = Color(0xFF10B981),
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD1FAE5),
    onSecondaryContainer = Color(0xFF065F46),
    tertiary = Color(0xFFF59E0B),
    onTertiary = Color(0xFF0F172A),
    tertiaryContainer = Color(0xFFFEF3C7),
    onTertiaryContainer = Color(0xFF78350F),
    error = Color(0xFFEF4444),
    onError = Color.White,
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF7F1D1D),
    background = Color(0xFFF8FAFC),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFFCBD5E1)
)

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF3B82F6),
    onPrimary = Color.White,
    primaryContainer = Color(0xFF1E3A8A),
    onPrimaryContainer = Color(0xFFDBEAFE),
    secondary = Color(0xFF10B981),
    onSecondary = Color(0xFF052E16),
    secondaryContainer = Color(0xFF064E3B),
    onSecondaryContainer = Color(0xFFD1FAE5),
    tertiary = Color(0xFFF59E0B),
    onTertiary = Color(0xFF0F172A),
    tertiaryContainer = Color(0xFF78350F),
    onTertiaryContainer = Color(0xFFFEF3C7),
    error = Color(0xFFEF4444),
    onError = Color.White,
    errorContainer = Color(0xFF7F1D1D),
    onErrorContainer = Color(0xFFFEE2E2),
    background = Color(0xFF070B14),
    onBackground = Color(0xFFF8FAFC),
    surface = Color(0xFF101726),
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = Color(0xFF182236),
    onSurfaceVariant = Color(0xFFCBD5E1),
    outline = Color(0xFF24314A)
)

val MiloTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 30.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.5).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.3).sp
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 26.sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 18.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 19.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 16.sp,
        lineHeight = 23.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 17.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        letterSpacing = 0.2.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = 0.25.sp
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.35.sp
    )
)

object MiloTheme {
    val colors: MiloPalette
        @Composable
        get() = LocalMiloPalette.current
}

fun darkenLipColor(base: Color, factor: Float = 0.76f): Color {
    return Color(
        red = (base.red * factor).coerceIn(0f, 1f),
        green = (base.green * factor).coerceIn(0f, 1f),
        blue = (base.blue * factor).coerceIn(0f, 1f),
        alpha = base.alpha
    )
}

@Composable
fun MiloMathTheme(
    darkThemePref: Boolean? = null,
    content: @Composable () -> Unit
) {
    val useDark = darkThemePref ?: isSystemInDarkTheme()
    val miloPalette = if (useDark) DarkMiloPalette else LightMiloPalette
    val colorScheme = if (useDark) DarkColorScheme else LightColorScheme

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val activity = view.context as? Activity
            if (activity != null) {
                val window = activity.window
                window.statusBarColor = android.graphics.Color.TRANSPARENT
                window.navigationBarColor = android.graphics.Color.TRANSPARENT
                val controller = WindowCompat.getInsetsController(window, view)
                controller.isAppearanceLightStatusBars = !useDark
                controller.isAppearanceLightNavigationBars = !useDark
            }
        }
    }

    CompositionLocalProvider(LocalMiloPalette provides miloPalette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = MiloTypography,
            content = content
        )
    }
}
