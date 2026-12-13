/**
 * dynamic-import.js
 * Utility for dynamically importing modules at runtime
 * Handles cache invalidation to prevent state leakage between evaluations
 */

import { pathToFileURL } from 'url'

/**
 * Dynamically import a module by file path
 * Clears the module from Node's require cache to ensure fresh imports
 * Handles both .js files and ES modules
 */
export async function dynamicImport(filePath) {
  try {
    const moduleUrl = pathToFileURL(filePath).href
    
    // Clear from require.cache if it exists (for CommonJS)
    // This ensures the module re-executes on next import
    if (typeof require !== 'undefined' && require.cache) {
      delete require.cache[require.resolve(filePath)]
    }
    
    // For ES modules, we need to append a cache-busting query param
    // This forces Node.js to reload the module
    const cacheBustUrl = new URL(moduleUrl)
    cacheBustUrl.searchParams.append('t', Date.now())
    
    const module = await import(cacheBustUrl.href)
    return module
  } catch (error) {
    throw new Error(`Failed to import ${filePath}: ${error.message}`)
  }
}

export default dynamicImport
