import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/11-ternary-operator.js"

describe('Lesson_02/11 Ternary Operator', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a string', () => {
    expect(typeof answer).toBe('string')
  })

  it('should return the correct result', () => {
    expect(answer).toBe('You can go to the beach')
  })
})
