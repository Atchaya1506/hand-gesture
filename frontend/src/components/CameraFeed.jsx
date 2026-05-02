import React, { useState } from 'react'
import { Camera, CameraOff } from 'lucide-react'

/**
 * Shows the live webcam feed as a small picture-in-picture in the bottom-right corner.
 * The feed can be toggled to fullscreen background mode.
 */
export default function CameraFeed({ videoRef, darkMode }) {
  const [pipMode, setPipMode] = useState(true) // true = corner PiP, false = background

  return (
    <>
      {/* Video element (always rendered, used by MediaPipe) */}
      <video
        ref={videoRef}
        id="camera-feed"
        autoPlay
        playsInline
        muted
        className="absolute"
        style={{
          // When PiP: bottom-right corner; when background: full screen
          ...(pipMode
            ? {
                bottom: '90px',
                right: '16px',
                width: '220px',
                height: '165px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.12)',
                objectFit: 'cover',
                transform: 'scaleX(-1)',   // mirror
                zIndex: 30,
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }
            : {
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)',
                zIndex: 1,
                opacity: 0.35,
              }),
        }}
      />

      {/* Toggle button */}
      <button
        id="pip-toggle-btn"
        onClick={() => setPipMode(p => !p)}
        title={pipMode ? 'Switch to background mode' : 'Switch to picture-in-picture'}
        className="btn-icon absolute z-40 flex items-center justify-center rounded-full"
        style={{
          bottom: pipMode ? '262px' : '16px',
          right: '16px',
          width: '36px',
          height: '36px',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.12)',
          backdropFilter: 'blur(12px)',
          color: 'rgba(255,255,255,0.7)',
          transition: 'bottom 0.3s ease',
        }}
      >
        {pipMode ? <Camera size={16} /> : <CameraOff size={16} />}
      </button>
    </>
  )
}
