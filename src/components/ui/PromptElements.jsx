import { useState, lazy, Suspense, useEffect, useCallback } from "react"
import React from "react"
import evaluateScript from "../../utils/evaluateScript"
import { nanoid } from "nanoid"
import AccordionItem from "./Accordion"
import { AUTO_EVALUATE_EVENT } from "../../hooks/useFileWatcher"
const currPathMinus3Levels = new URL(import.meta.url).pathname.replace(
  /\/[^/]*\/[^/]*\/[^/]*$/,
  "",
)

const getAnswer = async ({ lessonId, ansFilename }) => {
  const result = await evaluateScript({ lessonId, ansFilename })
  return result || {}
}

const LessonWrapper = ({ lessonId, lessonTitle, items }) => {
  const [openItemId, setOpenItemId] = useState(null)
  const [previousItemId, setPreviousItemId] = useState(null)
  const [autoEvaluateTrigger, setAutoEvaluateTrigger] = useState(null)

  const handleAccordionClick = (key) => {
    // Store previous item to reset its state
    if (openItemId !== null && openItemId !== key) {
      setPreviousItemId(openItemId)
    }
    setOpenItemId(openItemId === key ? null : key)
  }

  useEffect(() => {
    const handleAutoEvaluateEvent = (event) => {
      const { lessonId: targetLessonId, exerciseFilename } = event.detail

      if (targetLessonId === lessonId) {
        setOpenItemId(exerciseFilename)
        setAutoEvaluateTrigger({ filename: exerciseFilename, timestamp: Date.now() })
      }
    }

    window.addEventListener(AUTO_EVALUATE_EVENT, handleAutoEvaluateEvent)
    return () => {
      window.removeEventListener(AUTO_EVALUATE_EVENT, handleAutoEvaluateEvent)
    }
  }, [AUTO_EVALUATE_EVENT, lessonId])

  return (
    <>
      <h1 className="text-3xl font-extrabold text-left mt-8">
        Lesson {lessonId.replace(/^0+/, "")}: {lessonTitle}
      </h1>
      <p className="text-lg mt-2">
        Working folder:{" "}
        <code className="text-base text-blue-600">
          {currPathMinus3Levels}/exercises/lesson_{lessonId}
        </code>
      </p>
      <div className="mx-auto mt-8">
        {items.map((item) => {
          item = {
            ...item,
            props: {
              ...item.props,
              lessonId: lessonId,
            },
          }
          const ansFilename = item.props.ansFilename
          return (
            <AccordionItem
              key={ansFilename}
              ansFilename={ansFilename}
              title={item.props.title}
              isOpen={openItemId === ansFilename ? true : false}
              onClick={() => handleAccordionClick(ansFilename)}
              answer={item.props.answer}
              shouldResetState={previousItemId === ansFilename}
            >
              <div className="mb-4">
                {React.cloneElement(item, {
                  shouldAutoEvaluate: autoEvaluateTrigger?.filename === ansFilename,
                  autoEvaluateTrigger: autoEvaluateTrigger?.filename === ansFilename ? autoEvaluateTrigger : null,
                  onAutoEvaluateComplete: () => setAutoEvaluateTrigger(null),
                })}
              </div>
            </AccordionItem>
          )
        })}
      </div>
    </>
  )
}

