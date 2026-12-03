function forInLoopArray() {
  // Your solution
  const networks = ["nbc", "abc", "cbs", "fox", "cnn"]

  for (let i in networks) {
    console.log(networks[i])
  }

  return null
}

/** EXPORT - DO NOT MODIFY **/
export const answer = forInLoopArray()
