const BASE = 'https://hacker-news.firebaseio.com/v0';

export interface StoryItem {
  id: number;
  title: string;
  url: string;
  score: number;
  by: string;
  time: number;
  descendants: number;
  type: 'story';
}

interface RawItem {
  id: number;
  title?: string;
  url?: string;
  score?: number;
  by?: string;
  time?: number;
  descendants?: number;
  type?: string;
  deleted?: boolean;
  dead?: boolean;
}

function isValidStory(
  item: RawItem,
): item is RawItem & Required<Pick<RawItem, 'title' | 'url' | 'score' | 'by' | 'time'>> {
  return (
    item.type === 'story' &&
    typeof item.title === 'string' &&
    typeof item.url === 'string' &&
    !item.deleted &&
    !item.dead
  );
}

function transformToStoryItem(item: RawItem): StoryItem {
  return {
    id: item.id,
    title: item.title ?? '',
    url: item.url ?? '',
    score: item.score ?? 0,
    by: item.by ?? '',
    time: item.time ?? 0,
    descendants: item.descendants ?? 0,
    type: 'story',
  };
}

async function fetchTopStoryIds(): Promise<number[]> {
  const res = await fetch(`${BASE}/topstories.json`);
  const ids: number[] = (await res.json()) as number[];
  return ids.slice(0, 20);
}

async function fetchItem(id: number): Promise<RawItem> {
  const res = await fetch(`${BASE}/item/${id}.json`);
  return res.json() as Promise<RawItem>;
}

export async function fetchTopStories(): Promise<StoryItem[]> {
  const ids = await fetchTopStoryIds();
  const items = await Promise.all(ids.map(fetchItem));
  return items.filter(isValidStory).map(transformToStoryItem);
}