const Prompt = ({ ansFilename, promptJSX, lessonId, shouldAutoEvaluate, autoEvaluateTrigger, onAutoEvaluateComplete }) => {
  const [evaluationResult, setEvaluationResult] = useState(null)
  const [hasEvaluated, setHasEvaluated] = useState(false)
  const [originalCode, setOriginalCode] = useState("")
  const [currentCode, setCurrentCode] = useState("")

  const handleEvaluate = useCallback(async () => {
    setHasEvaluated(false)
    setEvaluationResult(null)
    try {
      const result = await getAnswer({
        ansFilename,
        lessonId,
      })
      setEvaluationResult(result)
      setHasEvaluated(true)
    } catch (error) {
      console.error('Evaluation error:', error)
      setHasEvaluated(false)
    }
  }, [ansFilename, lessonId])

  // Scroll to evaluation button AFTER results are rendered to DOM
  useEffect(() => {
    if (hasEvaluated && evaluationResult) {
      setTimeout(() => {
        const evaluateBtn = document.querySelector(`[data-evaluate-btn="${ansFilename}"]`)
        if (evaluateBtn) {
          const rect = evaluateBtn.getBoundingClientRect()
          const buttonTop = rect.top + window.scrollY
          const topPadding = 100 // Space from top of viewport to button
          const contentBelowNeeded = 500 // Show at least 500px of content below
          
          // Calculate scroll position to show button with padding and content below
          const targetScroll = Math.max(
            buttonTop - topPadding,
            buttonTop + rect.height + contentBelowNeeded - window.innerHeight
          )
          
          window.scrollTo({ top: targetScroll, behavior: 'smooth' })
        }
      }, 0)
    }
  }, [evaluationResult, hasEvaluated, ansFilename])

  const handleCodeChange = () => {
    // Clear evaluation results when code changes
    setHasEvaluated(false)
    setEvaluationResult(null)
  }

  // Handle auto-evaluation when triggered by file watcher
  useEffect(() => {
    if (shouldAutoEvaluate && autoEvaluateTrigger) {
      handleEvaluate().then(() => {
        if (onAutoEvaluateComplete) {
          onAutoEvaluateComplete()
        }
      }).catch((error) => {
        console.error('Error in auto-evaluation:', error)
      })
    }
  }, [autoEvaluateTrigger, handleEvaluate, onAutoEvaluateComplete, ansFilename, shouldAutoEvaluate])

  return (
    <>
      {promptJSX}
      <div className="mt-4">
        <button
          data-evaluate-btn={ansFilename}
          onClick={handleEvaluate}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75"
        >
          Evaluate
        </button>
      </div>

      {hasEvaluated && evaluationResult && (
        <Suspense fallback={<div>Loading...</div>}>
          <div className="mt-6 fade-in">
            <OutputToHTML
              answer={evaluationResult.answer}
              log={evaluationResult.log}
              testResults={evaluationResult}
            />
            <TestResultsCard testResults={evaluationResult} />
            {evaluationResult.internalLogic && (
              <InternalLogicCard internalLogic={evaluationResult.internalLogic} />
            )}
          </div>
        </Suspense>
      )}
    </>
  )
}

const CodeExample = ({ children }) => {
  return (
    <>
      <div className="p-2 my-2 text-sm font-medium bg-blue-100">
        <pre className="whitespace-pre-wrap break-words">
          <code>{children}</code>
        </pre>
      </div>
    </>
  )
}

/**
 * Capitalize first word of test name, preserving JS keywords and variable names
 * Examples:
 *   "should be defined" -> "Should be defined"
 *   "myName should not be undefined" -> "MyName should not be undefined"
 */
function capitalizeTestName(name) {
  if (!name) return name
  // Capitalize first character, rest stays the same
  return name.charAt(0).toUpperCase() + name.slice(1)
}

