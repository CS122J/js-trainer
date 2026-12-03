function forOfLoopObjValues() {
  // Your solution
  const topMilers = {
    karisFrankian: "5:01.75",
    ariannaGhiorso: "5:11.08",
    abigailFrankian: "5:18.88 ",
    rachelRush: "5:22.27",
    hollieLarsen: "5:23.47",
    charitySchroeder: "5:31.04",
  }
  for (let value of Object.values(topMilers)) {
    console.log(value)
  }
  return null
}

/** EXPORT - DO NOT MODIFY **/
export const answer = forOfLoopObjValues()
