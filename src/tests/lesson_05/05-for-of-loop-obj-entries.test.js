import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_05/05-for-of-loop-obj-entries.js"

describe('05 For Of Loop Obj Entries', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
})

/**
 * INTERNAL LOGIC CHECKS
 * Verify the function uses a for..of loop
 */
export const internalChecks = [
  {
    id: 'has-for-of-loop',
    type: 'loop-construct',
    required: 'for..of',
    prompt: 'Use a for..of loop',
  },
  {
    id: 'has-console-log',
    type: 'has-console-log',
    prompt: 'Log values to the console',
  },
]
