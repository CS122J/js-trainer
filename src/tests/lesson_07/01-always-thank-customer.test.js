import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_07/01-always-thank-customer.js"

describe('01 Always Thank Customer', () => {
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
