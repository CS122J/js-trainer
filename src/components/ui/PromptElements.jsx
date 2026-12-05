import { useState, lazy, useRef, Suspense } from "react"
import evaluateScript from "../../utils/evaluateScript"
import { nanoid } from "nanoid"
import AccordionItem from "./Accordion"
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

  const handleAccordionClick = (key) => {
    // Store previous item to reset its state
    if (openItemId !== null && openItemId !== key) {
      setPreviousItemId(openItemId)
    }
    setOpenItemId(openItemId === key ? null : key)
  }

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
          return (
            <AccordionItem
              key={nanoid(5)}
              title={item.props.title}
              isOpen={openItemId === item.key ? true : false}
              onClick={() => handleAccordionClick(item.key)}
              answer={item.props.answer}
              shouldResetState={previousItemId === item.key}
            >
              <div className="mb-4">{item}</div>
            </AccordionItem>
          )
        })}
      </div>
    </>
  )
}

const Prompt = ({ ansFilename, promptJSX, lessonId }) => {
  const [evaluationResult, setEvaluationResult] = useState(null)
  const [hasEvaluated, setHasEvaluated] = useState(false)
  const [originalCode, setOriginalCode] = useState("")
  const [currentCode, setCurrentCode] = useState("")
  const scrollPositionRef = useRef(0)

  const handleEvaluate = async () => {
    // Save scroll position before evaluation
    scrollPositionRef.current = window.scrollY

    // Reset and fetch new results
    setHasEvaluated(false)
    const result = await getAnswer({
      ansFilename,
      lessonId,
    })
    console.log('Exercise Result:', result)
    setEvaluationResult(result)
    setHasEvaluated(true)
  }

  const handleCodeChange = () => {
    // Clear evaluation results when code changes
    setHasEvaluated(false)
    setEvaluationResult(null)
  }

  return (
    <>
      {promptJSX}
      <div className="mt-4">
        <button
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
    <div className={`bg-white border-2 shadow rounded-lg p-4 ${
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
                {test.name}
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
            ? `✓ All ${testResults.totalTests} tests passed!`
            : `✗ ${testResults.failedTests} of ${testResults.totalTests} tests failed`
          }
        </p>
      </div>
    </div>
  )
}

export { LessonWrapper, Prompt, CodeExample }
