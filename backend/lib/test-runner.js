/**
 * Vitest-based Test Runner for Backend
 * Runs exercise test files and returns formatted results
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { execSync } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * Run tests for a specific exercise
 * @param {string} lessonId - The lesson ID (e.g., 'lesson_02')
 * @param {string} exerciseFilename - The exercise filename (e.g., '04-addition-assignment.js')
 * @returns {Promise<Object>} Test results
 */
export async function runExerciseTests(lessonId, exerciseFilename) {
  // Ensure filename has .js extension
  let baseFileName = exerciseFilename
  if (!baseFileName.endsWith('.js')) {
    baseFileName += '.js'
  }

  const testFileName = baseFileName.replace('.js', '.test.js')
  const testFilePath = path.join(
    __dirname,
    '../../src/exercises',
    lessonId,
    testFileName
  )

  // Check if test file exists
  if (!fs.existsSync(testFilePath)) {
    return {
      passed: false,
      error: `Test file not found: ${testFileName}`,
      tests: [],
    }
  }

  try {
    // Run Vitest with specific test file and JSON reporter
    // Use stdio: ['pipe', 'pipe', 'pipe'] to capture output even on error
    let result
    try {
      result = execSync(`npx vitest run --reporter=json "${testFilePath}"`, {
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (execError) {
      // Even if vitest exits with non-zero, the stdout still contains JSON
      result = execError.stdout || execError.message
    }

    // Parse the JSON output from Vitest
    const jsonResult = JSON.parse(result)

    // Format results from Vitest
    const formattedTests = []
    let totalTests = 0
    let passedTests = 0
    let failedTests = 0

    if (jsonResult.testResults) {
      jsonResult.testResults.forEach((fileResult) => {
        if (fileResult.assertionResults) {
          fileResult.assertionResults.forEach((test) => {
            totalTests++
            const passed = test.status === 'passed'
            if (passed) passedTests++
            else failedTests++

            // Extract just the first line of the error message (no stack trace)
            let errorMessage = null
            if (test.failureMessages && test.failureMessages.length > 0) {
              const fullError = test.failureMessages[0]
              // Take only the first line of the error
              errorMessage = fullError.split('\n')[0]
            }

            formattedTests.push({
              name: test.title,
              passed,
              error: errorMessage,
            })
          })
        }
      })
    }

    return {
      passed: failedTests === 0,
      totalTests,
      passedTests,
      failedTests,
      tests: formattedTests,
    }
  } catch (error) {
    return {
      passed: false,
      error: error.message,
      tests: [],
    }
  }
}

export default { runExerciseTests }

