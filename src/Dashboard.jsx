import { useHabits } from './useHabits'
import { HabitForm } from './HabitForm'
import { HabitCard } from './HabitCard'

function SummaryBar({ habits }) {
  const total = habits.length
  const doneToday = habits.filter(h => h.doneToday).length
  const pct = total === 0 ? 0 : Math.round((doneToday / total) * 100)

  return (
    <div className="summary-bar">
      <div className="summary-text">
        <span>Today&apos;s progress</span>
        <span className="summary-count">{doneToday}/{total} habits</span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      <span className="progress-pct">{pct}%</span>
    </div>
  )
}

export function Dashboard() {
  const { habits, addHabit, deleteHabit, toggleToday, logQuantity } = useHabits()

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="app">
      <header className="app-header">
        <h1>Habit Tracker</h1>
        <p className="date-label">{today}</p>
      </header>

      <main className="app-main">
        {habits.length > 0 && <SummaryBar habits={habits} />}

        <HabitForm onAdd={addHabit} />

        {habits.length === 0 ? (
          <div className="empty-state">
            <p>No habits yet. Add your first one above!</p>
          </div>
        ) : (
          <ul className="habit-list">
            {habits.map(h => (
              <li key={h.id}>
                <HabitCard
                  habit={h}
                  onToggle={toggleToday}
                  onDelete={deleteHabit}
                  onQuantity={logQuantity}
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
