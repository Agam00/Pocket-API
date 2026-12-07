import { act, renderHook } from '@testing-library/react-native';

import { useDebouncedValue } from '../useDebouncedValue';

// renderHook runs a hook inside a tiny test component. In Testing Library v14, rendering is
// async (React 19 renders concurrently), so we await renderHook, rerender and act.
describe('useDebouncedValue', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('updates only after the value stops changing for the delay', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebouncedValue(value, 250),
      { initialProps: { value: 'u' } },
    );
    expect(result.current).toBe('u');

    // Typing quickly: each change restarts the timer.
    await rerender({ value: 'us' });
    await act(async () => jest.advanceTimersByTime(200));
    await rerender({ value: 'use' });
    await act(async () => jest.advanceTimersByTime(200));
    expect(result.current).toBe('u'); // still the old value

    await act(async () => jest.advanceTimersByTime(50));
    expect(result.current).toBe('use'); // 250 ms after the LAST change
  });
});
