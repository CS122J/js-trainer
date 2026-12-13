/**
 * INTERNAL LOGIC CHECKS for Lesson 02, Exercise 02: Declare Assign
 * These checks verify the function's internal behavior and structure
 * They are evaluated in real-time when the user saves their code
 * 
 * This file is kept separate from the .test.js file to allow
 * runtime imports without Vitest context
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
