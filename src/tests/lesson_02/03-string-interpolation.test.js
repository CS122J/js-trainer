import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_02/03-string-interpolation.js"

describe('Lesson_02/03 String Interpolation', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a string', () => {
    expect(typeof answer).toBe('string')
  })

  it('should return the correct result', () => {
    expect(answer).toBe('Uncle Bob was driving his 1984 Toyota at 80 miles an hour in a 35 mph zone. Officer Tim pulled him over and issued a ticket for $500!')
  })
})
