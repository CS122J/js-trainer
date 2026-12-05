import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/09-more-operators.js"

describe('Lesson_02/09 More Operators', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a number', () => {
    expect(typeof answer).toBe('number')
  })

  it('should return 2', () => {
    expect(answer).toBe(2)
  })
})
