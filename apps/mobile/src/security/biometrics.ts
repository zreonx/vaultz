import * as LocalAuthentication from "expo-local-authentication";

export const biometrics = {
  async isAvailable(): Promise<boolean> {
    try {
      const [enrolledLevel, hasHardware, isEnrolled] = await Promise.all([
        LocalAuthentication.getEnrolledLevelAsync(),
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      return (
        enrolledLevel !== LocalAuthentication.SecurityLevel.NONE ||
        (hasHardware && isEnrolled)
      );
    } catch {
      return false;
    }
  },

  async getBiometricType(): Promise<string> {
    try {
      const [types, enrolledLevel] = await Promise.all([
        LocalAuthentication.supportedAuthenticationTypesAsync(),
        LocalAuthentication.getEnrolledLevelAsync(),
      ]);
      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        return "Face ID or Passcode";
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return "Fingerprint or Passcode";
      }
      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        return "Iris or Passcode";
      }
      if (enrolledLevel === LocalAuthentication.SecurityLevel.SECRET) {
        return "Device Passcode";
      }
      return "Biometrics or Passcode";
    } catch {
      return "Biometrics or Passcode";
    }
  },

  async authenticate(promptMessage = "Unlock Vaultz"): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        promptSubtitle: "Use biometrics or your device PIN, pattern, or password",
        fallbackLabel: "Use Device Passcode",
        disableDeviceFallback: false,
        requireConfirmation: false,
        biometricsSecurityLevel: "weak",
      });
      return result.success;
    } catch {
      return false;
    }
  },
};
