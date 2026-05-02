import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SIZES } from '../constants/theme';

import HomeScreen from '../screens/HomeScreen';
import WeeklyReportScreen from '../screens/WeeklyReportScreen';
import AIAssistantScreen from '../screens/AIAssistantScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SavedArticlesScreen from '../screens/SavedArticlesScreen';
import AuthScreen from '../screens/AuthScreen';
import OnboardingScreen from '../screens/OnboardingScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabIcon = ({ name, focused, color }) => (
  <View style={styles.tabIconContainer}>
    {focused && (
      <LinearGradient
        colors={[COLORS.primary + '20', COLORS.primary + '05']}
        style={styles.tabIconBg}
      />
    )}
    <Ionicons name={name} size={22} color={color} />
  </View>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textLight,
      tabBarLabelStyle: styles.tabLabel,
      tabBarItemStyle: styles.tabItem,
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon
            name={focused ? 'home' : 'home-outline'}
            focused={focused}
            color={color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Weekly Report"
      component={WeeklyReportScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon
            name={focused ? 'analytics' : 'analytics-outline'}
            focused={focused}
            color={color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="AI Assistant"
      component={AIAssistantScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon
            name={focused ? 'sparkles' : 'sparkles-outline'}
            focused={focused}
            color={color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Saved"
      component={SavedArticlesScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon
            name={focused ? 'bookmark' : 'bookmark-outline'}
            focused={focused}
            color={color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Settings"
      component={SettingsScreen}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon
            name={focused ? 'settings' : 'settings-outline'}
            focused={focused}
            color={color}
          />
        ),
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = ({ isAuthenticated, onboardingComplete }) => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          transitionSpec: {
            open: { animation: 'timing', config: { duration: 300 } },
            close: { animation: 'timing', config: { duration: 250 } },
          },
        }}
      >
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : !onboardingComplete ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <Stack.Screen name="MainApp" component={MainTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    height: Platform.OS === 'ios' ? 88 : 80,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingTop: 8,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  tabLabel: {
    fontSize: 11,
    ...FONTS.medium,
    marginTop: 2,
  },
  tabItem: {
    paddingTop: 2,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 28,
  },
  tabIconBg: {
    position: 'absolute',
    width: 36,
    height: 28,
    borderRadius: 8,
  },
});

export default AppNavigator;
