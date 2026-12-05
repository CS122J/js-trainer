import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/10-have-day-off.js"

describe('Lesson_02/10 Have Day Off', () => {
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
