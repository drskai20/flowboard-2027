import { useEffect, useReducer } from 'react'
import { createSeedData } from '../data/seed'
import { boardReducer } from '../lib/board'
import { loadBoardData, saveBoardData } from '../lib/storage'

export function useBoard() {
  const [data, dispatch] = useReducer(boardReducer, undefined, () => {
    return loadBoardData() ?? createSeedData()
  })

  useEffect(() => {
    saveBoardData(data)
  }, [data])

  return { data, dispatch }
}
