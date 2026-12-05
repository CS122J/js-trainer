import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/07-loose-strict-equality.js"

describe('Lesson_02/07 Loose Strict Equality', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a boolean', () => {
    expect(typeof answer).toBe('boolean')
  })

  it('should return false', () => {
    expect(answer).toBe(false)
  })
})
