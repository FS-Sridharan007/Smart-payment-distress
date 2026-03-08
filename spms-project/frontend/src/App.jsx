import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'

import CitizenReport from './pages/CitizenReport.jsx'
import Dashboard from './pages/Dashboard.jsx'
import RiskMap from './pages/RiskMap.jsx'
import UploadRoadImage from './pages/UploadRoadImage.jsx'

const tabs = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'upload', label: 'Upload' },
  { key: 'riskmap', label: 'Risk Map' },
  { key: 'citizen', label: 'Citizen Reports' }
]

export default function App() {
  const [active, setActive] = useState('dashboard')

  const Page = useMemo(() => {
    if (active === 'upload') return UploadRoadImage
    if (active === 'riskmap') return RiskMap
    if (active === 'citizen') return CitizenReport
    return Dashboard
  }, [active])

  return (
    <div className="min-h-screen bg-[#0b1220] text-white">
      <div className="pointer-events-none fixed inset-0 opacity-70" style={{
        background:
          'radial-gradient(900px 400px at 10% 10%, rgba(56,189,248,0.18), transparent 60%), radial-gradient(900px 400px at 90% 20%, rgba(168,85,247,0.18), transparent 55%), radial-gradient(900px 400px at 50% 90%, rgba(34,197,94,0.12), transparent 60%)'
      }} />

      <header className="relative z-10 border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <div className="text-sm text-white/60">Smart City</div>
            <div className="text-lg font-semibold tracking-wide">SPMS</div>
          </div>
          <nav className="flex gap-2">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setActive(t.key)}
                className={
                  'rounded-xl px-3 py-2 text-sm transition ' +
                  (active === t.key
                    ? 'bg-white/15 shadow-glass'
                    : 'bg-white/5 hover:bg-white/10')
                }
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <Page />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
