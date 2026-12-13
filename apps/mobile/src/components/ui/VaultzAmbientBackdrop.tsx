import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/context/ThemeContext";

export interface VaultzAmbientBackdropProps {
  variant?: "subtle" | "hero";
}

/**
 * Smooth native LinearGradient ambient emerald backdrop for mobile screens.
 * Eliminates stepped View bands and line clutter while softly framing the top viewport.
 */
export function VaultzAmbientBackdrop({
  variant = "subtle",
}: VaultzAmbientBackdropProps) {
  const { colors } = useTheme();
  const height = variant === "hero" ? 260 : 156;

  return (
    <View
      pointerEvents="none"
      style={[styles.container, { height }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <LinearGradient
        colors={colors.ambientBackdropGradient}
        locations={[0, 0.48, 1]}
        start={{ x: 0.25, y: 0 }}
        end={{ x: 0.75, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    zIndex: 0,
  },
});
