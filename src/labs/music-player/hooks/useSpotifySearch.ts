import { useQuery } from 'react-query'
import { SpotifySearchResults } from '../types'
import { useSpotifyToken } from './useSpotifyToken'

const fetchSearch = async (
  query: string,
  token: string
): Promise<SpotifySearchResults> => {
  const params = new URLSearchParams({ q: query, type: 'artist', limit: '10' })

  const response = await fetch(`https://api.spotify.com/v1/search?${params}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch search results')
  }

  return response.json()
}

export const useSpotifySearch = (query: string) => {
  const { data: token } = useSpotifyToken()

  return useQuery(['spotifySearch', query], () => fetchSearch(query, token!), {
    enabled: !!token && !!query,
  })
}
