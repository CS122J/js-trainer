/**
 * useFileWatcher Hook
 * Listens for file change events via WebSocket and triggers auto-evaluation
 * Uses event dispatch to coordinate with React components
 */

import { useEffect, useCallback, useRef } from "react"

// Custom event for triggering auto-evaluation
export const AUTO_EVALUATE_EVENT = "auto-evaluate"

const useFileWatcher = () => {
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const pendingTimeoutsRef = useRef(new Set())
  const evaluationInProgressRef = useRef(false)

  /**
   * Clean up all pending timeouts
   */
  const clearPendingTimeouts = useCallback(() => {
    pendingTimeoutsRef.current.forEach((timeoutId) => {
      clearTimeout(timeoutId)
    })
    pendingTimeoutsRef.current.clear()
  }, [])

  /**
   * Connect to WebSocket server and handle file changes
   */
  const connectWebSocket = useCallback(() => {
    // Determine protocol based on current location
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//localhost:3000`

    try {
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current)
        }
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === "FILE_CHANGE") {
            const { lessonId, exerciseFilename } = data
            // Trigger auto-evaluation via custom event
            handleAutoEvaluate(lessonId, exerciseFilename)
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error)
        }
      }

      wsRef.current.onerror = (error) => {
        console.error("❌ WebSocket error:", error)
      }

      wsRef.current.onclose = () => {
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket()
        }, 5000)
      }
    } catch (error) {
      console.error("Error creating WebSocket:", error)
    }
  }, [])

  /**
   * Handle auto-evaluation using event-driven approach
   */
  const handleAutoEvaluate = useCallback(
    (lessonId, exerciseFilename) => {
      if (evaluationInProgressRef.current) {
        return
      }

      const currentPath = window.location.pathname
      const isAlreadyOnLesson = currentPath.includes(`/exercises/${lessonId}`)

      if (!isAlreadyOnLesson) {
        return
      }

      evaluationInProgressRef.current = true
      clearPendingTimeouts()

      const dispatchEvaluateEvent = () => {
        window.dispatchEvent(
          new CustomEvent(AUTO_EVALUATE_EVENT, {
            detail: { lessonId, exerciseFilename },
          }),
        )
        evaluationInProgressRef.current = false
      }

      dispatchEvaluateEvent()
    },
    [clearPendingTimeouts],
  )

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
      clearPendingTimeouts()
    }
  }, [connectWebSocket, clearPendingTimeouts])
}

export default useFileWatcher
