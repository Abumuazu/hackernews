import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { TouchableOpacity, Text } from 'react-native';
import { useBookmarksStore } from '../../src/features/bookmarks/store/bookmarksStore';
import type { StoryItem } from '../../src/features/articles/api/hackerNewsApi';

const mockStory: StoryItem = {
  id: 1,
  title: 'Test Story',
  url: 'https://example.com',
  score: 100,
  by: 'testuser',
  time: Math.floor(Date.now() / 1000) - 3600,
  descendants: 42,
  type: 'story',
};

function BookmarkButton({ story }: { story: StoryItem }): React.ReactElement {
  const isBookmarked = useBookmarksStore(s => s.bookmarks[story.id] !== undefined);
  const toggle = useBookmarksStore(s => s.toggleBookmark);
  return (
    <TouchableOpacity testID="bookmark-btn" onPress={() => toggle(story)}>
      <Text>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</Text>
    </TouchableOpacity>
  );
}

beforeEach(() => {
  useBookmarksStore.setState({ bookmarks: {} });
});

describe('BookmarkButton', () => {
  it('renders unbookmarked state', () => {
    const { getByText } = render(<BookmarkButton story={mockStory} />);
    expect(getByText('Bookmark')).toBeTruthy();
  });

  it('adds bookmark on press', () => {
    const { getByText, getByTestId } = render(<BookmarkButton story={mockStory} />);
    fireEvent.press(getByTestId('bookmark-btn'));
    expect(getByText('Bookmarked')).toBeTruthy();
  });

  it('removes bookmark on second press', () => {
    const { getByText, getByTestId } = render(<BookmarkButton story={mockStory} />);
    fireEvent.press(getByTestId('bookmark-btn'));
    fireEvent.press(getByTestId('bookmark-btn'));
    expect(getByText('Bookmark')).toBeTruthy();
  });
});
