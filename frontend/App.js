import React, { useState, useEffect, useRef } from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet, Animated } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import SplashScreen from './src/screens/SplashScreen';
import { COLORS } from './src/constants/theme';

const AppContent = () => {
  const { isAuthenticated, user, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [splashDone, setSplashDone] = useState(false);
  const fadeOutAnim = useRef(new Animated.Value(1)).current;
  const fadeInAnim = useRef(new Animated.Value(0)).current;

  const handleSplashFinish = () => {
    // Smooth crossfade: fade out splash while fading in main content
    Animated.parallel([
      Animated.timing(fadeOutAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(fadeInAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowSplash(false);
      setSplashDone(true);
    });
  };

  if (loading && !showSplash) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      {/* Main content fading in underneath */}
      <Animated.View style={[styles.mainContent, { opacity: splashDone ? 1 : fadeInAnim }]}>
        <AppNavigator
          isAuthenticated={isAuthenticated}
          onboardingComplete={user?.onboardingComplete || false}
        />
      </Animated.View>

      {/* Splash on top, fading out */}
      {showSplash && (
        <Animated.View style={[styles.splashOverlay, { opacity: fadeOutAnim }]}>
          <SplashScreen onFinish={handleSplashFinish} />
        </Animated.View>
      )}
    </View>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  mainContent: {
    flex: 1,
  },
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
});
