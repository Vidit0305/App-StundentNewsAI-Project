import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  RefreshControl,
  Pressable,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { aiAPI } from '../services/api';

const WeeklyReportScreen = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const response = await aiAPI.getWeeklyReport();
      setReport(response.data.report);
      
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error('Weekly report error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fadeAnim.setValue(0);
    fetchReport();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Generating your weekly report...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Clean Header — no blue box */}
      <View style={styles.header}>
        <View style={styles.headerIconBg}>
          <Ionicons name="analytics" size={22} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>Weekly Report</Text>
          <Text style={styles.headerSubtitle}>AI-generated insights for you</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Top News */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconBg}>
                <Ionicons name="newspaper-outline" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.sectionTitle}>Top 5 Important News</Text>
            </View>

            {report?.topNews?.map((item, index) => (
              <Pressable
                key={index}
                style={({ hovered, pressed }) => [
                  styles.newsCard,
                  hovered && styles.cardHover,
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.newsNumber}>
                  <Text style={styles.newsNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.newsContent}>
                  <Text style={styles.newsTitle}>{item.title}</Text>
                  <Text style={styles.newsSummary} numberOfLines={2}>
                    {item.summary}
                  </Text>
                  <View style={styles.newsCategoryTag}>
                    <Text style={styles.newsCategoryText}>{item.category}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Skills to Learn */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBg, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="school-outline" size={18} color="#16A34A" />
              </View>
              <Text style={styles.sectionTitle}>Skills You Should Learn</Text>
            </View>

            {report?.skillsToLearn?.map((item, index) => (
              <Pressable
                key={index}
                style={({ hovered, pressed }) => [
                  styles.skillCard,
                  hovered && styles.cardHover,
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.skillHeader}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.success}
                  />
                  <Text style={styles.skillName}>{item.skill}</Text>
                </View>
                <Text style={styles.skillReason}>{item.reason}</Text>
              </Pressable>
            ))}
          </View>

          {/* Missed Opportunities */}
          <View style={[styles.section, { marginBottom: 40 }]}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconBg, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="alert-circle-outline" size={18} color="#D97706" />
              </View>
              <Text style={styles.sectionTitle}>Opportunities Missed</Text>
            </View>

            {report?.missedOpportunities?.map((item, index) => (
              <Pressable
                key={index}
                style={({ hovered, pressed }) => [
                  styles.missedCard,
                  hovered && styles.cardHover,
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.missedIcon}>
                  <Ionicons
                    name="time-outline"
                    size={20}
                    color="#D97706"
                  />
                </View>
                <View style={styles.missedContent}>
                  <Text style={styles.missedTitle}>{item.title}</Text>
                  <Text style={styles.missedDetail}>{item.detail}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: SIZES.bodySmall,
    ...FONTS.medium,
    color: COLORS.textSecondary,
  },
  // Clean white header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: SIZES.screenPadding,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    ...SHADOWS.small,
  },
  headerIconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerTitle: {
    fontSize: SIZES.h3,
    ...FONTS.bold,
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: SIZES.caption,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: SIZES.screenPadding,
    paddingTop: 20,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: SIZES.h4,
    ...FONTS.bold,
    color: COLORS.text,
  },
  // News cards
  newsCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: 14,
    marginBottom: 10,
    ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'default' } : {}),
  },
  // Hover & press shared
  cardHover: {
    transform: [{ scale: 1.015 }],
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  newsNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  newsNumberText: {
    fontSize: SIZES.bodySmall,
    ...FONTS.bold,
    color: COLORS.primary,
  },
  newsContent: {
    flex: 1,
  },
  newsTitle: {
    fontSize: SIZES.bodySmall,
    ...FONTS.semiBold,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: 4,
  },
  newsSummary: {
    fontSize: SIZES.caption,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  newsCategoryTag: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SIZES.radiusFull,
  },
  newsCategoryText: {
    fontSize: SIZES.tiny,
    ...FONTS.medium,
    color: COLORS.primary,
  },
  // Skill cards
  skillCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: 16,
    marginBottom: 10,
    ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'default' } : {}),
  },
  skillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  skillName: {
    fontSize: SIZES.body,
    ...FONTS.semiBold,
    color: COLORS.text,
    marginLeft: 10,
  },
  skillReason: {
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginLeft: 30,
  },
  // Missed cards
  missedCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FBBF24',
    ...SHADOWS.small,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'default' } : {}),
  },
  missedIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  missedContent: {
    flex: 1,
  },
  missedTitle: {
    fontSize: SIZES.bodySmall,
    ...FONTS.semiBold,
    color: COLORS.text,
    marginBottom: 4,
  },
  missedDetail: {
    fontSize: SIZES.caption,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});

export default WeeklyReportScreen;
