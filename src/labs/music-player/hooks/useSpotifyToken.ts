import { useQuery } from 'react-query'

const clientId = process.env.REACT_APP_SPOTIFY_CLIENT_ID
const clientSecret = process.env.REACT_APP_SPOTIFY_CLIENT_SECRET

const fetchToken = async (): Promise<string> => {
  const credentials = btoa(`${clientId}:${clientSecret}`)

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })

  if (!response.ok) {
    throw new Error('Failed to fetch Spotify token')
  }

  const data = await response.json()
  return data.access_token
}

export const useSpotifyToken = () => {
  return useQuery('spotifyToken', fetchToken, {
    staleTime: 1000 * 60 * 55, // tokens expire after 60 min, refresh after 55
  })
}
