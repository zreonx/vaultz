import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@/context/ThemeContext";

/**
 * Architectural top-edge specular highlight and whisper-soft horizon sheen for flagship mobile cards.
 * Pure React Native Views (zero external dependencies) matching Web LedgerCardFragment.
 */
export function LedgerCardAccent() {
  const { colors, isDark } = useTheme();

  const emerald = (alpha: number) =>
    isDark
      ? `rgba(56, 184, 142, ${alpha})`
      : `rgba(29, 122, 92, ${alpha})`;

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Ultra-gentle full-width top-horizon fade bands */}
      <View
        style={[
          styles.topGlowOuter,
          {
            backgroundColor: emerald(isDark ? 0.045 : 0.025),
          },
        ]}
      />
      <View
        style={[
          styles.topGlowInner,
          {
            backgroundColor: emerald(isDark ? 0.04 : 0.02),
          },
        ]}
      />

      {/* Full-width subtle top rim specular highlight */}
      <View
        style={[
          styles.topRim,
          {
            backgroundColor: colors.accent,
            opacity: isDark ? 0.55 : 0.42,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topGlowOuter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 44,
  },
  topGlowInner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 18,
  },
  topRim: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    borderRadius: 1,
  },
});
