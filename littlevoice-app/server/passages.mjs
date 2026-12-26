// Text search for the caregiver assistant. Pure functions: no model, network or database.

const nfc = (list) => list.map((item) => item.normalize('NFC'))
const words = (text) => nfc(text.trim().split(/\s+/))

const stopWords = new Set([
  ...words(`a an the is are was were be been am do does did i you he she it we they me my your his her our their its
    this that these those of to in on at for from with and or but if as by can could should would will how what when
    where which who why there here have has had about please tell want need know app littlevoice im ive get so any
    some much many then than just also use using way let us`),
  ...words(`আমি আমার আমাকে আমরা আমাদের আপনি আপনার তুমি তোমার সে তার তাকে তাদের এই এটি এটা এর ওই সেই যে যা কি কী কোন কোনো
    কীভাবে কিভাবে কেন কখন কোথায় কত কয়টি করে করা করব করবো করতে করুন করি করলে করবেন হয় হবে হলে হয়ে আছে না থেকে জন্য সঙ্গে সাথে
    ও এবং বা কিন্তু যদি তবে একটি একটা এক পারি পারব পারে পারবে পারবেন যায় যাবে দিয়ে দিন দিতে নিয়ে মধ্যে মতো চাই অ্যাপ অ্যাপে অ্যাপের
    লিটলভয়েস গেলে হয়েছে কিছু তা তাহলে`),
])

// Longest first. Bangla nouns and verbs carry these endings, so "পিনের" and "পিন" must count as one word.
const banglaEndings = words(`গুলোকে গুলোতে গুলোর গুলিকে গুলিতে গুলির দেরকে গুলো গুলি েছিলাম েছেন েছি েছে ছিলাম
  টিকে টিতে টাকে য়ের বেন লেন দের টির টার টায় টি টা ের কে তে রা লে বে বো ুন েন য় র ব ে া ো ি`).sort(
  (a, b) => b.length - a.length,
)

// Repeat until nothing comes off, so that "অনুমতির" and "অনুমতি" meet at the same stem.
function banglaStem(word) {
  for (;;) {
    // Keep at least two letters, not counting vowel signs.
    const ending = banglaEndings.find(
      (item) => word.endsWith(item) && (word.slice(0, -item.length).match(/\p{L}/gu)?.length ?? 0) >= 2,
    )
    if (!ending) return word
    word = word.slice(0, -ending.length)
  }
}

function englishStem(word) {
  if (word.length < 4) return word
  let stem = word
  if (stem.endsWith('ies')) stem = stem.slice(0, -3) + 'y'
  else if (/[^s]s$/.test(stem)) stem = stem.slice(0, -1)
  if (/.{4}ation$/.test(stem)) return stem.slice(0, -5)
  const verb = stem.match(/^(.*[aeiouy].*?)(ing|ed)$/)
  if (verb && verb[1].length >= 3) {
    stem = verb[1]
    if (/([^aeiouylsz])\1$/.test(stem)) stem = stem.slice(0, -1)
  }
  return stem.length > 3 && stem.endsWith('e') ? stem.slice(0, -1) : stem
}

const stemOf = (word) =>
  /^[a-z]+$/.test(word) ? englishStem(word) : /[\u0980-\u09ff]/.test(word) ? banglaStem(word) : word

// Everyday words that mean the same thing here. Meaning search covers the rest.
const sameWord = new Map(
  Object.entries({
    kid: 'child',
    children: 'child',
    son: 'child',
    daughter: 'child',
    toddler: 'child',
    baby: 'child',
    password: 'pin',
    passcode: 'pin',
    remove: 'delete',
    erase: 'delete',
    photo: 'picture',
    image: 'picture',
    বাচ্চা: 'শিশু',
    সন্তান: 'শিশু',
    ছেলে: 'শিশু',
    মেয়ে: 'শিশু',
    পাসওয়ার্ড: 'পিন',
    ডিলিট: 'মুছুন',
    রেখে: 'রাখা',
    ফটো: 'ছবি',
  }).map((pair) => nfc(pair).map(stemOf)),
)

