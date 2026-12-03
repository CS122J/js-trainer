function forOfLoopObjEntries() {
  // Your solution
  const topMarathoners = {
    jeffreyJackson: "2:31.44",
    tylerTockstein: "2:35.25",
    joshiahDowner: "2:39.54",
    johnHurd: "2:41.40",
  }
  for (let [key, value] of Object.entries(topMarathoners)) {
    console.log(`Name: ${key} | Time: ${value}`)
  }
  return null
}

/** EXPORT - DO NOT MODIFY **/
export const answer = forOfLoopObjEntries()
