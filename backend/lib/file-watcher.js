/**
 * File Watcher for Exercise Files
 * Monitors changes to exercise files and broadcasts events via WebSocket
 */

import chokidar from 'chokidar'
import path from 'path'

// Use process.cwd() to get the project root (where backend/server.js is run from)
const EXERCISES_DIR = path.resolve(process.cwd(), 'src/exercises')

class FileWatcher {
  constructor(wsServer) {
    this.wsServer = wsServer
    this.watcher = null
    this.debounceMap = new Map()
  }

  /**
   * Parse file path to extract lesson ID and exercise filename
   * @param {string} filePath - Full file path
   * @returns {Object} { lessonId, exerciseFilename } or null if invalid
   */
  parseFilePath(filePath) {
    // Extract lesson_02/01-escape-characters.js
    const match = filePath.match(/lesson_(\d+)[/\\](.+\.js)$/)
    if (!match) {
      return null
    }

    const [, lessonNumber, filename] = match
    return {
      lessonId: lessonNumber.padStart(2, '0'),
      exerciseFilename: filename,
      fullPath: filePath,
    }
  }

  /**
   * Debounce file changes to prevent multiple rapid evaluations
   * VSCode may save files multiple times in quick succession
   * @param {string} filePath - File path
   * @param {Function} callback - Function to execute after debounce
   * @param {number} delay - Debounce delay in ms
   */
  debounce(filePath, callback, delay = 500) {
    if (this.debounceMap.has(filePath)) {
      clearTimeout(this.debounceMap.get(filePath))
    }

    const timeoutId = setTimeout(() => {
      callback()
      this.debounceMap.delete(filePath)
    }, delay)

    this.debounceMap.set(filePath, timeoutId)
  }

  /**
   * Broadcast file change event to all connected WebSocket clients
   * @param {Object} exerciseInfo - Parsed exercise information
   */
  broadcastFileChange(exerciseInfo) {
    const event = {
      type: 'FILE_CHANGE',
      timestamp: new Date().toISOString(),
      lessonId: exerciseInfo.lessonId,
      exerciseFilename: exerciseInfo.exerciseFilename,
      fullPath: exerciseInfo.fullPath,
    }

    console.log(`📝 File changed: ${exerciseInfo.fullPath}`)
    console.log(`📢 Broadcasting to ${this.wsServer.clients.size} clients`)

    // Send to all connected WebSocket clients
    this.wsServer.clients.forEach((client) => {
      if (client.readyState === 1) { // OPEN
        client.send(JSON.stringify(event))
      }
    })
  }

  /**
   * Start watching the exercises directory
   */
  start() {
    console.log(`👁️  Starting file watcher for: ${EXERCISES_DIR}`)

    // Fallback: watch the entire directory recursively instead of using glob
    this.watcher = chokidar.watch(
      EXERCISES_DIR,
      {
        ignored: /(node_modules|\.test\.js|\.git|\.json|\.md)$/,
        persistent: true,
        ignoreInitial: true,
        usePolling: true,
        interval: 1000,
        binaryInterval: 1000,
        awaitWriteFinish: {
          stabilityThreshold: 300,
          pollInterval: 100,
        },
      }
    )

    // Log when watcher is ready
    this.watcher.on('ready', () => {
      console.log('🎯 File watcher is ready and listening for changes')
    })

    this.watcher.on('change', (filePath) => {
      console.log(`🔍 File change detected: ${filePath}`)
      const exerciseInfo = this.parseFilePath(filePath)

      if (exerciseInfo) {
        console.log(`✓ Matched exercise: ${exerciseInfo.exerciseFilename} in lesson ${exerciseInfo.lessonId}`)
        // Debounce to handle rapid saves
        this.debounce(filePath, () => {
          this.broadcastFileChange(exerciseInfo)
        }, 500)
      } else {
        console.log(`✗ File path did not match pattern (not lesson_XX/filename.js): ${filePath}`)
      }
    })

    this.watcher.on('error', (error) => {
      console.error('❌ File watcher error:', error)
    })

    console.log('✅ File watcher started')
  }

  /**
   * Stop watching files
   */
  stop() {
    if (this.watcher) {
      this.watcher.close()
      console.log('🛑 File watcher stopped')
    }
  }
}

export default FileWatcher
