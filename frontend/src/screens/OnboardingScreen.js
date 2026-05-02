import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const BRANCHES = [
  { id: 'CS', label: 'Computer Science', icon: 'code-slash' },
  { id: 'IT', label: 'Information Technology', icon: 'hardware-chip' },
  { id: 'ECE', label: 'Electronics & Comm.', icon: 'radio' },
  { id: 'EE', label: 'Electrical Eng.', icon: 'flash' },
  { id: 'ME', label: 'Mechanical Eng.', icon: 'cog' },
  { id: 'CE', label: 'Civil Engineering', icon: 'business' },
  { id: 'Engineering', label: 'Other Engineering', icon: 'construct' },
  { id: 'Commerce', label: 'Commerce', icon: 'trending-up' },
  { id: 'BBA', label: 'BBA / Management', icon: 'briefcase' },
  { id: 'MBA', label: 'MBA', icon: 'stats-chart' },
  { id: 'Law', label: 'Law', icon: 'scale' },
  { id: 'Arts', label: 'Arts & Humanities', icon: 'brush' },
  { id: 'Science', label: 'Sciences', icon: 'flask' },
  { id: 'Medical', label: 'Medical / Health', icon: 'medkit' },
  { id: 'Pharmacy', label: 'Pharmacy', icon: 'fitness' },
  { id: 'Design', label: 'Design', icon: 'color-palette' },
  { id: 'Architecture', label: 'Architecture', icon: 'cube' },
  { id: 'Agriculture', label: 'Agriculture', icon: 'leaf' },
  { id: 'Journalism', label: 'Journalism / Media', icon: 'newspaper' },
  { id: 'Other', label: 'Other', icon: 'school' },
];

const INTERESTS = [
  { id: 'AI', label: 'Artificial Intelligence' },
  { id: 'Startups', label: 'Startups' },
  { id: 'Internships', label: 'Internships' },
  { id: 'Exams', label: 'Competitive Exams' },
  { id: 'Technology', label: 'Technology' },
  { id: 'Finance', label: 'Finance & Investing' },
  { id: 'Career', label: 'Career Growth' },
  { id: 'Education', label: 'Education & Courses' },
  { id: 'Coding', label: 'Coding & Development' },
  { id: 'Data Science', label: 'Data Science' },
  { id: 'Cybersecurity', label: 'Cybersecurity' },
  { id: 'Blockchain', label: 'Blockchain & Web3' },
  { id: 'Marketing', label: 'Digital Marketing' },
  { id: 'Research', label: 'Research & Innovation' },
  { id: 'Design', label: 'UI/UX Design' },
  { id: 'Health', label: 'Health & Wellness' },
  { id: 'Cloud', label: 'Cloud Computing' },
  { id: 'Mobile Dev', label: 'Mobile Development' },
  { id: 'IoT', label: 'IoT & Hardware' },
  { id: 'ML', label: 'Machine Learning' },
  { id: 'Robotics', label: 'Robotics' },
  { id: 'Gaming', label: 'Gaming & Esports' },
  { id: 'Social Media', label: 'Social Media' },
  { id: 'Public Speaking', label: 'Public Speaking' },
];

const GOALS = [
  { id: 'Placement', label: 'Get Placed', icon: 'briefcase-outline' },
  { id: 'Higher Studies', label: 'Higher Studies', icon: 'school-outline' },
  { id: 'Freelancing', label: 'Freelancing', icon: 'laptop-outline' },
  { id: 'Startup', label: 'Build a Startup', icon: 'rocket-outline' },
  { id: 'Upskilling', label: 'Upskill & Learn', icon: 'bulb-outline' },
  { id: 'Government Job', label: 'Government Job', icon: 'shield-outline' },
  { id: 'Abroad', label: 'Study Abroad', icon: 'airplane-outline' },
  { id: 'Research', label: 'Research & PhD', icon: 'flask-outline' },
  { id: 'Creative', label: 'Creative Career', icon: 'color-palette-outline' },
  { id: 'Side Hustle', label: 'Side Hustle / Income', icon: 'cash-outline' },
];

