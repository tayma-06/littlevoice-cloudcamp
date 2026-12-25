// Local template matching for a small dictionary. No ASR, speaker identification or shared model.
// Six time slices preserve the order of changing sounds in a short utterance.
const rate = 16000
const frame = 400 // 25 ms
const hop = 160
const bands = 24
const slices = 6
export const featureCount = bands * slices
export const minExamples = 2
export const scoreFloor = 0.9
export const margin = 0.08

const taper = Float32Array.from(
  { length: frame },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (frame - 1)),
)
// Goertzel filters sample the spectrum at 50 Hz intervals. Accumulate their power
// into overlapping triangular bands, with finer spacing at lower frequencies.
const filters = Array.from({ length: 119 }, (_, i) => {
  const hz = (i + 1) * 50
  const bin = ((bands + 1) * Math.log1p(hz / 700)) / Math.log1p(6000 / 700)
  return { factor: 2 * Math.cos((2 * Math.PI * hz) / rate), band: Math.floor(bin), mix: bin % 1 }
})

function normalize(vector) {
  const length = Math.hypot(...vector)
  if (length) for (let i = 0; i < vector.length; i++) vector[i] /= length
  return vector
}

function spectrum(samples, start, window) {
  for (let j = 0; j < frame; j++) {
    const p = start + j
    window[j] = taper[j] * (samples[p] - 0.85 * (samples[p - 1] || 0))
  }
  const power = new Float64Array(bands + 2)
  for (const { factor, band, mix } of filters) {
    let a = 0
    let b = 0
    for (let j = 0; j < frame; j++) {
      const next = window[j] + factor * a - b
      b = a
      a = next
    }
    const energy = a * a + b * b - factor * a * b
    power[band] += (1 - mix) * energy
    power[band + 1] += mix * energy
  }
  return power.slice(1, -1)
}

function centeredBandEnergies(power, background) {
  const vector = power.map((n, i) => Math.max(0, n - background[i] * 2) ** 0.35)
  const mean = vector.reduce((sum, n) => sum + n, 0) / bands
  return normalize(vector.map((n) => n - mean))
}

/** Returns null for clips too short, quiet, clipped or dominated by a steady noise floor. */
export function embed(samples) {
  const levels = []
  let clipped = 0
  for (const x of samples) if (Math.abs(x) > 0.99) clipped++
  if (clipped > samples.length * 0.05) return null
  for (let p = 0; p + frame <= samples.length; p += hop) {
    let power = 0
    for (let i = p; i < p + frame; i++) power += samples[i] ** 2
    levels.push(Math.sqrt(power / frame))
  }
  const peak = Math.max(...levels)
  if (peak < 0.008) return null
  const quiet = levels.slice().sort((a, b) => a - b)[Math.floor(levels.length / 10)]
  if (peak < 1.8 * quiet) return null
  const floor = Math.max(peak * 0.1, quiet * 1.4, 0.003)
  const active = levels.flatMap((level, i) => (level >= floor ? [i * hop] : []))
  if (active.length < 16) return null
  const feature = Array(featureCount).fill(0)
  const window = new Float32Array(frame)
  // Estimate the ambient spectrum from quiet pauses before taking compressed band energies.
  const background = new Float64Array(bands)
  const pauses = levels.flatMap((level, i) => (level <= quiet ? [i * hop] : []))
  if (quiet > 0)
    for (const pos of pauses) {
      const power = spectrum(samples, pos, window)
      for (let j = 0; j < bands; j++) background[j] += power[j] / pauses.length
    }
  for (let i = 0; i < active.length; i++) {
    const values = centeredBandEnergies(spectrum(samples, active[i], window), background)
    const offset = Math.floor((i * slices) / active.length) * bands
    for (let j = 0; j < bands; j++) feature[offset + j] += values[j]
  }
  const result = normalize(feature).map((n) => +n.toFixed(6))
  return validFeature(result) ? result : null
}

export function validFeature(feature) {
  return (
    Array.isArray(feature) &&
    feature.length === featureCount &&
    feature.every(Number.isFinite) &&
    Math.abs(Math.hypot(...feature) - 1) < 0.0001
  )
}

/** Vectors are unit length, so dot product is cosine similarity. */
export function rankExamples(query, entries) {
  return entries
    .flatMap(({ id, features }) => {
      const scores = features.map((f) => f.reduce((dot, n, i) => dot + n * query[i], 0)).sort((a, b) => b - a)
      if (!scores.length) return []
      // Require corroborating examples. A single close rival still blocks a guess.
      const score = (scores[0] + (scores[1] ?? scores[0])) / 2
      return [{ id, score, supported: scores.length >= minExamples && scores[1] >= scoreFloor - 0.05 }]
    })
    .sort((a, b) => b.score - a.score)
}

export function suggest(query, entries) {
  const [best, ...rest] = rankExamples(query, entries)
  const gap = best ? best.score - (rest[0]?.score ?? -1) : 0
  if (!best?.supported || best.score < scoreFloor || gap < margin) {
    return { id: null, confidence: 'uncertain', alternatives: [] }
  }
  return {
    id: best.id,
    confidence: best.score >= 0.97 && gap >= 0.12 ? 'close' : 'possible',
    alternatives: rest
      .filter((r) => r.supported && r.score >= scoreFloor - 0.1)
      .slice(0, 2)
      .map((r) => r.id),
  }
}
