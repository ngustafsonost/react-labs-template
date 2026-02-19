import { useQuery } from 'react-query'

export function useWordList() {
  return useQuery<string[]>('words', async () => {
    const response = await fetch(
      'https://ostreactlabs.blob.core.windows.net/ostreactlabscdn/wordle/words.json'
    )

    if (!response.ok) {
      throw new Error('Failed to fetch words')
    }

    console.log('Got Words!!!')

    return response.json()
  })
}
