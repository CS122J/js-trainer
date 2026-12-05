import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_03/02-fizz-buzz.js"

describe('Lesson_03/02 Fizz Buzz', () => {
  it('should be defined', () => {
    expect(answer).toBeDefined()
  })

  it('should not be undefined', () => {
    expect(answer).not.toBeUndefined()
  })

  it('should return a string', () => {
    expect(typeof answer).toBe('string')
  })

  it('should contain "FizzBuzz"', () => {
    expect(String(answer).includes('FizzBuzz')).toBe(true)
  })

  it('should contain "Fizz"', () => {
    expect(String(answer).includes('Fizz')).toBe(true)
  })

  it('should contain "Buzz"', () => {
    expect(String(answer).includes('Buzz')).toBe(true)
  })
})
