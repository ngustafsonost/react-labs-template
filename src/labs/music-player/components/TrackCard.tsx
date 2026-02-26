import React from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import { SpotifyTrack } from '../types'
import { CARD_BG, TEXT_PRIMARY, TEXT_SECONDARY } from '../theme'

interface TrackCardProps {
  track: SpotifyTrack
}

export const TrackCard: React.VFC<TrackCardProps> = ({ track }) => {
  const minutes = Math.floor(track.duration_ms / 60000)
  const seconds = String(
    Math.floor((track.duration_ms % 60000) / 1000)
  ).padStart(2, '0')

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'row',
        width: 600,
        backgroundColor: CARD_BG,
        border: '1px solid #333',
      }}
    >
      <CardContent>
        <Typography variant="body1" fontWeight="bold" color={TEXT_PRIMARY}>
          {track.track_number}. {track.name}
        </Typography>
        <Typography variant="body2" color={TEXT_SECONDARY}>
          {minutes}:{seconds}
        </Typography>
      </CardContent>
    </Card>
  )
}
