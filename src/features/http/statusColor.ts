import { colors } from '@/theme/tokens';

// 2xx green, 3xx blue, 4xx orange, 5xx red. Used by the response panel and History.
export function statusColor(status: number): string {
  if (status >= 500) return '#D92D20';
  if (status >= 400) return '#F79009';
  if (status >= 300) return '#2E90FA';
  if (status >= 200) return '#12B76A';
  return colors.textMuted;
}
