/**
 * CheckValidator.js
 * Validates that internal checks match exercise prompts
 * Provides mapping between prompt requirements and verification checks
 */

/**
 * Parse exercise prompt to extract requirements
 * Returns structured list of what the prompt asks for
 */
export function parsePromptRequirements(prompt) {
  const requirements = []

  // Pattern: numbered list items or bullet points
  const patterns = [
    /^\s*\d+\.\s*(.+?)(?:\n|$)/gm, // Numbered lists
    /^\s*[-•]\s*(.+?)(?:\n|$)/gm, // Bullet points
    /(?:must|should|require|use|declare|assign|return|create|write|implement)\s+(.+?)(?:\n|\.)/gi, // Action verbs
  ]

  for (const pattern of patterns) {
    let match
    while ((match = pattern.exec(prompt)) !== null) {
      const requirement = match[1].trim()
      if (requirement && !requirements.includes(requirement)) {
        requirements.push(requirement)
      }
    }
  }

  return requirements
}

/**
 * Suggest checks based on prompt text analysis
 * Maps common prompt patterns to verification checks
 */
export function suggestChecksForPrompt(prompt) {
  const checks = []
  const lowerPrompt = prompt.toLowerCase()

  // Variable declaration patterns
  const varDeclMatch = prompt.match(/declare\s+(?:a\s+)?`?([a-zA-Z_$][a-zA-Z0-9_$]*)`?/i)
  if (varDeclMatch) {
    const varName = varDeclMatch[1]
    checks.push({
      id: `declare-${varName}`,
      type: 'variable-declared',
      name: varName,
      prompt: `Declare a '${varName}' variable`,
    })
  }

  // Assignment/reassignment patterns
  if (
    lowerPrompt.includes('assign') ||
    lowerPrompt.includes('reassign') ||
    lowerPrompt.includes('change')
  ) {
    if (varDeclMatch) {
      const varName = varDeclMatch[1]
      const isReassign = lowerPrompt.includes('reassign')
      checks.push({
        id: `${isReassign ? 'reassign' : 'assign'}-${varName}`,
        type: 'variable-reassigned',
        name: varName,
        minTimes: 1,
        prompt: `${isReassign ? 'Reassign' : 'Assign'} the '${varName}' variable`,
      })
    }
  }

  // Console.log patterns
  if (lowerPrompt.includes('log') || lowerPrompt.includes('print')) {
    checks.push({
      id: 'has-console-log',
      type: 'has-console-log',
      prompt: 'Log the value to the console',
    })
  }

  // Loop patterns
  if (lowerPrompt.includes('for') && lowerPrompt.includes('in')) {
    checks.push({
      id: 'use-for-in',
      type: 'loop-construct',
      required: 'for..in',
      prompt: 'Use a for..in loop',
    })
  }

  if (lowerPrompt.includes('for') && lowerPrompt.includes('of')) {
    checks.push({
      id: 'use-for-of',
      type: 'loop-construct',
      required: 'for..of',
      prompt: 'Use a for..of loop',
    })
  }

  if (
    (lowerPrompt.includes('standard') ||
      lowerPrompt.includes('regular') ||
      lowerPrompt.includes('index')) &&
    lowerPrompt.includes('loop')
  ) {
    checks.push({
      id: 'use-for-loop',
      type: 'loop-construct',
      required: 'standard',
      prompt: 'Use a standard for loop',
    })
  }

  // Return patterns
  if (lowerPrompt.includes('return')) {
    checks.push({
      id: 'has-return',
      type: 'has-return',
      prompt: 'Return a value',
    })
  }

  // Execution order: reassign before return
  if (varDeclMatch && lowerPrompt.includes('reassign')) {
    const varName = varDeclMatch[1]
    if (lowerPrompt.includes('return')) {
      checks.push({
        id: `reassign-before-return-${varName}`,
        type: 'execution-order',
        variable: varName,
        beforeReturn: varName,
        prompt: `Reassign '${varName}' before returning`,
      })
    }
  }

  return checks
}

/**
 * Validate that checks actually cover what the prompt describes
 * Returns validation report with suggestions
 */
export function validateCheckCoverage(prompt, checks) {
  const report = {
    valid: true,
    coverage: 0,
    missingChecks: [],
    warnings: [],
  }

  const requirements = parsePromptRequirements(prompt)
  const suggestedChecks = suggestChecksForPrompt(prompt)

  // Check if suggested checks are present
  for (const suggested of suggestedChecks) {
    const hasCheck = checks.some((c) => c.type === suggested.type)
    if (!hasCheck) {
      report.missingChecks.push({
        type: suggested.type,
        description: suggested.prompt,
        suggested,
      })
    }
  }

  // Calculate coverage
  report.coverage =
    suggestedChecks.length > 0
      ? (checks.filter((c) => suggestedChecks.some((s) => s.type === c.type))
          .length /
          suggestedChecks.length) *
        100
      : 100

  // Warnings
  if (report.coverage < 100 && report.missingChecks.length > 0) {
    report.valid = false
    report.warnings.push(
      `Only ${Math.round(report.coverage)}% of prompt requirements are covered by checks`
    )
  }

  if (checks.length === 0) {
    report.valid = false
    report.warnings.push('No internal checks defined')
  }

  return report
}

/**
 * Generate documentation for a set of checks
 */
export function generateCheckDocumentation(checks) {
  const docs = []

  for (const check of checks) {
    let description = ''

    switch (check.type) {
      case 'variable-declared':
        description = `Verifies that variable '${check.name}' is declared using let, const, or var`
        break
      case 'variable-reassigned':
        description = `Verifies that variable '${check.name}' is reassigned at least ${
          check.minTimes || 1
        } time(s)`
        break
      case 'has-console-log':
        description = check.variable
          ? `Verifies that console.log is called with variable '${check.variable}'`
          : 'Verifies that console.log is called at least once'
        break
      case 'loop-construct':
        description = `Verifies that code uses a ${check.required} loop`
        break
      case 'has-return':
        description = 'Verifies that the function returns a value'
        break
      case 'execution-order':
        description = `Verifies that variable '${check.variable}' is reassigned before the function returns`
        break
      default:
        description = `Custom check: ${check.type}`
    }

    docs.push({
      id: check.id,
      type: check.type,
      description,
      prompt: check.prompt || description,
    })
  }

  return docs
}
