import { GameBoard } from './GameBoard'
import { GameRow } from './GameRow'
import { GameTile } from './GameTile'
import { Alerts } from './Alerts'
import { Button, Box, Stack } from '@mui/material'
import { useWordleContext } from '../context/WordleContext'

interface WordleGameProps {
  autoHideDuration?: number | null
}

export const WordleGame: React.VFC<WordleGameProps> = ({
  autoHideDuration = 3000,
}) => {
  const {
    currentGuess,
    attempts,
    gameStatus,
    isLoading,
    alertOpen,
    alertMessage,
    alertSeverity,
    clickKey,
    resetGame,
    closeAlert,
    getLetterStatus,
  } = useWordleContext()

  if (isLoading) return <div>Loading...</div>

  const currentRow = attempts.length

  function getBoard() {
    const colNum = 5
    const rowNum = 6

    return (
      <Box sx={{ marginBottom: 5 }}>
        {Array.from({ length: rowNum }).map((_, rowIndex) => (
          <GameRow key={rowIndex}>
            {Array.from({ length: colNum }).map((_, colIndex) => {
              //if rowIndex = to attempts then show attempt instead of currentGuess
              if (attempts[rowIndex]) {
                const letter = attempts[rowIndex][colIndex]
                return (
                  <GameTile
                    key={colIndex}
                    letter={letter}
                    status={getLetterStatus(letter, colIndex)}
                  />
                )
              } else {
                return (
                  <GameTile
                    key={colIndex}
                    letter={
                      rowIndex === currentRow ? currentGuess[colIndex] : ''
                    }
                  />
                )
              }
            })}
          </GameRow>
        ))}
      </Box>
    )
  }

  function getKeys() {
    const row1 = 'QWERTYUIOP'.split('')
    const row2 = 'ASDFGHJKL'.split('')
    const row3 = ['Enter', ...'ZXCVBNM'.split(''), 'Delete']

    const rows = [row1, row2, row3]

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        {rows.map((row, rowIndex) => (
          <Box
            sx={{
              display: 'flex',
              gap: 0.75, // 6px horizontal space between keys
            }}
            key={rowIndex}
          >
            {row.map((letter, index) => (
              <Button
                onClick={() => clickKey(letter)}
                sx={{ height: 60 }}
                variant="contained"
                key={index}
              >
                {letter}
              </Button>
            ))}
          </Box>
        ))}
      </Box>
    )
  }

  return (
    <>
      <Alerts
        open={alertOpen}
        message={alertMessage}
        severity={alertSeverity}
        onClose={closeAlert}
        autoHideDuration={autoHideDuration}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignContent: 'center',
          alignItems: 'center',
        }}
      >
        <Stack>
          <GameBoard>
            {getBoard()}
            <Button
              variant="contained"
              sx={{ marginBottom: 5 }}
              onClick={() => resetGame()}
              disabled={gameStatus === 'inprogress'}
            >
              New Game
            </Button>
            {getKeys()}
          </GameBoard>
        </Stack>
      </Box>
    </>
  )
}
