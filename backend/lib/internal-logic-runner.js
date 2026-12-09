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
  // Convert kebab-case to camelCase
  return baseName
    .split('-')
    .map((word, index) =>
      index === 0
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join('')
}

/**
 * Get internal checks from test file
 */
async function getInternalChecks(lessonFolder, ansFilename) {
  try {
    const testFile = path.join(
      process.cwd(),
      'src/tests',
      lessonFolder,
      ansFilename
    )
    
    const module = await dynamicImport(testFile)
    return module.internalChecks || []
  } catch (error) {
    // Test file might not exist or might not have internalChecks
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

    // Import the evaluator
    const { evaluateInternalLogic } = await import(
      '../../../src/utils/InternalLogicEvaluator.js'
    )

    // Get the function reference by dynamically importing the exercise
    const functionName = getFunctionName(ansFilename)
    const exerciseModule = await dynamicImport(exerciseFile)
    const functionRef = exerciseModule[functionName]

    if (!functionRef) {
      return {
        success: false,
        hasInternalChecks: true,
        error: `Function '${functionName}' not found in exercise file`,
      }
    }

    // Run the analysis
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
  } catch (error) {
    return {
      success: false,
      hasInternalChecks: false,
      error: error.message,
    }
  }
}
