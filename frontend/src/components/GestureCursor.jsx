import React from 'react'

const MODE_COLORS = {
  draw:  null,   // uses current brush color
  erase: '#ff6584',
  drag:  '#ffd166',
  idle:  'rgba(255,255,255,0.4)',
}

const MODE_SIZES = {
  draw:  null,   // uses brushSize
  erase: 40,
  drag:  24,
  idle:  14,
}

/**
 * Custom cursor that follows the index finger tip.
 * Renders different shapes/sizes depending on the current gesture mode.
 */
export default function GestureCursor({ x, y, mode, color, brushSize }) {
  const cursorColor = mode === 'draw' ? color : (MODE_COLORS[mode] || '#fff')
  const size        = mode === 'draw' ? brushSize * 2 : (MODE_SIZES[mode] || 14)
  const isErase     = mode === 'erase'
  const isDrag      = mode === 'drag'

  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: x,
        top:  y,
        transform: 'translate(-50%, -50%)',
        zIndex: 50,
        willChange: 'transform',
      }}
    >
      {/* Outer ring */}
      <div
        className="cursor-ring absolute rounded-full"
        style={{
          width:  size + 16,
          height: size + 16,
          left:   -(size + 16) / 2,
          top:    -(size + 16) / 2,
          border: `2px solid ${cursorColor}`,
          opacity: 0.5,
          transition: 'width 0.1s ease, height 0.1s ease',
        }}
      />

      {/* Inner dot */}
      <div
        className="absolute rounded-full"
        style={{
          width:  size,
          height: size,
          left:   -size / 2,
          top:    -size / 2,
          background: isErase
            ? 'rgba(255,101,132,0.25)'
            : isDrag
              ? 'rgba(255,209,102,0.25)'
              : cursorColor,
          boxShadow: `0 0 ${size}px ${cursorColor}`,
          transition: 'width 0.1s ease, height 0.1s ease, background 0.2s ease',
          border: isErase ? `2px dashed ${cursorColor}` : 'none',
        }}
      />

      {/* Drag pinch icon — two small circles converging */}
      {isDrag && (
        <>
          <div className="pinch-indicator absolute rounded-full"
            style={{ width: 8, height: 8, background: '#ffd166', left: -14, top: -4 }} />
          <div className="pinch-indicator absolute rounded-full"
            style={{ width: 8, height: 8, background: '#ffd166', left: 6,  top: -4,
                     animationDelay: '0.3s' }} />
        </>
      )}
    </div>
  )
}
