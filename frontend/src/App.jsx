import React, { useRef, useCallback, useState, useEffect } from 'react'
import DrawingCanvas from './components/DrawingCanvas'
import CameraFeed from './components/CameraFeed'
import Toolbar from './components/Toolbar'
import ModeIndicator from './components/ModeIndicator'
import GestureCursor from './components/GestureCursor'
import Toast from './components/Toast'
import InstructionsModal from './components/InstructionsModal'
import { useHandTracking } from './hooks/useHandTracking'
import { useDrawing } from './hooks/useDrawing'
import { useGesture } from './hooks/useGesture'

export default function App() {
  // Theme
  const [darkMode, setDarkMode] = useState(true)
  const [showInstructions, setShowInstructions] = useState(true)

  useEffect(() => {
    document.body.classList.toggle('light-mode', !darkMode)
  }, [darkMode])

  // Tool state
  const [color, setColor] = useState('#6c63ff')
  const [brushSize, setBrushSize] = useState(6)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 2500)
  }, [])

  // Drawing hook
  const {
    canvasRef,
    paths,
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
    eraserPos,
  } = useDrawing({ color, brushSize, showToast })

  // Hand tracking
  const videoRef = useRef(null)
  const { landmarks, handedness, isTracking } = useHandTracking(videoRef)

  // Gesture recognition → canvas actions
  const { cursorPos, gestureMode } = useGesture({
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
  })

  return (
    <div className="relative w-full h-full select-none overflow-hidden"
      style={{ background: darkMode ? '#0a0a0f' : '#f0f4ff' }}>

      {/* ── Background camera feed ── */}
      <CameraFeed videoRef={videoRef} darkMode={darkMode} />

      {/* ── Drawing canvas ── */}
      <DrawingCanvas
        canvasRef={canvasRef}
        mode={gestureMode || mode}
        eraserPos={eraserPos}
        brushSize={brushSize}
      />

      {/* ── Canvas overlay vignette ── */}
      <div className="canvas-overlay absolute inset-0 pointer-events-none" />

      {/* ── Gesture cursor overlay ── */}
      {cursorPos && (
        <GestureCursor
          x={cursorPos.x}
          y={cursorPos.y}
          mode={gestureMode || mode}
          color={color}
          brushSize={brushSize}
        />
      )}

      {/* ── Left toolbar ── */}
      <Toolbar
        color={color} setColor={setColor}
        brushSize={brushSize} setBrushSize={setBrushSize}
        mode={mode} setMode={setMode}
        darkMode={darkMode} setDarkMode={setDarkMode}
        undo={undo} redo={redo}
        clearCanvas={() => { clearCanvas(); showToast('Canvas cleared!', 'success') }}
        saveImage={() => { saveImage(); showToast('Image saved!', 'success') }}
        isTracking={isTracking}
      />

      {/* ── Mode indicator (top centre) ── */}
      <ModeIndicator mode={gestureMode || mode} />

      {/* ── Toast ── */}
      {toast && <Toast message={toast.msg} type={toast.type} />}

      {/* ── Instructions Modal ── */}
      {showInstructions && (
        <InstructionsModal onClose={() => setShowInstructions(false)} />
      )}
    </div>
  )
}
