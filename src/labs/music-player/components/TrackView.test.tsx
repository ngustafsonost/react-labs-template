import React from 'react'
import { render, screen } from '@testing-library/react'
import { TrackView } from './TrackView'
import { SpotifyAlbum, SpotifyTracksResult } from '../types'

const mockAlbum: SpotifyAlbum = {
  id: 'album-1',
  name: 'OK Computer',
  release_date: '1997-05-21',
  total_tracks: 12,
  images: [{ url: 'https://example.com/okcomputer.jpg', width: 300, height: 300 }],
  album_type: 'album',
}

const mockTracksData: SpotifyTracksResult = {
  items: [
    { id: 'track-1', name: 'Airbag', duration_ms: 277133, track_number: 1 },
    { id: 'track-2', name: 'Paranoid Android', duration_ms: 383893, track_number: 2 },
  ],
}

describe('TrackView', () => {
  it('renders the album name', () => {
    render(<TrackView album={mockAlbum} tracksData={mockTracksData} />)
    expect(screen.getByText('OK Computer')).toBeInTheDocument()
  })

  it('renders the release date', () => {
    render(<TrackView album={mockAlbum} tracksData={mockTracksData} />)
    expect(screen.getByText('1997-05-21')).toBeInTheDocument()
  })

  it('renders the track count', () => {
    render(<TrackView album={mockAlbum} tracksData={mockTracksData} />)
    expect(screen.getByText('12 tracks')).toBeInTheDocument()
  })

  it('renders the album image', () => {
    render(<TrackView album={mockAlbum} tracksData={mockTracksData} />)
    const img = screen.getByAltText('OK Computer')
    expect(img).toHaveAttribute('src', 'https://example.com/okcomputer.jpg')
  })

  it('renders a TrackCard for each track', () => {
    render(<TrackView album={mockAlbum} tracksData={mockTracksData} />)
    expect(screen.getByText('1. Airbag')).toBeInTheDocument()
    expect(screen.getByText('2. Paranoid Android')).toBeInTheDocument()
  })

  it('renders no tracks when tracksData is undefined', () => {
    render(<TrackView album={mockAlbum} tracksData={undefined} />)
    expect(screen.queryByText(/\d\./)).not.toBeInTheDocument()
  })
})
