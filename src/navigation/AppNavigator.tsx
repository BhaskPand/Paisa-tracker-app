import React from 'react';
import { Text, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import { getTheme } from '../constants/theme';

// Screens
import { HomeScreen } from '../screens/HomeScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { ImportSMSScreen } from '../screens/ImportSMSScreen';
import { AddAccountScreen } from '../screens/AddAccountScreen';
import { BudgetsScreen } from '../screens/BudgetsScreen';
import { PrivacyPolicyScreen } from '../screens/PrivacyPolicyScreen';
import { TransactionDetailScreen } from '../screens/TransactionDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  Home:         { active: '🏠', inactive: '🏠' },
  Transactions: { active: '💳', inactive: '💳' },
  Reports:      { active: '📊', inactive: '📊' },
  Profile:      { active: '👤', inactive: '👤' },
};

function MainTabs() {
  const colorScheme = useColorScheme();
  const theme = getTheme(colorScheme);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBar,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.colors.tabBarActive,
        tabBarInactiveTintColor: theme.colors.tabBarInactive,
        tabBarLabel: ({ focused, color }) => (
          <Text style={{ color, fontSize: 11, fontWeight: focused ? '700' : '500' }}>
            {route.name}
          </Text>
        ),
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 22 }}>
            {focused ? TAB_ICONS[route.name]?.active : TAB_ICONS[route.name]?.inactive}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => {
  const colorScheme = useColorScheme();
  const theme = getTheme(colorScheme);

  const navTheme = colorScheme === 'dark'
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: theme.colors.background, card: theme.colors.card, border: theme.colors.border, text: theme.colors.text, primary: theme.colors.primary, notification: theme.colors.primary } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: theme.colors.background, card: theme.colors.card, border: theme.colors.border, text: theme.colors.text, primary: theme.colors.primary, notification: theme.colors.primary } };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="AddTransaction"
          component={AddTransactionScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="ImportSMS"
          component={ImportSMSScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="AddAccount"
          component={AddAccountScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="EditAccount"
          component={AddAccountScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen name="Budgets" component={BudgetsScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
