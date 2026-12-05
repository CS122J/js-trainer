import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/06-comparison-operator.js"

describe('Lesson_02/06 Comparison Operator', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a boolean', () => {
    expect(typeof answer).toBe('boolean')
  })

  it('should return true', () => {
    expect(answer).toBe(true)
  })
})
