import { useState } from 'react'
import { Dashboard } from './Dashboard'
import { FitnessPage } from './FitnessPage'

export default function App() {
  const [tab, setTab] = useState('habits')

  return (
    <>
      <nav className="tab-nav">
        <button
          className={`tab-btn${tab === 'habits' ? ' active' : ''}`}
          onClick={() => setTab('habits')}
        >
          Habits
        </button>
        <button
          className={`tab-btn${tab === 'fitness' ? ' active' : ''}`}
          onClick={() => setTab('fitness')}
        >
          Fitness &amp; Calories
        </button>
      </nav>
      {tab === 'habits' ? <Dashboard /> : <FitnessPage />}
    </>
  )
}
