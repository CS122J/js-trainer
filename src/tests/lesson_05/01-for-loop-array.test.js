import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_05/01-for-loop-array.js"

describe('01 For Loop Array', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
})

/**
 * INTERNAL LOGIC CHECKS
 * Verify the function uses a standard for loop and iterates over an array
 */
export const internalChecks = [
  {
    id: 'has-for-loop',
    type: 'loop-construct',
    required: 'standard',
    prompt: 'Use a standard for loop',
  },
  {
    id: 'has-console-log',
    type: 'has-console-log',
    prompt: 'Log values to the console',
  },
]
