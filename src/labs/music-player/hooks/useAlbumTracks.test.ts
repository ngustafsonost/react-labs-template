import { renderHook } from '@testing-library/react-hooks'
import { QueryClient, QueryClientProvider } from 'react-query'
import React from 'react'
import { useAlbumTracks } from './useAlbumTracks'
import * as useSpotifyTokenModule from './useSpotifyToken'

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  return Wrapper
}

const mockTracksResult = {
  items: [
    { id: 'track-1', name: 'Airbag', duration_ms: 277693, track_number: 1 },
    { id: 'track-2', name: 'Paranoid Android', duration_ms: 383893, track_number: 2 },
  ],
}

describe('useAlbumTracks', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    })

    jest.spyOn(useSpotifyTokenModule, 'useSpotifyToken').mockReturnValue({
      data: 'mock-token',
      isLoading: false,
      isSuccess: true,
      isError: false,
      error: null,
    } as ReturnType<typeof useSpotifyTokenModule.useSpotifyToken>)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('does not fetch when albumId is null', async () => {
    global.fetch = jest.fn()

    renderHook(() => useAlbumTracks(null), {
      wrapper: createWrapper(queryClient),
    })

    await new Promise((r) => setTimeout(r, 100))

    expect(fetch).not.toHaveBeenCalled()
  })

  it('does not fetch when token is not available', async () => {
    jest.spyOn(useSpotifyTokenModule, 'useSpotifyToken').mockReturnValue({
      data: undefined,
      isLoading: true,
      isSuccess: false,
      isError: false,
      error: null,
    } as ReturnType<typeof useSpotifyTokenModule.useSpotifyToken>)

    global.fetch = jest.fn()

    renderHook(() => useAlbumTracks('album-123'), {
      wrapper: createWrapper(queryClient),
    })

    await new Promise((r) => setTimeout(r, 100))

    expect(fetch).not.toHaveBeenCalled()
  })

  it('fetches and returns track data when albumId and token are present', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockTracksResult,
    } as Response)

    const { result, waitFor } = renderHook(
      () => useAlbumTracks('album-123'),
      {
        wrapper: createWrapper(queryClient),
      }
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual(mockTracksResult)
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('album-123'),
      expect.objectContaining({
        headers: { Authorization: 'Bearer mock-token' },
      })
    )
  })

  it('throws an error when the fetch fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
    } as Response)

    const { result, waitFor } = renderHook(
      () => useAlbumTracks('album-123'),
      {
        wrapper: createWrapper(queryClient),
      }
    )

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error).toEqual(
      new Error('Failed to fetch album tracks')
    )
  })
})
