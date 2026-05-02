import React from 'react'

/**
 * Transparent full-screen canvas layered over the camera feed.
 * All actual drawing is done imperatively via useDrawing hook.
 */
export default function DrawingCanvas({ canvasRef, mode, eraserPos, brushSize }) {
  return (
    <canvas
      ref={canvasRef}
      id="drawing-canvas"
      className="absolute inset-0 w-full h-full"
      style={{
        cursor: 'none',          // we show custom GestureCursor
        touchAction: 'none',
        zIndex: 10,
      }}
    />
  )
}
