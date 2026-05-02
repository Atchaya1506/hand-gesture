import { useRef, useState, useEffect, useCallback } from 'react'

// MediaPipe landmark indices
const LM = {
  WRIST:              0,
  THUMB_TIP:          4,
  INDEX_MCP:          5,
  INDEX_PIP:          6,
  INDEX_TIP:          8,
  MIDDLE_MCP:        9,
  MIDDLE_PIP:        10,
  MIDDLE_TIP:        12,
  RING_PIP:          14,
  RING_TIP:          16,
  PINKY_PIP:         18,
  PINKY_TIP:         20,
}

// ── Geometry helpers ──────────────────────────────────────────────────────
const dist = (a, b) =>
  Math.hypot(a.x - b.x, a.y - b.y)

/** True if landmark `tip` is above (smaller y) its `pip` joint */
const fingerUp = (lm, tip, pip) => lm[tip].y < lm[pip].y

/** Smoothing (exponential moving average) */
function ema(prev, next, alpha = 0.35) {
  if (!prev) return next
  return {
    x: prev.x + alpha * (next.x - prev.x),
    y: prev.y + alpha * (next.y - prev.y),
  }
}

/**
 * useGesture — interprets MediaPipe hand landmarks into:
 *   draw  : index finger up, others down
 *   erase : open palm (4+ fingers up)
 *   drag  : pinch (thumb + index close)
 *   idle  : fist or unclear
 *
 * Maps normalised (0-1) landmark coords → screen pixels and calls drawing callbacks.
 */
