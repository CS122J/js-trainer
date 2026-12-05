import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_04/02-bean-counting.js"

describe('02 Bean Counting', () => {
  it('should return a value', () => {
    expect(answer).toBeDefined()
  })
  it('should return a number', () => {
    expect(typeof answer).toBe("number")
  })
  it('should return the correct result', () => {
    expect(answer).toBe("number")
  })
  it('should return 2', () => {
    expect(answer).toBe(2)
  })
})
