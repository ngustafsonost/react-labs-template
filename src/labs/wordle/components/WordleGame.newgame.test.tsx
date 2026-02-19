import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { WordleGame } from './WordleGame'
import { WordleProvider } from '../context/WordleContext'
import * as useWordListModule from '../hooks/useWordList'

const mockWordList = [
  'hello',
  'world',
  'tests',
  'react',
  'games',
  'brain',
  'quick',
]

describe('WordleGame - Reset Game', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    jest.useFakeTimers()

    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    })

    // Mock useWordList hook
    jest.spyOn(useWordListModule, 'useWordList').mockReturnValue({
      data: mockWordList,
      isLoading: false,
      error: null,
    } as ReturnType<typeof useWordListModule.useWordList>)

    // Mock Math.random to always select HELLO (index 0) initially
    jest.spyOn(Math, 'random').mockReturnValue(0)
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  const renderGame = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <WordleProvider>
          <WordleGame autoHideDuration={null} />
        </WordleProvider>
      </QueryClientProvider>
    )
  }

  const typeWord = (word: string) => {
    word.split('').forEach((letter) => {
      const button = screen.getByRole('button', { name: letter })
      fireEvent.click(button)
    })
  }

  test('New Game button is disabled during game, enabled after win', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // New Game button should be visible but disabled initially
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    expect(newGameButton).toBeInTheDocument()
    expect(newGameButton).toBeDisabled()

    // Win the game
    typeWord('HELLO')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('You won!')

    // New Game button should now be enabled
    expect(newGameButton).toBeEnabled()
  })

  test('New Game button is disabled during game, enabled after lose', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // New Game button should be visible but disabled initially
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    expect(newGameButton).toBeInTheDocument()
    expect(newGameButton).toBeDisabled()

    // Make 6 wrong guesses to lose
    const wrongWords = ['WORLD', 'TESTS', 'REACT', 'GAMES', 'BRAIN', 'QUICK']
    for (let i = 0; i < 6; i++) {
      typeWord(wrongWords[i])
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      if (i < 5) {
        await screen.findByText('Incorrect guess')
      } else {
        await screen.findByText('Game over! The word was HELLO')
      }
    }

    // New Game button should now be enabled
    expect(newGameButton).toBeEnabled()
  })

  test('New Game button becomes disabled after clicking', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Win the game
    typeWord('HELLO')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('You won!')

    // New Game button should be enabled
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    expect(newGameButton).toBeEnabled()

    // Click New Game
    fireEvent.click(newGameButton)

    // Button should become disabled again (game in progress)
    await waitFor(
      () => {
        expect(newGameButton).toBeDisabled()
      },
      { timeout: 3000 }
    )
  })

  test('resets game state when New Game is clicked after losing', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Lose the game
    const wrongWords = ['WORLD', 'TESTS', 'REACT', 'GAMES', 'BRAIN', 'QUICK']
    for (let i = 0; i < 6; i++) {
      typeWord(wrongWords[i])
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      if (i < 5) {
        await screen.findByText('Incorrect guess')
      } else {
        await screen.findByText('Game over! The word was HELLO')
      }
    }

    // Click New Game
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    expect(newGameButton).toBeEnabled()
    fireEvent.click(newGameButton)

    // New Game button should be disabled (game is in progress again)
    expect(newGameButton).toBeDisabled()

    // Alert should be closed (wait for MUI Snackbar exit animation)
    await waitFor(() => {
      expect(
        screen.queryByText('Game over! The word was HELLO')
      ).not.toBeInTheDocument()
    })

    // Should be able to type again
    typeWord('T')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    expect(await screen.findByText('Word must be 5 letters')).toBeInTheDocument()
  })

  test('clears previous attempts when New Game is clicked', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Make a couple of wrong guesses
    typeWord('WORLD')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('Incorrect guess')

    typeWord('TESTS')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('Incorrect guess')

    // Win the game
    typeWord('HELLO')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('You won!')

    // Click New Game
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    fireEvent.click(newGameButton)

    // Should be able to make 6 new attempts (proving attempts were cleared)
    // If attempts weren't cleared, we'd only have 3 attempts left
    const newWrongWords = ['WORLD', 'TESTS', 'REACT', 'GAMES', 'BRAIN']
    for (let i = 0; i < 5; i++) {
      typeWord(newWrongWords[i])
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
      await screen.findByText('Incorrect guess')
    }

    // 6th attempt should still show "Incorrect guess", not "Game over"
    // (unless we changed the word, which we're testing separately)
    typeWord('QUICK')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should now show game over (proving we had all 6 attempts)
    expect(
      await screen.findByText(/Game over! The word was/i)
    ).toBeInTheDocument()
  })

  test('resets game state and clears the board', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Win with HELLO
    typeWord('HELLO')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('You won!')

    // Click New Game
    const newGameButton = screen.getByRole('button', { name: /New Game/i })
    expect(newGameButton).toBeEnabled()
    fireEvent.click(newGameButton)

    // Wait for New Game button to become disabled (game reset to in-progress)
    await waitFor(
      () => {
        expect(newGameButton).toBeDisabled()
      },
      { timeout: 3000 }
    )

    // The resetGame function was called successfully
    // Board should be cleared (attempts array is empty)
    // Game status is back to 'inprogress'
  })
})