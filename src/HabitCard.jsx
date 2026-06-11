export function HabitCard({ habit, onToggle, onDelete, onQuantity }) {
  const { id, name, color, doneToday, streak, completions, unit, todayQuantity, totalQuantity } = habit

  const totalDays = completions.length

  return (
    <div className={`habit-card${doneToday ? ' done' : ''}`} style={{ borderLeftColor: color }}>
      <div className="habit-card-top">
        {!unit && (
          <button
            className={`check-btn${doneToday ? ' checked' : ''}`}
            style={doneToday ? { background: color, borderColor: color } : { borderColor: color }}
            onClick={() => onToggle(id)}
            aria-label={doneToday ? 'Mark incomplete' : 'Mark complete'}
          >
            {doneToday && (
              <svg viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2.5">
                <polyline points="2,8 6,12 14,4" />
              </svg>
            )}
          </button>
        )}

        {unit && (
          <div className="quantity-wrap">
            <input
              className="quantity-input"
              type="number"
              min="0"
              max="99"
              step="0.25"
              value={todayQuantity || ''}
              placeholder="0"
              style={{ borderColor: color }}
              onChange={e => onQuantity(id, e.target.value)}
              aria-label={`Log ${unit}`}
            />
            <span className="quantity-unit" style={{ color }}>{unit}</span>
          </div>
        )}

        <span className="habit-name">{name}</span>

        <button className="delete-btn" onClick={() => onDelete(id)} aria-label="Delete habit">
          ×
        </button>
      </div>

      <div className="habit-stats">
        <span className="stat">
          <span className="stat-icon">🔥</span>
          <strong>{streak}</strong> day streak
        </span>
        <span className="stat">
          <span className="stat-icon">✅</span>
          <strong>{totalDays}</strong> total days
        </span>
        {unit && totalQuantity > 0 && (
          <span className="stat">
            <strong>{totalQuantity % 1 === 0 ? totalQuantity : totalQuantity.toFixed(2)}</strong> total {unit}
          </span>
        )}
      </div>
    </div>
  )
}
