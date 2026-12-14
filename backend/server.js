import express from "express"
import cors from "cors"
import { WebSocketServer } from "ws"
import { createServer } from "http"
import router from "./lib/route-handlers.js"
import fetchExercises from "./lib/utils/fetch-exercises.js"
import FileWatcher from "./lib/file-watcher.js"
import process from "node:process"

const app = express()
const port = 3000

app.use(
  cors({
    origin: ["https://js-exercises.up.railway.app", "http://localhost:5173"],
    methods: ["GET", "POST"],
  }),
)

app.use(express.json())

// Use the router
app.use(router)

// Create HTTP server for WebSocket
const server = createServer(app)

// Create WebSocket server
const wss = new WebSocketServer({ server })

// Initialize file watcher with WebSocket server
const fileWatcher = new FileWatcher(wss)

// WebSocket connection handler
wss.on("connection", (ws) => {
  console.log(`✅ Client connected. Total clients: ${wss.clients.size}`)

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message)
      console.log("📨 Client message:", data.type)
    } catch (error) {
      console.error("Error parsing WebSocket message:", error)
    }
  })

  ws.on("close", () => {
    console.log(`❌ Client disconnected. Total clients: ${wss.clients.size}`)
  })

  ws.on("error", (error) => {
    console.error("❌ WebSocket error:", error.message)
  })
})

// Start the server
server.listen(port, async () => {
  console.log(`BACKEND server is running on http://localhost:${port}`)
  console.log(`WebSocket server is running on ws://localhost:${port}`)

  // Start file watcher
  fileWatcher.start()

  try {
    const result = await fetchExercises()
    if (!result.success) {
      throw new Error(result.msg)
    }
    console.log(result.msg)
  } catch (error) {
    console.error(error)
  }
})

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("Shutting down gracefully...")
  fileWatcher.stop()
  
  const shutdownTimeout = setTimeout(() => {
    console.warn("Graceful shutdown timeout, forcing exit")
    process.exit(1)
  }, 10000)
  
  wss.close(() => {
    clearTimeout(shutdownTimeout)
    server.close(() => {
      clearTimeout(shutdownTimeout)
      process.exit(0)
    })
  })
})

// Handle unhandled rejections - log and continue
process.on("unhandledRejection", (reason, promise) => {
  console.error("🔴 Unhandled Rejection at:", promise, "reason:", reason)
  if (reason && reason.stack) {
    console.error(reason.stack)
  }
})

// Handle uncaught exceptions - log and exit gracefully
process.on("uncaughtException", (error) => {
  console.error("🔴 Uncaught Exception:", error)
  if (error && error.stack) {
    console.error(error.stack)
  }
  process.exit(1)
})
