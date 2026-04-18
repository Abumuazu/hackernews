import React, { useCallback } from 'react';
import { FlatList, View, StyleSheet } from 'react-native';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { EmptyState } from '@shared/components/EmptyState';
import { SwipeableBookmarkCard, BOOKMARK_CARD_HEIGHT } from '../components/SwipeableBookmarkCard';
import { useBookmarksStore } from '../store/bookmarksStore';
import type { StoryItem } from '@features/articles/api/hackerNewsApi';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BookmarksStackParamList } from '@navigation/types';

type Props = NativeStackScreenProps<BookmarksStackParamList, 'BookmarksList'>;

export function BookmarksScreen({ navigation }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  const bookmarks = useBookmarksStore(s => s.bookmarks);
  const toggleBookmark = useBookmarksStore(s => s.toggleBookmark);
  const stories = Object.values(bookmarks);

  const handlePress = useCallback(
    (story: StoryItem) => {
      navigation.navigate('BookmarkDetail', { story });
    },
    [navigation],
  );

  const handleRemove = useCallback(
    (id: number) => {
      const story = bookmarks[id];
      if (story) {
        toggleBookmark(story);
      }
    },
    [bookmarks, toggleBookmark],
  );

  const renderItem = useCallback(
    ({ item }: { item: StoryItem }) => (
      <SwipeableBookmarkCard story={item} onPress={handlePress} onRemove={handleRemove} />
    ),
    [handlePress, handleRemove],
  );

  const keyExtractor = useCallback((item: StoryItem) => String(item.id), []);
  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: BOOKMARK_CARD_HEIGHT,
      offset: BOOKMARK_CARD_HEIGHT * index,
      index,
    }),
    [],
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <FlatList
        data={stories}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        ListEmptyComponent={
          <EmptyState
            title="No bookmarks yet"
            message="Tap the star on any story to save it here."
          />
        }
        contentContainerStyle={stories.length === 0 ? styles.flex : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
