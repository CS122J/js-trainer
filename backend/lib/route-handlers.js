import express from "express"
const router = express.Router()
import path from "path"
import { ZipArchive } from "archiver"
import evalInSandbox from "./eval-in-sandbox.js"
import { promises as fs } from "fs"
import {
  stringifyAnswer,
  stringifyLog,
  stringifyVerification,
} from "./stringify.js"
import { pathToFileURL } from "url"
import { runExerciseTests } from "./test-runner.js"
import { runInternalLogicAnalysis } from "./internal-logic-runner.js"

// Path to the shared folder - Differs for PROD DEPLOYED VERSION
const sharedFolder = path.resolve("./src")
const sharedVerificationFolder = path.resolve("./src")

// Root route - just return a simple message since this is a backend API server
router.get("/", (_, res) => {
  res.json({ message: "JS Trainer Backend API Server", status: "running" })
})

router.post("/api/evaluate-script", async (req, res) => {
  const { lessonId, ansFilename } = req.body
  const lessonFolder = `lesson_${lessonId}`

  try {
    // Ensure filename has .js extension
    let baseFileName = ansFilename
    if (!baseFileName.endsWith('.js')) {
      baseFileName += '.js'
    }

    // First, get the exercise file content
    const exerciseFile = path.join(sharedFolder, 'exercises', lessonFolder, baseFileName)
    const fileContent = await fs.readFile(exerciseFile, "utf-8")

    // Execute the user's code in sandbox to get answer and logs
    const sandboxResult = await evalInSandbox(fileContent)
    const answer = stringifyAnswer(sandboxResult?.answer)
    const logsArray = sandboxResult?.logs || []
    const log = logsArray.map(l => l.message).join("\n")

    // Run the Vitest tests for this exercise
    const testResults = await runExerciseTests(lessonFolder, ansFilename)

    // Run internal logic analysis with timeout protection
    let internalLogicResult = {
      success: false,
      hasInternalChecks: false,
    }
    
    try {
      internalLogicResult = await Promise.race([
        runInternalLogicAnalysis(exerciseFile, lessonFolder, baseFileName),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Internal logic analysis timeout')), 8000))
      ])
    } catch (error) {
      console.error('Internal logic analysis error:', error.message)
      internalLogicResult = {
        success: false,
        hasInternalChecks: false,
        error: error.message,
      }
    }

    // Format response for frontend
    const response = {
      answer,
      log,
      passed: testResults.passed,
      totalTests: testResults.totalTests,
      passedTests: testResults.passedTests,
      failedTests: testResults.failedTests,
      tests: testResults.tests,
      error: testResults.error || null,
    }

    // Add internal logic results if available
    if (internalLogicResult.hasInternalChecks) {
      response.internalLogic = {
        passed: internalLogicResult.success && internalLogicResult.analysis?.success,
        checks: internalLogicResult.analysis?.checkResults || [],
        executionTrace: internalLogicResult.analysis?.executionTrace || null,
        errors: internalLogicResult.analysis?.errors || [],
      }
    }

    res.json(response)
  } catch (error) {
    console.error("Error evaluating exercise:", error)
    res.status(500).json({
      passed: false,
      error: error.message,
      tests: [],
    })
  }
})

// Serve the shared folder
router.get("/fetch-exercises", (_, res) => {
  const zipFileName = "exercises.zip"
  res.setHeader("Content-Disposition", `attachment; filename=${zipFileName}`)
  res.setHeader("Content-Type", "application/zip")

  const archive = new ZipArchive({
    zlib: { level: 9 },
  })

  archive.on("error", (err) => {
    console.error("Error creating archive:", err)
    res.status(500).send("Error creating archive")
  })

  // Pipe archive data to the response
  archive.pipe(res)

  // Append the entire exercises folder and subfolders to the archive
  archive.directory(sharedFolder, false)

  // Finalize the archive
  archive.finalize()
})

export default router
