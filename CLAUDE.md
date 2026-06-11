# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (HMR on localhost:5173)
npm run build     # production build → dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint across all .js/.jsx files
```

No test runner is configured. Playwright is installed as a dev dependency but no tests exist yet.

## Git workflow

After every meaningful change, commit and push to GitHub:

```bash
git add <specific files>
git commit -m "short description of what changed and why"
git push
```

Stage specific files rather than `git add .`. Push immediately after committing so the remote is always up to date.

## Architecture

Single-page React 19 app (Vite, no TypeScript) with two top-level tabs rendered by `App.jsx`:

- **Habits tab** → `Dashboard.jsx` + `HabitCard.jsx` + `HabitForm.jsx`, state via `useHabits.js`
- **Fitness & Calories tab** → `FitnessPage.jsx` (all sub-components co-located in that file), state via `useFitness.js`

### State and persistence

Both hooks initialize from `localStorage` and write back on every state change via `useEffect`. No external state library.

- `useHabits` → key `habit-tracker-data`. Each habit has `completions: string[]` (ISO dates) and `quantities: { [date]: number }` for unit-based habits. The hook enriches raw data before returning (`doneToday`, `streak`, `todayQuantity`, `totalQuantity`).
- `useFitness` → key `fitness-data` as `{ profile, goal, weightLogs, dailyLogs }`. `dailyLogs` is a `{ [date]: { workoutHours, cardioHours, foods[] } }` map.

### Calorie budget logic

`DAILY_DEFICIT` is a constant (~423 cal/day) derived from the hardcoded 10 kg / 182-day goal. `baseTarget = TDEE − DAILY_DEFICIT`. Workout calories are a **credit** on top: `budget = baseTarget + workoutBurn`. Logging more exercise expands the daily eating allowance while still hitting the deficit.

Workout burn uses fixed METs: strength = 5 × weight × hours, cardio = 7.5 × weight × hours. TDEE uses Mifflin-St Jeor BMR × activity multiplier. All of this runs inside `getDayStats()` — it is computed on the fly from the current weight (most recent weight log entry, falling back to the initial profile weight) so it updates automatically when a new weight is logged.

### Goal setup and progress

`setProfile()` also creates the `goal` object on first call (if one doesn't already exist), setting `startWeight`, `targetWeight = startWeight − 10`, and `startDate = today`. The goal is never created separately.

`getGoalProgress()` flags `onTrack = true` when `kgLost ≥ expectedLost × 0.85` — an 85% pace threshold, not exact.

### Habit types

A habit is quantity-based when its `unit` field is non-empty. `HabitCard` renders a numeric input instead of a checkbox. Logging any value > 0 counts as a completion; logging 0 removes the completion for that day.

### Streak calculation

`calcStreak()` in `useHabits.js` walks backward from today. Any gap immediately breaks the streak — there is no grace period for yesterday's completion.

### Food diary

Food entries have no IDs. Removal uses array index via `removeFood(index)`. Never reorder the `foods` array without also updating removal logic.

### Date handling

`todayStr()` returns `new Date().toISOString().slice(0, 10)` — this is UTC, which can differ from the local date near midnight. The weight log display compensates by parsing dates as `new Date(date + 'T12:00:00')` to avoid timezone off-by-one in `toLocaleDateString`.

### Styling

All styles live in `src/index.css` and `src/App.css`. No CSS framework — plain CSS with BEM-ish class names.
