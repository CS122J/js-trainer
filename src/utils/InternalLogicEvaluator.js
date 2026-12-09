/**
 * InternalLogicEvaluator.js
 * Orchestrates internal logic analysis and validation
 * Integrates with the main evaluation pipeline
 */

import { extractFunctionCode, analyzeFunctionStructure, traceExecution, validateStructuralChecks } from './InternalLogicAnalyzer.js'
import { validateCheckCoverage } from './CheckValidator.js'

/**
 * Evaluate internal logic of an exercise function
 * @param {string} sourceCode - Source code of the exercise module
 * @param {string} functionName - Name of the function to analyze
 * @param {Function} functionRef - Reference to the actual function
 * @param {Array} internalChecks - Checks defined in test file
 * @param {string} prompt - Exercise prompt text (optional)
 * @returns {Object} Evaluation results
 */
export async function evaluateInternalLogic(
  sourceCode,
  functionName,
  functionRef,
  internalChecks = [],
  prompt = ''
) {
  const result = {
    success: true,
    analysis: null,
    executionTrace: null,
    checkResults: [],
    coverageValidation: null,
    errors: [],
  }

  try {
    // Extract function code
    const functionCode = extractFunctionCode(sourceCode, functionName)
    if (!functionCode) {
      result.errors.push(`Could not extract function '${functionName}' from source`)
      result.success = false
      return result
    }

    // Analyze function structure
    result.analysis = analyzeFunctionStructure(functionCode)
    if (result.analysis.errors.length > 0) {
      result.errors.push(...result.analysis.errors)
    }

    // Trace execution
    if (typeof functionRef === 'function') {
      result.executionTrace = traceExecution(functionRef)
      if (result.executionTrace.error) {
        result.errors.push(`Execution error: ${result.executionTrace.error}`)
      }
    }

    // Validate structural checks
    if (internalChecks.length > 0) {
      result.checkResults = validateStructuralChecks(result.analysis, internalChecks)
      
      // Determine overall pass/fail
      const allChecksPassed = result.checkResults.every((r) => r.passed)
      result.success = result.success && allChecksPassed
    }

    // Validate coverage if prompt is provided
    if (prompt) {
      result.coverageValidation = validateCheckCoverage(prompt, internalChecks)
      if (!result.coverageValidation.valid && internalChecks.length === 0) {
        result.errors.push('No internal checks defined for this exercise')
      }
    }
  } catch (error) {
    result.success = false
    result.errors.push(`Evaluation error: ${error.message}`)
  }

  return result
}

/**
 * Format evaluation results for display
 */
export function formatEvaluationResults(evaluationResult) {
  const formatted = {
    summary: {
      passed: evaluationResult.success,
      checksPassed: 0,
      checksTotal: 0,
    },
    checks: [],
    executionTrace: null,
    warnings: [],
  }

  // Format check results
  if (evaluationResult.checkResults.length > 0) {
    formatted.summary.checksTotal = evaluationResult.checkResults.length
    formatted.summary.checksPassed = evaluationResult.checkResults.filter(
      (r) => r.passed
    ).length

    formatted.checks = evaluationResult.checkResults.map((result) => ({
      id: result.check,
      type: result.type,
      passed: result.passed,
      message: result.message,
    }))
  }

  // Format execution trace
  if (evaluationResult.executionTrace) {
    formatted.executionTrace = {
      returnValue: evaluationResult.executionTrace.returnValue,
      consoleLogs: evaluationResult.executionTrace.consoleLogs,
      hasError: Boolean(evaluationResult.executionTrace.error),
      error: evaluationResult.executionTrace.error,
    }
  }

  // Add coverage warnings
  if (
    evaluationResult.coverageValidation &&
    !evaluationResult.coverageValidation.valid
  ) {
    formatted.warnings.push(...evaluationResult.coverageValidation.warnings)
  }

  // Add other errors
  if (evaluationResult.errors.length > 0) {
    formatted.warnings.push(...evaluationResult.errors)
  }

  return formatted
}

/**
 * Merge internal logic results with standard test results
 */
export function mergeInternalAndTestResults(testResults, internalLogicResults) {
  return {
    ...testResults,
    internalLogic: formatEvaluationResults(internalLogicResults),
    combined: {
      passed:
        testResults.passed && internalLogicResults.success,
      totalChecks:
        (testResults.totalTests || 0) + 
        (internalLogicResults.checkResults?.length || 0),
      passedChecks:
        (testResults.passedTests || 0) +
        (internalLogicResults.checkResults?.filter((r) => r.passed).length || 0),
    },
  }
}
