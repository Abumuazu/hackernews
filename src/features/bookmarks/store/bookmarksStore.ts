import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandMMKVStorage } from '@shared/lib/storage/mmkv';
import type { StoryItem } from '@features/articles/api/hackerNewsApi';

interface BookmarksState {
  bookmarks: Record<number, StoryItem>;
  toggleBookmark: (story: StoryItem) => void;
  isBookmarked: (id: number) => boolean;
  clearAll: () => void;
}

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarks: {},
      toggleBookmark: story =>
        set(state => {
          const { [story.id]: existing, ...rest } = state.bookmarks;
          return {
            bookmarks: existing !== undefined ? rest : { ...state.bookmarks, [story.id]: story },
          };
        }),
      isBookmarked: id => get().bookmarks[id] !== undefined,
      clearAll: () => set({ bookmarks: {} }),
    }),
    {
      name: 'bookmarks-storage',
      storage: createJSONStorage(() => zustandMMKVStorage),
    },
  ),
);
