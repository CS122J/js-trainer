/**
 * dynamic-import.js
 * Utility for dynamically importing modules at runtime
 */

import { pathToFileURL } from 'url'

/**
 * Dynamically import a module by file path
 * Handles both .js files and ES modules
 */
export async function dynamicImport(filePath) {
  try {
    const moduleUrl = pathToFileURL(filePath).href
    const module = await import(moduleUrl)
    return module
  } catch (error) {
    throw new Error(`Failed to import ${filePath}: ${error.message}`)
  }
}

export default dynamicImport
