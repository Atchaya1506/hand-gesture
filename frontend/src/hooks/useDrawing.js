import { useRef, useState, useCallback, useEffect, useMemo } from 'react'

/**
 * useDrawing — imperative canvas drawing with smooth Catmull-Rom interpolation.
 * Handles draw, erase, drag modes plus undo/redo stack.
 */
export function useDrawing({ color, brushSize, showToast }) {
  const canvasRef   = useRef(null)
  const ctxRef      = useRef(null)
  const [mode, setMode] = useState('draw')

  // Undo/redo stacks — stored as ImageData snapshots
  const undoStack   = useRef([])
  const redoStack   = useRef([])

  // Current stroke point buffer for smooth interpolation
  const strokePts   = useRef([])
  const isDrawing   = useRef(false)

  // Drag state
  const dragStart   = useRef(null)
  const dragSnap    = useRef(null) // ImageData before drag

  // ── Initialise canvas on mount ──────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const ctx = canvas.getContext('2d')
      // Preserve content across resize
      const prev = undoStack.current.length > 0
        ? undoStack.current[undoStack.current.length - 1]
        : null

      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      ctx.lineCap   = 'round'
      ctx.lineJoin  = 'round'
      ctxRef.current = ctx

      if (prev) {
        ctx.putImageData(prev, 0, 0)
      }
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // ── Snapshot helpers ─────────────────────────────────────────────────────
  const pushUndo = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const snap = ctxRef.current.getImageData(0, 0, canvas.width, canvas.height)
    undoStack.current.push(snap)
    if (undoStack.current.length > 40) undoStack.current.shift()
    redoStack.current = []   // clear redo on new action
  }, [])

  const undo = useCallback(() => {
    const canvas = canvasRef.current
    const ctx    = ctxRef.current
    if (!canvas || undoStack.current.length === 0) return
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    redoStack.current.push(current)
    const prev = undoStack.current.pop()
    ctx.putImageData(prev, 0, 0)
  }, [])

  const redo = useCallback(() => {
    const canvas = canvasRef.current
    const ctx    = ctxRef.current
    if (!canvas || redoStack.current.length === 0) return
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    undoStack.current.push(current)
    const next = redoStack.current.pop()
    ctx.putImageData(next, 0, 0)
  }, [])

  // ── Catmull-Rom smooth interpolation ────────────────────────────────────
  const drawCatmullRom = useCallback((pts, col, size, erase) => {
    const ctx = ctxRef.current
    if (!ctx || pts.length < 2) return
    ctx.save()
    ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over'
    ctx.strokeStyle = col
    ctx.lineWidth   = size
    ctx.lineCap     = 'round'
    ctx.lineJoin    = 'round'
    ctx.beginPath()
    ctx.moveTo(pts[0].x, pts[0].y)

    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)]
      const p1 = pts[i]
      const p2 = pts[i + 1]
      const p3 = pts[Math.min(pts.length - 1, i + 2)]
      // Catmull-Rom → cubic Bézier conversion
      const cp1x = p1.x + (p2.x - p0.x) / 6
      const cp1y = p1.y + (p2.y - p0.y) / 6
      const cp2x = p2.x - (p3.x - p1.x) / 6
      const cp2y = p2.y - (p3.y - p1.y) / 6
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, p2.x, p2.y)
    }
    ctx.stroke()
    ctx.restore()
  }, [])

  // ── Draw mode ────────────────────────────────────────────────────────────
  const startStroke = useCallback((x, y) => {
    pushUndo()
    strokePts.current = [{ x, y }]
    isDrawing.current = true
    // Draw a dot immediately
    const ctx = ctxRef.current
    if (!ctx) return
    ctx.save()
    ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over'
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }, [color, brushSize, mode, pushUndo])

  const continueStroke = useCallback((x, y) => {
    if (!isDrawing.current) return
    strokePts.current.push({ x, y })
    if (strokePts.current.length >= 2) {
      const pts = strokePts.current
      drawCatmullRom(pts, color, brushSize, mode === 'erase')
    }
  }, [color, brushSize, mode, drawCatmullRom])

  const endStroke = useCallback(() => {
    isDrawing.current = false
    strokePts.current = []
  }, [])

  // ── Drag mode ────────────────────────────────────────────────────────────
  const startDrag = useCallback((x, y) => {
    const canvas = canvasRef.current
    const ctx    = ctxRef.current
    if (!canvas || !ctx) return
    pushUndo()
    dragStart.current = { x, y }
    dragSnap.current  = ctx.getImageData(0, 0, canvas.width, canvas.height)
  }, [pushUndo])

  const updateDrag = useCallback((x, y) => {
    const canvas = canvasRef.current
    const ctx    = ctxRef.current
    if (!canvas || !ctx || !dragStart.current || !dragSnap.current) return
    const dx = x - dragStart.current.x
    const dy = y - dragStart.current.y
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.putImageData(dragSnap.current, dx, dy)
  }, [])

  const endDrag = useCallback(() => {
    dragStart.current = null
    dragSnap.current  = null
  }, [])

  // ── Clear & save ─────────────────────────────────────────────────────────
  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const ctx    = ctxRef.current
    if (!canvas || !ctx) return
    pushUndo()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [pushUndo])

  const saveImage = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link    = document.createElement('a')
    link.download = `air-doodle-${Date.now()}.png`
    link.href     = canvas.toDataURL('image/png')
    link.click()
  }, [])

  return {
    canvasRef,
    mode, setMode,
    undo, redo,
    clearCanvas,
    saveImage,
    startStroke,
    continueStroke,
    endStroke,
    startDrag,
    updateDrag,
    endDrag,
    eraserPos: null,   // legacy compat
  }
}
