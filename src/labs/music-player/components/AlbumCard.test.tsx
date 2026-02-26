import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AlbumCard } from './AlbumCard'
import { SpotifyAlbum } from '../types'

const mockAlbum: SpotifyAlbum = {
  id: 'album-1',
  name: 'OK Computer',
  release_date: '1997-05-21',
  total_tracks: 12,
  images: [{ url: 'https://example.com/okcomputer.jpg', width: 300, height: 300 }],
  album_type: 'album',
}

describe('AlbumCard', () => {
  it('renders the album name', () => {
    render(<AlbumCard album={mockAlbum} onClick={jest.fn()} />)
    expect(screen.getByText('OK Computer')).toBeInTheDocument()
  })

  it('renders the release date', () => {
    render(<AlbumCard album={mockAlbum} onClick={jest.fn()} />)
    expect(screen.getByText('1997-05-21')).toBeInTheDocument()
  })

  it('renders the track count', () => {
    render(<AlbumCard album={mockAlbum} onClick={jest.fn()} />)
    expect(screen.getByText('12 tracks')).toBeInTheDocument()
  })

  it('renders the album image', () => {
    render(<AlbumCard album={mockAlbum} onClick={jest.fn()} />)
    const img = screen.getByAltText('OK Computer')
    expect(img).toHaveAttribute('src', 'https://example.com/okcomputer.jpg')
  })

  it('calls onClick with the album when clicked', () => {
    const handleClick = jest.fn()
    render(<AlbumCard album={mockAlbum} onClick={handleClick} />)
    userEvent.click(screen.getByText('OK Computer'))
    expect(handleClick).toHaveBeenCalledWith(mockAlbum)
  })
})