// Bangla digits compare equal to 0-9 everywhere in this module.
export function normalize(text) {
  return String(text)
    .normalize('NFC')
    .replace(/[\u200b-\u200d\ufeff‘’']/gu, '')
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/(?<=\d),(?=\d)/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
}

export function tokenize(text) {
  return (
    normalize(text)
      .split(' ')
      // "থেকেই" is "থেকে" with emphasis.
      .filter((word) => word && !stopWords.has(word) && !stopWords.has(word.replace(/ই$/u, '')))
      .map((word) => {
        const stem = stemOf(word)
        return sameWord.get(stem) ?? stem
      })
  )
}

/**
 * Split a document into passages of about `size` characters, on sentence ends where possible.
 * The last sentence is repeated at the start of the next passage so that an idea is not cut in half.
 */
export function splitPassages(text, size = 500) {
  const sentences = text.split(/\n+/).flatMap((line) =>
    line
      .split(/(?<=[.!?])\s+|(?<=[।॥])\s*/u)
      .flatMap((sentence) => {
        const parts = []
        let rest = sentence.trim()
        while (rest.length > size) {
          const space = rest.lastIndexOf(' ', size)
          const cut = space > size / 2 ? space : size
          parts.push(rest.slice(0, cut).trim())
          rest = rest.slice(cut).trim()
        }
        return rest ? [...parts, rest] : parts
      })
      .map((part, i) => ({ text: part, gap: i ? ' ' : '\n' })),
  )
  const join = (list) => list.map((item, i) => (i ? item.gap : '') + item.text).join('')
  const passages = []
  let current = []
  for (const sentence of sentences) {
    if (current.length && join([...current, sentence]).length > size) {
      passages.push(join(current))
      const last = current.at(-1)
      current = last.text.length <= size / 3 && join([last, sentence]).length <= size ? [last] : []
    }
    current.push(sentence)
  }
  if (current.length) passages.push(join(current))
  return passages
}

// Vectors are stored at unit length, so the dot product is the cosine similarity.
export function similarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

// BM25, plus the share of the question's informative words that each text contains.
function keywordScores(terms, texts) {
  const counts = texts.map((tokens) => {
    const count = new Map()
    for (const token of tokens) count.set(token, (count.get(token) ?? 0) + 1)
    return count
  })
  const average = texts.reduce((n, tokens) => n + tokens.length, 0) / (texts.length || 1) || 1
  const weights = new Map(
    terms.map((term) => {
      const found = counts.filter((count) => count.has(term)).length
      return [term, Math.log(1 + (texts.length - found + 0.5) / (found + 0.5))]
    }),
  )
  const total = [...weights.values()].reduce((a, b) => a + b, 0) || 1
  return counts.map((count, i) => {
    let score = 0
    let covered = 0
    for (const [term, weight] of weights) {
      const n = count.get(term)
      if (!n) continue
      covered += weight
      score += (weight * n * 2.2) / (n + 1.2 * (0.25 + (0.75 * texts[i].length) / average))
    }
    return { score, coverage: covered / total }
  })
}

// Chosen on the tuning half of tests/rag-questions.mjs.
export const minCoverage = 0.3

/**
 * Hybrid search over passages shaped like { forms: [{ text, vector? }], ... }.
 * A passage may have several forms, such as English and Bangla, and is judged by its best one.
 * Keyword and meaning rankings are merged with reciprocal rank fusion. A passage is returned only if it
 * covers enough of the question's words or is close enough in meaning, so an unrelated question finds nothing.
 * Words in `ignore`, such as the child's nickname, do not count.
 */
export function search(question, passages, { vector, minSimilarity = 0.45, limit = 5, ignore = '' } = {}) {
  const ignored = new Set(tokenize(ignore))
  const terms = [...new Set(tokenize(question))].filter((term) => !ignored.has(term))
  const forms = passages.flatMap((passage, index) => passage.forms.map((form) => ({ ...form, index })))
  const keyword = keywordScores(
    terms,
    forms.map((form) => tokenize(form.text)),
  )
  const results = passages.map((passage) => ({ passage, score: 0, coverage: 0, similarity: 0, rank: 0 }))
  forms.forEach((form, i) => {
    const result = results[form.index]
    result.score = Math.max(result.score, keyword[i].score)
    result.coverage = Math.max(result.coverage, keyword[i].coverage)
    if (vector && form.vector)
      result.similarity = Math.max(result.similarity, similarity(vector, form.vector))
  })
  // A passage earns a place in a ranking only if it passes that measure's own bar. Otherwise the order of
  // unrelated passages would count as much as a real match.
  const rankings = [
    ['score', (result) => result.coverage >= minCoverage],
    ['similarity', (result) => result.similarity >= minSimilarity],
  ]
  for (const [measure, related] of rankings) {
    results
      .filter(related)
      .sort((a, b) => b[measure] - a[measure])
      .forEach((result, position) => (result.rank += 1 / (60 + position + 1)))
  }
  return results
    .filter((result) => result.rank)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
}

// "One" and "এক" are left out because both are mostly used as "a" or "someone". A bare "নয়" means "is not".
const englishNumbers = 'two three four five six seven eight nine ten eleven twelve'.split(' ')
const banglaNumbers = words('দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো')
const counted = new RegExp(
  `^(দু|${banglaNumbers.join('|')})(টি|টা|টো|বার|জন)?(র|ের|তে|কে)?$`.normalize('NFC'),
  'u',
)

function numberWord(word) {
  const english = englishNumbers.indexOf(word)
  if (english >= 0) return String(english + 2)
  const [, bangla, counter] = word.match(counted) ?? []
  if (!bangla || ((bangla === 'দু' || bangla === banglaNumbers[7]) && !counter)) return undefined
  return String(Math.max(0, banglaNumbers.indexOf(bangla)) + 2)
}

/** Every number in a text, from digits in either script and from common number words. */
export function numbers(text) {
  return normalize(text)
    .split(' ')
    .flatMap((word) => numberWord(word) ?? word.match(/\d+/g)?.map((n) => String(Number(n))) ?? [])
}

const script = (text) => (/[\u0980-\u09ff]/.test(text) ? 'bangla' : 'latin')
const sentences = (text) => text.split(/(?<=[.!?])\s+|(?<=[।॥])\s*|\n+/u).filter((line) => line.trim())

// Words that turn a statement around. After "no" and "nothing", what is denied follows the helper verb.
const denyAll = new Set(words('no none nothing nobody neither'))
const deny = new Set([
  ...denyAll,
  ...words(`not never nor cannot without cant dont doesnt didnt isnt arent wasnt werent wont wouldnt shouldnt couldnt
    hasnt havent না নয় নেই নাই নি নন ছাড়া ছাড়াই`),
])
const helpers = new Set(
  words('is are was were be been has have had can could will would may must do does did'),
)
const joiners = new Set(words('or nor বা কিংবা অথবা ও'))
const fillers = new Set(
  words(
    `yet ever always also still even able automatically directly currently এখনো কখনো আর এতে থাকে থাকবে থাকা`,
  ),
)
const opposites = [words('on off'), words('চালু বন্ধ')]
// "Only after you allow it" is a condition. A statement with one is not compared with a plain yes or no.
const conditions = new Set(
  words(
    `if when while unless until except only before after once permission যদি শুধু কেবল পর্যন্ত আগে পরে অনুমতি
    হলে গেলে দিলে নিলে পেলে`,
  ),
)
// Bangla puts "if" in the verb: "করলে" is "if you do". "ভুলে" and "খুলে" are other forms, with a one-letter root.
const conditional = (word) =>
  conditions.has(word) || /^(?!স্কুলে|আসলে|ফাইলে|মোবাইলে)(?:\p{L}\p{M}*){2,}লেই?$/u.test(word)
const pastDenial = new RegExp('(েন?|য়|াই|[রলখনছ]ি)নি(?= |$)'.normalize('NFC'), 'gu')

/** Read the clauses of one sentence: the informative words of each, and the words it denies. */
function readClauses(sentence) {
  return (
    sentence
      .replace(/^\s*(yes|no|হ্যাঁ|না)\s*[,.!:।–—-]\s*/iu, '')
      // "diagnose, treat or predict" is one list.
      .replace(/,\s+(?=(?:[^\s,]+\s+){1,3}(?:or|বা)\s)/giu, ' or ')
      .split(/,(?![\d০-৯])|[;:()–—]|\s(?:and|but|because|so|এবং|কিন্তু|তবে|কারণ|তাই)\s/iu)
      .map((clause) => normalize(clause).replace(pastDenial, '$1 নি').split(' '))
      .map((list) => {
        const stems = list.map((word) =>
          deny.has(word) || fillers.has(word) ? undefined : tokenize(word)[0],
        )
        const denied = new Set()
        list.forEach((word, i) => {
          if (!deny.has(word)) return
          // English denies the word that follows. Bangla denies the word before.
          const step = script(word) === 'bangla' ? -1 : 1
          const helper = denyAll.has(word) ? list.findIndex((item, at) => at > i && helpers.has(item)) : -1
          let at = Math.max(i, helper) + step
          do {
            while (at in list && !stems[at]) at += step
            if (stems[at]) denied.add(stems[at])
            at += step
          } while (joiners.has(list[at]))
        })
        const count = list.filter((word) => deny.has(word)).length
        return {
          list,
          words: new Set(stems.filter(Boolean)),
          denied,
          denies: count > 0,
          open: count > 1 || list.some(conditional),
        }
      })
      .filter((clause) => clause.words.size)
  )
}

const share = (part, whole) => [...part].filter((word) => whole.has(word)).length / part.size

/**
 * True when an answer says the opposite of its passage: it affirms what the passage only denies, turns the closest
 * statement around, or swaps on and off. Words alone cannot show every mistake. tests/rag-answers.mjs measures this.
 */
function contradicts(text, evidence) {
  const lines = sentences(evidence).map(readClauses)
  const facts = lines.flat()
  return sentences(text)
    .flatMap(readClauses)
    .some((claim) => {
      const close = lines.filter(
        (line) => share(claim.words, new Set(line.flatMap(({ words }) => [...words]))) >= 2 / 3,
      )
      const has = (line, word) => line.some(({ list }) => list.includes(word))
      const swapped = opposites.some(([on, off]) =>
        [
          [on, off],
          [off, on],
        ].some(
          ([said, other]) =>
            has([claim], said) &&
            !has([claim], other) &&
            close.length > 0 &&
            close.every((line) => has(line, other) && !has(line, said)),
        ),
      )
      if (swapped) return true
      if (claim.open) return false
      const affirmed = [...claim.words].some((word) => {
        const seen = facts.filter((fact) => fact.words.has(word))
        return seen.length > 0 && seen.every((fact) => fact.denied.has(word))
      })
      if (!claim.denies && affirmed) return true
      const same = claim.words.size > 1 ? facts.filter((fact) => share(claim.words, fact.words) >= 2 / 3) : []
      return (
        same.length > 0 && same.every((fact) => fact.denies !== claim.denies && !(claim.denies && fact.open))
      )
    })
}

/** Numbers must come from the passage, and together from the sentence that is closest to the statement. */
function numbersMatch(text, evidence) {
  const lines = sentences(evidence)
    .map((line) => ({ words: new Set(tokenize(line)), numbers: numbers(line) }))
    .filter((line) => line.numbers.length)
  return sentences(text)
    .flatMap(readClauses)
    .every(({ list, words }) => {
      const wanted = numbers(list.join(' '))
      if (!wanted.length) return true
      const shared = lines.map(
        (line) => [...words].filter((word) => !/\d/.test(word) && line.words.has(word)).length,
      )
      const best = Math.max(...shared)
      return lines.some((line, i) => shared[i] === best && wanted.every((n) => line.numbers.includes(n)))
    })
}

/**
 * Check a drafted answer against the passages it cites. Every sentence needs a real citation and must be in the
 * language that was asked. Its numbers and at least half of its words must come from the cited passages, and it
 * must not say the opposite. The question is not evidence, because a leading question can contain a mistake.
 * Words are compared only when a cited passage is in the same language. Returns null if any sentence fails.
 */
export function verifyAnswer(draft, sources, language) {
  if (!Array.isArray(draft) || !draft.length || draft.length > 6) return null
  const answer = []
  for (const item of draft) {
    if (typeof item?.text !== 'string' || !item.text.isWellFormed() || !Array.isArray(item.sources))
      return null
    const text = item.text
      .normalize('NFC')
      .replace(/[\p{Cc}\s]+/gu, ' ')
      .trim()
    const cited = [...new Set(item.sources)]
    if (text.length > 600 || !cited.length || !(language === 'bn' ? /[\u0980-\u09ff]/ : /[a-z]/i).test(text))
      return null
    if (!cited.every((n) => Number.isInteger(n) && n >= 1 && n <= sources.length)) return null
    const evidence = cited.map((n) => sources[n - 1].title + '\n' + sources[n - 1].text).join('\n')
    if (!numbersMatch(text, evidence)) return null
    if (cited.some((n) => script(sources[n - 1].text) === script(text))) {
      const known = new Set(tokenize(evidence))
      const used = tokenize(text)
      if (used.filter((word) => known.has(word)).length < used.length / 2 || contradicts(text, evidence))
        return null
    }
    answer.push({ text, sources: cited })
  }
  return answer
}
