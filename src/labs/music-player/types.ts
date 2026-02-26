export interface SpotifyImage {
  url: string
  width: number
  height: number
}

export interface SpotifyArtist {
  id: string
  name: string
  images: SpotifyImage[]
  genres?: string[]
  followers: {
    total: number
  }
}

export interface SpotifySearchResults {
  artists: {
    items: SpotifyArtist[]
  }
}

export interface SpotifyAlbum {
  id: string
  name: string
  release_date: string
  total_tracks: number
  images: SpotifyImage[]
  album_type: 'album' | 'single' | 'compilation'
}

export interface SpotifyAlbumsResult {
  items: SpotifyAlbum[]
  total: number
  next: string | null
  previous: string | null
}

export interface SpotifyTrack {
  id: string
  name: string
  duration_ms: number
  track_number: number
}

export interface SpotifyTracksResult {
  items: SpotifyTrack[]
}
