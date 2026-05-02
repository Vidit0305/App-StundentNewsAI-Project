import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Animated,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SIZES, SHADOWS } from '../constants/theme';
import { userAPI } from '../services/api';

const SavedArticlesScreen = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Auto-refresh every time user navigates to this tab
  useFocusEffect(
    useCallback(() => {
      fetchSaved();
    }, [])
  );

  const fetchSaved = async () => {
    try {
      const response = await userAPI.getSavedArticles();
      setArticles(response.data.articles || []);
    } catch (error) {
      console.error('Fetch saved error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSaved();
  }, []);

  const handleUnsave = async (articleId) => {
    try {
      await userAPI.saveArticle({ articleId });
      // Immediately remove from UI without reload
      setArticles((prev) => prev.filter((a) => a._id !== articleId));
    } catch (error) {
      console.error('Unsave error:', error);
    }
  };

  const renderArticle = ({ item, index }) => {
    return (
      <Pressable
        style={({ hovered }) => [
          styles.card,
          hovered && styles.cardHover,
        ]}
      >
        <View style={styles.cardTop}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{item.category || 'General'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => handleUnsave(item._id)}
            style={styles.removeBtn}
          >
            <Ionicons name="bookmark" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>

        {item.summary && item.summary.length > 0 && (
          <Text style={styles.summary} numberOfLines={2}>
            {Array.isArray(item.summary) ? item.summary[0] : item.summary}
          </Text>
        )}

        <View style={styles.cardBottom}>
          {item.source && (
            <View style={styles.sourceRow}>
              <Ionicons name="globe-outline" size={12} color={COLORS.textLight} />
              <Text style={styles.sourceText}>{item.source}</Text>
            </View>
          )}
          {item.tags && item.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {item.tags.slice(0, 3).map((tag, idx) => (
                <View key={idx} style={styles.tagChip}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIconBg}>
          <Ionicons name="bookmarks" size={20} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>Saved Articles</Text>
          <Text style={styles.headerSubtitle}>
            {articles.length > 0 ? `${articles.length} bookmarked` : 'Your bookmarked reads'}
          </Text>
        </View>
      </View>

      <FlatList
        data={articles}
        keyExtractor={(item) => item._id}
        renderItem={renderArticle}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="bookmarks-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No saved articles</Text>
            <Text style={styles.emptySubtitle}>
              Bookmark articles from your feed to read later
            </Text>
          </View>
        }
      />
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
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
    marginTop: 1,
  },
  list: {
    padding: SIZES.screenPadding,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.cardPadding,
    marginBottom: 12,
    ...SHADOWS.medium,
    ...(Platform.OS === 'web' ? { transition: 'all 0.15s ease', cursor: 'pointer' } : {}),
  },
  cardHover: {
    transform: [{ scale: 1.01 }],
    shadowOpacity: 0.15,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryTag: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SIZES.radiusFull,
  },
  categoryText: {
    fontSize: SIZES.caption,
    ...FONTS.semiBold,
    color: COLORS.primary,
  },
  removeBtn: {
    padding: 4,
  },
  title: {
    fontSize: SIZES.body,
    ...FONTS.bold,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: 6,
  },
  summary: {
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 10,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sourceText: {
    fontSize: SIZES.tiny,
    ...FONTS.medium,
    color: COLORS.textLight,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.background,
  },
  tagText: {
    fontSize: SIZES.tiny,
    ...FONTS.medium,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: SIZES.body,
    ...FONTS.semiBold,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: SIZES.bodySmall,
    ...FONTS.regular,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default SavedArticlesScreen;
