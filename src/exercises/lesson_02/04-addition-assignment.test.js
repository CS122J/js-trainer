import { describe, it, expect } from 'vitest'
import { answer } from './04-addition-assignment.js'

describe('Addition Assignment Operator', () => {
  it('should return a number', () => {
    expect(typeof answer).toBe('number')
  })

  it('should return the value 7', () => {
    expect(answer).toBe(7)
  })

  it('should not be undefined', () => {
    expect(answer).toBeDefined()
  })
})
