import { useQuery } from 'react-query'
import { SpotifyTracksResult } from '../types'
import { useSpotifyToken } from './useSpotifyToken'

const fetchAlbumTracks = async (
  albumId: string,
  token: string
): Promise<SpotifyTracksResult> => {
  const response = await fetch(
    `https://api.spotify.com/v1/albums/${albumId}/tracks`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch album tracks')
  }

  return response.json()
}

export const useAlbumTracks = (albumId: string | null) => {
  const { data: token } = useSpotifyToken()

  return useQuery(
    ['albumTracks', albumId],
    () => fetchAlbumTracks(albumId!, token!),
    {
      enabled: !!token && !!albumId,
    }
  )
}
