package com.kothon.sip.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import com.kothon.sip.domain.model.AccentPreset

@Composable
fun KothonTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    accentPreset: AccentPreset = AccentPreset.ELECTRIC_CYAN,
    content: @Composable () -> Unit
) {
    val primaryAccent = Color(accentPreset.primaryHex)
    val secondaryAccent = Color(accentPreset.secondaryHex)

    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = primaryAccent,
            onPrimary = KothonPrimaryBackground,
            primaryContainer = Color(0xFF143154),
            onPrimaryContainer = Color(0xFFD9F7FF),
            secondary = secondaryAccent,
            onSecondary = Color.White,
            secondaryContainer = Color(0xFF162A4C),
            onSecondaryContainer = KothonPremiumSilver,
            tertiary = KothonRoyalViolet,
            onTertiary = Color.White,
            background = KothonPrimaryBackground,
            onBackground = Color.White,
            surface = KothonSecondaryBackground,
            onSurface = Color.White,
            surfaceVariant = KothonCardDark,
            onSurfaceVariant = KothonPremiumSilver,
            surfaceContainer = KothonCardDark,
            surfaceContainerHigh = Color(0xFF192E52),
            outline = KothonOutlineDark,
            error = KothonError,
            onError = Color.White
        )
    } else {
        lightColorScheme(
            primary = KothonElectricBlue,
            onPrimary = Color.White,
            primaryContainer = Color(0xFFDCEBFF),
            onPrimaryContainer = Color(0xFF081426),
            secondary = KothonRoyalViolet,
            onSecondary = Color.White,
            secondaryContainer = Color(0xFFEBE6FF),
            onSecondaryContainer = Color(0xFF211066),
            tertiary = KothonAccentGold,
            onTertiary = Color(0xFF261C06),
            background = KothonLightBackground,
            onBackground = KothonLightTextPrimary,
            surface = KothonLightSurface,
            onSurface = KothonLightTextPrimary,
            surfaceVariant = KothonLightSurfaceVariant,
            onSurfaceVariant = KothonLightTextSecondary,
            surfaceContainer = KothonLightSurface,
            surfaceContainerHigh = KothonLightSurfaceVariant,
            outline = KothonLightOutline,
            error = KothonError,
            onError = Color.White
        )
    }

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = !darkTheme
            WindowCompat.getInsetsController(window, view).isAppearanceLightNavigationBars = !darkTheme
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = KothonTypography,
        content = content
    )
}
