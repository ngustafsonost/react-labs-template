import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from 'react-query'
import { MusicPlayerLab } from './MusicPlayerLab'
import * as useSpotifySearchModule from './hooks/useSpotifySearch'
import * as useArtistAlbumsModule from './hooks/useArtistAlbums'
import * as useAlbumTracksModule from './hooks/useAlbumTracks'

const mockSearchData = {
  artists: {
    items: [
      {
        id: 'artist-1',
        name: 'Radiohead',
        images: [],
        followers: { total: 5000000 },
      },
    ],
  },
}

const mockAlbumData = {
  items: [
    {
      id: 'album-1',
      name: 'OK Computer',
      release_date: '1997-05-21',
      total_tracks: 12,
      images: [{ url: 'https://example.com/okc.jpg', width: 300, height: 300 }],
      album_type: 'album',
    },
  ],
  total: 12,
  next: null,
  previous: null,
}

const mockTracksData = {
  items: [
    { id: 'track-1', name: 'Airbag', duration_ms: 277133, track_number: 1 },
    {
      id: 'track-2',
      name: 'Paranoid Android',
      duration_ms: 383893,
      track_number: 2,
    },
  ],
}

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
  return Wrapper
}

describe('MusicPlayerLab', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    })

    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: undefined,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: undefined,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    jest.spyOn(useAlbumTracksModule, 'useAlbumTracks').mockReturnValue({
      data: undefined,
      isLoading: false,
    } as unknown as ReturnType<typeof useAlbumTracksModule.useAlbumTracks>)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  const renderLab = () =>
    render(<MusicPlayerLab />, { wrapper: createWrapper(queryClient) })

  it('renders the search field and buttons on load', () => {
    renderLab()
    expect(screen.getByLabelText(/search for an artist/i)).toBeInTheDocument()
    expect(screen.getByText('Search')).toBeInTheDocument()
    expect(screen.getByText('Go Back')).toBeInTheDocument()
    expect(screen.getByText('Kjell')).toBeInTheDocument()
  })

  it('shows search results after searching', () => {
    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: mockSearchData,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    renderLab()

    expect(screen.getByText('Radiohead')).toBeInTheDocument()
  })

  it('navigates to album view when an artist card is clicked', () => {
    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: mockSearchData,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: mockAlbumData,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    renderLab()

    userEvent.click(screen.getByText('Radiohead'))

    expect(screen.getByText('OK Computer')).toBeInTheDocument()
    expect(screen.getByText('Prev')).toBeInTheDocument()
    expect(screen.getByText('Next')).toBeInTheDocument()
  })

  it('navigates to track view when an album card is clicked', () => {
    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: mockSearchData,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: mockAlbumData,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    jest.spyOn(useAlbumTracksModule, 'useAlbumTracks').mockReturnValue({
      data: mockTracksData,
      isLoading: false,
    } as unknown as ReturnType<typeof useAlbumTracksModule.useAlbumTracks>)

    renderLab()

    userEvent.click(screen.getByText('Radiohead'))
    userEvent.click(screen.getByText('OK Computer'))

    expect(screen.getByText('1. Airbag')).toBeInTheDocument()
    expect(screen.getByText('2. Paranoid Android')).toBeInTheDocument()
  })

  it('Go Back from track view returns to album view', () => {
    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: mockSearchData,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: mockAlbumData,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    jest.spyOn(useAlbumTracksModule, 'useAlbumTracks').mockReturnValue({
      data: mockTracksData,
      isLoading: false,
    } as unknown as ReturnType<typeof useAlbumTracksModule.useAlbumTracks>)

    renderLab()

    userEvent.click(screen.getByText('Radiohead'))
    userEvent.click(screen.getByText('OK Computer'))
    userEvent.click(screen.getByText('Go Back'))

    expect(screen.getByText('Prev')).toBeInTheDocument()
    expect(screen.queryByText('1. Airbag')).not.toBeInTheDocument()
  })

  it('Go Back from album view returns to search view', () => {
    jest.spyOn(useSpotifySearchModule, 'useSpotifySearch').mockReturnValue({
      data: mockSearchData,
      isLoading: false,
    } as unknown as ReturnType<typeof useSpotifySearchModule.useSpotifySearch>)

    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: mockAlbumData,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    renderLab()

    userEvent.click(screen.getByText('Radiohead'))
    userEvent.click(screen.getByText('Go Back'))

    expect(screen.queryByText('Prev')).not.toBeInTheDocument()
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
  })

  it('Kjell button navigates directly to Kjell album view', () => {
    jest.spyOn(useArtistAlbumsModule, 'useArtistAlbums').mockReturnValue({
      data: mockAlbumData,
      isLoading: false,
    } as unknown as ReturnType<typeof useArtistAlbumsModule.useArtistAlbums>)

    renderLab()

    userEvent.click(screen.getByRole('button', { name: 'Kjell' }))

    expect(screen.getByText('Prev')).toBeInTheDocument()
    expect(screen.getByText('OK Computer')).toBeInTheDocument()
  })

  it('Go Back is disabled when on the search view with no selection', () => {
    renderLab()
    expect(screen.getByText('Go Back')).toBeDisabled()
  })
})