export function useGesture({
  landmarks,
  handedness,
  canvasRef,
  mode,
  setMode,
  startStroke,
  continueStroke,
  endStroke,
  startDrag,
  updateDrag,
  endDrag,
  clearCanvas,
  showToast,
}) {
  const [cursorPos,   setCursorPos]   = useState(null)
  const [gestureMode, setGestureMode] = useState('idle')

  const prevPos        = useRef(null)
  const prevGesture    = useRef('idle')
  const activeMode     = useRef('idle') // what we're currently doing
  const swipeDetect    = useRef({ active: false, startX: null, startTime: null })
  const gestureBuffer  = useRef([])    // smooth gesture recognition
  const BUFFER_SIZE    = 5

  // Convert normalised → screen pixels (mirror X for selfie view)
  const toScreen = useCallback((lm, idx) => {
    const canvas = canvasRef.current
    const w = canvas?.width  || window.innerWidth
    const h = canvas?.height || window.innerHeight
    return {
      x: (1 - lm[idx].x) * w,   // mirror
      y: lm[idx].y * h,
    }
  }, [canvasRef])

  // Classify gesture from landmarks
  const classifyGesture = useCallback((lm) => {
    const handSize = dist(lm[LM.WRIST], lm[LM.MIDDLE_MCP]) + 0.0001
    
    // Check if fingers are extended relative to their PIP joints
    const indexUp  = fingerUp(lm, LM.INDEX_TIP,  LM.INDEX_PIP)
    const middleUp = fingerUp(lm, LM.MIDDLE_TIP, LM.MIDDLE_PIP)
    const ringUp   = fingerUp(lm, LM.RING_TIP,   LM.RING_PIP)
    const pinkyUp  = fingerUp(lm, LM.PINKY_TIP,  LM.PINKY_PIP)

    // A more robust pinch: thumb tip and index tip are close relative to hand size
    const pinchDist = dist(lm[LM.THUMB_TIP], lm[LM.INDEX_TIP]) / handSize
    const isPinch   = pinchDist < 0.65

    const fingersUp = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length

    if (isPinch && !middleUp) return 'drag' // Thumb & index pinch
    if (fingersUp >= 4) return 'erase' // Open palm to erase
    if (indexUp && !middleUp && !isPinch) return 'draw' // Only index finger extended (ignore ring/pinky for reliability)
    return 'idle'
  }, [])

  // Get majority gesture from buffer
  const smoothGesture = (g) => {
    gestureBuffer.current.push(g)
    if (gestureBuffer.current.length > BUFFER_SIZE) {
      gestureBuffer.current.shift()
    }
    const counts = {}
    gestureBuffer.current.forEach(x => { counts[x] = (counts[x] || 0) + 1 })
    return Object.entries(counts).sort((a,b) => b[1]-a[1])[0][0]
  }

  // Swipe left/right → clear canvas
  const checkSwipe = useCallback((lm) => {
    const wrist = lm[LM.WRIST]
    const sd    = swipeDetect.current
    if (!sd.active) {
      sd.active    = true
      sd.startX    = wrist.x
      sd.startTime = Date.now()
    } else {
      const elapsed = Date.now() - sd.startTime
      const dx      = Math.abs(wrist.x - sd.startX)
      if (elapsed < 600 && dx > 0.35) {
        clearCanvas()
        showToast('Canvas cleared by swipe! ✋', 'success')
        sd.active = false
      } else if (elapsed > 700) {
        sd.active = false
      }
    }
  }, [clearCanvas, showToast])

  useEffect(() => {
    if (!landmarks) {
      // Hand lost — end any active stroke
      if (activeMode.current === 'draw') endStroke()
      if (activeMode.current === 'drag') endDrag()
      activeMode.current = 'idle'
      setGestureMode('idle')
      setCursorPos(null)
      prevPos.current = null
      gestureBuffer.current = []
      return
    }

    // Get smoothed index tip position
    const rawPos  = toScreen(landmarks, LM.INDEX_TIP)
    const smoothed = ema(prevPos.current, rawPos)
    prevPos.current = smoothed
    setCursorPos(smoothed)

    // Classify & smooth gesture
    const raw      = classifyGesture(landmarks)
    const gesture  = smoothGesture(raw)
    setGestureMode(gesture)

    const indexUp  = fingerUp(landmarks, LM.INDEX_TIP,  LM.INDEX_PIP)
    const middleUp = fingerUp(landmarks, LM.MIDDLE_TIP, LM.MIDDLE_PIP)
    const ringUp   = fingerUp(landmarks, LM.RING_TIP,   LM.RING_PIP) || (landmarks[LM.RING_TIP].y < landmarks[LM.WRIST].y - 0.05)
    const pinkyUp  = fingerUp(landmarks, LM.PINKY_TIP,  LM.PINKY_PIP) || (landmarks[LM.PINKY_TIP].y < landmarks[LM.WRIST].y - 0.05)
    const fingersUp = [indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length

    // Check swipe on open hand
    if (fingersUp >= 4) {
      checkSwipe(landmarks)
    } else {
      swipeDetect.current.active = false
    }

    const prev = activeMode.current

    // ── State machine ─────────────────────────────────────────────────
    if (gesture === 'draw') {
      if (prev !== 'draw') {
        if (prev === 'drag') endDrag()
        startStroke(smoothed.x, smoothed.y)
        activeMode.current = 'draw'
      } else {
        continueStroke(smoothed.x, smoothed.y)
      }
    } else if (gesture === 'erase') {
      if (prev === 'draw') endStroke()
      if (prev === 'drag') endDrag()
      activeMode.current = 'erase'
      // Use eraser at middle finger tip position
      const erasePos = toScreen(landmarks, LM.MIDDLE_TIP)
      const erasePosSmooth = ema(prevPos.current, erasePos, 0.5)
      // Erase by drawing transparent circle
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d')
        ctx.save()
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = 'rgba(0,0,0,1)'
        ctx.beginPath()
        ctx.arc(erasePosSmooth.x, erasePosSmooth.y, 28, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    } else if (gesture === 'drag') {
      // Use midpoint of thumb+index
      const thumbPos = toScreen(landmarks, LM.THUMB_TIP)
      const midX = (smoothed.x + thumbPos.x) / 2
      const midY = (smoothed.y + thumbPos.y) / 2
      if (prev !== 'drag') {
        if (prev === 'draw') endStroke()
        startDrag(midX, midY)
        activeMode.current = 'drag'
      } else {
        updateDrag(midX, midY)
      }
    } else {
      // idle
      if (prev === 'draw') endStroke()
      if (prev === 'drag') endDrag()
      activeMode.current = 'idle'
    }

    prevGesture.current = gesture
  }, [
    landmarks,
    toScreen, classifyGesture, checkSwipe,
    startStroke, continueStroke, endStroke,
    startDrag, updateDrag, endDrag,
    canvasRef,
  ])

  return { cursorPos, gestureMode }
}
