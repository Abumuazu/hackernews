import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTopStories, StoryItem } from '../api/hackerNewsApi';
import { useArticlesStore } from '../store/articlesStore';
import { useDebounce } from '@shared/hooks/useDebounce';

export function useArticles(): {
  stories: StoryItem[];
  isLoading: boolean;
  isRefetching: boolean;
  error: string | null;
  refetch: () => void;
} {
  const sortBy = useArticlesStore(s => s.sortBy);
  const searchQuery = useArticlesStore(s => s.searchQuery);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data, isLoading, isRefetching, error, refetch } = useQuery({
    queryKey: ['topStories'],
    queryFn: fetchTopStories,
  });

  const stories = useMemo(() => {
    let list = data ?? [];
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(s => s.title.toLowerCase().includes(q) || s.by.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => {
      if (sortBy === 'score') {
        return b.score - a.score;
      }
      if (sortBy === 'time') {
        return b.time - a.time;
      }
      return b.descendants - a.descendants;
    });
  }, [data, sortBy, debouncedSearch]);

  const errorMessage =
    error instanceof Error ? error.message : error ? 'Failed to load stories' : null;

  return { stories, isLoading, isRefetching, error: errorMessage, refetch };
}
