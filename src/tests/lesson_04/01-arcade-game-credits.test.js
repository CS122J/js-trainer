import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_04/01-arcade-game-credits.js"

describe('01 Arcade Game Credits', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
  it('should return a string', () => {
    expect(typeof answer).toBe("string")
  })
  it('should return the correct result', () => {
    expect(answer).toBe("string")
  })
})
