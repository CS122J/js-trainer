import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_07/02-congratulate-winner.js"

describe('02 Congratulate Winner', () => {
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
