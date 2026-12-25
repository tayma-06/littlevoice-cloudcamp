import { useCallback, useEffect, useRef, useState } from 'react'

/** Live preview only. No frame is stored, and the camera stops when hidden or unmounted. */
export function useCamera(facing: 'user' | 'environment') {
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const ticket = useRef(0)
  const [on, setOn] = useState(false)
  const [error, setError] = useState(false)
  const stop = useCallback(() => {
    ticket.current++
    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null
    if (video.current) video.current.srcObject = null
    setOn(false)
  }, [])
  const start = useCallback(async () => {
    stop()
    setError(false)
    const id = ticket.current
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } },
      })
      if (id !== ticket.current || !video.current) {
        next.getTracks().forEach((track) => track.stop())
        return
      }
      stream.current = next
      video.current.srcObject = next
      setOn(true)
      await video.current.play()
    } catch {
      if (id === ticket.current) {
        stop()
        setError(true)
      }
    }
  }, [facing, stop])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('pagehide', stop)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('pagehide', stop)
      stop()
    }
  }, [stop])
  return { video, on, error, start, stop }
}
