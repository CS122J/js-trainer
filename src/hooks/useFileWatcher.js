/**
 * useFileWatcher Hook
 * Listens for file change events via WebSocket and triggers auto-evaluation
 * by clicking the lesson navigation button and then the evaluate button
 */

import { useEffect, useCallback, useRef } from 'react'

const useFileWatcher = () => {
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)

  /**
   * Connect to WebSocket server and handle file changes
   */
  const connectWebSocket = useCallback(() => {
    // Determine protocol based on current location
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//localhost:3000`

    try {
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        // Clear any pending reconnect attempts
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current)
        }
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === 'FILE_CHANGE') {
            const { lessonId, exerciseFilename } = data
            // Trigger auto-evaluation by clicking buttons
            handleAutoEvaluate(lessonId, exerciseFilename)
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error)
      }

      wsRef.current.onclose = () => {
        // Attempt to reconnect after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket()
        }, 3000)
      }
    } catch (error) {
      console.error('Error creating WebSocket:', error)
    }
  }, [])

  /**
   * Handle auto-evaluation by clicking navigation, accordion, and evaluate buttons
   */
  const handleAutoEvaluate = useCallback((lessonId, exerciseFilename) => {
    // Check if we're already on the right lesson by checking the current URL
    const currentPath = window.location.pathname
    const isAlreadyOnLesson = currentPath.includes(`/exercises/${lessonId}`)

    // Function to try clicking the evaluate button
    let evaluateAttempts = 0
    const maxEvaluateAttempts = 10
    const tryClickEvaluate = () => {
      const evaluateButton = document.querySelector(`[data-evaluate-btn="${exerciseFilename}"]`)
      if (evaluateButton) {
        // Scroll to the button for visibility
        evaluateButton.scrollIntoView({ behavior: 'smooth', block: 'center' })
        evaluateButton.click()
      } else {
        evaluateAttempts++
        if (evaluateAttempts < maxEvaluateAttempts) {
          const delay = 200 * evaluateAttempts
          setTimeout(tryClickEvaluate, delay)
        }
      }
    }

    const proceedWithEvaluation = () => {
      // Check if evaluate button is already in the DOM (accordion already open)
      const evaluateButtonAlreadyVisible = document.querySelector(`[data-evaluate-btn="${exerciseFilename}"]`)
      
      if (evaluateButtonAlreadyVisible) {
        tryClickEvaluate()
      } else {
        // Accordion not open, need to click it
        let accordionAttempts = 0
        const maxAccordionAttempts = 10
        const tryClickAccordion = () => {
          const accordionButton = document.querySelector(`[data-accordion-btn="${exerciseFilename}"]`)
          if (accordionButton) {
            accordionButton.click()
            // After accordion expands, click the evaluate button
            setTimeout(tryClickEvaluate, 500)
          } else {
            accordionAttempts++
            if (accordionAttempts < maxAccordionAttempts) {
              const delay = 100 + accordionAttempts * 100
              setTimeout(tryClickAccordion, delay)
            }
          }
        }

        setTimeout(tryClickAccordion, 100)
      }
    }

    if (isAlreadyOnLesson) {
      // Already on the right lesson, proceed directly without navigation delay
      proceedWithEvaluation()
    } else {
      // Need to navigate to the lesson first
      const lessonButton = document.querySelector(`[data-lesson-btn="${lessonId}"]`)
      if (lessonButton) {
        lessonButton.click()
        // After navigation, proceed with evaluation
        setTimeout(proceedWithEvaluation, 400)
      }
    }
  }, [])

  /**
   * Initialize WebSocket connection on mount
   */
  useEffect(() => {
    connectWebSocket()

    return () => {
      if (wsRef.current) {
        wsRef.current.close()
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [connectWebSocket])

  return {
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  }
}

export default useFileWatcher
