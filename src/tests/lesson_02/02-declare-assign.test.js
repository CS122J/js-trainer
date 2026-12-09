import { describe, it, expect } from "vitest"
import { answer } from "../../exercises/lesson_02/02-declare-assign.js"

describe("Lesson_02/02 Declare Assign", () => {
  it("should be defined", () => {
    expect(answer).toBeDefined()
  })

  it("should not be undefined", () => {
    expect(answer).not.toBeUndefined()
  })

  it("should return a string", () => {
    expect(typeof answer).toBe("string")
  })
})

/**
 * INTERNAL LOGIC CHECKS
 * These checks verify the function's internal behavior and structure
 * They are evaluated in real-time when the user saves their code
 */
export const internalChecks = [
  {
    id: 'declare-myName',
    type: 'variable-declared',
    name: 'myName',
    prompt: 'Declare a myName variable',
  },
  {
    id: 'assign-myName',
    type: 'variable-reassigned',
    name: 'myName',
    minTimes: 1,
    prompt: 'Assign an initial value to myName',
  },
  {
    id: 'reassign-myName',
    type: 'variable-reassigned',
    name: 'myName',
    minTimes: 2,
    prompt: 'Reassign myName to a different value',
  },
  {
    id: 'has-console-log',
    type: 'has-console-log',
    prompt: 'Log myName to the console',
  },
  {
    id: 'has-return',
    type: 'has-return',
    prompt: 'Return the final value of myName',
  },
  {
    id: 'reassign-before-return',
    type: 'execution-order',
    variable: 'myName',
    beforeReturn: 'myName',
    prompt: 'Reassign myName before returning',
  },
]
