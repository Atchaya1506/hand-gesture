import React from 'react'
import { CheckCircle, Info, AlertCircle } from 'lucide-react'

const ICONS = {
  success: CheckCircle,
  info:    Info,
  error:   AlertCircle,
}
const COLORS = {
  success: '#4ade80',
  info:    '#6c63ff',
  error:   '#ff6584',
}

/**
 * Animated toast notification shown briefly after actions.
 */
export default function Toast({ message, type = 'info' }) {
  const Icon  = ICONS[type]  || Info
  const color = COLORS[type] || '#6c63ff'

  return (
    <div
      className="toast absolute bottom-6 left-1/2 flex items-center gap-3 px-5 py-3 rounded-2xl"
      style={{
        transform: 'translateX(-50%)',
        zIndex: 100,
        background: 'rgba(20,20,30,0.95)',
        border: `1px solid ${color}44`,
        backdropFilter: 'blur(16px)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 16px ${color}22`,
        color,
        fontSize: '14px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      <Icon size={16} strokeWidth={2.5} />
      {message}
    </div>
  )
}
