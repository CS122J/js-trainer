import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/08-math-operations.js"

describe('Lesson_02/08 Math Operations', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a number', () => {
    expect(typeof answer).toBe('number')
  })

  it('should return 15', () => {
    expect(answer).toBe(15)
  })
})
