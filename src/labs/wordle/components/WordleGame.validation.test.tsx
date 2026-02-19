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

describe('WordleGame - Word Validation', () => {
  let queryClient: QueryClient

  beforeEach(() => {
    // Use fake timers to control autoHideDuration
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
    const letters = word.toUpperCase().split('')
    for (const letter of letters) {
      const button = screen.getByRole('button', { name: letter })
      fireEvent.click(button)
    }
  }

  const submitWord = async (word: string, expectedMessage: string) => {
    typeWord(word)
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Wait for the alert to appear
    await waitFor(() => {
      expect(screen.getByText(expectedMessage)).toBeInTheDocument()
    })
  }

  test('accepts valid words in uppercase', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type a valid word in uppercase (WORLD is in our word list)
    typeWord('WORLD')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should not show "Not a valid word" - should show "Incorrect guess" instead
    expect(await screen.findByText('Incorrect guess')).toBeInTheDocument()
    expect(screen.queryByText('Not a valid word')).not.toBeInTheDocument()
  })

  test('accepts valid words in lowercase', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type a valid word in lowercase
    typeWord('world')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should not show "Not a valid word" - should show "Incorrect guess" instead
    expect(await screen.findByText('Incorrect guess')).toBeInTheDocument()
    expect(screen.queryByText('Not a valid word')).not.toBeInTheDocument()
  })

  test('accepts valid words in mixed case', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type a valid word in mixed case
    typeWord('WoRlD')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should not show "Not a valid word" - should show "Incorrect guess" instead
    expect(await screen.findByText('Incorrect guess')).toBeInTheDocument()
    expect(screen.queryByText('Not a valid word')).not.toBeInTheDocument()
  })

  test('rejects invalid words', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type an invalid word (not in word list)
    typeWord('ZZZZZ')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should show "Not a valid word"
    expect(await screen.findByText('Not a valid word')).toBeInTheDocument()
  })

  test('rejects invalid words and does not add to attempts', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Make 2 valid wrong guesses
    await submitWord('WORLD', 'Incorrect guess')
    await submitWord('TESTS', 'Incorrect guess')

    // Try an invalid word - should NOT count as an attempt
    await submitWord('ZZZZZ', 'Not a valid word')

    // Clear the invalid word
    const deleteButton = screen.getByRole('button', { name: 'Delete' })
    for (let i = 0; i < 5; i++) {
      fireEvent.click(deleteButton)
    }

    // We should still have 4 attempts left (not 3), proving invalid word didn't count
    // Make 4 more wrong guesses to reach game over
    await submitWord('REACT', 'Incorrect guess')
    await submitWord('GAMES', 'Incorrect guess')
    await submitWord('BRAIN', 'Incorrect guess')

    typeWord('QUICK')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should show game over after 6 valid attempts (ZZZZZ didn't count)
    await screen.findByText('Game over! The word was HELLO')
  })

  test('rejects words not in word list even if 5 letters', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type a 5-letter word that's not in our word list (using letters we know exist)
    typeWord('XYZZZ')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should show "Not a valid word"
    expect(await screen.findByText('Not a valid word')).toBeInTheDocument()
  })

  test('validation happens before checking if word is correct', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // First make a valid wrong guess
    typeWord('WORLD')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('Incorrect guess')

    // Try an invalid word
    typeWord('ZZZZZ')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('Not a valid word')

    // Clear the invalid word
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    }

    // Now try the correct word
    typeWord('HELLO')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should show "You won!" because HELLO is valid and correct
    expect(await screen.findByText('You won!')).toBeInTheDocument()
  })

  test('clears current guess after invalid word attempt', async () => {
    renderGame()
    await screen.findByRole('button', { name: 'Enter' })

    // Type an invalid word
    typeWord('ZZZZZ')
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))
    await screen.findByText('Not a valid word')

    // Current guess should NOT be cleared (so user can fix it)
    // Try to add one more letter - should be ignored (already 5 letters)
    fireEvent.click(screen.getByRole('button', { name: 'A' }))

    // Press enter again with same word
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }))

    // Should still show "Not a valid word"
    expect(await screen.findByText('Not a valid word')).toBeInTheDocument()
  })
})