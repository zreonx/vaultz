import React from "react";
import { Image, StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "@/context/ThemeContext";

interface VaultzLogoProps {
  size?: number;
  style?: ViewStyle;
}

/**
 * Minimalist rounded geometric Vaultz app mark.
 */
export const VaultzLogo: React.FC<VaultzLogoProps> = ({ size = 56, style }) => {
  const { colors } = useTheme();
  const radius = Math.round(size * 0.25);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: radius,
          borderColor: colors.borderSubtle,
        },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="Vaultz logo"
    >
      <Image
        source={require("../../../assets/icon.png")}
        style={{ width: size, height: size, borderRadius: radius }}
        resizeMode="cover"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
});
