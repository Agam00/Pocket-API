import { statusColor, statusLabel } from '../statusColor';
import { fills } from '@/theme/tokens';

describe('statusLabel', () => {
  it('fills in the standard name when the server sends none (HTTP/2)', () => {
    expect(statusLabel(200, '')).toBe('200 OK');
    expect(statusLabel(404)).toBe('404 Not Found');
    expect(statusLabel(503, '   ')).toBe('503 Service Unavailable');
  });

  it("prefers the server's own text", () => {
    expect(statusLabel(200, 'Everything fine')).toBe('200 Everything fine');
  });

  it('just the number for unusual codes', () => {
    expect(statusLabel(299)).toBe('299');
  });
});

describe('statusColor', () => {
  it('one color per class of status', () => {
    expect(statusColor(204)).toBe(fills.mint);
    expect(statusColor(302)).toBe(fills.indigo);
    expect(statusColor(429)).toBe(fills.orange);
    expect(statusColor(500)).toBe(fills.coral);
    expect(statusColor(101)).toBe(fills.grey);
  });
});
