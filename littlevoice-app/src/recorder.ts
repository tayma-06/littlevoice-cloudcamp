import { useCallback, useEffect, useRef, useState } from 'react'
import { outputVolume } from './speech'

const rate = 16_000
const seconds = 4
type Phase = 'idle' | 'requesting' | 'recording' | 'processing' | 'playing'

export { encodeClip, decodeClip } from './clip'

/** A voluntary single take. Every cancellation invalidates outstanding permission and decode promises. */
export function useRecorder(enabled: boolean) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [clip, setClip] = useState<Float32Array | null>(null)
  const [error, setError] = useState(false)
  const generation = useRef(0)
  const available = useRef(false)
  const recording = useRef<MediaRecorder | null>(null)
  const playback = useRef<AudioContext | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const release = useCallback(() => {
    generation.current++
    clearTimeout(timer.current)
    const recorder = recording.current
    recording.current = null
    if (recorder && recorder.state !== 'inactive') recorder.stop()
    recorder?.stream.getTracks().forEach((track) => track.stop())
    if (playback.current) void playback.current.close()
    playback.current = null
    setPhase('idle')
  }, [])

  const discard = useCallback(() => {
    release()
    setClip(null)
    setError(false)
  }, [release])

  useEffect(() => {
    available.current = enabled
    const hide = () => {
      if (document.hidden) discard()
    }
    if (!enabled) discard()
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', discard)
    return () => {
      available.current = false
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', discard)
      discard()
    }
  }, [enabled, discard])

  function stop() {
    const recorder = recording.current
    if (recorder?.state === 'recording') {
      clearTimeout(timer.current)
      setPhase('processing')
      recorder.stop()
      recorder.stream.getTracks().forEach((track) => track.stop())
    } else if (!recorder) release()
  }

  async function start() {
    if (!available.current || document.hidden || phase !== 'idle') return
    discard()
    const token = generation.current
    const fail = () => {
      if (token !== generation.current) return
      release()
      setError(true)
    }
    setPhase('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } })
      if (token !== generation.current || document.hidden) {
        stream.getTracks().forEach((track) => track.stop())
        if (token === generation.current) discard()
        return
      }
      let recorder: MediaRecorder
      try {
        recorder = new MediaRecorder(stream)
      } catch (error) {
        stream.getTracks().forEach((track) => track.stop())
        throw error
      }
      recording.current = recorder
      const parts: Blob[] = []
      recorder.ondataavailable = (event) => parts.push(event.data)
      recorder.onerror = fail
      recorder.onstop = async () => {
        if (token !== generation.current) return
        clearTimeout(timer.current)
        stream.getTracks().forEach((track) => track.stop())
        recording.current = null
        try {
          const decoder = new OfflineAudioContext(1, rate * seconds, rate)
          const audio = await decoder.decodeAudioData(await new Blob(parts).arrayBuffer())
          if (token !== generation.current) return
          setClip(audio.getChannelData(0).slice(0, rate * seconds))
          setPhase('idle')
        } catch {
          fail()
        }
      }
      recorder.start()
      setPhase('recording')
      timer.current = window.setTimeout(stop, seconds * 1000)
    } catch {
      fail()
    }
  }

  async function play(samples = clip) {
    if (!samples || !available.current || document.hidden || phase !== 'idle') return
    release()
    const token = generation.current
    setError(false)
    setPhase('playing')
    try {
      const context = new AudioContext()
      playback.current = context
      const buffer = context.createBuffer(1, samples.length, rate)
      buffer.getChannelData(0).set(samples)
      const source = context.createBufferSource()
      source.buffer = buffer
      const gain = context.createGain()
      gain.gain.value = outputVolume()
      source.connect(gain).connect(context.destination)
      source.onended = () => {
        if (generation.current === token) release()
      }
      await context.resume()
      if (generation.current === token) source.start()
    } catch {
      if (generation.current === token) {
        release()
        setError(true)
      }
    }
  }

  return { phase, clip, error, start, stop, discard, play }
}
