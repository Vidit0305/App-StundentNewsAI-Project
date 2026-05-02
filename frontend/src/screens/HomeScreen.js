import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  RefreshControl,
  Animated,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { newsAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Technology', 'AI', 'Internships', 'Startups', 'Exams', 'Finance', 'Career', 'Education'];

// Skeleton loader component
const SkeletonCard = ({ index }) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View style={[styles.skeletonCard, { opacity }]}>
      <View style={styles.skeletonTag} />
      <View style={styles.skeletonTitle} />
      <View style={styles.skeletonLine} />
      <View style={styles.skeletonLine} />
      <View style={[styles.skeletonLine, { width: '60%' }]} />
      <View style={styles.skeletonImpact} />
    </Animated.View>
  );
};

// News card component with hover effects
const NewsCard = ({ article, index, onSave, isSaved }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay: index * 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getCategoryColor = (category) => {
    const map = {
      Technology: '#1A73E8',
      AI: '#7C3AED',
      Internships: '#059669',
      Startups: '#EA580C',
      Exams: '#DC2626',
      Finance: '#0891B2',
      Career: '#4338CA',
      Education: '#2563EB',
      General: '#6B7280',
    };
    return map[category] || COLORS.primary;
  };

  return (
    <Animated.View
      style={[
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Pressable
        style={({ hovered, pressed }) => [
          styles.newsCard,
          hovered && styles.newsCardHover,
          pressed && styles.newsCardPressed,
        ]}
      >
        {/* Category tag */}
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.categoryTag,
              { backgroundColor: getCategoryColor(article.category) + '15' },
            ]}
          >
            <View
              style={[
                styles.categoryDot,
                { backgroundColor: getCategoryColor(article.category) },
              ]}
            />
            <Text
              style={[
                styles.categoryText,
                { color: getCategoryColor(article.category) },
              ]}
            >
              {article.category}
            </Text>
          </View>
          <Pressable
            onPress={() => onSave(article._id)}
            style={({ hovered }) => [
              styles.saveButton,
              hovered && { backgroundColor: COLORS.primarySoft, borderRadius: 8 },
            ]}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={isSaved ? COLORS.primary : COLORS.textLight}
            />
          </Pressable>
        </View>

        {/* Headline */}
        <Text style={styles.headline} numberOfLines={2}>
          {article.title}
        </Text>

        {/* Summary bullets */}
        {article.summary && article.summary.length > 0 && (
          <View style={styles.summaryContainer}>
            {article.summary.map((point, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText} numberOfLines={2}>
                  {point}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Student Impact */}
        {article.studentImpact && (
          <View style={styles.impactContainer}>
            <Ionicons
              name="bulb-outline"
              size={16}
              color={COLORS.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.impactText} numberOfLines={2}>
              {article.studentImpact}
            </Text>
          </View>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {article.tags.slice(0, 3).map((tag, idx) => (
              <View key={idx} style={styles.tagChip}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

// Format today's date
const getTodayFormatted = () => {
  const now = new Date();
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const HomeScreen = () => {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [savedArticleIds, setSavedArticleIds] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchNews();
  }, [selectedCategory]);

  // Refresh saved article IDs when tab is focused
  useFocusEffect(
    useCallback(() => {
      fetchSavedArticles();
    }, [])
  );

  const fetchNews = async (pageNum = 1, isRefresh = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      const params = { page: pageNum, limit: 20, today: 'true' };
      if (selectedCategory !== 'All') params.category = selectedCategory;

      const response = await newsAPI.getNews(params);
      const newArticles = response.data.articles;

      if (isRefresh || pageNum === 1) {
        setArticles(newArticles);
      } else {
        setArticles((prev) => [...prev, ...newArticles]);
      }

      setHasMore(pageNum < response.data.pagination.pages);
      setPage(pageNum);
    } catch (error) {
      console.error('Fetch news error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchSavedArticles = async () => {
    try {
      const response = await userAPI.getSavedArticles();
      const ids = response.data.articles.map((a) => a._id);
      setSavedArticleIds(ids);
    } catch (error) {
      console.error('Fetch saved error:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNews(1, true);
  }, [selectedCategory]);

  const loadMore = () => {
    if (hasMore && !loading) {
      fetchNews(page + 1);
    }
  };

  const handleSave = async (articleId) => {
    try {
      // Find the article data to send along (needed for GNews articles)
      const article = articles.find((a) => a._id === articleId);
      const payload = { articleId };
      if (article && articleId.startsWith('gnews_')) {
        payload.articleData = {
          title: article.title,
          summary: article.summary,
          studentImpact: article.studentImpact,
          category: article.category,
          tags: article.tags,
          source: article.source,
          sourceUrl: article.sourceUrl,
        };
      }
      const response = await userAPI.saveArticle(payload);
      const newId = response.data.articleId || articleId;
      if (response.data.saved) {
        setSavedArticleIds((prev) => [...prev, newId]);
      } else {
        setSavedArticleIds((prev) => prev.filter((id) => id !== newId && id !== articleId));
      }
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Greeting */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.name?.split(' ')[0] || 'Student'}
          </Text>
          <Text style={styles.greetingSub}>{getTodayFormatted()}</Text>
        </View>
      </View>

      {/* Category filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersRow}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={({ hovered }) => [
              styles.filterChip,
              selectedCategory === cat && styles.filterChipActive,
              hovered && selectedCategory !== cat && styles.filterChipHover,
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            {selectedCategory === cat ? (
              <LinearGradient
                colors={[COLORS.primary, COLORS.primaryDark]}
                style={styles.filterGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.filterTextActive}>{cat}</Text>
              </LinearGradient>
            ) : (
              <Text style={styles.filterText}>{cat}</Text>
            )}
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const renderFooter = () => {
    if (!hasMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => item._id}
        renderItem={({ item, index }) => (
          <NewsCard
            article={item}
            index={index}
            onSave={handleSave}
            isSaved={savedArticleIds.includes(item._id)}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          loading ? (
            <View style={styles.skeletonContainer}>
              {[0, 1, 2, 3].map((i) => (
                <SkeletonCard key={i} index={i} />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="newspaper-outline" size={48} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No articles for today</Text>
              <Text style={styles.emptySubText}>
                Pull down to refresh or try a different category
              </Text>
            </View>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 100,
  },
  headerContainer: {
    paddingTop: 56,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 8,
    ...SHADOWS.small,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.screenPadding,
    marginBottom: 16,
  },
  greeting: {
    fontSize: SIZES.h3,
    ...FONTS.bold,
    color: COLORS.text,
  },
  greetingSub: {
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  filtersRow: {
    paddingHorizontal: SIZES.screenPadding,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    borderRadius: SIZES.radiusFull,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'pointer' } : {}),
  },
  filterChipActive: {
    borderWidth: 0,
  },
  filterChipHover: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary + '40',
    transform: [{ scale: 1.03 }],
  },
  filterGradient: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: SIZES.radiusFull,
  },
  filterText: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    fontSize: SIZES.bodySmall,
    ...FONTS.medium,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    fontSize: SIZES.bodySmall,
    ...FONTS.semiBold,
    color: COLORS.white,
  },
  // News card
  newsCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.cardPadding,
    marginHorizontal: SIZES.screenPadding,
    marginTop: 12,
    ...SHADOWS.medium,
    ...(Platform.OS === 'web' ? { transition: 'all 0.2s ease', cursor: 'default' } : {}),
  },
  newsCardHover: {
    transform: [{ scale: 1.015 }],
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  newsCardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: SIZES.radiusFull,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  categoryText: {
    fontSize: SIZES.caption,
    ...FONTS.semiBold,
  },
  saveButton: {
    padding: 6,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  headline: {
    fontSize: SIZES.h4,
    ...FONTS.bold,
    color: COLORS.text,
    lineHeight: 26,
    marginBottom: 12,
  },
  summaryContainer: {
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bulletDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.primary,
    marginTop: 7,
    marginRight: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  impactContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    borderRadius: SIZES.radiusSm,
    padding: 12,
    marginBottom: 12,
  },
  impactText: {
    flex: 1,
    fontSize: SIZES.bodySmall,
    ...FONTS.medium,
    color: COLORS.primary,
    lineHeight: 20,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tagText: {
    fontSize: SIZES.tiny,
    ...FONTS.medium,
    color: COLORS.textSecondary,
  },
  // Skeleton
  skeletonContainer: {
    paddingHorizontal: SIZES.screenPadding,
    paddingTop: 4,
  },
  skeletonCard: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.cardPadding,
    marginTop: 12,
  },
  skeletonTag: {
    width: 80,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.skeleton,
    marginBottom: 12,
  },
  skeletonTitle: {
    width: '85%',
    height: 22,
    borderRadius: 6,
    backgroundColor: COLORS.skeleton,
    marginBottom: 12,
  },
  skeletonLine: {
    width: '100%',
    height: 14,
    borderRadius: 4,
    backgroundColor: COLORS.skeleton,
    marginBottom: 8,
  },
  skeletonImpact: {
    width: '100%',
    height: 48,
    borderRadius: 8,
    backgroundColor: COLORS.skeleton,
    marginTop: 4,
  },
  // Empty
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: SIZES.body,
    ...FONTS.semiBold,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  emptySubText: {
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default HomeScreen;
