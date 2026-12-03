function countBs(str) {
  // define function body
  let count = 0
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "B") {
      count++
    }
  }
  return count
}

const myStr = "BBC"

// ** EXPORT - DO NOT MODIFY ** //
export const answer = countBs(myStr)
