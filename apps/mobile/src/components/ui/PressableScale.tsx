import React from "react";
import {
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import { haptics } from "@/utils/haptics";

interface PressableScaleProps extends Omit<PressableProps, "style"> {
  style?: StyleProp<ViewStyle>;
  activeScale?: number;
  haptic?: boolean;
  children: React.ReactNode;
}

/**
 * Calm, minimalist interactive wrapper with crisp opacity feedback and optional haptics.
 * Intentionally avoids bounce/scale hover animations and Android ripple color washes.
 */
export const PressableScale: React.FC<PressableScaleProps> = ({
  children,
  style,
  activeScale: _activeScale,
  haptic = true,
  onPress,
  onPressIn,
  disabled,
  ...rest
}) => {
  const handlePressIn = (e: any) => {
    if (disabled) return;
    if (haptic) {
      haptics.selection();
    }
    onPressIn?.(e);
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      disabled={disabled}
      style={({ pressed }) => [
        style,
        pressed && !disabled ? { opacity: 0.78 } : null,
      ]}
      {...rest}
    >
      {children}
    </Pressable>
  );
};
