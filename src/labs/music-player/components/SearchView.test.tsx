import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchView } from './SearchView'
import { SpotifySearchResults } from '../types'

const mockSearchData: SpotifySearchResults = {
  artists: {
    items: [
      {
        id: 'artist-1',
        name: 'Radiohead',
        images: [{ url: 'https://example.com/rh.jpg', width: 300, height: 300 }],
        followers: { total: 5000000 },
      },
      {
        id: 'artist-2',
        name: 'Portishead',
        images: [{ url: 'https://example.com/ph.jpg', width: 300, height: 300 }],
        followers: { total: 1000000 },
      },
    ],
  },
}

describe('SearchView', () => {
  it('renders nothing when searchData is undefined', () => {
    const { container } = render(
      <SearchView searchData={undefined} onArtistClick={jest.fn()} />
    )
    expect(container.querySelectorAll('img')).toHaveLength(0)
  })

  it('renders an ArtistCard for each result', () => {
    render(<SearchView searchData={mockSearchData} onArtistClick={jest.fn()} />)
    expect(screen.getByText('Radiohead')).toBeInTheDocument()
    expect(screen.getByText('Portishead')).toBeInTheDocument()
  })

  it('calls onArtistClick with the correct artist when a card is clicked', () => {
    const handleClick = jest.fn()
    render(<SearchView searchData={mockSearchData} onArtistClick={handleClick} />)
    userEvent.click(screen.getByText('Radiohead'))
    expect(handleClick).toHaveBeenCalledWith(mockSearchData.artists.items[0])
  })

  it('renders at most 9 results', () => {
    const manyArtists: SpotifySearchResults = {
      artists: {
        items: Array.from({ length: 12 }, (_, i) => ({
          id: `artist-${i}`,
          name: `Artist ${i}`,
          images: [],
          followers: { total: 0 },
        })),
      },
    }
    render(<SearchView searchData={manyArtists} onArtistClick={jest.fn()} />)
    expect(screen.getAllByText(/Artist \d/).length).toBe(9)
  })
})
