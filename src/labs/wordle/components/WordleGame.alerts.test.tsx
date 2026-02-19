import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from 'react-query'
import { WordleGame } from './WordleGame'
import { WordleProvider } from '../context/WordleContext'
import * as useWordListModule from '../hooks/useWordList'

const mockWordList = ['hello', 'world', 'tests', 'react', 'games']

describe('WordleGame - Alert Functionality', () => {
  let queryClient: QueryClient

  beforeEach(() => {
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
    jest.restoreAllMocks()
  })

  const renderGame = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <WordleProvider>
          <WordleGame />
        </WordleProvider>
      </QueryClientProvider>
    )
  }

  test('shows warning alert for incomplete word', async () => {
    renderGame()

    const enterButton = await screen.findByRole('button', { name: 'Enter' })

    // Type only 3 letters
    userEvent.click(screen.getByRole('button', { name: 'H' }))
    userEvent.click(screen.getByRole('button', { name: 'E' }))
    userEvent.click(screen.getByRole('button', { name: 'L' }))

    userEvent.click(enterButton)

    expect(
      await screen.findByText('Word must be 5 letters')
    ).toBeInTheDocument()
  })

  test('shows success alert for correct word', async () => {
    renderGame()

    await screen.findByRole('button', { name: 'Enter' })

    // Type HELLO (the answer)
    userEvent.click(screen.getByRole('button', { name: 'H' }))
    userEvent.click(screen.getByRole('button', { name: 'E' }))
    userEvent.click(screen.getByRole('button', { name: 'L' }))
    userEvent.click(screen.getByRole('button', { name: 'L' }))
    userEvent.click(screen.getByRole('button', { name: 'O' }))

    userEvent.click(screen.getByRole('button', { name: 'Enter' }))

    expect(await screen.findByText('You won!')).toBeInTheDocument()
  })

  test('shows error alert for incorrect word', async () => {
    renderGame()

    await screen.findByRole('button', { name: 'Enter' })

    // Type WORLD (incorrect)
    userEvent.click(screen.getByRole('button', { name: 'W' }))
    userEvent.click(screen.getByRole('button', { name: 'O' }))
    userEvent.click(screen.getByRole('button', { name: 'R' }))
    userEvent.click(screen.getByRole('button', { name: 'L' }))
    userEvent.click(screen.getByRole('button', { name: 'D' }))

    userEvent.click(screen.getByRole('button', { name: 'Enter' }))

    expect(await screen.findByText('Incorrect guess')).toBeInTheDocument()
  })

  test('alert can be closed by clicking close button', async () => {
    renderGame()

    const enterButton = await screen.findByRole('button', { name: 'Enter' })

    // Trigger alert with empty submission
    userEvent.click(enterButton)

    // Wait for alert to appear
    const alertText = await screen.findByText('Word must be 5 letters')
    expect(alertText).toBeInTheDocument()

    // Click the close button
    const closeButton = screen.getByLabelText('Close')
    userEvent.click(closeButton)

    // Wait for alert to disappear
    await waitFor(() => {
      expect(
        screen.queryByText('Word must be 5 letters')
      ).not.toBeInTheDocument()
    })
  })

  test('alert automatically disappears after 3 seconds', async () => {
    jest.useFakeTimers()

    renderGame()

    const enterButton = await screen.findByRole('button', { name: 'Enter' })

    // Trigger alert
    userEvent.click(enterButton)

    // Wait for alert to appear
    const alertText = await screen.findByText('Word must be 5 letters')
    expect(alertText).toBeInTheDocument()

    // Fast-forward time by 3 seconds
    jest.advanceTimersByTime(3000)

    // Alert should disappear
    await waitFor(() => {
      expect(
        screen.queryByText('Word must be 5 letters')
      ).not.toBeInTheDocument()
    })

    jest.useRealTimers()
  })
})
