import { Box, Button, styled, Stack } from '@mui/material'
import React from 'react'
import { useTimer } from '.'
import { Time } from './types'
import logo from '../../logo.svg'

export type TimerProps = {
  displayFormat?: string
}

const TimeDisplay = styled('div')({
  background: '#282c34',
})

const TimerImage = styled('img', {
  shouldForwardProp: (prop) =>
    ['src', 'isActive', 'size'].includes(prop.toString()),
})<{ isActive: boolean; size?: number }>(({ isActive = true, size = 300 }) => ({
  '@keyframes spinning-image': {
    from: {
      transform: 'rotate(0deg)',
    },
    to: {
      transform: 'rotate(360deg)',
    },
  },
  height: size,
  animation: 'spinning-image infinite 10s linear',
  animationPlayState: isActive ? 'running' : 'paused',
}))

export const Timer: React.FC<TimerProps> = (props) => {
  const { displayFormat = 'hh:mm:ss', children } = props
  const { time, start, pause, reset, isActive } = useTimer()

  const formatTime = (time: Time) => {
    // TODO: Use display format to return formatted time
    return `${time.hours.toString().padStart(2, '0')}:${time.minutes
      .toString()
      .padStart(2, '0')}:${time.seconds.toString().padStart(2, '0')}`
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignContent: 'center',
          alignItems: 'center',
        }}
      >
        <TimerImage src={logo} isActive={isActive}></TimerImage>
        <TimeDisplay>{formatTime(time)}</TimeDisplay>
        <Stack direction="column" spacing={2} sx={{ display: 'flex' }}>
          {!isActive && (
            <Button variant="outlined" color="success" onClick={start}>
              Start
            </Button>
          )}
          {isActive && (
            <Button variant="outlined" color="success" onClick={pause}>
              Pause
            </Button>
          )}
          <Button variant="text" color="secondary" onClick={reset}>
            Reset
          </Button>
        </Stack>
      </Box>
    </>
  )
}
