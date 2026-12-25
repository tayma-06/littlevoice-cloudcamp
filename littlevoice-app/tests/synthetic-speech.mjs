// Engineering smoke test only. Generated tones have no linguistic labels, people or clinical meaning.
// Run "node tests/synthetic-speech.mjs" to inspect the session split, latency and abstentions.
import { embed, rankExamples, suggest } from '../src/acoustics.mjs'

const shapes = [
  [310, 710, 1210],
  [710, 1210, 310],
  [1210, 310, 710],
  [420, 350, 500],
  [930, 1580, 550],
  [1600, 1250, 600],
  [3200, 900, 3200],
  [2550, 2050, 1840],
]

export function signal(shape, session, noise = 0) {
  const pitch = [1, 0.985, 1.012, 1.03, 1.05, 0.96][session]
  let seed = 25 + session + shape
  const length = 9600 + session * 113
  const segment = length / 3
  const samples = new Float32Array(length + 3200)
  for (let i = 0; i < samples.length; i++) {
    seed = (seed * 16807) % 2147483647
    samples[i] = (seed / 2147483647 - 0.5) * noise
    const index = i - 1600
    if (index < 0 || index >= length) continue
    const hz = shapes[shape][Math.floor(index / segment)]
    const phase = (2 * Math.PI * hz * pitch * index) / 16000
    const envelope = 0.25 * Math.sin((Math.PI * (index % segment)) / segment)
    samples[i] += envelope * (Math.sin(phase) + 0.35 * Math.sin(phase * 1.9))
  }
  return samples
}

export function evaluate() {
  const training = [0, 1, 2]
  const heldOut = [3, 4, 5]
  const entries = shapes
    .slice(0, 6)
    .map((_, id) => ({ id, features: training.map((session) => embed(signal(id, session))) }))
  const results = []
  for (const noise of [0, 0.04, 0.4, 0.5]) {
    let top1 = 0,
      top3 = 0,
      known = 0,
      accepted = 0,
      correct = 0,
      unknown = 0,
      rejected = 0
    let elapsed = 0
    for (const session of heldOut) {
      for (let id = 0; id < shapes.length; id++) {
        const samples = signal(id, session, noise)
        const start = performance.now()
        const feature = embed(samples)
        const selected = feature ? suggest(feature, entries).id : null
        elapsed += performance.now() - start
        const ranking = feature ? rankExamples(feature, entries) : []
        if (id >= entries.length) {
          unknown++
          if (selected === null) rejected++
        } else {
          known++
          if (ranking[0]?.id === id) top1++
          if (ranking.slice(0, 3).some((r) => r.id === id)) top3++
          if (selected !== null) accepted++
          if (selected === id) correct++
        }
      }
    }
    results.push({
      noise,
      known,
      unknown,
      top1: top1 / known,
      top3: top3 / known,
      coverage: accepted / known,
      acceptedAccuracy: accepted ? correct / accepted : null,
      unknownRejection: rejected / unknown,
      meanMs: +(elapsed / (known + unknown)).toFixed(2),
    })
  }
  return {
    participants: 0,
    synthetic: true,
    limitations:
      'Generated tones with additive noise only. No speech, dialects, human reviews or clinical outcomes. Timing excludes storage, network and recording.',
    vocabularySize: entries.length,
    training,
    heldOut,
    trainingClips: entries.length * training.length,
    correctionRate: null,
    results,
  }
}

if (import.meta.main) console.log(JSON.stringify(evaluate(), null, 2))