const OutputToHTML = ({ answer, log, testResults }) => {
  // Handle error cases
  if (testResults?.error) {
    return (
      <div className="bg-white border border-gray-200 shadow rounded-lg p-4 mb-4">
        <h3 className="text-lg font-bold text-red-700 mb-2">Output</h3>
        <div className="bg-red-100 text-red-700 p-3 rounded-lg font-medium">
          <pre className="whitespace-pre-wrap break-words">
            <code>{`Error: ${testResults.error}`}</code>
          </pre>
        </div>
      </div>
    )
  }

  // Handle no results
  if (!testResults) {
    return (
      <div className="bg-white border border-gray-200 shadow rounded-lg p-4 mb-4">
        <h3 className="text-lg font-bold mb-2">Output</h3>
        <div className="bg-yellow-100 text-yellow-700 p-3 rounded-lg font-medium">
          <pre className="whitespace-pre-wrap break-words">
            <code>No test results available</code>
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 shadow rounded-lg p-4 mb-4">
      <h3 className="text-lg font-bold mb-3">Output</h3>
      <div className="bg-black text-green-400 p-3 rounded-lg text-sm font-medium">
        <pre className="whitespace-pre-wrap break-words">
          {/* Answer Output */}
          {answer && (
            <>
              <code className="text-white">{`=== Answer ===\n`}</code>
              <code>{answer}</code>
              <code className="text-white">{`\n\n`}</code>
            </>
          )}

          {/* Console Logs */}
          {log && (
            <>
              <code className="text-white">{`=== Console Log ===\n${log}\n\n`}</code>
            </>
          )}
        </pre>
      </div>
    </div>
  )
}

const TestResultsCard = ({ testResults }) => {
  if (!testResults || !testResults.tests || testResults.tests.length === 0) {
    return null
  }

  const allPassed = testResults.passed

  return (
    <div className={`bg-white border-2 shadow rounded-lg p-4 mb-4 ${
      allPassed ? 'border-green-500' : 'border-red-500'
    }`}>
      <h3 className={`text-lg font-bold mb-3 ${
        allPassed ? 'text-green-700' : 'text-red-700'
      }`}>
        Test Results
      </h3>
      <div className="space-y-2">
        {testResults.tests.map((test, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <span className={`text-lg font-bold flex-shrink-0 ${
              test.passed ? 'text-green-600' : 'text-red-600'
            }`}>
              {test.passed ? '✓' : '✗'}
            </span>
            <div className="flex-1">
              <p className={`font-medium ${
                test.passed ? 'text-green-700' : 'text-red-700'
              }`}>
                {capitalizeTestName(test.name)}
              </p>
              {test.error && (
                <p className="text-red-600 text-sm mt-1 font-mono bg-red-50 p-2 rounded">
                  {test.error}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className={`mt-4 pt-3 border-t ${
        allPassed ? 'border-green-200' : 'border-red-200'
      }`}>
        <p className={`font-semibold ${
          allPassed
            ? 'text-green-700'
            : 'text-red-700'
        }`}>
          {allPassed
            ? `All ${testResults.totalTests} tests passed!`
            : `${testResults.failedTests} of ${testResults.totalTests} tests failed`
          }
        </p>
      </div>
    </div>
  )
}

const InternalLogicCard = ({ internalLogic }) => {
  if (!internalLogic || !internalLogic.checks || internalLogic.checks.length === 0) {
    return null
  }

  const allChecksPassed = internalLogic.checks.every((c) => c.passed)
  const passedCount = internalLogic.checks.filter((c) => c.passed).length
  const totalCount = internalLogic.checks.length

  /**
   * Remove leading checkmark or x from message
   * "✓ Variable declared" -> "Variable declared"
   * "✗ Variable not found" -> "Variable not found"
   */
  function cleanMessage(message) {
    if (!message) return message
    return message.replace(/^[✓✗]\s*/, '')
  }

  return (
    <div className={`bg-white border-2 shadow rounded-lg p-4 ${
      allChecksPassed ? 'border-blue-500' : 'border-orange-500'
    }`}>
      <h3 className={`text-lg font-bold mb-3 ${
        allChecksPassed ? 'text-blue-700' : 'text-orange-700'
      }`}>
        Internal Logic
      </h3>
      
      <div className="space-y-2">
        {internalLogic.checks.map((check, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <span className={`text-lg font-bold flex-shrink-0 ${
              check.passed ? 'text-blue-600' : 'text-orange-600'
            }`}>
              {check.passed ? '✓' : '✗'}
            </span>
            <div className="flex-1">
              <p className={`font-medium ${
                check.passed ? 'text-blue-700' : 'text-orange-700'
              }`}>
                {cleanMessage(check.message)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Execution Trace */}
      {internalLogic.executionTrace && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-2">Execution Trace:</p>
          {internalLogic.executionTrace.consoleLogs && internalLogic.executionTrace.consoleLogs.length > 0 && (
            <div className="bg-gray-50 p-2 rounded text-sm font-mono mb-2">
              <p className="text-gray-600 mb-1">Console output:</p>
              {internalLogic.executionTrace.consoleLogs.map((log, idx) => (
                <p key={idx} className="text-gray-700">{log}</p>
              ))}
            </div>
          )}
          <p className="text-sm text-gray-700">
            Return value: <code className="bg-gray-100 px-2 py-1 rounded">{String(internalLogic.executionTrace.returnValue)}</code>
          </p>
        </div>
      )}

      <div className={`mt-4 pt-3 border-t ${
        allChecksPassed ? 'border-blue-200' : 'border-orange-200'
      }`}>
        <p className={`font-semibold ${
          allChecksPassed
            ? 'text-blue-700'
            : 'text-orange-700'
        }`}>
          {allChecksPassed
            ? `All ${totalCount} checks passed!`
            : `${totalCount - passedCount} of ${totalCount} checks failed`
          }
        </p>
      </div>
    </div>
  )
}

export { LessonWrapper, Prompt, CodeExample }
