import React from 'react'
import { Box } from '@mui/material'
import { SpotifyArtist, SpotifySearchResults } from '../types'
import { ArtistCard } from './ArtistCard'

interface SearchViewProps {
  searchData: SpotifySearchResults | undefined
  onArtistClick: (artist: SpotifyArtist) => void
}

export const SearchView: React.VFC<SearchViewProps> = ({
  searchData,
  onArtistClick,
}) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 2,
        marginTop: 4,
        width: '100%',
        maxWidth: 900,
      }}
    >
      {searchData?.artists?.items.slice(0, 9).map((artist) => (
        <ArtistCard key={artist.id} artist={artist} onClick={onArtistClick} />
      ))}
    </Box>
  )
}
