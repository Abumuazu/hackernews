import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useAppTheme } from '@shared/hooks/useAppTheme';
import { useThemeStore } from '@shared/store/themeStore';
import { ArticleListScreen } from '@features/articles/screens/ArticleListScreen';
import { ArticleDetailScreen } from '@features/articles/screens/ArticleDetailScreen';
import { BookmarksScreen } from '@features/bookmarks/screens/BookmarksScreen';
import { useBookmarksStore } from '@features/bookmarks/store/bookmarksStore';
import type { RootTabParamList, FeedStackParamList, BookmarksStackParamList } from './types';

const THEME_LABELS: Record<string, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const LIGHT_PILL_BG = '#efefef';
const LIGHT_BTN_TEXT = '#222';
const DARK_BTN_TEXT = '#fff';

const Tab = createBottomTabNavigator<RootTabParamList>();
const FeedStack = createNativeStackNavigator<FeedStackParamList>();
const BookmarksStack = createNativeStackNavigator<BookmarksStackParamList>();

function ThemeToggleButton(): React.ReactElement {
  const preference = useThemeStore(s => s.preference);
  const cycle = useThemeStore(s => s.cycle);
  const { colors, isDark } = useAppTheme();
  const pillStyle = [styles.themeBtn, { backgroundColor: isDark ? colors.accent : LIGHT_PILL_BG }];
  const textStyle = [styles.themeBtnText, { color: isDark ? DARK_BTN_TEXT : LIGHT_BTN_TEXT }];
  return (
    <TouchableOpacity
      onPress={cycle}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={pillStyle}
    >
      <Text style={textStyle} numberOfLines={1} adjustsFontSizeToFit>
        {THEME_LABELS[preference]}
      </Text>
    </TouchableOpacity>
  );
}

function FeedNavigator(): React.ReactElement {
  const { colors } = useAppTheme();
  return (
    <FeedStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.header.background },
        headerTintColor: colors.header.text,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <FeedStack.Screen
        name="ArticleList"
        component={ArticleListScreen}
        options={{ title: 'HN Feed', headerRight: () => <ThemeToggleButton /> }}
      />
      <FeedStack.Screen
        name="ArticleDetail"
        component={ArticleDetailScreen}
        options={{ title: '' }}
      />
    </FeedStack.Navigator>
  );
}

function BookmarksNavigator(): React.ReactElement {
  const { colors } = useAppTheme();
  return (
    <BookmarksStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.header.background },
        headerTintColor: colors.header.text,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <BookmarksStack.Screen
        name="BookmarksList"
        component={BookmarksScreen}
        options={{ title: 'Bookmarks' }}
      />
      <BookmarksStack.Screen
        name="BookmarkDetail"
        component={ArticleDetailScreen}
        options={{ title: '' }}
      />
    </BookmarksStack.Navigator>
  );
}

export function TabNavigator(): React.ReactElement {
  const { colors } = useAppTheme();
  const bookmarkCount = useBookmarksStore(s => Object.keys(s.bookmarks).length);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.tab.background, borderTopColor: colors.tab.border },
        tabBarActiveTintColor: colors.tab.active,
        tabBarInactiveTintColor: colors.tab.inactive,
      }}
    >
      <Tab.Screen
        name="Feed"
        component={FeedNavigator}
        options={{
          tabBarIcon: ({ color }) => {
            const s = [styles.feedIcon, { color }];
            return <Text style={s}>{'☰'}</Text>;
          },
          tabBarLabel: 'Feed',
        }}
      />
      <Tab.Screen
        name="Bookmarks"
        component={BookmarksNavigator}
        options={{
          tabBarIcon: ({ color }) => {
            const s = [styles.bookmarksIcon, { color }];
            return <Text style={s}>{'★'}</Text>;
          },
          tabBarLabel: 'Bookmarks',
          tabBarBadge: bookmarkCount > 0 ? bookmarkCount : undefined,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  themeBtn: {
    marginRight: 4,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: 'flex-end',
    minWidth: 44,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeBtnText: { fontSize: 16, fontWeight: '600' },
  feedIcon: { fontSize: 22 },
  bookmarksIcon: { fontSize: 18 },
});
