import React, { useCallback, useRef, useEffect } from 'react';
import {
  FlatList,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { EmptyState } from '@shared/components/EmptyState';
import { ErrorState } from '@shared/components/ErrorState';
import { OfflineBanner } from '@shared/components/OfflineBanner';
import { StoryCardSkeleton } from '@shared/components/SkeletonPlaceholder';
import { StoryCard, CARD_TOTAL_HEIGHT } from '../components/StoryCard';
import { useArticles } from '../hooks/useArticles';
import { useArticlesStore } from '../store/articlesStore';
import type { StoryItem } from '../api/hackerNewsApi';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FeedStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<FeedStackParamList, 'ArticleList'>;

const SORT_OPTIONS = [
  { key: 'score', label: 'Top' },
  { key: 'time', label: 'New' },
  { key: 'comments', label: 'Hot' },
] as const;
const SORT_ACTIVE_COLOR = '#FFF';

export function ArticleListScreen({ navigation }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  const { stories, isLoading, isRefetching, error, refetch } = useArticles();
  const sortBy = useArticlesStore(s => s.sortBy);
  const searchQuery = useArticlesStore(s => s.searchQuery);
  const scrollOffset = useArticlesStore(s => s.scrollOffset);
  const setSortBy = useArticlesStore(s => s.setSortBy);
  const setSearchQuery = useArticlesStore(s => s.setSearchQuery);
  const setScrollOffset = useArticlesStore(s => s.setScrollOffset);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!isLoading && stories.length > 0 && scrollOffset > 0) {
      const timer = setTimeout(() => {
        listRef.current?.scrollToOffset({ offset: scrollOffset, animated: false });
      }, 100);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScroll = useCallback(
    (e: { nativeEvent: { contentOffset: { y: number } } }) => {
      setScrollOffset(e.nativeEvent.contentOffset.y);
    },
    [setScrollOffset],
  );

  const handlePress = useCallback(
    (story: StoryItem) => {
      navigation.navigate('ArticleDetail', { story });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: StoryItem }) => <StoryCard story={item} onPress={handlePress} />,
    [handlePress],
  );

  const keyExtractor = useCallback((item: StoryItem) => String(item.id), []);

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: CARD_TOTAL_HEIGHT,
      offset: CARD_TOTAL_HEIGHT * index,
      index,
    }),
    [],
  );

  if (isLoading) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <OfflineBanner />
        {Array.from({ length: 8 }).map((_, i) => (
          <StoryCardSkeleton key={i} />
        ))}
      </View>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <OfflineBanner />
      <View
        style={[
          styles.toolbar,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <TextInput
          style={[
            styles.search,
            { backgroundColor: colors.surfaceElevated, color: colors.text.primary },
          ]}
          placeholder="Search stories..."
          placeholderTextColor={colors.text.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <View style={styles.sorts}>
          {SORT_OPTIONS.map(opt => {
            const isActive = sortBy === opt.key;
            const activeBg = isActive ? { backgroundColor: colors.accent } : undefined;
            const textColor = { color: isActive ? SORT_ACTIVE_COLOR : colors.text.secondary };
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => setSortBy(opt.key)}
                style={[styles.sortBtn, activeBg]}
              >
                <Text style={[styles.sortText, textColor]}>{opt.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      <FlatList
        ref={listRef}
        data={stories}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        removeClippedSubviews
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.accent} />
        }
        ListEmptyComponent={
          <EmptyState title="No stories found" message="Try a different search term." />
        }
        contentContainerStyle={stories.length === 0 ? styles.flex : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  toolbar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  search: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 8,
  },
  sorts: { flexDirection: 'row', gap: 6 },
  sortBtn: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  sortText: { fontSize: 12, fontWeight: '500' },
});
