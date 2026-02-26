import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AlbumView } from './AlbumView'
import { SpotifyAlbumsResult, SpotifyArtist } from '../types'

const mockArtist: SpotifyArtist = {
  id: 'artist-1',
  name: 'Radiohead',
  images: [],
  followers: { total: 5000000 },
}

const mockAlbumData: SpotifyAlbumsResult = {
  items: [
    {
      id: 'album-1',
      name: 'OK Computer',
      release_date: '1997-05-21',
      total_tracks: 12,
      images: [{ url: 'https://example.com/okc.jpg', width: 300, height: 300 }],
      album_type: 'album',
    },
    {
      id: 'album-2',
      name: 'Kid A',
      release_date: '2000-10-02',
      total_tracks: 10,
      images: [{ url: 'https://example.com/kida.jpg', width: 300, height: 300 }],
      album_type: 'album',
    },
  ],
  total: 10,
  next: 'https://api.spotify.com/next',
  previous: null,
}

describe('AlbumView', () => {
  it('renders the artist name', () => {
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={jest.fn()}
        onPrev={jest.fn()}
        onNext={jest.fn()}
      />
    )
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
  })

  it('renders an AlbumCard for each album', () => {
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={jest.fn()}
        onPrev={jest.fn()}
        onNext={jest.fn()}
      />
    )
    expect(screen.getByText('OK Computer')).toBeInTheDocument()
    expect(screen.getByText('Kid A')).toBeInTheDocument()
  })

  it('disables Prev button when previous is null', () => {
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={jest.fn()}
        onPrev={jest.fn()}
        onNext={jest.fn()}
      />
    )
    expect(screen.getByText('Prev')).toBeDisabled()
  })

  it('enables Next button when next is not null', () => {
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={jest.fn()}
        onPrev={jest.fn()}
        onNext={jest.fn()}
      />
    )
    expect(screen.getByText('Next')).not.toBeDisabled()
  })

  it('calls onNext when Next button is clicked', () => {
    const handleNext = jest.fn()
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={jest.fn()}
        onPrev={jest.fn()}
        onNext={handleNext}
      />
    )
    userEvent.click(screen.getByText('Next'))
    expect(handleNext).toHaveBeenCalled()
  })

  it('calls onAlbumClick with the correct album when a card is clicked', () => {
    const handleAlbumClick = jest.fn()
    render(
      <AlbumView
        artist={mockArtist}
        albumData={mockAlbumData}
        onAlbumClick={handleAlbumClick}
        onPrev={jest.fn()}
        onNext={jest.fn()}
      />
    )
    userEvent.click(screen.getByText('OK Computer'))
    expect(handleAlbumClick).toHaveBeenCalledWith(mockAlbumData.items[0])
  })
})
