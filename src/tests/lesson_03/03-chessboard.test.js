import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_03/03-chessboard.js"

describe('Lesson_03/03 Chessboard', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a string', () => {
    expect(typeof answer).toBe('string')
  })

  it('should contain " #"', () => {
    expect(String(answer).includes(' #')).toBe(true)
  })

  it('should contain "# "', () => {
    expect(String(answer).includes('# ')).toBe(true)
  })
})
