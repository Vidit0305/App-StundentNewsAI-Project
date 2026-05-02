import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const AuthScreen = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const toggleMode = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    setIsLogin(!isLogin);
    setErrors({});
    setApiError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  const validate = () => {
    const newErrors = {};
    if (!isLogin && !name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Please enter a valid email';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setApiError('');
    setLoading(true);
    try {
      let result;
      if (isLogin) result = await login(email.trim(), password);
      else result = await register(name.trim(), email.trim(), password);
      if (!result.success) setApiError(result.error);
    } catch (error) {
      setApiError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo centered */}
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.primaryLight]}
            style={styles.logoIcon}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="newspaper" size={32} color={COLORS.white} />
          </LinearGradient>
          <Text style={styles.logoText}>StudentAI News</Text>
        </View>

        {/* Social buttons */}
        <View style={styles.socialSection}>
          {[
            { icon: 'logo-google', label: 'Continue with Google', color: '#DB4437' },
            { icon: 'logo-facebook', label: 'Continue with Facebook', color: '#1877F2' },
            { icon: 'logo-apple', label: 'Continue with Apple', color: '#000000' },
          ].map((item, idx) => (
            <Pressable
              key={idx}
              style={({ hovered, pressed }) => [
                styles.socialButton,
                hovered && styles.socialButtonHover,
                pressed && styles.socialButtonPressed,
              ]}
            >
              <Ionicons name={item.icon} size={20} color={item.color} style={styles.socialIcon} />
              <Text style={styles.socialLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Form */}
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* API Error */}
          {apiError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.error} style={{ marginRight: 8 }} />
              <Text style={styles.errorBannerText}>{apiError}</Text>
              <TouchableOpacity onPress={() => setApiError('')} style={{ marginLeft: 'auto', padding: 2 }}>
                <Ionicons name="close" size={16} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Name (register only) */}
          {!isLogin && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <View style={[styles.inputWrapper, errors.name && styles.inputError]}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={COLORS.textLight}
                  value={name}
                  onChangeText={(text) => { setName(text); if (errors.name) setErrors({ ...errors, name: '' }); }}
                  autoCapitalize="words"
                />
                {name.trim().length > 0 && !errors.name && (
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                )}
              </View>
              {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
            </View>
          )}

          {/* Email */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>{isLogin ? 'Email or username' : 'Email'}</Text>
            <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
              <TextInput
                style={styles.input}
                placeholder={isLogin ? 'Enter your email' : 'example@email.com'}
                placeholderTextColor={COLORS.textLight}
                value={email}
                onChangeText={(text) => { setEmail(text); if (errors.email) setErrors({ ...errors, email: '' }); }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {/\S+@\S+\.\S+/.test(email) && (
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
              )}
            </View>
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
              <TextInput
                style={styles.input}
                placeholder="Enter Your Password"
                placeholderTextColor={COLORS.textLight}
                value={password}
                onChangeText={(text) => { setPassword(text); if (errors.password) setErrors({ ...errors, password: '' }); }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}
          </View>

          {/* Submit */}
          <Pressable
            style={({ hovered, pressed }) => [
              styles.submitButton,
              hovered && styles.submitHover,
              pressed && styles.submitPressed,
            ]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryDark]}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <Text style={styles.submitText}>
                  {isLogin ? 'Log in' : 'Create Account'}
                </Text>
              )}
            </LinearGradient>
          </Pressable>

          {/* Toggle */}
          <View style={styles.toggleContainer}>
            <Text style={styles.toggleText}>
              {isLogin ? "Don't Have Account ? " : 'Already Have An Account ? '}
            </Text>
            <TouchableOpacity onPress={toggleMode}>
              <Text style={styles.toggleLink}>
                {isLogin ? 'Please Sign up.' : 'Please Login.'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  // Logo
  logoContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  logoText: {
    fontSize: 22,
    ...FONTS.bold,
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  // Social buttons
  socialSection: {
    gap: 10,
    marginBottom: 20,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    paddingVertical: 14,
    paddingHorizontal: 20,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  socialButtonHover: {
    borderColor: COLORS.primary + '50',
    backgroundColor: '#F8FAFF',
    transform: [{ scale: 1.01 }],
  },
  socialButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  socialIcon: {
    position: 'absolute',
    left: 20,
  },
  socialLabel: {
    fontSize: SIZES.body,
    ...FONTS.medium,
    color: COLORS.text,
  },
  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textLight,
  },
  // Form inputs
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: SIZES.body,
    ...FONTS.semiBold,
    color: COLORS.text,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    paddingHorizontal: 18,
    height: 52,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  input: {
    flex: 1,
    fontSize: SIZES.body,
    color: COLORS.text,
    ...FONTS.regular,
    outlineStyle: 'none',
  },
  eyeButton: {
    padding: 4,
  },
  errorText: {
    fontSize: SIZES.caption,
    color: COLORS.error,
    marginTop: 4,
    marginLeft: 18,
    ...FONTS.regular,
  },
  // Submit
  submitButton: {
    marginTop: 6,
    borderRadius: 28,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'pointer' } : {}),
  },
  submitHover: {
    transform: [{ scale: 1.02 }],
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  submitPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  submitGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 28,
  },
  submitText: {
    fontSize: SIZES.body,
    ...FONTS.semiBold,
    color: COLORS.white,
  },
  // Toggle
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  toggleText: {
    fontSize: SIZES.bodySmall,
    color: COLORS.textSecondary,
    ...FONTS.regular,
  },
  toggleLink: {
    fontSize: SIZES.bodySmall,
    color: COLORS.primary,
    ...FONTS.semiBold,
  },
  // Error banner
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorBannerText: {
    flex: 1,
    fontSize: SIZES.bodySmall,
    ...FONTS.medium,
    color: COLORS.error,
    lineHeight: 20,
  },
});

export default AuthScreen;
