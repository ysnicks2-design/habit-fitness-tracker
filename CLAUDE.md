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

- Stage specific files rather than `git add .` to avoid committing unintended files.
- Write commit messages that describe the change clearly (e.g. `add streak reset logic`, `fix calorie budget overcounting cardio burn`).
- Push immediately after committing so the remote is always up to date.

## Architecture

Single-page React 19 app (Vite, no TypeScript) with two top-level tabs rendered by `App.jsx`:

- **Habits tab** → `Dashboard.jsx` + `HabitCard.jsx` + `HabitForm.jsx`, state via `useHabits.js`
- **Fitness & Calories tab** → `FitnessPage.jsx` (all sub-components are co-located in that file), state via `useFitness.js`

### State and persistence

Both custom hooks (`useHabits`, `useFitness`) follow the same pattern: initialize from `localStorage`, write back on every state change via `useEffect`. No external state library.

- `useHabits` stores habits under key `habit-tracker-data`. Each habit has `completions: string[]` (ISO dates) and `quantities: { [date]: number }` for unit-based habits. The hook enriches the raw data before returning it (`doneToday`, `streak`, `todayQuantity`, `totalQuantity`).
- `useFitness` stores everything under key `fitness-data` as `{ profile, goal, weightLogs, dailyLogs }`. TDEE is computed from the Mifflin-St Jeor BMR formula; workout burns use fixed METs (strength = 5, cardio = 7.5). The goal is always 10 kg in 6 months (`GOAL_KG`, `GOAL_DAYS` constants).

### Calorie budget logic

`baseTarget = TDEE − DAILY_DEFICIT`. Workout calories are a **credit** added on top, so `budget = baseTarget + workoutBurn`. This means logging more exercise expands how much the user can eat that day while still hitting the deficit.

### Habit types

A habit is quantity-based when its `unit` field is non-empty. `HabitCard` renders a numeric input instead of a checkbox in that case; logging any value > 0 counts as a completion for that day.

### Styling

All styles live in `src/index.css` and `src/App.css`. No CSS framework — plain CSS with BEM-ish class names.
