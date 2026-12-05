import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_04/03-character-counting.js"

describe('03 Character Counting', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
  it('should return a number', () => {
    expect(typeof answer).toBe("number")
  })
  it('should return the correct result', () => {
    expect(answer).toBe("number")
  })
  it('should return 5', () => {
    expect(answer).toBe(5)
  })
})
