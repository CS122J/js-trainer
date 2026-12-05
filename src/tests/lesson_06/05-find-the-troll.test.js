import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_06/05-find-the-troll.js"

describe('05 Find The Troll', () => {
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
