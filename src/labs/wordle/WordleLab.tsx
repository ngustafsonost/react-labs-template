import React from 'react'
import { WordleGame } from './components/WordleGame'
import { LabProvider } from '../LabProvider'
import { WordleProvider } from './context/WordleContext'

export const WordleLabTest: React.VFC = () => {
  return (
    <LabProvider>
      <WordleProvider>
        <div>
          <h1>Wordle Lab</h1>
          <WordleGame />
        </div>
      </WordleProvider>
    </LabProvider>
  )
}
