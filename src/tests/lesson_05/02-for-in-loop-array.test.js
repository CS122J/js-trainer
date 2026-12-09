import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_05/02-for-in-loop-array.js"

describe('02 For In Loop Array', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
})

/**
 * INTERNAL LOGIC CHECKS
 * Verify the function uses a for..in loop
 */
export const internalChecks = [
  {
    id: 'has-for-in-loop',
    type: 'loop-construct',
    required: 'for..in',
    prompt: 'Use a for..in loop',
  },
  {
    id: 'has-console-log',
    type: 'has-console-log',
    prompt: 'Log values to the console',
  },
]
