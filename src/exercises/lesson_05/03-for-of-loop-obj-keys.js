function forOfLoopObjKeys() {
  // Your solution
  const trackFieldAA = {
    calebPouliot: "Pole Vault",
    davisBoggess: "5K",
    danielRush: "5K",
    anthonyGhiorso: "1500",
    wesleyMethum: "10K",
  }

  for (let key of Object.keys(trackFieldAA)) {
    console.log(key)
  }

  return null
}

/** EXPORT - DO NOT MODIFY **/
export const answer = forOfLoopObjKeys()
