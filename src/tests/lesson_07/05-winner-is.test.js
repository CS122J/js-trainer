import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_07/05-winner-is.js"

describe('05 Winner Is', () => {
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
