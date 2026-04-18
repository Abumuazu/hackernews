import type { StoryItem } from '@features/articles/api/hackerNewsApi';

export type FeedStackParamList = {
  ArticleList: undefined;
  ArticleDetail: { story: StoryItem };
};

export type BookmarksStackParamList = {
  BookmarksList: undefined;
  BookmarkDetail: { story: StoryItem };
};

export type RootTabParamList = {
  Feed: undefined;
  Bookmarks: undefined;
};
