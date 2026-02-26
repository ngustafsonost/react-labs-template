import React from 'react'
import { Box, Card, CardContent, CardMedia, Typography } from '@mui/material'
import { SpotifyAlbum, SpotifyTracksResult } from '../types'
import { TrackCard } from './TrackCard'
import { CARD_BG, TEXT_PRIMARY, TEXT_SECONDARY } from '../theme'

interface TrackViewProps {
  album: SpotifyAlbum
  tracksData: SpotifyTracksResult | undefined
}

export const TrackView: React.VFC<TrackViewProps> = ({ album, tracksData }) => {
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
      <Card
        sx={{
          display: 'flex',
          flexDirection: 'row',
          width: 600,
          backgroundColor: CARD_BG,
          border: '1px solid #333',
        }}
      >
        <CardMedia
          component="img"
          image={album.images[0]?.url}
          alt={album.name}
          sx={{ width: 120, flexShrink: 0 }}
        />
        <CardContent>
          <Typography variant="h5" fontWeight="bold" color={TEXT_PRIMARY}>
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
      {tracksData?.items.map((track) => (
        <TrackCard key={track.id} track={track} />
      ))}
    </Box>
  )
}
