import { useQuery } from 'react-query'
import { SpotifyAlbumsResult } from '../types'
import { useSpotifyToken } from './useSpotifyToken'

const fetchArtistAlbums = async (
  artistId: string,
  token: string,
  offset: number
): Promise<SpotifyAlbumsResult> => {
  const params = new URLSearchParams({
    limit: '10',
    include_groups: 'album',
    offset: String(offset),
  })

  const response = await fetch(
    `https://api.spotify.com/v1/artists/${artistId}/albums?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch artist albums')
  }

  return response.json()
}

export const useArtistAlbums = (artistId: string | null, offset: number) => {
  const { data: token } = useSpotifyToken()

  return useQuery(
    ['artistAlbums', artistId, offset],
    () => fetchArtistAlbums(artistId!, token!, offset),
    {
      enabled: !!token && !!artistId,
    }
  )
}
