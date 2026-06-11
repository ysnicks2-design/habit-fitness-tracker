import { useState } from 'react'

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6']

export function HabitForm({ onAdd }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [unit, setUnit] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(trimmed, color, unit)
    setName('')
    setColor(COLORS[0])
    setUnit('')
  }

  return (
    <form onSubmit={handleSubmit} className="habit-form">
      <input
        className="habit-input"
        type="text"
        placeholder="New habit name…"
        value={name}
        onChange={e => setName(e.target.value)}
        maxLength={60}
      />
      <div className="color-picker">
        {COLORS.map(c => (
          <button
            key={c}
            type="button"
            className={`color-swatch${color === c ? ' selected' : ''}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
            aria-label={c}
          />
        ))}
      </div>
      <input
        className="habit-input unit-field"
        type="text"
        placeholder="Track quantity in (optional — e.g. hours, pages, km)"
        value={unit}
        onChange={e => setUnit(e.target.value)}
        maxLength={20}
      />
      <button className="btn-primary" type="submit" disabled={!name.trim()}>
        Add Habit
      </button>
    </form>
  )
}
