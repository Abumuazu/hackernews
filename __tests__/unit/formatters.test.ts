import { formatRelativeTime, parseDomain, formatScore } from '../../src/shared/lib/formatters';

describe('formatRelativeTime', () => {
  const now = Math.floor(Date.now() / 1000);
  it('returns just now for < 60s', () => expect(formatRelativeTime(now - 30)).toBe('just now'));
  it('returns minutes ago', () => expect(formatRelativeTime(now - 300)).toBe('5m ago'));
  it('returns hours ago', () => expect(formatRelativeTime(now - 7200)).toBe('2h ago'));
  it('returns days ago', () => expect(formatRelativeTime(now - 86400 * 3)).toBe('3d ago'));
  it('returns months ago', () => expect(formatRelativeTime(now - 86400 * 40)).toBe('1mo ago'));
});

describe('parseDomain', () => {
  it('extracts domain', () => expect(parseDomain('https://example.com/path')).toBe('example.com'));
  it('strips www', () => expect(parseDomain('https://www.github.com')).toBe('github.com'));
  it('handles subdomains', () =>
    expect(parseDomain('https://blog.ycombinator.com')).toBe('blog.ycombinator.com'));
  it('returns input on invalid url', () => expect(parseDomain('not-a-url')).toBe('not-a-url'));
});

describe('formatScore', () => {
  it('formats normal score', () => expect(formatScore(342)).toBe('342'));
  it('formats thousands', () => expect(formatScore(1500)).toBe('1.5k'));
});
