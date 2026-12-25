// The wire format for optional private playback is mono, 16 kHz, little-endian PCM16.
export function encodeClip(clip: Float32Array): string {
  const bytes = new DataView(new ArrayBuffer(clip.length * 2))
  let raw = ''
  for (let i = 0; i < clip.length; i++) {
    bytes.setInt16(i * 2, Math.max(-32768, Math.min(32767, Math.round(clip[i] * 32768))), true)
    raw += String.fromCharCode(bytes.getUint8(i * 2), bytes.getUint8(i * 2 + 1))
  }
  return btoa(raw)
}

export function decodeClip(encoded: string) {
  const raw = atob(encoded)
  const bytes = new DataView(Uint8Array.from(raw, (s) => s.charCodeAt(0)).buffer)
  const samples = new Float32Array(raw.length / 2)
  for (let i = 0; i < samples.length; i++) samples[i] = bytes.getInt16(i * 2, true) / 32768
  return samples
}
