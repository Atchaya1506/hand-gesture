import React, { useEffect, useState } from 'react'
import { Pen, Eraser, Move, Hand } from 'lucide-react'

const MODE_META = {
  draw:  { label: 'Draw Mode',  icon: Pen,    color: '#6c63ff', bg: 'rgba(108,99,255,0.15)' },
  erase: { label: 'Erase Mode', icon: Eraser, color: '#ff6584', bg: 'rgba(255,101,132,0.15)' },
  drag:  { label: 'Drag Mode',  icon: Move,   color: '#ffd166', bg: 'rgba(255,209,102,0.15)' },
  idle:  { label: 'Idle',       icon: Hand,   color: '#94a3b8', bg: 'rgba(148,163,184,0.1)' },
}

/**
 * Floating badge at the top-centre showing the current mode.
 * Animates whenever the mode changes.
 */
export default function ModeIndicator({ mode }) {
  const [displayed, setDisplayed] = useState(mode)
  const [key, setKey] = useState(0)

  useEffect(() => {
    setDisplayed(mode)
    setKey(k => k + 1)
  }, [mode])

  const meta = MODE_META[displayed] || MODE_META.idle
  const Icon = meta.icon

  return (
    <div
      key={key}
      className="mode-badge absolute top-4 left-1/2 flex items-center gap-2 px-4 py-2 rounded-full"
      style={{
        transform: 'translateX(-50%)',
        zIndex: 40,
        background: meta.bg,
        border: `1px solid ${meta.color}44`,
        backdropFilter: 'blur(12px)',
        boxShadow: `0 0 20px ${meta.color}22`,
        color: meta.color,
        fontSize: '13px',
        fontWeight: 600,
        letterSpacing: '0.04em',
        userSelect: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={15} strokeWidth={2.5} />
      {meta.label}
    </div>
  )
}
