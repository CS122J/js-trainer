import { describe, it, expect } from "vitest"
import { answer } from "../../exercises/lesson_02/01-escape-characters.js"

describe("Lesson_02/01 Escape Characters", () => {
  it("should be defined", () => {
    expect(answer).toBeDefined()
  })

  it("should not be undefined", () => {
    expect(answer).not.toBeUndefined()
  })

  it("should return a string", () => {
    expect(typeof answer).toBe("string")
  })

  it("should contain two escaped characters", () => {
    for (const quote of [String.fromCharCode(39), String.fromCharCode(34)]) {
      expect(
        [...answer].filter((character) => character === quote),
      ).toHaveLength(2)
    }
  })

  it("should return the correct result", () => {
    expect([
      "'The professor asked, \"Who demanded, Give me liberty or give me death!\" in 1775?'",
      "\"The professor asked, 'Who demanded, Give me liberty or give me death!' in 1775?\"",
    ]).toContain(answer)
  })
})
