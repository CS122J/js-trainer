import { describe, it, expect } from 'vitest'
import { answer } from './01-escape-characters.js'

describe('Lesson_02/01 Escape Characters', () => {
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
    expect(answer).toBe('The quick brown fox jumps over the lazy dog. \nI said, "Hello!"')
  })
})
