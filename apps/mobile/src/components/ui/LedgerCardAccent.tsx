import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";

/**
 * Smooth multi-layered diagonal emerald-to-teal surface gradient for flagship mobile cards.
 * Zero top-border highlight line so card borders stay completely uniform and clean.
 */
export function LedgerCardAccent() {
  const { colors } = useTheme();

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LinearGradient
        colors={colors.cardSheenGradient}
        locations={[0, 0.52, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <LinearGradient
        colors={colors.cardGlowGradient}
        locations={[0, 0.45, 1]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.15, y: 0.95 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
