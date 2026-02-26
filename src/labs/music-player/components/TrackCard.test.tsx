import React from 'react'
import { render, screen } from '@testing-library/react'
import { TrackCard } from './TrackCard'
import { SpotifyTrack } from '../types'

const mockTrack: SpotifyTrack = {
  id: 'track-1',
  name: 'Paranoid Android',
  duration_ms: 383893,
  track_number: 2,
}

describe('TrackCard', () => {
  it('renders the track number and name', () => {
    render(<TrackCard track={mockTrack} />)
    expect(screen.getByText('2. Paranoid Android')).toBeInTheDocument()
  })

  it('formats the duration correctly', () => {
    render(<TrackCard track={mockTrack} />)
    // 383893ms = 6 minutes 23 seconds
    expect(screen.getByText('6:23')).toBeInTheDocument()
  })

  it('pads seconds with a leading zero when needed', () => {
    const shortTrack: SpotifyTrack = {
      id: 'track-2',
      name: 'Short Song',
      duration_ms: 63000, // 1:03
      track_number: 1,
    }
    render(<TrackCard track={shortTrack} />)
    expect(screen.getByText('1:03')).toBeInTheDocument()
  })
})
