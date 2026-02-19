/* eslint-disable @typescript-eslint/no-empty-function */
import { useState, useEffect } from 'react'
import { Time, UseTimer } from './types'

const initialTime: Time = {
  seconds: 0,
  minutes: 0,
  hours: 0,
}

export const useTimer = (): UseTimer => {
  const [time, setTime] = useState<Time>(initialTime)
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [isActive, setIsActive] = useState(false)

  const pause = () => {
    setIsActive(false)
  }
  const start = () => {
    setIsActive(true)
  }
  const reset = () => {
    setIsActive(false)
    setTotalSeconds(0)
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive) {
      interval = setInterval(() => {
        setTotalSeconds((prev) => prev + 1)
      }, 1000)
    }

    //cleanup
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive])

  useEffect(() => {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    setTime({ seconds, minutes, hours })
  }, [totalSeconds])

  return {
    time,
    pause,
    start,
    reset,
    isActive,
  }
}
