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

  const handleAccordionClick = (key) => {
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
  const [, setRerender] = useState(false)
  const outputRef = useRef(null)

  const handleRerender = () => {
    setRerender((prev) => !prev)
    const intervalId = setInterval(() => {
      if (LazyOutputToHTML && outputRef.current) {
        outputRef.current.scrollIntoView({ behavior: "instant" })
        clearInterval(intervalId)
      }
    }, 60)
  }

  const LazyOutputToHTML = lazy(async () => {
    const result = await getAnswer({
      ansFilename,
      lessonId,
    })
    console.log('Exercise Result:', result)
    return {
      default: () => (
        <OutputToHTML answer={result.answer} log={result.log} testResults={result} />
      ),
    }
  })

  return (
    <>
      {promptJSX}
      <Suspense fallback={<div>Loading...</div>}>
        <h2 className="text-xl font-bold mt-4">Output</h2>

        <button
          onClick={handleRerender}
          className="mt-1.5 mr-1.5 px-2 py-1 bg-gray-300 text-gray-700 font-medium rounded shadow hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75 float-right"
        >
          Run
        </button>
        <div ref={outputRef}>
          <LazyOutputToHTML />
        </div>
      </Suspense>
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
      <div className="bg-red-100 text-red-700 p-3 rounded-lg font-medium">
        <pre className="whitespace-pre-wrap break-words">
          <code>{`Error: ${testResults.error}`}</code>
        </pre>
      </div>
    )
  }

  // Handle no results
  if (!testResults) {
    return (
      <div className="bg-yellow-100 text-yellow-700 p-3 rounded-lg font-medium">
        <pre className="whitespace-pre-wrap break-words">
          <code>No test results available</code>
        </pre>
      </div>
    )
  }

  return (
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

        {/* Test Results */}
        <code className="text-white">{`=== Test Results ===\n`}</code>
        <code>{`Tests: ${testResults.passedTests}/${testResults.totalTests} passed\n`}</code>

        {/* Show all test results */}
        {testResults.tests && testResults.tests.length > 0 && (
          <>
            <code className="text-white">{`\n`}</code>
            {testResults.tests.map((test, idx) => (
              <div key={idx}>
                <code className={test.passed ? 'text-green-400' : 'text-red-500'}>
                  {test.passed ? '✓' : '✗'} {test.name}
                </code>
                {test.error && (
                  <code className="text-red-500">{`\n  ${test.error}\n`}</code>
                )}
                {!test.passed && <code className="text-white">{`\n`}</code>}
              </div>
            ))}
          </>
        )}

        {/* Overall result message */}
        <code className="text-white">{`\n`}</code>
        {testResults.passed ? (
          <code className="text-green-400">{`✓ All tests passed!\n`}</code>
        ) : (
          <code className="text-red-500">{`✗ Some tests failed. Review the errors above.\n`}</code>
        )}
      </pre>
    </div>
  )
}

export { LessonWrapper, Prompt, CodeExample }
