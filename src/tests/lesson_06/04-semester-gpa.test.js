import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_06/04-semester-gpa.js"

describe('04 Semester Gpa', () => {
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
