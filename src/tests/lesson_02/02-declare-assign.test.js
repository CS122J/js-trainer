import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/02-declare-assign.js"

describe('Lesson_02/02 Declare Assign', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a number', () => {
    expect(typeof answer).toBe('number')
  })

  it('should return 50', () => {
    expect(answer).toBe(50)
  })
})
