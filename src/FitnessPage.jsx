import { useState } from 'react'
import { useFitness, ACTIVITY_OPTIONS, DAILY_DEFICIT } from './useFitness'

// ── Profile Setup ─────────────────────────────────────────────
function ProfileSetup({ onSave }) {
  const [form, setForm] = useState({
    weight: '', height: '', age: '', sex: 'male', activityLevel: 'moderate',
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const valid = parseFloat(form.weight) > 0 && parseFloat(form.height) > 0 && parseInt(form.age) > 0

  function handleSubmit(e) {
    e.preventDefault()
    onSave({
      weight: parseFloat(form.weight),
      height: parseFloat(form.height),
      age: parseInt(form.age),
      sex: form.sex,
      activityLevel: form.activityLevel,
    })
  }

  return (
    <div className="fitness-card setup-card">
      <h2>Set Up Your Fitness Profile</h2>
      <p className="card-subtitle">
        We&apos;ll calculate your daily calorie target to help you lose <strong>10 kg in 6 months</strong>.
      </p>
      <form onSubmit={handleSubmit} className="setup-form">
        <div className="form-row-2">
          <div className="form-group">
            <label>Current weight (kg)</label>
            <input type="number" min="30" max="300" step="0.1" placeholder="e.g. 85"
              value={form.weight} onChange={e => set('weight', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Height (cm)</label>
            <input type="number" min="100" max="250" placeholder="e.g. 175"
              value={form.height} onChange={e => set('height', e.target.value)} required />
          </div>
        </div>
        <div className="form-row-2">
          <div className="form-group">
            <label>Age</label>
            <input type="number" min="10" max="100" placeholder="e.g. 28"
              value={form.age} onChange={e => set('age', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Sex</label>
            <select value={form.sex} onChange={e => set('sex', e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>General activity level (outside planned workouts)</label>
          <select value={form.activityLevel} onChange={e => set('activityLevel', e.target.value)}>
            {ACTIVITY_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label} — {o.desc}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary" type="submit" disabled={!valid}>
          Calculate My Calorie Target
        </button>
      </form>
    </div>
  )
}

// ── Goal Progress Card ────────────────────────────────────────
function GoalProgressCard({ progress }) {
  const { kgLost, kgToGo, daysLeft, pct, targetWeight, startWeight, currentWeight, onTrack } = progress
  const endDate = new Date()
  endDate.setDate(endDate.getDate() + daysLeft)
  const deadline = endDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="fitness-card goal-card">
      <div className="goal-header">
        <div>
          <h3>Weight Loss Goal</h3>
          <p className="card-subtitle">{startWeight} kg → {targetWeight} kg &nbsp;(−10 kg by {deadline})</p>
        </div>
        <span className={`goal-badge ${onTrack ? 'on-track' : 'behind'}`}>
          {onTrack ? 'On track' : 'Behind pace'}
        </span>
      </div>

      <div className="goal-progress-track">
        <div className="goal-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="goal-pct-label">{pct.toFixed(1)}% of goal reached</p>

      <div className="goal-stats-row">
        <div className="goal-stat">
          <strong>{kgLost.toFixed(1)} kg</strong>
          <span>lost</span>
        </div>
        <div className="goal-stat current">
          <strong>{currentWeight.toFixed(1)} kg</strong>
          <span>now</span>
        </div>
        <div className="goal-stat">
          <strong>{kgToGo.toFixed(1)} kg</strong>
          <span>to go</span>
        </div>
        <div className="goal-stat">
          <strong>{daysLeft}</strong>
          <span>days left</span>
        </div>
      </div>
    </div>
  )
}

// ── Calorie Summary Card ──────────────────────────────────────
function CalorieSummaryCard({ stats }) {
  const { bmr, tdee, baseTarget, workoutBurn, cardioBurn, totalBurn, eaten, budget, remaining, currentWeight } = stats
  const over = remaining < 0
  const pct = budget > 0 ? Math.min(100, Math.max(0, (eaten / budget) * 100)) : 0

  return (
    <div className="fitness-card calorie-card">
      <h3>Today&apos;s Calories</h3>

      <div className="calorie-hero">
        <div className="calorie-big-num" style={{ color: over ? '#ef4444' : '#10b981' }}>
          {Math.abs(remaining).toLocaleString()}
        </div>
        <div className="calorie-big-label">
          {over ? 'cal over your daily budget' : 'more calories to eat today'}
        </div>
      </div>

      <div className="calorie-bar-wrap">
        <div className="calorie-bar-track">
          <div className={`calorie-bar-fill${over ? ' over' : ''}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="calorie-bar-labels">
          <span>{eaten.toLocaleString()} cal eaten</span>
          <span>budget {budget.toLocaleString()} cal</span>
        </div>
      </div>

      <div className="calorie-breakdown">
        <div className="breakdown-row">
          <span>Daily calorie goal</span>
          <span>{baseTarget.toLocaleString()} cal</span>
        </div>
        {totalBurn > 0 && (
          <div className="breakdown-row plus">
            <span>
              Workout burned
              {workoutBurn > 0 && cardioBurn > 0
                ? ` (${workoutBurn.toLocaleString()} strength + ${cardioBurn.toLocaleString()} cardio)`
                : workoutBurn > 0 ? ` (strength)` : ` (cardio)`}
            </span>
            <span>+ {totalBurn.toLocaleString()} cal</span>
          </div>
        )}
        <div className="breakdown-row minus">
          <span>Food eaten today</span>
          <span>− {eaten.toLocaleString()} cal</span>
        </div>
        <div className="breakdown-row total-row">
          <span>Still need to eat</span>
          <span style={{ color: over ? '#ef4444' : 'inherit' }}>
            {remaining.toLocaleString()} cal
          </span>
        </div>
      </div>

      <p className="bmr-note">
        Goal = TDEE {tdee.toLocaleString()} − {DAILY_DEFICIT} cal deficit &nbsp;·&nbsp;
        BMR {bmr.toLocaleString()} cal at {currentWeight} kg
      </p>
    </div>
  )
}

// ── Workout Log ───────────────────────────────────────────────
function WorkoutLogCard({ stats, onUpdate }) {
  const [workout, setWorkout] = useState(stats.workoutHours > 0 ? String(stats.workoutHours) : '')
  const [cardio, setCardio] = useState(stats.cardioHours > 0 ? String(stats.cardioHours) : '')

  function save() {
    onUpdate(workout || '0', cardio || '0')
  }

  return (
    <div className="fitness-card">
      <h3>Today&apos;s Workout</h3>
      <p className="card-subtitle">Calories burned are added to your daily budget — the more you work out, the more you can eat.</p>
      <div className="workout-inputs">
        <div className="form-group">
          <label>Strength / weight training (hrs)</label>
          <input
            type="number" min="0" max="12" step="0.25" placeholder="0"
            value={workout}
            onChange={e => setWorkout(e.target.value)}
          />
          {stats.workoutBurn > 0 && (
            <span className="burn-note">≈ {stats.workoutBurn.toLocaleString()} cal burned</span>
          )}
        </div>
        <div className="form-group">
          <label>Cardio (hrs)</label>
          <input
            type="number" min="0" max="12" step="0.25" placeholder="0"
            value={cardio}
            onChange={e => setCardio(e.target.value)}
          />
          {stats.cardioBurn > 0 && (
            <span className="burn-note">≈ {stats.cardioBurn.toLocaleString()} cal burned</span>
          )}
        </div>
      </div>

      <div className="workout-footer">
        {stats.totalBurn > 0 && (
          <p className="total-burn-msg">
            Burned <strong>{stats.totalBurn.toLocaleString()} cal</strong> from workout — added to your daily budget.
          </p>
        )}
        <button className="btn-primary" onClick={save}>
          Update Workout
        </button>
      </div>
    </div>
  )
}

// ── Food Diary ────────────────────────────────────────────────
function FoodLogCard({ stats, onAdd, onRemove }) {
  const [foodName, setFoodName] = useState('')
  const [calories, setCalories] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    const name = foodName.trim()
    const cal = parseInt(calories)
    if (!name || !cal || cal <= 0) return
    onAdd({ name, calories: cal })
    setFoodName('')
    setCalories('')
  }

  return (
    <div className="fitness-card">
      <h3>Food Diary</h3>
      <form onSubmit={handleAdd} className="food-add-form">
        <input
          className="habit-input"
          placeholder="Food name (e.g. Rice, Chicken breast, Banana)"
          value={foodName}
          onChange={e => setFoodName(e.target.value)}
          maxLength={60}
        />
        <div className="food-cal-row">
          <input
            className="habit-input"
            type="number" min="1" max="9999" placeholder="Calories"
            value={calories}
            onChange={e => setCalories(e.target.value)}
            style={{ maxWidth: '140px' }}
          />
          <button className="btn-primary" type="submit" disabled={!foodName.trim() || !calories}>
            Add Food
          </button>
        </div>
      </form>

      {stats.foods.length === 0 ? (
        <p className="empty-note">No food logged yet — add your meals above.</p>
      ) : (
        <ul className="food-list">
          {stats.foods.map((f, i) => (
            <li key={i} className="food-item">
              <span className="food-name">{f.name}</span>
              <span className="food-cal">{f.calories.toLocaleString()} cal</span>
              <button className="delete-btn visible" onClick={() => onRemove(i)} aria-label="Remove">×</button>
            </li>
          ))}
          <li className="food-total-row">
            <span>Total eaten</span>
            <strong>{stats.eaten.toLocaleString()} cal</strong>
          </li>
        </ul>
      )}
    </div>
  )
}

// ── Weight Log ────────────────────────────────────────────────
function WeightLogCard({ weightLogs, currentWeight, onLog }) {
  const [input, setInput] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const loggedToday = weightLogs.some(w => w.date === today)

  function handleLog(e) {
    e.preventDefault()
    const w = parseFloat(input)
    if (!w || w <= 0) return
    onLog(w)
    setInput('')
  }

  const recent = [...weightLogs].reverse().slice(0, 10)

  return (
    <div className="fitness-card">
      <h3>Weight Log</h3>
      <p className="card-subtitle">
        Current: <strong>{currentWeight.toFixed(1)} kg</strong>
        &nbsp;— log daily to track progress accurately.
      </p>

      <form onSubmit={handleLog} className="weight-log-form">
        <input
          className="habit-input"
          type="number" min="30" max="300" step="0.1"
          placeholder="Today's weight (kg)"
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{ maxWidth: '200px' }}
        />
        <button className="btn-primary" type="submit" disabled={!input}>
          {loggedToday ? 'Update' : 'Log Weight'}
        </button>
      </form>

      {recent.length > 0 && (
        <ul className="weight-history">
          {recent.map(w => (
            <li key={w.date} className="weight-entry">
              <span className="weight-date">
                {new Date(w.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              <strong className="weight-val">{w.weight.toFixed(1)} kg</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────
export function FitnessPage() {
  const fitness = useFitness()

  if (!fitness.profile) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Fitness & Calories</h1>
          <p className="date-label">Let&apos;s set up your profile</p>
        </header>
        <main className="app-main">
          <ProfileSetup onSave={fitness.setProfile} />
        </main>
      </div>
    )
  }

  const stats = fitness.getDayStats()
  const progress = fitness.getGoalProgress()
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="app">
      <header className="app-header">
        <h1>Fitness & Calories</h1>
        <p className="date-label">{today}</p>
      </header>
      <main className="app-main">
        {progress && <GoalProgressCard progress={progress} />}
        <CalorieSummaryCard stats={stats} />
        <WorkoutLogCard stats={stats} onUpdate={fitness.updateWorkout} />
        <FoodLogCard stats={stats} onAdd={fitness.addFood} onRemove={fitness.removeFood} />
        <WeightLogCard
          weightLogs={fitness.weightLogs}
          currentWeight={stats.currentWeight}
          onLog={fitness.logWeight}
        />
      </main>
    </div>
  )
}
