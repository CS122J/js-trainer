import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_07/04-whats-it-gonna-take.js"

describe('04 Whats It Gonna Take', () => {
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
