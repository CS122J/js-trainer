import express from "express"
import { engine } from "express-handlebars"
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

// Set up Handlebars
app.engine(
  "hbs",
  engine({
    extname: "hbs",
    defaultLayout: "main",
    layoutsDir: new URL("./views/layouts", import.meta.url).pathname,
  }),
)
app.set("view engine", "hbs")
app.set("views", new URL("./views", import.meta.url).pathname)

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
  console.log("SIGTERM received, shutting down gracefully...")
  fileWatcher.stop()
  wss.close(() => {
    server.close(() => {
      process.exit(0)
    })
  })
})