const OnboardingScreen = () => {
  const { updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [branch, setBranch] = useState('');
  const [interests, setInterests] = useState([]);
  const [goals, setGoals] = useState([]);
  const [completing, setCompleting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  const animateTransition = (callback) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      callback();
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const toggleInterest = (id) => {
    setInterests((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const toggleGoal = (id) => {
    setGoals((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  };

  const handleNext = () => {
    if (step < 3) animateTransition(() => setStep(step + 1));
  };

  const handleBack = () => {
    if (step > 0) animateTransition(() => setStep(step - 1));
  };

  const handleComplete = async () => {
    setCompleting(true);
    const result = await updateUser({ branch, interests, goals, onboardingComplete: true });
    if (result.success) {
      setShowSuccess(true);
      Animated.parallel([
        Animated.spring(successScale, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }),
        Animated.timing(successOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }
    setCompleting(false);
  };

  const canProceed = () => {
    if (step === 0) return true; // welcome step
    if (step === 1) return branch !== '';
    if (step === 2) return interests.length > 0;
    if (step === 3) return goals.length > 0;
    return false;
  };

  if (showSuccess) {
    return (
      <View style={styles.successContainer}>
        <Animated.View style={[styles.successContent, { opacity: successOpacity, transform: [{ scale: successScale }] }]}>
          <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.successIcon}>
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </LinearGradient>
          <Text style={styles.successTitle}>You're all set!</Text>
          <Text style={styles.successSubtitle}>Your personalized news feed is ready</Text>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#FFFFFF', '#F5F9FF']} style={styles.gradient}>
        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <LinearGradient
              colors={[COLORS.primary, COLORS.primaryLight]}
              style={[styles.progressFill, { width: `${((step + 1) / 4) * 100}%` }]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={styles.stepText}>{step === 0 ? 'Welcome' : `Step ${step} of 3`}</Text>
        </View>

        {step > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
        )}

        <Animated.View style={[styles.contentContainer, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}>
          <ScrollView showsVerticalScrollIndicator={true} contentContainerStyle={styles.scrollContent} nestedScrollEnabled={true}>

            {/* Step 0: Welcome Message */}
            {step === 0 && (
              <View style={styles.welcomeContainer}>
                <LinearGradient colors={[COLORS.primary, COLORS.primaryLight]} style={styles.welcomeIconBg}>
                  <Ionicons name="sparkles" size={40} color={COLORS.white} />
                </LinearGradient>
                <Text style={styles.welcomeTitle}>Welcome to StudentAI News!</Text>
                <Text style={styles.welcomeSubtitle}>
                  Let's personalize your experience by answering a few quick questions. This helps us show you the most relevant news, opportunities, and career insights.
                </Text>
                <View style={styles.welcomeFeatures}>
                  {[
                    { icon: 'newspaper-outline', text: 'Personalized daily news feed' },
                    { icon: 'bulb-outline', text: 'AI-powered career guidance' },
                    { icon: 'school-outline', text: 'Curated learning resources' },
                    { icon: 'trending-up-outline', text: 'Weekly progress reports' },
                  ].map((f, i) => (
                    <View key={i} style={styles.featureRow}>
                      <Ionicons name={f.icon} size={20} color={COLORS.primary} style={{ marginRight: 12 }} />
                      <Text style={styles.featureText}>{f.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Step 1: Branch Selection */}
            {step === 1 && (
              <>
                <Text style={styles.title}>Select Your Branch</Text>
                <Text style={styles.subtitle}>This helps us personalize your news feed</Text>
                <View style={styles.optionsGrid}>
                  {BRANCHES.map((item) => (
                    <Pressable
                      key={item.id}
                      style={({ hovered }) => [
                        styles.branchCard,
                        branch === item.id && styles.branchCardSelected,
                        hovered && branch !== item.id && styles.branchCardHover,
                      ]}
                      onPress={() => setBranch(item.id)}
                    >
                      <View style={[styles.branchIcon, branch === item.id && styles.branchIconSelected]}>
                        <Ionicons name={item.icon} size={20} color={branch === item.id ? COLORS.white : COLORS.primary} />
                      </View>
                      <Text style={[styles.branchLabel, branch === item.id && styles.branchLabelSelected]} numberOfLines={2}>
                        {item.label}
                      </Text>
                      {branch === item.id && (
                        <View style={styles.checkMark}>
                          <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {/* Step 2: Interests */}
            {step === 2 && (
              <>
                <Text style={styles.title}>Choose Your Interests</Text>
                <Text style={styles.subtitle}>Select topics you want to follow (pick at least one)</Text>
                <View style={styles.chipsContainer}>
                  {INTERESTS.map((item) => (
                    <Pressable
                      key={item.id}
                      style={({ hovered }) => [
                        styles.chip,
                        interests.includes(item.id) && styles.chipSelected,
                        hovered && !interests.includes(item.id) && styles.chipHover,
                      ]}
                      onPress={() => toggleInterest(item.id)}
                    >
                      {interests.includes(item.id) && (
                        <Ionicons name="checkmark" size={14} color={COLORS.white} style={{ marginRight: 6 }} />
                      )}
                      <Text style={[styles.chipText, interests.includes(item.id) && styles.chipTextSelected]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {/* Step 3: Goals */}
            {step === 3 && (
              <>
                <Text style={styles.title}>Set Your Goals</Text>
                <Text style={styles.subtitle}>What are you working towards? (select all that apply)</Text>
                <View style={styles.goalsContainer}>
                  {GOALS.map((item) => (
                    <Pressable
                      key={item.id}
                      style={({ hovered }) => [
                        styles.goalCard,
                        goals.includes(item.id) && styles.goalCardSelected,
                        hovered && !goals.includes(item.id) && styles.goalCardHover,
                      ]}
                      onPress={() => toggleGoal(item.id)}
                    >
                      <View style={[styles.goalIcon, goals.includes(item.id) && styles.goalIconSelected]}>
                        <Ionicons name={item.icon} size={24} color={goals.includes(item.id) ? COLORS.white : COLORS.primary} />
                      </View>
                      <Text style={[styles.goalLabel, goals.includes(item.id) && styles.goalLabelSelected]}>
                        {item.label}
                      </Text>
                      {goals.includes(item.id) && (
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.white} style={{ marginLeft: 8 }} />
                      )}
                    </Pressable>
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </Animated.View>

        {/* Bottom button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={[styles.nextButton, !canProceed() && styles.nextButtonDisabled]}
            onPress={step === 3 ? handleComplete : handleNext}
            disabled={!canProceed() || completing}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={canProceed() ? [COLORS.primary, COLORS.primaryDark] : [COLORS.border, COLORS.border]}
              style={styles.nextGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.nextText, !canProceed() && styles.nextTextDisabled]}>
                {step === 0 ? "Let's Get Started" : step === 3 ? 'Complete Setup' : 'Next'}
              </Text>
              <Ionicons
                name={step === 3 ? 'checkmark' : 'arrow-forward'}
                size={20}
                color={canProceed() ? COLORS.white : COLORS.textLight}
                style={{ marginLeft: 8 }}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const cardW = (width - 52 - 16) / 3; // 28px padding each side = 56, minus 2 gaps of 8

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  progressContainer: { paddingTop: 60, paddingHorizontal: SIZES.screenPadding, alignItems: 'center' },
  progressBar: { width: '100%', height: 4, backgroundColor: COLORS.borderLight, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  stepText: { fontSize: SIZES.caption, color: COLORS.textLight, marginTop: 8, ...FONTS.medium },
  backButton: { position: 'absolute', top: 56, left: 16, zIndex: 10, padding: 8 },
  contentContainer: { flex: 1 },
  scrollContent: { paddingHorizontal: SIZES.screenPadding, paddingTop: 24, paddingBottom: 24 },
  // Welcome
  welcomeContainer: { alignItems: 'center', paddingTop: 20 },
  welcomeIconBg: {
    width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 24,
  },
  welcomeTitle: { fontSize: SIZES.h2, ...FONTS.bold, color: COLORS.text, textAlign: 'center', marginBottom: 12 },
  welcomeSubtitle: {
    fontSize: SIZES.body, ...FONTS.regular, color: COLORS.textSecondary, textAlign: 'center',
    lineHeight: 24, marginBottom: 32, paddingHorizontal: 10,
  },
  welcomeFeatures: { alignSelf: 'stretch', gap: 16 },
  featureRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    borderRadius: SIZES.radius, padding: 16, ...SHADOWS.small,
  },
  featureText: { fontSize: SIZES.body, ...FONTS.medium, color: COLORS.text, flex: 1 },
  // Title
  title: { fontSize: SIZES.h2, ...FONTS.bold, color: COLORS.text, marginBottom: 8 },
  subtitle: { fontSize: SIZES.body, ...FONTS.regular, color: COLORS.textSecondary, marginBottom: 24, lineHeight: 24 },
  // Branch grid — smaller cards, 3 per row
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  branchCard: {
    width: cardW, backgroundColor: COLORS.white, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 6,
    borderWidth: 1.5, borderColor: COLORS.borderLight, alignItems: 'center', ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  branchCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  branchCardHover: { borderColor: COLORS.primary + '60', backgroundColor: COLORS.primarySoft + '40', transform: [{ scale: 1.02 }] },
  branchIcon: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.primarySoft,
    justifyContent: 'center', alignItems: 'center', marginBottom: 8,
  },
  branchIconSelected: { backgroundColor: COLORS.primary },
  branchLabel: { fontSize: 11, ...FONTS.medium, color: COLORS.text, textAlign: 'center', lineHeight: 15 },
  branchLabelSelected: { color: COLORS.primary, ...FONTS.semiBold },
  checkMark: { position: 'absolute', top: 6, right: 6 },
  // Interest chips
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: SIZES.radiusFull, backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border, ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipHover: { borderColor: COLORS.primary + '60', backgroundColor: COLORS.primarySoft + '40' },
  chipText: { fontSize: SIZES.bodySmall, ...FONTS.medium, color: COLORS.text },
  chipTextSelected: { color: COLORS.white },
  // Goals
  goalsContainer: { gap: 10 },
  goalCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: SIZES.radius,
    padding: 16, borderWidth: 1.5, borderColor: COLORS.borderLight, ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  goalCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primary },
  goalCardHover: { borderColor: COLORS.primary + '60', backgroundColor: COLORS.primarySoft + '40' },
  goalIcon: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.primarySoft,
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  goalIconSelected: { backgroundColor: 'rgba(255,255,255,0.2)' },
  goalLabel: { flex: 1, fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.text },
  goalLabelSelected: { color: COLORS.white },
  // Bottom
  bottomContainer: {
    paddingHorizontal: SIZES.screenPadding,
    paddingTop: 12,
    paddingBottom: 36,
    backgroundColor: 'transparent',
  },
  nextButton: { borderRadius: SIZES.radius, overflow: 'hidden' },
  nextButtonDisabled: { opacity: 0.7 },
  nextGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: SIZES.radius,
  },
  nextText: { fontSize: SIZES.body, ...FONTS.semiBold, color: COLORS.white },
  nextTextDisabled: { color: COLORS.textLight },
  // Success
  successContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white },
  successContent: { alignItems: 'center' },
  successIcon: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  successTitle: { fontSize: SIZES.h2, ...FONTS.bold, color: COLORS.text, marginBottom: 8 },
  successSubtitle: { fontSize: SIZES.body, ...FONTS.regular, color: COLORS.textSecondary },
});

export default OnboardingScreen;
