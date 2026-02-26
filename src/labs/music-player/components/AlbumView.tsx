import React from 'react'
import { Box, Button, Typography } from '@mui/material'
import { SpotifyAlbum, SpotifyAlbumsResult, SpotifyArtist } from '../types'
import { AlbumCard } from './AlbumCard'
import { ACCENT, TEXT_PRIMARY } from '../theme'

interface AlbumViewProps {
  artist: SpotifyArtist
  albumData: SpotifyAlbumsResult | undefined
  onAlbumClick: (album: SpotifyAlbum) => void
  onPrev: () => void
  onNext: () => void
}

export const AlbumView: React.VFC<AlbumViewProps> = ({
  artist,
  albumData,
  onAlbumClick,
  onPrev,
  onNext,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        marginTop: 4,
        width: '100%',
        maxWidth: 900,
      }}
    >
      <Typography variant="h5" fontWeight="bold" color={TEXT_PRIMARY}>
        {artist.name}
      </Typography>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button
          variant="outlined"
          disabled={!albumData?.previous}
          onClick={onPrev}
          sx={{
            borderColor: ACCENT,
            color: ACCENT,
            '&:hover': {
              borderColor: ACCENT,
              backgroundColor: '#1db95420',
            },
            '&.Mui-disabled': { borderColor: '#333', color: '#555' },
          }}
        >
          Prev
        </Button>
        <Button
          variant="outlined"
          disabled={!albumData?.next}
          onClick={onNext}
          sx={{
            borderColor: ACCENT,
            color: ACCENT,
            '&:hover': {
              borderColor: ACCENT,
              backgroundColor: '#1db95420',
            },
            '&.Mui-disabled': { borderColor: '#333', color: '#555' },
          }}
        >
          Next
        </Button>
      </Box>
      {albumData?.items.map((album) => (
        <AlbumCard key={album.id} album={album} onClick={onAlbumClick} />
      ))}
    </Box>
  )
}
