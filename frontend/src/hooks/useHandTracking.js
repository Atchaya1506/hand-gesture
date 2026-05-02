import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * useHandTracking — loads MediaPipe Hands via CDN and runs it on the webcam feed.
 * Returns normalised landmarks (0‑1) and whether a hand is currently tracked.
 *
 * Landmarks array index reference (MediaPipe 21 points):
 *   0  WRIST
 *   4  THUMB_TIP
 *   8  INDEX_FINGER_TIP
 *  12  MIDDLE_FINGER_TIP
 *  16  RING_FINGER_TIP
 *  20  PINKY_TIP
 *   5  INDEX_FINGER_MCP (knuckle)
 *   etc.
 */
export function useHandTracking(videoRef) {
  const [landmarks,   setLandmarks]   = useState(null)
  const [handedness,  setHandedness]  = useState(null)
  const [isTracking,  setIsTracking]  = useState(false)
  const handsRef      = useRef(null)
  const cameraRef     = useRef(null)
  const rafRef        = useRef(null)
  const streamRef     = useRef(null)

  // ── Load MediaPipe Hands via CDN script tags ──────────────────────────
  const loadScript = useCallback((src) => {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return }
      const s  = document.createElement('script')
      s.src    = src
      s.async  = false
      s.onload = resolve
      s.onerror = reject
      document.head.appendChild(s)
    })
  }, [])

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        // 1. Load MediaPipe scripts from CDN
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js')
        await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js')

        if (cancelled) return

        // 2. Request webcam
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        })
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return }
        streamRef.current = stream

        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        await video.play()

        // 3. Initialise Hands model
        const Hands  = window.Hands
        const Camera = window.Camera

        const hands = new Hands({
          locateFile: (file) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        })
        hands.setOptions({
          maxNumHands:       1,
          modelComplexity:   1,
          minDetectionConfidence: 0.75,
          minTrackingConfidence:  0.75,
        })

        hands.onResults((results) => {
          if (cancelled) return
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            setLandmarks(results.multiHandLandmarks[0])
            setHandedness(results.multiHandedness?.[0]?.label ?? 'Right')
            setIsTracking(true)
          } else {
            setLandmarks(null)
            setHandedness(null)
            setIsTracking(false)
          }
        })

        handsRef.current = hands

        // 4. Use MediaPipe Camera utility for efficient frame feeding
        const camera = new Camera(video, {
          onFrame: async () => {
            if (handsRef.current) {
              await handsRef.current.send({ image: video })
            }
          },
          width:  1280,
          height: 720,
        })
        cameraRef.current = camera
        camera.start()

      } catch (err) {
        console.error('[useHandTracking] init error:', err)
        // Fallback: camera works but no tracking
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true })
          if (!cancelled) {
            streamRef.current = stream
            const video = videoRef.current
            if (video) { video.srcObject = stream; await video.play() }
          }
        } catch (_) {}
      }
    }

    init()

    return () => {
      cancelled = true
      if (cameraRef.current) { try { cameraRef.current.stop() } catch(_){} }
      if (handsRef.current)  { try { handsRef.current.close() } catch(_){} }
      if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()) }
      if (rafRef.current)    { cancelAnimationFrame(rafRef.current) }
    }
  }, [loadScript, videoRef])

  return { landmarks, handedness, isTracking }
}
