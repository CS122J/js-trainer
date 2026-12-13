/**
 * InternalLogicAnalyzer.js
 * Analyzes exercise function code using Babel AST and runtime instrumentation
 * Provides both structural verification and execution trace
 */

import { parse } from '@babel/parser'
import traverse from '@babel/traverse'

/**
 * Extract function code from module source
 * Handles both named functions and exported functions
 */
export function extractFunctionCode(sourceCode, functionName) {
  try {
    const ast = parse(sourceCode, {
      sourceType: 'module',
      allowImportExportEverywhere: true,
    })

    let functionNode = null

    traverse(ast, {
      FunctionDeclaration(path) {
        if (path.node.id.name === functionName) {
          functionNode = path.node
          path.stop()
        }
      },
      ArrowFunctionExpression(path) {
        if (path.parent.id?.name === functionName) {
          functionNode = path.node
          path.stop()
        }
      },
      FunctionExpression(path) {
        if (path.parent.id?.name === functionName) {
          functionNode = path.node
          path.stop()
        }
      },
    })

    if (!functionNode) {
      return null
    }

    // Extract the function code from source
    const start = functionNode.start
    const end = functionNode.end
    return sourceCode.substring(start, end)
  } catch (error) {
    return null
  }
}

/**
 * Analyze function structure using AST
 * Returns detailed information about variables, assignments, and constructs
 */
export function analyzeFunctionStructure(functionCode) {
  const analysis = {
    variables: {},
    assignments: [],
    consoleLogs: [],
    loops: [],
    conditionals: [],
    returnStatement: null,
    errors: [],
  }

  try {
    // Parse as an expression to handle arrow functions
    const ast = parse(`(${functionCode})`, {
      sourceType: 'module',
    })

    traverse(ast, {
      // Track variable declarations
      VariableDeclarator(path) {
        const name = path.node.id.name
        analysis.variables[name] = {
          name,
          declared: true,
          line: path.node.loc?.start.line,
          initialValue: path.node.init
            ? extractValueInfo(path.node.init)
            : null,
        }
      },

      // Track assignments
      AssignmentExpression(path) {
        if (path.node.left.type === 'Identifier') {
          const varName = path.node.left.name
          analysis.assignments.push({
            variable: varName,
            line: path.node.loc?.start.line,
            value: extractValueInfo(path.node.right),
            isReassignment: analysis.variables[varName]?.declared === true,
          })
        }
      },

      // Track console.log calls
      CallExpression(path) {
        const callee = path.node.callee
        if (
          callee.type === 'MemberExpression' &&
          callee.object.name === 'console' &&
          callee.property.name === 'log'
        ) {
          analysis.consoleLogs.push({
            line: path.node.loc?.start.line,
            arguments: path.node.arguments.map((arg) => extractValueInfo(arg)),
          })
        }
      },

      // Track for loops
      ForStatement(path) {
        analysis.loops.push({
          type: 'for',
          line: path.node.loc?.start.line,
          subtype: 'standard',
        })
      },

      ForInStatement(path) {
        analysis.loops.push({
          type: 'for',
          line: path.node.loc?.start.line,
          subtype: 'for..in',
          variable: path.node.left.id?.name,
        })
      },

      ForOfStatement(path) {
        analysis.loops.push({
          type: 'for',
          line: path.node.loc?.start.line,
          subtype: 'for..of',
          variable: path.node.left.id?.name,
        })
      },

      // Track if statements
      IfStatement(path) {
        analysis.conditionals.push({
          type: 'if',
          line: path.node.loc?.start.line,
        })
      },

      // Track return statements
      ReturnStatement(path) {
        if (!analysis.returnStatement) {
          analysis.returnStatement = {
            line: path.node.loc?.start.line,
            value: path.node.argument
              ? extractValueInfo(path.node.argument)
              : null,
          }
        }
      },
    })
  } catch (error) {
    analysis.errors.push(`Parse error: ${error.message}`)
  }

  return analysis
}

/**
 * Extract simple value representation for analysis
 */
