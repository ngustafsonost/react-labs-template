import { renderHook } from '@testing-library/react-hooks'
import { QueryClient, QueryClientProvider } from 'react-query'
import React from 'react'
import { useArtistAlbums } from './useArtistAlbums'
import * as useSpotifyTokenModule from './useSpotifyToken'

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  return Wrapper
}

const mockAlbumsResult = {
  items: [
    {
      id: 'album-1',
      name: 'OK Computer',
      release_date: '1997-05-21',
      total_tracks: 12,
      images: [{ url: 'https://example.com/img.jpg', width: 300, height: 300 }],
      album_type: 'album' as const,
    },
  ],
  total: 12,
  next: 'https://api.spotify.com/v1/artists/abc/albums?offset=10',
  previous: null,
}

describe('useArtistAlbums', () => {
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

  it('does not fetch when artistId is null', async () => {
    global.fetch = jest.fn()

    renderHook(() => useArtistAlbums(null, 0), {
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

    renderHook(() => useArtistAlbums('artist-123', 0), {
      wrapper: createWrapper(queryClient),
    })

    await new Promise((r) => setTimeout(r, 100))

    expect(fetch).not.toHaveBeenCalled()
  })

  it('fetches and returns album data when artistId and token are present', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockAlbumsResult,
    } as Response)

    const { result, waitFor } = renderHook(
      () => useArtistAlbums('artist-123', 0),
      {
        wrapper: createWrapper(queryClient),
      }
    )

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual(mockAlbumsResult)
  })

  it('passes the correct offset to the API', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockAlbumsResult,
    } as Response)

    const { waitFor } = renderHook(() => useArtistAlbums('artist-123', 10), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => expect(fetch).toHaveBeenCalled())

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('offset=10'),
      expect.anything()
    )
  })

  it('throws an error when the fetch fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
    } as Response)

    const { result, waitFor } = renderHook(
      () => useArtistAlbums('artist-123', 0),
      {
        wrapper: createWrapper(queryClient),
      }
    )

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error).toEqual(
      new Error('Failed to fetch artist albums')
    )
  })
})