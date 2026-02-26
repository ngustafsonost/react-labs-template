import { renderHook } from '@testing-library/react-hooks'
import { QueryClient, QueryClientProvider } from 'react-query'
import React from 'react'
import { useSpotifySearch } from './useSpotifySearch'
import * as useSpotifyTokenModule from './useSpotifyToken'

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  return Wrapper
}

const mockSearchResults = {
  artists: {
    items: [
      { id: 'artist-1', name: 'Radiohead', images: [], followers: { total: 5000000 } },
      { id: 'artist-2', name: 'Radiohead Tribute', images: [], followers: { total: 100 } },
    ],
  },
}

describe('useSpotifySearch', () => {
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

  it('does not fetch when query is empty', async () => {
    global.fetch = jest.fn()

    renderHook(() => useSpotifySearch(''), {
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

    renderHook(() => useSpotifySearch('radiohead'), {
      wrapper: createWrapper(queryClient),
    })

    await new Promise((r) => setTimeout(r, 100))

    expect(fetch).not.toHaveBeenCalled()
  })

  it('fetches and returns search results when query and token are present', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockSearchResults,
    } as Response)

    const { result, waitFor } = renderHook(() => useSpotifySearch('radiohead'), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual(mockSearchResults)
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('radiohead'),
      expect.objectContaining({
        headers: { Authorization: 'Bearer mock-token' },
      })
    )
  })

  it('throws an error when the fetch fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
    } as Response)

    const { result, waitFor } = renderHook(() => useSpotifySearch('radiohead'), {
      wrapper: createWrapper(queryClient),
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(result.current.error).toEqual(
      new Error('Failed to fetch search results')
    )
  })
})