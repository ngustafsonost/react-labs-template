import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ArtistCard } from './ArtistCard'
import { SpotifyArtist } from '../types'

const mockArtist: SpotifyArtist = {
  id: 'artist-1',
  name: 'Radiohead',
  images: [{ url: 'https://example.com/radiohead.jpg', width: 300, height: 300 }],
  genres: ['rock', 'alternative'],
  followers: { total: 5000000 },
}

describe('ArtistCard', () => {
  it('renders the artist name', () => {
    render(<ArtistCard artist={mockArtist} onClick={jest.fn()} />)
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
  })

  it('renders the artist image', () => {
    render(<ArtistCard artist={mockArtist} onClick={jest.fn()} />)
    const img = screen.getByAltText('Radiohead')
    expect(img).toHaveAttribute('src', 'https://example.com/radiohead.jpg')
  })

  it('calls onClick with the artist when clicked', () => {
    const handleClick = jest.fn()
    render(<ArtistCard artist={mockArtist} onClick={handleClick} />)
    userEvent.click(screen.getByText('Radiohead'))
    expect(handleClick).toHaveBeenCalledWith(mockArtist)
  })
})
