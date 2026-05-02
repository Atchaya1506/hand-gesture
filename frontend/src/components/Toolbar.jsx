import React, { useState } from 'react'
import {
  Pen, Eraser, Move, Trash2, Undo2, Redo2,
  Download, Sun, Moon, Wifi, WifiOff, ChevronLeft, ChevronRight,
  Palette, Sliders
} from 'lucide-react'

const PRESET_COLORS = [
  '#6c63ff', // purple
  '#ff6584', // pink-red
  '#ffd166', // yellow
  '#06d6a0', // teal
  '#118ab2', // blue
  '#ef476f', // crimson
  '#ffffff',  // white
]

/** Icon button helper */
function IconBtn({ id, icon: Icon, onClick, active, title, color, danger }) {
  return (
    <button
      id={id}
      title={title}
      onClick={onClick}
      className="btn-icon flex items-center justify-center rounded-xl"
      style={{
        width: 40, height: 40,
        background: active
          ? (color ? `${color}33` : 'rgba(108,99,255,0.25)')
          : 'rgba(255,255,255,0.06)',
        border: `1px solid ${active ? (color || '#6c63ff') + '88' : 'rgba(255,255,255,0.08)'}`,
        color: danger ? '#ff6584' : active ? (color || '#6c63ff') : 'rgba(255,255,255,0.65)',
        boxShadow: active ? `0 0 12px ${color || '#6c63ff'}44` : 'none',
        transition: 'all 0.2s ease',
      }}
    >
      <Icon size={17} strokeWidth={2} />
    </button>
  )
}

/**
 * Left-side floating toolbar: modes, colors, brush size, undo/redo, etc.
 */
export default function Toolbar({
  color, setColor, brushSize, setBrushSize,
  mode, setMode, darkMode, setDarkMode,
  undo, redo, clearCanvas, saveImage, isTracking,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)

  return (
    <div
      className="toolbar-slide absolute left-4 top-1/2 flex flex-col gap-2"
      style={{
        transform: 'translateY(-50%)',
        zIndex: 40,
        transition: 'all 0.3s ease',
      }}
    >
      {/* Collapse toggle */}
      <button
        id="toolbar-collapse-btn"
        onClick={() => setCollapsed(c => !c)}
        className="btn-icon self-end flex items-center justify-center rounded-xl mb-1"
        style={{
          width: 28, height: 28,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.08)',
          color: 'rgba(255,255,255,0.4)',
        }}
        title={collapsed ? 'Expand toolbar' : 'Collapse toolbar'}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {!collapsed && (
        <div
          className="glass-panel flex flex-col gap-3 p-3"
          style={{ minWidth: 52 }}
        >
          {/* ── Tracking status ── */}
          <div
            className="flex items-center gap-2 px-2 py-1 rounded-lg"
            style={{
              background: isTracking ? 'rgba(74,222,128,0.1)' : 'rgba(255,101,132,0.1)',
              border: `1px solid ${isTracking ? '#4ade8044' : '#ff658444'}`,
              fontSize: 11,
              color: isTracking ? '#4ade80' : '#ff6584',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            <span className="status-dot inline-block w-2 h-2 rounded-full"
              style={{ background: isTracking ? '#4ade80' : '#ff6584' }} />
            {isTracking ? 'Hand Detected' : 'No Hand'}
          </div>

          {/* ── Draw modes ── */}
          <div className="flex flex-col gap-1">
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600,
              letterSpacing: '0.08em', paddingLeft: 2 }}>MODE</span>
            <IconBtn id="mode-draw-btn"  icon={Pen}    onClick={() => setMode('draw')}  active={mode==='draw'}  title="Draw (index finger up)" />
            <IconBtn id="mode-erase-btn" icon={Eraser} onClick={() => setMode('erase')} active={mode==='erase'} title="Erase (open palm)" color="#ff6584" />
            <IconBtn id="mode-drag-btn"  icon={Move}   onClick={() => setMode('drag')}  active={mode==='drag'}  title="Drag (pinch)" color="#ffd166" />
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

          {/* ── Brush size ── */}
          <div className="flex flex-col gap-2 px-1">
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600,
              letterSpacing: '0.08em' }}>SIZE&nbsp;{brushSize}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sliders size={13} color="rgba(255,255,255,0.4)" />
              <input
                id="brush-size-slider"
                type="range" min={2} max={40} step={1}
                value={brushSize}
                onChange={e => setBrushSize(Number(e.target.value))}
                style={{ width: 80 }}
              />
            </div>
            {/* Live preview dot */}
            <div className="self-center rounded-full"
              style={{
                width: Math.max(brushSize, 4),
                height: Math.max(brushSize, 4),
                background: color,
                boxShadow: `0 0 ${brushSize}px ${color}`,
                transition: 'all 0.2s ease',
              }}
            />
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

          {/* ── Color palette ── */}
          <div className="flex flex-col gap-2 px-1">
            <div className="flex items-center gap-1">
              <Palette size={13} color="rgba(255,255,255,0.4)" />
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600,
                letterSpacing: '0.08em' }}>COLOR</span>
            </div>

            {/* Preset swatches */}
            <div className="flex flex-col gap-1.5">
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  id={`color-swatch-${c.replace('#','')}`}
                  className="color-swatch rounded-full self-center"
                  style={{
                    width: 24, height: 24,
                    background: c,
                    boxShadow: color === c ? `0 0 10px ${c}` : 'none',
                    outline: color === c ? '2px solid white' : 'none',
                    outlineOffset: 2,
                  }}
                  onClick={() => setColor(c)}
                  title={c}
                />
              ))}
            </div>

            {/* Custom color picker */}
            <div className="flex flex-col items-center gap-1">
              <label
                htmlFor="custom-color-picker"
                title="Custom color"
                className="color-swatch rounded-full cursor-pointer flex items-center justify-center"
                style={{
                  width: 24, height: 24,
                  background: 'conic-gradient(red,yellow,lime,aqua,blue,magenta,red)',
                  outline: !PRESET_COLORS.includes(color) ? '2px solid white' : 'none',
                  outlineOffset: 2,
                }}
              />
              <input
                id="custom-color-picker"
                type="color"
                value={color}
                onChange={e => setColor(e.target.value)}
                style={{ opacity: 0, width: 0, height: 0, position: 'absolute' }}
              />
            </div>
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

          {/* ── Actions ── */}
          <div className="flex flex-col gap-1">
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', fontWeight: 600,
              letterSpacing: '0.08em', paddingLeft: 2 }}>ACTIONS</span>
            <IconBtn id="undo-btn"  icon={Undo2}    onClick={undo}        title="Undo (Ctrl+Z)" />
            <IconBtn id="redo-btn"  icon={Redo2}    onClick={redo}        title="Redo (Ctrl+Y)" />
            <IconBtn id="clear-btn" icon={Trash2}   onClick={clearCanvas} title="Clear canvas"  danger />
            <IconBtn id="save-btn"  icon={Download} onClick={saveImage}   title="Save as PNG" color="#06d6a0" />
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

          {/* ── Theme toggle ── */}
          <IconBtn
            id="theme-toggle-btn"
            icon={darkMode ? Sun : Moon}
            onClick={() => setDarkMode(d => !d)}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            color="#ffd166"
          />
        </div>
      )}
    </div>
  )
}
