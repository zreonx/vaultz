import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useTheme } from "@/context/ThemeContext";

export interface VaultzAmbientBackdropProps {
  variant?: "subtle" | "hero";
}

/**
 * Pure React Native architectural emerald ledger backdrop for screens.
 * Uses only lightweight hairline Views + single native-driven Animated tick (zero SVG dependency).
 */
export function VaultzAmbientBackdrop({
  variant = "subtle",
}: VaultzAmbientBackdropProps) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const isHero = variant === "hero";
  const height = isHero ? 290 : 148;

  const translateX = useRef(new Animated.Value(-72)).current;

  useEffect(() => {
    translateX.setValue(-72);
    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: Math.max(width, 320) + 72,
        duration: 6800,
        easing: Easing.bezier(0.22, 1, 0.36, 1),
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [translateX, width]);

  const emerald = (alpha: number) =>
    isDark
      ? `rgba(56, 184, 142, ${alpha})`
      : `rgba(29, 122, 92, ${alpha})`;

  const horizontalRows = isHero
    ? [44, 92, 140, 188, 236]
    : [38, 76, 114, 152];
  const verticalCols = [0.16, 0.34, 0.52, 0.7, 0.88];
  const gridOpacity = isDark ? 0.55 : 0.75;

  return (
    <View
      pointerEvents="none"
      style={[styles.container, { height }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Layered soft top emerald horizon washes */}
      <View
        style={[
          styles.washLayer,
          {
            height: height * 0.82,
            backgroundColor: emerald(isDark ? 0.06 : 0.04),
          },
        ]}
      />
      <View
        style={[
          styles.washLayer,
          {
            height: height * 0.56,
            backgroundColor: emerald(isDark ? 0.045 : 0.03),
          },
        ]}
      />
      <View
        style={[
          styles.washLayer,
          {
            height: height * 0.32,
            backgroundColor: emerald(isDark ? 0.03 : 0.02),
          },
        ]}
      />

      {/* Crisp architectural hairline horizontal grid tracks */}
      {horizontalRows.map((top, idx) => (
        <View
          key={`h-${top}`}
          style={[
            styles.hLine,
            {
              top,
              backgroundColor: colors.borderSubtle,
              opacity: gridOpacity * (1 - idx * 0.16),
            },
          ]}
        />
      ))}

      {/* Vertical hairline grid tracks */}
      {verticalCols.map((ratio) => (
        <View
          key={`v-${ratio}`}
          style={[
            styles.vLine,
            {
              left: `${ratio * 100}%`,
              height: height * 0.78,
              backgroundColor: colors.borderSubtle,
              opacity: gridOpacity * 0.75,
            },
          ]}
        />
      ))}

      {/* Tiny emerald intersection dots */}
      {[
        { left: "16%", top: horizontalRows[1] ?? 76 },
        { left: "52%", top: horizontalRows[0] ?? 38 },
        { left: "70%", top: horizontalRows[2] ?? 114 },
        { left: "88%", top: horizontalRows[1] ?? 76 },
      ].map((dot, idx) => (
        <View
          key={`dot-${idx}`}
          style={[
            styles.dot,
            {
              left: dot.left as any,
              top: dot.top - 1.5,
              backgroundColor: colors.accent,
              opacity: isDark ? 0.52 : 0.4,
            },
          ]}
        />
      ))}

      {/* Native-driven horizontal ledger pulse tick */}
      <Animated.View
        style={[
          styles.tick,
          {
            top: (horizontalRows[1] ?? 76) - 0.5,
            backgroundColor: colors.accent,
            opacity: isDark ? 0.62 : 0.52,
            transform: [{ translateX }],
          },
        ]}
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
  washLayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  hLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  vLine: {
    position: "absolute",
    top: 0,
    width: StyleSheet.hairlineWidth,
  },
  dot: {
    position: "absolute",
    width: 3,
    height: 3,
    borderRadius: 1.5,
    marginLeft: -1.5,
  },
  tick: {
    position: "absolute",
    left: 0,
    width: 64,
    height: 1.5,
    borderRadius: 1,
  },
});
