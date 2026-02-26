import React from 'react'
import { Card, CardMedia, CardContent, Typography } from '@mui/material'
import { SpotifyAlbum } from '../types'
import { CARD_BG, CARD_HOVER_BG, TEXT_PRIMARY, TEXT_SECONDARY } from '../theme'

interface AlbumCardProps {
  album: SpotifyAlbum
  onClick: (album: SpotifyAlbum) => void
}

export const AlbumCard: React.VFC<AlbumCardProps> = ({ album, onClick }) => {
  return (
    <Card
      onClick={() => onClick(album)}
      sx={{
        display: 'flex',
        flexDirection: 'row',
        width: 600,
        cursor: 'pointer',
        backgroundColor: CARD_BG,
        border: '1px solid #333',
        '&:hover': { backgroundColor: CARD_HOVER_BG },
      }}
    >
      <CardMedia
        component="img"
        image={album.images[0]?.url}
        alt={album.name}
        sx={{ width: 120, flexShrink: 0 }}
      />
      <CardContent>
        <Typography variant="h6" fontWeight="bold" color={TEXT_PRIMARY}>
          {album.name}
        </Typography>
        <Typography variant="body2" color={TEXT_SECONDARY}>
          {album.release_date}
        </Typography>
        <Typography variant="body2" color={TEXT_SECONDARY}>
          {album.total_tracks} tracks
        </Typography>
      </CardContent>
    </Card>
  )
}
