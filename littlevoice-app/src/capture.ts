export type Recording = { blob: Blob; seconds: number; peak: number; mimeType: string }
export type CaptureCallbacks = { level: (rms: number, seconds: number) => void; done: (recording: Recording) => void; error: (message: string) => void }

export class AudioCapture {
  private epoch = 0
  private stream?: MediaStream
  private context?: AudioContext
  private recorder?: MediaRecorder
  private timer?: ReturnType<typeof setInterval>
  private chunks: Blob[] = []
  private stopped = false
  static supported() { return window.isSecureContext && typeof navigator.mediaDevices?.getUserMedia === 'function' && typeof window.MediaRecorder === 'function' && typeof window.AudioContext === 'function' }
  cancel() {
    this.epoch++
    this.stopped = true
    this.recorder?.state === 'recording' && this.recorder.stop()
    this.release()
    this.chunks = []
  }
  stop() { if (this.recorder?.state === 'recording') this.recorder.stop() }
  private release() {
    clearInterval(this.timer)
    this.stream?.getTracks().forEach(track => track.stop())
    this.stream = undefined
    void this.context?.close().catch(() => {})
    this.context = undefined
  }
  async start(callbacks: CaptureCallbacks) {
    this.cancel()
    const id = this.epoch
    this.stopped = false
    try {
      if (!AudioCapture.supported()) throw new Error('Recording needs HTTPS or localhost and a supported browser.')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true }, video: false })
      if (id !== this.epoch) { stream.getTracks().forEach(track => track.stop()); return }
      this.stream = stream
      const context = new AudioContext()
      this.context = context
      await context.resume()
      if (id !== this.epoch) return
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type))
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      this.recorder = recorder
      this.chunks = []
      const started = performance.now()
      let peak = 0, lastSound = started, heard = false, size = 0
      recorder.ondataavailable = e => {
        if (id !== this.epoch || this.stopped) return
        size += e.data.size
        if (size > 3 * 1024 * 1024) { this.cancel(); callbacks.error('Recording is too large. Try a shorter message.'); return }
        if (e.data.size) this.chunks.push(e.data)
      }
      recorder.onerror = () => { if (id === this.epoch) { this.cancel(); callbacks.error('Recording failed. Try again or use pictures.')} }
      recorder.onstop = () => {
        if (id !== this.epoch || this.stopped) return
        const blob = new Blob(this.chunks, { type: recorder.mimeType })
        const seconds = Math.min(30, (performance.now() - started) / 1000)
        this.chunks = []
        this.release()
        if (blob.size < 64 || seconds < 0.2) callbacks.error('The recording is empty. Try again or use pictures.')
        else callbacks.done({ blob, seconds, peak, mimeType: recorder.mimeType })
      }
      recorder.start(250)
      const values = new Float32Array(analyser.fftSize)
      this.timer = setInterval(() => {
        if (id !== this.epoch) return
        analyser.getFloatTimeDomainData(values)
        const rms = Math.sqrt(values.reduce((sum, n) => sum + n * n, 0) / values.length)
        peak = Math.max(peak, rms)
        const now = performance.now()
        if (rms > 0.008) { heard = true; lastSound = now }
        callbacks.level(rms, (now - started) / 1000)
        if (now - started >= 30000 || (heard && now - lastSound > 2500)) this.stop()
      }, 100)
    } catch (error) {
      if (id !== this.epoch) return
      this.cancel()
      callbacks.error(error instanceof DOMException && error.name === 'NotAllowedError'
        ? 'Microphone permission was denied. You can type or use pictures.'
        : error instanceof Error ? error.message : 'Microphone unavailable. You can type or use pictures.')
    }
  }
}

// Normalize an existing recording to mono 16 kHz PCM for a predictable provider contract.
export async function recordingWav(blob: Blob): Promise<Blob> {
  const decoder = new AudioContext()
  try {
    const decoded = await decoder.decodeAudioData(await blob.arrayBuffer())
    if (!Number.isFinite(decoded.duration) || decoded.duration <= 0 || decoded.duration > 31) throw new Error('Use a recording of 30 seconds or less.')
    const length = Math.min(480000, Math.ceil(decoded.duration * 16000))
    const offline = new OfflineAudioContext(1, length, 16000)
    const source = offline.createBufferSource()
    source.buffer = decoded
    source.connect(offline.destination)
    source.start()
    const pcm = (await offline.startRendering()).getChannelData(0)
    const bytes = new ArrayBuffer(44 + pcm.length * 2)
    const view = new DataView(bytes)
    const ascii = (offset: number, text: string) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)) }
    ascii(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true); ascii(8, 'WAVE')
    ascii(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true)
    view.setUint16(22, 1, true); view.setUint32(24, 16000, true); view.setUint32(28, 32000, true)
    view.setUint16(32, 2, true); view.setUint16(34, 16, true); ascii(36, 'data'); view.setUint32(40, pcm.length * 2, true)
    pcm.forEach((sample, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, sample)) * (sample < 0 ? 32768 : 32767)), true))
    return new Blob([bytes], { type: 'audio/wav' })
  } finally { await decoder.close() }
}

export async function audioBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(binary)
}
