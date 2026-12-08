import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { ApiError } from '@/services/apiClient';
import { useFetch } from '../useFetch';

describe('useFetch', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads data from the fetcher and clears loading state', async () => {
    let resolveFetch!: (value: string[]) => void;
    const fetcher = jest.fn(
      () =>
        new Promise<string[]>((resolve) => {
          resolveFetch = resolve;
        })
    );

    const { result } = await renderHook(() =>
      useFetch(fetcher, { initialData: [] as string[] })
    );

    expect(result.current.loading).toBe(true);

    await act(async () => {
      resolveFetch(['item-1', 'item-2']);
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual(['item-1', 'item-2']);
    expect(result.current.error).toBeNull();
  });

  it('sets friendly error on initial failure and recovers on retry', async () => {
    const fetcher = jest
      .fn<Promise<string[]>, [AbortSignal]>()
      .mockRejectedValueOnce(new ApiError('Server down', 500))
      .mockResolvedValueOnce(['recovered']);

    const { result } = await renderHook(() =>
      useFetch(fetcher, { initialData: [] as string[] })
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(
      'Our store servers are currently experiencing issues. Please try again shortly.'
    );

    await act(async () => {
      result.current.retry();
    });

    await waitFor(() => expect(result.current.data).toEqual(['recovered']));
    expect(result.current.error).toBeNull();
  });

  it('aborts the active AbortSignal when unmounted', async () => {
    let capturedSignal: AbortSignal | undefined;
    const fetcher = jest.fn((signal: AbortSignal) => {
      capturedSignal = signal;
      return new Promise<string[]>(() => {});
    });

    const { unmount } = await renderHook(() =>
      useFetch(fetcher, { initialData: [] as string[] })
    );

    expect(capturedSignal?.aborted).toBe(false);
    await unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });

  it('preserves existing data and alerts if pull-to-refresh fails', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const fetcher = jest
      .fn<Promise<string[]>, [AbortSignal]>()
      .mockResolvedValueOnce(['cached'])
      .mockRejectedValueOnce(new Error('Network down'));

    const { result } = await renderHook(() =>
      useFetch(fetcher, { initialData: [] as string[] })
    );

    await waitFor(() => expect(result.current.data).toEqual(['cached']));

    await act(async () => {
      result.current.refresh();
    });

    await waitFor(() => expect(result.current.refreshing).toBe(false));
    expect(result.current.data).toEqual(['cached']);
    expect(result.current.error).toBeNull();
    expect(alertSpy).toHaveBeenCalledWith(
      'Refresh Failed',
      'Unable to connect to the store. Please check your internet connection.'
    );
  });
});
