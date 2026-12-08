import { act, renderHook } from '@testing-library/react-native';

import { useDebounce } from '../useDebounce';

describe('useDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('delays updating the returned value until delayMs passes', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebounce(value, 300),
      { initialProps: { value: 'a' } }
    );

    expect(result.current).toBe('a');

    await rerender({ value: 'ab' });
    await act(async () => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe('a');

    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    expect(result.current).toBe('ab');
  });

  it('resets the debounce timer on rapid consecutive changes', async () => {
    const { result, rerender } = await renderHook(
      ({ value }: { value: string }) => useDebounce(value, 300),
      { initialProps: { value: '' } }
    );

    await rerender({ value: 'j' });
    await act(async () => {
      jest.advanceTimersByTime(150);
    });
    await rerender({ value: 'ja' });
    await act(async () => {
      jest.advanceTimersByTime(150);
    });

    expect(result.current).toBe('');

    await act(async () => {
      jest.advanceTimersByTime(150);
    });
    expect(result.current).toBe('ja');
  });
});
