import { fills } from '@/theme/tokens';

// 2xx mint, 3xx indigo, 4xx orange, 5xx coral. Used by the response panel, History and charts.
export function statusColor(status: number): string {
  if (status >= 500) return fills.coral;
  if (status >= 400) return fills.orange;
  if (status >= 300) return fills.indigo;
  if (status >= 200) return fills.mint;
  return fills.grey; // 1xx / unknown
}
