import React, { createContext, useContext, useState, useEffect } from 'react'
import { useWordList } from '../hooks/useWordList'
import { AlertSeverity } from '../components/Alerts'
import { LetterStatus } from '../types'

// ---------------------------------------------------------------------------
// 1. Types
// ---------------------------------------------------------------------------

type GameStatus = 'inprogress' | 'win' | 'lose'

type WordleContextType = {
  // State
  currentWord: string
  currentGuess: string
  attempts: string[]
  gameStatus: GameStatus
  wordList: string[] | undefined
  isLoading: boolean
  alertOpen: boolean
  alertMessage: string
  alertSeverity: AlertSeverity
  // Actions
  clickKey: (key: string) => void
  resetGame: () => void
  closeAlert: () => void
  getLetterStatus: (letter: string, position: number) => LetterStatus
}

// ---------------------------------------------------------------------------
// 2. Create the Context
//    - undefined default forces consumers to always be inside a provider
// ---------------------------------------------------------------------------

const WordleContext = createContext<WordleContextType | undefined>(undefined)

// ---------------------------------------------------------------------------
// 3. Provider - owns all state and logic
// ---------------------------------------------------------------------------

export const WordleProvider: React.FC = ({ children }) => {
  const [currentWord, setCurrentWord] = useState('')
  const [currentGuess, setCurrentGuess] = useState('')
  const [attempts, setAttempts] = useState<string[]>([])
  const [gameStatus, setGameStatus] = useState<GameStatus>('inprogress')
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertSeverity, setAlertSeverity] = useState<AlertSeverity>('info')

  const { data: wordList, isLoading } = useWordList()

  // Pick a new word whenever currentWord is empty (start of game or after reset)
  useEffect(() => {
    if (wordList && wordList.length > 0 && currentWord === '') {
      getNewWord()
    }
  }, [wordList, currentWord])

  function getNewWord() {
    if (wordList && wordList.length > 0) {
      const randomIndex = Math.floor(Math.random() * wordList.length)
      const randomWord = wordList[randomIndex]
      if (randomWord) {
        setCurrentWord(randomWord.toUpperCase())
      }
    }
  }

  function showAlert(message: string, severity: AlertSeverity) {
    setAlertMessage(message)
    setAlertSeverity(severity)
    setAlertOpen(true)
  }

  function checkWord(word: string) {
    console.log('Checking word:', word, 'against', currentWord)
    return word === currentWord
  }

  function checkIfWordIsValid(word: string) {
    return wordList?.includes(word.toLowerCase())
  }

  function clickKey(key: string) {
    if (gameStatus !== 'inprogress') return
    if (!currentWord) return

    if (key === 'Enter') {
      if (currentGuess.length === 5) {
        if (!checkIfWordIsValid(currentGuess)) {
          showAlert('Not a valid word', 'warning')
          return
        }
        setAttempts((prev) => [...prev, currentGuess])
        setCurrentGuess('')

        if (checkWord(currentGuess)) {
          showAlert('You won!', 'success')
          setGameStatus('win')
        } else if (attempts.length + 1 >= 6) {
          setGameStatus('lose')
          showAlert(`Game over! The word was ${currentWord}`, 'error')
        } else {
          showAlert('Incorrect guess', 'error')
        }
      } else {
        showAlert('Word must be 5 letters', 'warning')
      }
    } else if (key === 'Delete') {
      setCurrentGuess((prev) => prev.slice(0, -1))
    } else if (currentGuess.length < 5) {
      setCurrentGuess((prev) => prev + key)
    }
  }

  function resetGame() {
    setCurrentGuess('')
    setAttempts([])
    setGameStatus('inprogress')
    setCurrentWord('') // triggers useEffect to pick a new word
    setAlertOpen(false)
  }

  function getLetterStatus(letter: string, position: number): LetterStatus {
    if (currentWord[position] === letter) return 'correct'
    if (currentWord.includes(letter)) return 'present'
    return 'absent'
  }

  return (
    <WordleContext.Provider
      value={{
        currentWord,
        currentGuess,
        attempts,
        gameStatus,
        wordList,
        isLoading,
        alertOpen,
        alertMessage,
        alertSeverity,
        clickKey,
        resetGame,
        closeAlert: () => setAlertOpen(false),
        getLetterStatus,
      }}
    >
      {children}
    </WordleContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// 4. Custom Hook - how components access the context
//    - Throws a helpful error if used outside of WordleProvider
// ---------------------------------------------------------------------------

export function useWordleContext() {
  const context = useContext(WordleContext)
  if (context === undefined) {
    throw new Error('useWordleContext must be used within a WordleProvider')
  }
  return context
}
