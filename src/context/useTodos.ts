import { useContext } from 'react'
import { TodoContext } from './todo-context'

// Reads the to-do store. Must be used under TodoProvider.
export function useTodos() {
  const value = useContext(TodoContext)
  if (!value) {
    throw new Error('useTodos must be used within TodoProvider')
  }
  return value
}
