import { useState, useEffect } from 'react'

const STORAGE_KEY = 'habit-tracker-data'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function calcStreak(completions) {
  if (!completions || completions.length === 0) return 0
  const sorted = [...completions].sort((a, b) => (a < b ? 1 : -1))
  const today = todayStr()
  let streak = 0
  let cursor = new Date(today)

  for (let i = 0; i < sorted.length; i++) {
    const expected = cursor.toISOString().slice(0, 10)
    if (sorted[i] === expected) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (sorted[i] < expected) {
      break
    }
  }
  return streak
}

export function useHabits() {
  const [habits, setHabits] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
  }, [habits])

  function addHabit(name, color, unit = '') {
    const habit = {
      id: crypto.randomUUID(),
      name,
      color,
      unit: unit.trim(),
      createdAt: todayStr(),
      completions: [],
      quantities: {},
    }
    setHabits(prev => [...prev, habit])
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  function toggleToday(id) {
    const today = todayStr()
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h
        const done = h.completions.includes(today)
        return {
          ...h,
          completions: done
            ? h.completions.filter(d => d !== today)
            : [...h.completions, today],
        }
      })
    )
  }

  function logQuantity(id, value) {
    const today = todayStr()
    const qty = parseFloat(value) || 0
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h
        const quantities = { ...(h.quantities || {}), [today]: qty }
        const already = h.completions.includes(today)
        const completions =
          qty > 0
            ? already ? h.completions : [...h.completions, today]
            : h.completions.filter(d => d !== today)
        return { ...h, quantities, completions }
      })
    )
  }

  const today = todayStr()
  const enriched = habits.map(h => ({
    ...h,
    doneToday: h.completions.includes(today),
    streak: calcStreak(h.completions),
    todayQuantity: (h.quantities || {})[today] || 0,
    totalQuantity: Object.values(h.quantities || {}).reduce((s, v) => s + v, 0),
  }))

  return { habits: enriched, addHabit, deleteHabit, toggleToday, logQuantity }
}
