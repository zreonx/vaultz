import React, { useEffect } from 'react';
import { StyleSheet, Platform, Dimensions, View, Pressable } from 'react-native';
import {
  createBottomTabNavigator,
  type BottomTabBarButtonProps,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTutorial } from '@/context/TutorialContext';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useTheme } from '@/context/ThemeContext';
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { MonthlyFinanceScreen } from '@/screens/finance/MonthlyFinanceScreen';
import { TransactionsScreen } from '@/screens/transactions/TransactionsScreen';
import { AccountsScreen } from '@/screens/accounts/AccountsScreen';
import { MoreScreen } from '@/screens/more/MoreScreen';
import { typography } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

export type MainTabParamList = {
  Dashboard: undefined;
  Finance: undefined;
  Transactions: undefined;
  Accounts: undefined;
  More: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const CleanTabBarButton: React.FC<BottomTabBarButtonProps> = ({
  children,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityState,
  testID,
  style,
}) => {
  return (
    <Pressable
      onPress={onPress as any}
      onLongPress={onLongPress as any}
      accessibilityRole="tab"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      testID={testID}
      style={({ pressed }) => [
        style,
        styles.tabButton,
        pressed ? { opacity: 0.72 } : null,
      ]}
    >
      {children}
    </Pressable>
  );
};

export const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { registerTargetRect } = useTutorial();
  const { unreadNotificationsCount } = useWorkspace();
  const { colors } = useTheme();

  // Comfortable clearance above Android 3-button nav or iOS home indicator
  const bottomPadding = Math.max(
    insets.bottom,
    Platform.OS === 'android' ? 12 : 8
  );
  const tabHeight = 60 + bottomPadding;
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  useEffect(() => {
    registerTargetRect('bottom_tabs', {
      x: 0,
      y: screenHeight - tabHeight,
      width: screenWidth,
      height: tabHeight,
    });
  }, [registerTargetRect, screenHeight, screenWidth, tabHeight]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.borderSubtle,
            height: tabHeight,
            paddingBottom: bottomPadding,
          },
        ],
        tabBarItemStyle: styles.tabBarItem,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarButton: (props) => <CleanTabBarButton {...props} />,
        tabBarIcon: ({ focused, color }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'ellipse-outline';

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'grid' : 'grid-outline';
              break;
            case 'Finance':
              iconName = focused ? 'pie-chart' : 'pie-chart-outline';
              break;
            case 'Transactions':
              iconName = focused ? 'receipt' : 'receipt-outline';
              break;
            case 'Accounts':
              iconName = focused ? 'wallet' : 'wallet-outline';
              break;
            case 'More':
              iconName = focused ? 'menu' : 'menu-outline';
              break;
          }

          return (
            <View style={styles.iconContainer}>
              <Ionicons name={iconName} size={20} color={color} />
              {route.name === 'More' && unreadNotificationsCount > 0 ? (
                <View
                  style={[
                    styles.tabBadgeDot,
                    {
                      backgroundColor: colors.danger,
                      borderColor: colors.surface,
                    },
                  ]}
                />
              ) : null}
            </View>
          );
        },
      })}
      screenListeners={{
        tabPress: () => {
          haptics.selection();
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarLabel: 'Overview' }}
      />
      <Tab.Screen
        name="Finance"
        component={MonthlyFinanceScreen}
        options={{ tabBarLabel: 'Finance' }}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ tabBarLabel: 'Activity' }}
      />
      <Tab.Screen
        name="Accounts"
        component={AccountsScreen}
        options={{ tabBarLabel: 'Accounts' }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ tabBarLabel: 'More' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 0,
    paddingHorizontal: 6,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarItem: {
    paddingVertical: 0,
    margin: 0,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 28,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tabBadgeDot: {
    position: 'absolute',
    top: 2,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  tabBarLabel: {
    ...typography.caption,
    fontSize: 10.5,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.1,
    marginTop: 0,
  },
});
