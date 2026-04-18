import { create } from 'zustand';

type SortBy = 'score' | 'time' | 'comments';

interface ArticlesState {
  sortBy: SortBy;
  scrollOffset: number;
  searchQuery: string;
  setSortBy: (sort: SortBy) => void;
  setScrollOffset: (offset: number) => void;
  setSearchQuery: (query: string) => void;
}

export const useArticlesStore = create<ArticlesState>()(set => ({
  sortBy: 'score',
  scrollOffset: 0,
  searchQuery: '',
  setSortBy: sortBy => set({ sortBy }),
  setScrollOffset: scrollOffset => set({ scrollOffset }),
  setSearchQuery: searchQuery => set({ searchQuery }),
}));
