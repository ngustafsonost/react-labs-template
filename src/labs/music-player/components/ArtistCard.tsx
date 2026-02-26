import React from 'react'
import { Card, CardMedia, CardContent, Typography } from '@mui/material'
import { SpotifyArtist } from '../types'
import { CARD_BG, CARD_HOVER_BG, TEXT_PRIMARY } from '../theme'

interface ArtistCardProps {
  artist: SpotifyArtist
  onClick: (artist: SpotifyArtist) => void
}

export const ArtistCard: React.VFC<ArtistCardProps> = ({ artist, onClick }) => {
  return (
    <Card
      onClick={() => onClick(artist)}
      sx={{
        display: 'flex',
        flexDirection: 'row',
        cursor: 'pointer',
        backgroundColor: CARD_BG,
        border: '1px solid #333',
        '&:hover': { backgroundColor: CARD_HOVER_BG },
      }}
    >
      <CardMedia
        component="img"
        image={artist.images[0]?.url}
        alt={artist.name}
        sx={{ width: 120, flexShrink: 0 }}
      />
      <CardContent>
        <Typography variant="h6" fontWeight="bold" color={TEXT_PRIMARY}>
          {artist.name}
        </Typography>
      </CardContent>
    </Card>
  )
}