function extractValueInfo(node) {
  if (!node) return null

  if (node.type === 'StringLiteral' || node.type === 'Literal') {
    return {
      type: 'literal',
      value: node.value,
    }
  }

  if (node.type === 'Identifier') {
    return {
      type: 'identifier',
      name: node.name,
    }
  }

  if (node.type === 'BinaryExpression') {
    return {
      type: 'binary',
      operator: node.operator,
    }
  }

  if (node.type === 'CallExpression') {
    return {
      type: 'call',
      name:
        node.callee.type === 'Identifier'
          ? node.callee.name
          : node.callee.property?.name,
    }
  }

  return {
    type: 'complex',
  }
}

/**
 * Run execution trace with instrumentation
 * Tracks variable mutations and operations during function execution
 */
export function traceExecution(func) {
  const trace = {
    variableAccess: [],
    variableMutations: [],
    consoleLogs: [],
    returnValue: null,
    error: null,
  }

  // Capture console.log calls with defensive restoration
  const originalLog = console.log
  const logs = []
  
  // Create a wrapper function that always has proper state
  const tracingLog = (...args) => {
    logs.push(args.map((arg) => String(arg)).join(' '))
    // Always use the original log reference, not the potentially modified console.log
    originalLog.apply(console, args)
  }

  try {
    // Set up tracing
    console.log = tracingLog
    
    // Execute the function - wrap it to ensure no contamination
    trace.returnValue = (function() {
      return func()
    }).call(undefined)
    
    trace.consoleLogs = logs
  } catch (error) {
    trace.error = error.message
  } finally {
    // Always restore, and verify restoration
    console.log = originalLog
    
    // Safety check: if console.log is still not the original, force it
    if (console.log !== originalLog) {
      console.log = originalLog
    }
  }

  return trace
}

/**
 * Validate structural checks against function analysis
 */
export function validateStructuralChecks(analysis, checks) {
  const results = []

  for (const check of checks) {
    const result = {
      check: check.id || check.type,
      type: check.type,
      passed: false,
      message: '',
    }

    try {
      switch (check.type) {
        case 'variable-declared':
          result.passed = check.name in analysis.variables
          result.message = result.passed
            ? `Variable '${check.name}' declared`
            : `Variable '${check.name}' not declared`
          break

        case 'variable-reassigned':
          const reassignments = analysis.assignments.filter(
            (a) => a.variable === check.name && a.isReassignment
          )
          result.passed = reassignments.length >= (check.minTimes || 1)
          result.message = result.passed
            ? `Variable '${check.name}' reassigned ${reassignments.length} time(s)`
            : `Variable '${check.name}' not reassigned enough times`
          break

        case 'has-console-log':
          const relevantLogs = check.variable
            ? analysis.consoleLogs.filter((log) =>
                log.arguments.some(
                  (arg) => arg?.name === check.variable || arg?.type === 'identifier'
                )
              )
            : analysis.consoleLogs
          result.passed = relevantLogs.length > 0
          result.message = result.passed
            ? `console.log called`
            : `console.log not found`
          break

        case 'loop-construct':
          const matchingLoops = analysis.loops.filter(
            (loop) => loop.subtype === check.required
          )
          result.passed = matchingLoops.length > 0
          result.message = result.passed
            ? `Uses ${check.required} loop`
            : `Must use ${check.required} loop (found ${
                analysis.loops.map((l) => l.subtype).join(', ') || 'none'
              })`
          break

        case 'has-return':
          result.passed = analysis.returnStatement !== null
          result.message = result.passed
            ? `Function returns a value`
            : `Function must return a value`
          break

        case 'execution-order':
          // Check if assignment happens before return
          if (
            analysis.returnStatement &&
            check.beforeReturn === check.variable
          ) {
            const assignmentLines = analysis.assignments
              .filter((a) => a.variable === check.variable)
              .map((a) => a.line)
            const returnLine = analysis.returnStatement.line
            result.passed = assignmentLines.some((line) => line < returnLine)
            result.message = result.passed
              ? `Variable reassigned before return`
              : `Variable must be reassigned before return`
          }
          break

        default:
          result.message = `Unknown check type: ${check.type}`
      }
    } catch (error) {
      result.message = `Error evaluating check: ${error.message}`
    }

    results.push(result)
  }

  return results
}
