import { Outlet } from "react-router-dom"
import useFileWatcher from "./hooks/useFileWatcher"

function App() {
  // Initialize file watcher hook once at the app level
  useFileWatcher()

  return (
    <>
      <div className="max-w-2xl container mx-auto p-4">
        <Outlet />
      </div>
    </>
  )
}

export default App
