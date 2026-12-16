// Only match an entire utterance or a known variant. A shared token such as
// "water" in "I don't want water" must never be enough to change the meaning.
function normalize(value) {
  return value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’']/gu, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
}

function near(a, b) {
  if (a === b) return true
  // One typo in a long Latin word. Short words and Bangla marks need exact evidence.
  if (a.length < 5 || b.length < 5 || !/^[a-z]+$/.test(a + b) || Math.abs(a.length - b.length) > 1)
    return false
  if (a[0] !== b[0]) return false
  let i = 1
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++
  return a.slice(i + Number(a.length >= b.length)) === b.slice(i + Number(a.length <= b.length))
}

export function findMatches(text, words) {
  const query = normalize(text)
  if (!query) return []
  const terms = query.split(' ')
  const results = []
  for (const word of words) {
    const examples = [word.en, word.bn, word.alias, ...(word.title || []), ...(word.hints || [])]
    let score = 0
    for (const example of examples) {
      if (!example) continue
      const n = normalize(example)
      if (query === n) {
        score = 2
        break
      }
      const parts = n.split(' ')
      if (parts.length === terms.length && parts.every((p, i) => near(terms[i], p))) score = 1
    }
    if (score) results.push({ word, score })
  }
  const best = results.some((r) => r.score === 2) ? 2 : 1
  return results
    .filter((r) => r.score === best)
    .slice(0, 5)
    .map((r) => r.word)
}
