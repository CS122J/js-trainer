/**
 * internal-logic-runner.js
 * Runs internal logic analysis on exercise functions
 * Integrates with the main evaluation pipeline
 */

import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { dynamicImport } from './dynamic-import.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * Extract the function name from filename
 * Example: 02-declare-assign.js -> declareAssign
 */
function getFunctionName(filename) {
  const baseName = path.basename(filename, '.js')
  // Remove leading numbers and dash
  const withoutNumbers = baseName.replace(/^\d+-/, '')
  // Convert kebab-case to camelCase
  return withoutNumbers
    .split('-')
    .map((word, index) =>
      index === 0
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join('')
}

/**
 * Get internal checks from checks file
 */
async function getInternalChecks(lessonFolder, ansFilename) {
  try {
    // Look for a .checks.js file instead of .test.js
    const checksFile = path.join(
      process.cwd(),
      'src/tests',
      lessonFolder,
      ansFilename.replace('.js', '.checks.js')
    )
    
    const module = await dynamicImport(checksFile)
    const checks = module.internalChecks || []
    return checks
  } catch (error) {
    // Checks file might not exist
    return []
  }
}

/**
 * Get exercise prompt if available
 */
async function getExercisePrompt(lessonFolder, ansFilename) {
  try {
    const promptFile = path.join(
      process.cwd(),
      'src/prompts',
      lessonFolder,
      ansFilename.replace('.js', '.prompt.txt')
    )
    
    const content = await fs.readFile(promptFile, 'utf-8')
    return content
  } catch (error) {
    return ''
  }
}

/**
 * Run internal logic analysis
 */
export async function runInternalLogicAnalysis(exerciseFile, lessonFolder, ansFilename) {
  let previousConsoleLog = null
  let previousConsoleError = null
  
  try {
    const sourceCode = await fs.readFile(exerciseFile, 'utf-8')
    const internalChecks = await getInternalChecks(lessonFolder, ansFilename)
    const prompt = await getExercisePrompt(lessonFolder, ansFilename)

    if (internalChecks.length === 0) {
      // No internal checks defined for this exercise
      return {
        success: true,
        hasInternalChecks: false,
        message: 'No internal checks defined for this exercise',
      }
    }

    // Create a promise that will timeout after 10 seconds
    const analysisPromise = (async () => {
      // Save original console methods to restore after analysis
      previousConsoleLog = console.log
      previousConsoleError = console.error
      
      try {
        // Import the evaluator
        const { evaluateInternalLogic } = await import(
          '../../src/utils/InternalLogicEvaluator.js'
        )

        // Get the function reference by dynamically importing the exercise
        const functionName = getFunctionName(ansFilename)
        
        // Hook console.log BEFORE importing to suppress any output during module initialization
        const originalConsoleLog = console.log
        console.log = () => {} // Silently discard all console.log calls during import
        
        try {
          const exerciseModule = await dynamicImport(exerciseFile)
          const functionRef = exerciseModule[functionName]

          if (!functionRef) {
            console.log = originalConsoleLog // Restore before returning
            return {
              success: false,
              hasInternalChecks: true,
              error: `Function '${functionName}' not found in exercise file`,
            }
          }

          // Run the analysis (which has its own console.log hooking)
          const result = await evaluateInternalLogic(
            sourceCode,
            functionName,
            functionRef,
            internalChecks,
            prompt
          )

          return {
            success: result.success,
            hasInternalChecks: true,
            analysis: result,
          }
        } finally {
          // Restore console.log after import completes
          console.log = originalConsoleLog
        }
      } finally {
        // Ensure console methods are always restored, even on error
        if (console.log !== previousConsoleLog && previousConsoleLog) {
          console.log = previousConsoleLog
        }
        if (console.error !== previousConsoleError && previousConsoleError) {
          console.error = previousConsoleError
        }
      }
    })()

    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Internal logic analysis timeout after 10 seconds')), 10000)
    )

    // Race both promises
    return await Promise.race([analysisPromise, timeoutPromise])
  } catch (error) {
    // Ensure console methods are always restored even if analysis fails
    if (previousConsoleLog && console.log !== previousConsoleLog) {
      console.log = previousConsoleLog
    }
    if (previousConsoleError && console.error !== previousConsoleError) {
      console.error = previousConsoleError
    }
    
    return {
      success: false,
      hasInternalChecks: false,
      error: error.message,
    }
  }
}
