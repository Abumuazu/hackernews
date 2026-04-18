import React, { useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { FaviconImage } from '@shared/components/FaviconImage';
import { formatRelativeTime, parseDomain, formatScore } from '@shared/lib/formatters';
import { useBookmarksStore } from '@features/bookmarks/store/bookmarksStore';
import type { StoryItem } from '../api/hackerNewsApi';

export const CARD_HEIGHT = 110;
export const CARD_TOTAL_HEIGHT = 120;

interface Props {
  story: StoryItem;
  onPress: (story: StoryItem) => void;
}

function StoryCardComponent({ story, onPress }: Props): React.ReactElement {
  const { colors } = useAppTheme();
  const isBookmarked = useBookmarksStore(s => s.bookmarks[story.id] !== undefined);
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  }, [scale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  }, [scale]);

  const domain = parseDomain(story.url);

  return (
    <TouchableOpacity
      onPress={() => onPress(story)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
    >
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            height: CARD_HEIGHT,
            transform: [{ scale }],
          },
        ]}
      >
        {/* favicon */}
        <FaviconImage domain={domain} size={32} />

        {/* title + domain + author */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            {isBookmarked && <View style={[styles.dot, { backgroundColor: colors.accent }]} />}
            <Text style={[styles.title, { color: colors.text.primary }]} numberOfLines={2}>
              {story.title}
            </Text>
          </View>
          <Text style={[styles.metaText, { color: colors.text.secondary }]} numberOfLines={1}>
            {domain}
          </Text>
          <Text style={[styles.metaText, { color: colors.text.tertiary }]} numberOfLines={1}>
            {story.descendants} comments · by {story.by}
          </Text>
        </View>

        {/* score + time — stacked right column */}
        <View style={styles.stats}>
          <Text style={[styles.score, { color: colors.accent }]}>{formatScore(story.score)}</Text>
          <Text style={[styles.statsLabel, { color: colors.text.tertiary }]}>pts</Text>
          <Text style={[styles.time, { color: colors.text.secondary }]}>
            {formatRelativeTime(story.time)}
          </Text>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

export const StoryCard = React.memo(StoryCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  metaText: {
    fontSize: 12,
    lineHeight: 16,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    flexShrink: 0,
  },
  stats: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    gap: 1,
  },
  score: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 18,
  },
  statsLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  time: {
    fontSize: 11,
    marginTop: 4,
    lineHeight: 14,
  },
});
