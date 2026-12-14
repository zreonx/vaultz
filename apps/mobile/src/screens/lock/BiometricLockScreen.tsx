import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { VaultzLogo } from '@/components/shared/VaultzLogo';
import { typography, radius, spacing } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export const BiometricLockScreen: React.FC = () => {
  const { unlockWithBiometrics, unlockWithPassword, logout, user } = useAuth();
  const { colors } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState('');
  const [isVerifyingPassword, setIsVerifyingPassword] = useState(false);

  const attemptUnlock = async () => {
    setError(null);
    const success = await unlockWithBiometrics();
    if (!success) {
      setError('Authentication cancelled or failed. Try again or use your Vaultz password.');
    }
  };

  useEffect(() => {
    void attemptUnlock();
  }, []);

  const handlePasswordUnlock = async () => {
    if (!password) {
      setError('Please enter your Vaultz password.');
      haptics.error();
      return;
    }

    try {
      setIsVerifyingPassword(true);
      setError(null);
      await unlockWithPassword(password);
      haptics.success();
    } catch (err: any) {
      haptics.error();
      setError(err?.message || 'Incorrect Vaultz password. Please try again.');
    } finally {
      setIsVerifyingPassword(false);
    }
  };

  return (
    <ScreenWrapper includeBottomInset ambientVariant="hero">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.content,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <VaultzLogo size={60} style={styles.lockLogo} />

            <Text style={[styles.title, { color: colors.textPrimary }]}>Vaultz is Locked</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Welcome back, {user?.fullName || user?.email || 'User'}. Unlock with biometrics, your phone PIN/pattern/password, or your Vaultz password.
            </Text>

            {error && (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderColor: colors.danger,
                  },
                ]}
              >
                <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
              </View>
            )}

            {showPasswordForm ? (
              <View style={styles.passwordSection}>
                <Input
                  label="Vaultz Password"
                  placeholder="Enter your account password"
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (error) setError(null);
                  }}
                  isPassword
                  leftIcon="lock-closed-outline"
                  returnKeyType="done"
                  onSubmitEditing={() => void handlePasswordUnlock()}
                />
                <Button
                  title="Unlock with Password"
                  variant="primary"
                  leftIcon="key-outline"
                  onPress={() => void handlePasswordUnlock()}
                  isLoading={isVerifyingPassword}
                  style={styles.unlockButton}
                />
                <Button
                  title="Use Biometrics / Phone Lock"
                  variant="secondary"
                  leftIcon="shield-checkmark-outline"
                  onPress={() => {
                    setShowPasswordForm(false);
                    setError(null);
                    void attemptUnlock();
                  }}
                  disabled={isVerifyingPassword}
                  style={styles.secondaryButton}
                />
              </View>
            ) : (
              <>
                <Button
                  title="Unlock with Device Security"
                  variant="primary"
                  leftIcon="shield-checkmark-outline"
                  onPress={() => void attemptUnlock()}
                  style={styles.unlockButton}
                />

                <Button
                  title="Use Vaultz Password"
                  variant="secondary"
                  leftIcon="key-outline"
                  onPress={() => {
                    haptics.light();
                    setError(null);
                    setShowPasswordForm(true);
                  }}
                  style={styles.secondaryButton}
                />
              </>
            )}

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={() => {
                haptics.medium();
                void logout();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={[styles.logoutText, { color: colors.textMuted }]}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  content: {
    width: '100%',
    alignItems: 'center',
    padding: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  lockLogo: {
    marginBottom: spacing.base,
  },
  title: {
    ...typography.title,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
    fontSize: 13,
  },
  errorBox: {
    width: '100%',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.caption,
    textAlign: 'center',
    fontWeight: '500',
  },
  passwordSection: {
    width: '100%',
  },
  unlockButton: {
    width: '100%',
    marginBottom: spacing.sm,
  },
  secondaryButton: {
    width: '100%',
    marginBottom: spacing.md,
  },
  logoutButton: {
    padding: spacing.sm,
  },
  logoutText: {
    ...typography.body,
    fontWeight: '600',
    fontSize: 13,
  },
});
