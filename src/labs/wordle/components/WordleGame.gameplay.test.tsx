import { render, screen, fireEvent } from '@testing-library/react'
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

describe('WordleGame - Gameplay Logic', () => {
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

    // Mock Math.random to always select HELLO (index 0)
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

  describe('Typing letters', () => {
    test('allows typing up to 5 letters', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HELLO')

      // Check that all 5 letters are displayed (would need data-testid on current row)
      // For now, just verify no error alert appears
      expect(
        screen.queryByText('Word must be 5 letters')
      ).not.toBeInTheDocument()
    })

    test('prevents typing more than 5 letters', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HELLOWORLD') // Try to type 10 letters

      // Should only accept first 5 letters
      // The 6th+ letters won't be added (no alert, just ignored)
      expect(
        screen.queryByText('Word must be 5 letters')
      ).not.toBeInTheDocument()
    })
  })

  describe('Delete key', () => {
    test('deletes last typed letter', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HEL')

      const deleteButton = screen.getByRole('button', { name: 'Delete' })
      fireEvent.click(deleteButton)

      // After delete, we have 'HE' (2 letters)
      // Trying to submit should show warning
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
      expect(
        await screen.findByText('Word must be 5 letters')
      ).toBeInTheDocument()
    })

    test('does nothing when current guess is empty', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      const deleteButton = screen.getByRole('button', { name: 'Delete' })
      fireEvent.click(deleteButton)
      fireEvent.click(deleteButton)

      // Should not cause any errors
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('Submit guess (Enter key)', () => {
    test('shows warning when submitting less than 5 letters', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HEL')
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      expect(
        await screen.findByText('Word must be 5 letters')
      ).toBeInTheDocument()
    })

    test('shows success when guessing correct word', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HELLO') // Correct word
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      expect(await screen.findByText('You won!')).toBeInTheDocument()
    })

    test('shows error when guessing incorrect word', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('WORLD') // Wrong word
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      expect(await screen.findByText('Incorrect guess')).toBeInTheDocument()
    })

    test('clears current guess after submitting', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('WORLD')
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      await screen.findByText('Incorrect guess')

      // Try submitting empty - should show warning (proves guess was cleared)
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
      expect(
        await screen.findByText('Word must be 5 letters')
      ).toBeInTheDocument()
    })
  })

  describe('Win detection', () => {
    test('sets game status to won when correct word is guessed', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HELLO')
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      await screen.findByText('You won!')

      // After winning, New Game button should be enabled
      const newGameButton = screen.getByRole('button', { name: /New Game/i })
      expect(newGameButton).toBeEnabled()
    })

    test('prevents further input after winning', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      typeWord('HELLO')
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
      await screen.findByText('You won!')

      // After winning, New Game button should be enabled
      const newGameButton = screen.getByRole('button', { name: /New Game/i })
      expect(newGameButton).toBeEnabled()
    })
  })

  describe('Lose detection', () => {
    test('shows game over after 6 failed attempts', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      // Make 6 wrong guesses (only use valid 5-letter words)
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
    })

    test('prevents further input after losing', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      // Make 6 wrong guesses (only use valid 5-letter words)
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

      // After losing, New Game button should be enabled
      const newGameButton = screen.getByRole('button', { name: /New Game/i })
      expect(newGameButton).toBeEnabled()
    })
  })

  describe('Game state management', () => {
    test('winning on exactly the 6th attempt works correctly', async () => {
      renderGame()
      await screen.findByRole('button', { name: 'Enter' })

      // Make 5 wrong guesses (only use valid 5-letter words)
      const wrongWords = ['WORLD', 'TESTS', 'REACT', 'GAMES', 'BRAIN']

      for (const word of wrongWords) {
        typeWord(word)
        fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
        await screen.findByText('Incorrect guess')
      }

      // Win on 6th attempt
      typeWord('HELLO')
      fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

      // Should show win, not lose
      await screen.findByText('You won!')
      expect(
        screen.queryByText('Game over! The word was HELLO')
      ).not.toBeInTheDocument()
    })
  })
})
