import { describe, it, expect } from 'vitest'
import { answer } from "../../exercises/lesson_03/01-looping-a-triangle.js"

describe('Lesson_03/01 Looping A Triangle', () => {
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
    expect(answer).toBe('#\n##\n###\n####\n#####\n######\n#######')
  })
})
