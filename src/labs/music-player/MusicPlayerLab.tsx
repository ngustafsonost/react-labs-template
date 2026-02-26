import React, { useState } from 'react'
import {
  Box,
  Button,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material'
import { useSpotifySearch } from './hooks/useSpotifySearch'
import { SpotifyAlbum, SpotifyArtist } from './types'
import { useArtistAlbums } from './hooks/useArtistAlbums'
import { useAlbumTracks } from './hooks/useAlbumTracks'
import { SearchView } from './components/SearchView'
import { AlbumView } from './components/AlbumView'
import { TrackView } from './components/TrackView'
import { ACCENT, DARK_BG, TEXT_PRIMARY, TEXT_SECONDARY } from './theme'

export const MusicPlayerLab: React.VFC = () => {
  const [query, setQuery] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedArtist, setSelectedArtist] = useState<SpotifyArtist | null>(
    null
  )
  const [selectedAlbum, setSelectedAlbum] = useState<SpotifyAlbum | null>(null)
  const [albumOffset, setAlbumOffset] = useState(0)

  const { data: searchData, isLoading: searchLoading } =
    useSpotifySearch(searchTerm)
  const { data: albumData, isLoading: albumsLoading } = useArtistAlbums(
    selectedArtist?.id ?? null,
    albumOffset
  )
  const { data: tracksData, isLoading: tracksLoading } = useAlbumTracks(
    selectedAlbum?.id ?? null
  )

  const handleSearch = () => {
    setSearchTerm(query)
    setSelectedArtist(null)
    setSelectedAlbum(null)
    setAlbumOffset(0)
  }

  const goBack = () => {
    if (selectedAlbum) {
      setSelectedAlbum(null)
    } else if (selectedArtist) {
      setSelectedArtist(null)
    }
  }

  const handleArtistClick = (artist: SpotifyArtist) => {
    setAlbumOffset(0)
    setSelectedArtist(artist)
  }

  const renderView = () => {
    if (selectedAlbum)
      return <TrackView album={selectedAlbum} tracksData={tracksData} />
    if (selectedArtist)
      return (
        <AlbumView
          artist={selectedArtist}
          albumData={albumData}
          onAlbumClick={setSelectedAlbum}
          onPrev={() => setAlbumOffset((prev) => prev - 10)}
          onNext={() => setAlbumOffset((prev) => prev + 10)}
        />
      )
    return (
      <SearchView searchData={searchData} onArtistClick={handleArtistClick} />
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 8,
        minHeight: '100vh',
        backgroundColor: DARK_BG,
        paddingBottom: 16,
      }}
    >
      <Typography
        variant="h4"
        sx={{ marginBottom: 3, color: TEXT_PRIMARY, fontWeight: 'bold' }}
      >
        Music Player Lab
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <TextField
          label="Search for an artist"
          variant="outlined"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          sx={{
            width: 400,
            '& .MuiOutlinedInput-root': {
              color: TEXT_PRIMARY,
              '& fieldset': { borderColor: '#444' },
              '&:hover fieldset': { borderColor: ACCENT },
              '&.Mui-focused fieldset': { borderColor: ACCENT },
            },
            '& .MuiInputLabel-root': { color: TEXT_SECONDARY },
            '& .MuiInputLabel-root.Mui-focused': { color: ACCENT },
          }}
        />
        <Button
          variant="contained"
          onClick={handleSearch}
          disabled={!query}
          sx={{
            backgroundColor: ACCENT,
            color: '#000',
            fontWeight: 'bold',
            '&:hover': { backgroundColor: '#17a349' },
            '&.Mui-disabled': { backgroundColor: '#333', color: '#555' },
          }}
        >
          Search
        </Button>
        <Button
          onClick={goBack}
          disabled={!selectedArtist && !selectedAlbum}
          variant="outlined"
          sx={{
            borderColor: '#555',
            color: TEXT_PRIMARY,
            '&:hover': { borderColor: TEXT_PRIMARY },
            '&.Mui-disabled': { borderColor: '#333', color: '#555' },
          }}
        >
          Go Back
        </Button>
        <Button
          variant="contained"
          sx={{
            marginLeft: 8,
            backgroundColor: ACCENT,
            color: '#000',
            fontWeight: 'bold',
            '&:hover': { backgroundColor: '#17a349' },
          }}
          onClick={() => {
            setSelectedAlbum(null)
            setSearchTerm('')
            setAlbumOffset(0)
            setSelectedArtist({
              id: '7lT3L6Lp6GjFoIywTz6Ypk',
              name: 'Kjell',
              images: [],
              followers: { total: 0 },
            })
          }}
        >
          Kjell
        </Button>
      </Box>

      {renderView()}

      {searchLoading && (
        <Box sx={{ marginTop: 4 }}>
          <CircularProgress sx={{ color: ACCENT }} />
        </Box>
      )}
      {albumsLoading && (
        <Box sx={{ marginTop: 4 }}>
          <CircularProgress sx={{ color: ACCENT }} />
        </Box>
      )}
      {tracksLoading && (
        <Box sx={{ marginTop: 4 }}>
          <CircularProgress sx={{ color: ACCENT }} />
        </Box>
      )}
    </Box>
  )
}
