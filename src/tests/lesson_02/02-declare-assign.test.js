import { describe, it, expect } from "vitest"
import { answer } from "../../exercises/lesson_02/02-declare-assign.js"
import { internalChecks } from "./02-declare-assign.checks.js"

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

// Export the checks for runtime evaluation
export { internalChecks }
