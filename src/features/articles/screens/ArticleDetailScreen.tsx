import React, { useLayoutEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Linking, Share, ScrollView, StyleSheet } from 'react-native';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { formatRelativeTime, parseDomain, formatScore } from '@shared/lib/formatters';
import { useBookmarksStore } from '@features/bookmarks/store/bookmarksStore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FeedStackParamList, BookmarksStackParamList } from '@navigation/types';

type Props =
  | NativeStackScreenProps<FeedStackParamList, 'ArticleDetail'>
  | NativeStackScreenProps<BookmarksStackParamList, 'BookmarkDetail'>;

export function ArticleDetailScreen({ route, navigation }: Props): React.ReactElement {
  const { story } = route.params;
  const { colors } = useAppTheme();
  const isBookmarked = useBookmarksStore(s => s.bookmarks[story.id] !== undefined);
  const toggleBookmark = useBookmarksStore(s => s.toggleBookmark);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleShare} style={styles.headerBtn}>
            <Text style={[styles.headerBtnText, { color: colors.accent }]}>{'Share'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => toggleBookmark(story)} style={styles.headerBtn}>
            <Text style={[styles.headerBtnText, { color: colors.accent }]}>
              {isBookmarked ? '★' : '☆'}
            </Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [isBookmarked]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleShare = useCallback(async () => {
    await Share.share({ title: story.title, url: story.url });
  }, [story]);

  const handleOpenLink = useCallback(async () => {
    const canOpen = await Linking.canOpenURL(story.url);
    if (canOpen) {
      await Linking.openURL(story.url);
    }
  }, [story.url]);

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text.primary }]}>{story.title}</Text>
      <View style={styles.metaRow}>
        <Text style={[styles.meta, { color: colors.text.secondary }]}>
          {formatScore(story.score)} points
        </Text>
        <Text style={[styles.meta, { color: colors.text.tertiary }]}>{' · '}</Text>
        <Text style={[styles.meta, { color: colors.text.secondary }]}>
          {'by '}
          {story.by}
        </Text>
        <Text style={[styles.meta, { color: colors.text.tertiary }]}>{' · '}</Text>
        <Text style={[styles.meta, { color: colors.text.secondary }]}>
          {formatRelativeTime(story.time)}
        </Text>
      </View>
      <Text style={[styles.meta, styles.metaBottom, { color: colors.text.tertiary }]}>
        {story.descendants} comments · {parseDomain(story.url)}
      </Text>

      <TouchableOpacity
        style={[styles.linkBtn, { backgroundColor: colors.accent }]}
        onPress={handleOpenLink}
        activeOpacity={0.8}
      >
        <Text style={styles.linkBtnText}>{'Read Article'}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.bookmarkBtn,
          {
            backgroundColor: isBookmarked ? colors.surfaceElevated : colors.surface,
            borderColor: isBookmarked ? colors.accent : colors.border,
          },
        ]}
        onPress={() => toggleBookmark(story)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.bookmarkText,
            { color: isBookmarked ? colors.accent : colors.text.secondary },
          ]}
        >
          {isBookmarked ? '★ Bookmarked' : '☆ Save for later'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const WHITE = '#FFFFFF';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20 },
  title: { fontSize: 20, fontWeight: '700', lineHeight: 28, marginBottom: 12 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },
  meta: { fontSize: 13 },
  linkBtn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginBottom: 12 },
  linkBtnText: { color: WHITE, fontSize: 16, fontWeight: '600' },
  metaBottom: { marginBottom: 24 },
  bookmarkBtn: { borderRadius: 10, paddingVertical: 14, alignItems: 'center', borderWidth: 1 },
  bookmarkText: { fontSize: 15, fontWeight: '500' },
  headerButtons: { flexDirection: 'row' },
  headerBtn: { paddingHorizontal: 8 },
  headerBtnText: { fontSize: 16 },
});
