/**
 * useAutoEvaluation Hook
 * Navigates to the lesson route for a given file change
 */

import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const useAutoEvaluation = () => {
  const navigate = useNavigate()

  /**
   * Navigate to the lesson when a file change is detected
   */
  const navigateToLesson = useCallback(
    (lessonId) => {
      navigate(`/exercises/${lessonId}`)
    },
    [navigate]
  )

  return {
    navigateToLesson,
  }
}

export default useAutoEvaluation
