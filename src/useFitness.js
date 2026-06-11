import { useState, useEffect } from 'react'

const STORAGE_KEY = 'fitness-data'

// 10 kg × 7700 cal/kg ÷ 182 days ≈ 423 cal/day deficit
const GOAL_KG = 10
const GOAL_DAYS = 182
export const DAILY_DEFICIT = Math.round((GOAL_KG * 7700) / GOAL_DAYS)

export const ACTIVITY_OPTIONS = [
  { value: 'sedentary',  label: 'Sedentary',         desc: 'Desk job, little or no exercise',  multiplier: 1.2 },
  { value: 'light',      label: 'Lightly active',     desc: '1–3 days/week exercise',           multiplier: 1.375 },
  { value: 'moderate',   label: 'Moderately active',  desc: '3–5 days/week exercise',           multiplier: 1.55 },
  { value: 'active',     label: 'Very active',        desc: '6–7 days/week hard exercise',      multiplier: 1.725 },
  { value: 'veryActive', label: 'Extra active',       desc: 'Physical job + daily training',    multiplier: 1.9 },
]

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

// Mifflin-St Jeor BMR
function mifflinBMR(weight, height, age, sex) {
  const base = 10 * weight + 6.25 * height - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

const EMPTY = { profile: null, goal: null, weightLogs: [], dailyLogs: {} }

export function useFitness() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
    } catch {
      return EMPTY
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  function currentWeight() {
    if (!state.profile) return 0
    if (!state.weightLogs.length) return state.profile.weight
    return state.weightLogs[state.weightLogs.length - 1].weight
  }

  function getDayStats(date = todayStr()) {
    if (!state.profile) return null
    const log = state.dailyLogs[date] ?? { workoutHours: 0, cardioHours: 0, foods: [] }
    const w = currentWeight()
    const mult = ACTIVITY_OPTIONS.find(o => o.value === state.profile.activityLevel)?.multiplier ?? 1.2

    const bmr = mifflinBMR(w, state.profile.height, state.profile.age, state.profile.sex)
    const tdee = bmr * mult
    // Strength training MET ≈ 5, cardio MET ≈ 7.5
    const workoutBurn = Math.round(5 * w * (log.workoutHours || 0))
    const cardioBurn = Math.round(7.5 * w * (log.cardioHours || 0))
    const totalBurn = workoutBurn + cardioBurn

    // baseTarget is fixed (TDEE − deficit).
    // Workout burn is a credit — it expands how much you can eat while still
    // hitting the deficit goal. remaining = baseTarget + totalBurn − eaten.
    const baseTarget = Math.round(tdee - DAILY_DEFICIT)
    const eaten = (log.foods || []).reduce((s, f) => s + (f.calories || 0), 0)
    const budget = baseTarget + totalBurn       // total calories you can eat today
    const remaining = budget - eaten            // how many more calories to eat today

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      baseTarget,
      workoutBurn,
      cardioBurn,
      totalBurn,
      eaten,
      budget,
      remaining,
      workoutHours: log.workoutHours || 0,
      cardioHours: log.cardioHours || 0,
      foods: log.foods || [],
      currentWeight: w,
    }
  }

  function getGoalProgress() {
    if (!state.goal || !state.profile) return null
    const w = currentWeight()
    const { startWeight, targetWeight, startDate } = state.goal
    const kgLost = Math.max(0, startWeight - w)
    const kgToGo = Math.max(0, w - targetWeight)

    const start = new Date(startDate)
    const end = new Date(startDate)
    end.setMonth(end.getMonth() + 6)
    const now = new Date()
    const totalDays = Math.ceil((end - start) / 86400000)
    const daysElapsed = Math.max(0, Math.ceil((now - start) / 86400000))
    const daysLeft = Math.max(0, totalDays - daysElapsed)
    const pct = Math.min(100, (kgLost / GOAL_KG) * 100)
    const expectedLost = (daysElapsed / totalDays) * GOAL_KG
    const onTrack = kgLost >= expectedLost * 0.85

    return { kgLost, kgToGo, daysLeft, daysElapsed, totalDays, pct, onTrack, targetWeight, startWeight, currentWeight: w }
  }

  return {
    profile: state.profile,
    goal: state.goal,
    weightLogs: state.weightLogs,
    getDayStats,
    getGoalProgress,

    setProfile(profile) {
      setState(prev => ({
        ...prev,
        profile,
        goal: prev.goal ?? {
          startWeight: profile.weight,
          targetWeight: profile.weight - GOAL_KG,
          startDate: todayStr(),
        },
      }))
    },

    updateWorkout(workoutHours, cardioHours, date = todayStr()) {
      setState(prev => ({
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [date]: {
            ...(prev.dailyLogs[date] ?? { foods: [] }),
            workoutHours: parseFloat(workoutHours) || 0,
            cardioHours: parseFloat(cardioHours) || 0,
          },
        },
      }))
    },

    addFood(food, date = todayStr()) {
      setState(prev => {
        const day = prev.dailyLogs[date] ?? { workoutHours: 0, cardioHours: 0, foods: [] }
        return {
          ...prev,
          dailyLogs: { ...prev.dailyLogs, [date]: { ...day, foods: [...day.foods, food] } },
        }
      })
    },

    removeFood(index, date = todayStr()) {
      setState(prev => {
        const day = prev.dailyLogs[date] ?? { workoutHours: 0, cardioHours: 0, foods: [] }
        return {
          ...prev,
          dailyLogs: { ...prev.dailyLogs, [date]: { ...day, foods: day.foods.filter((_, i) => i !== index) } },
        }
      })
    },

    logWeight(weight) {
      const today = todayStr()
      setState(prev => ({
        ...prev,
        weightLogs: [
          ...prev.weightLogs.filter(w => w.date !== today),
          { date: today, weight: parseFloat(weight) },
        ].sort((a, b) => (a.date < b.date ? -1 : 1)),
      }))
    },
  }
}
