import { useEffect, useState } from 'react'
import { EMPTY, addDays, isoWeek, parse, todayISO, useJournal } from './store'
import { Nav, TABS, toTop, type TabId } from './components/ui'
import { Origins } from './views/Origins'
import { Today } from './views/Today'
import { Week } from './views/Week'
import { Mosaic } from './views/Mosaic'
import { Portraits } from './views/Portraits'
import { Reading } from './views/Reading'
import { JournalBook } from './views/Journal'

type Screen = 'origins' | 'journal' | TabId
const SCREENS: Screen[] = ['origins', 'journal', ...TABS.map(t => t.id)]

function fromHash(): { screen?: Screen; arg?: string } {
  const [s, arg] = location.hash.replace(/^#\/?/, '').split('/')
  // Old links to the cover page now land on Today.
  if (s === 'cover' || s === 'welcome') return { screen: 'today' }
  return SCREENS.includes(s as Screen) ? { screen: s as Screen, arg } : {}
}

export default function App() {
  const { j, update, replace } = useJournal()
  const today = todayISO()
  const [screen, setScreenState] = useState<Screen>(() => fromHash().screen ?? 'today')
  const [date, setDate] = useState(today)
  // The week view looks back: early in the week (Mon–Wed) it opens on the week just finished.
  const [monday, setMonday] = useState(() => isoWeek((parse(today).getDay() || 7) <= 3 ? addDays(today, -7) : today).monday)
  const [readId, setReadId] = useState<string | undefined>(() => (fromHash().screen === 'reading' ? fromHash().arg : undefined))
  const [monthEnd, setMonthEnd] = useState(false)

  const setScreen = (s: Screen, arg?: string) => {
    setScreenState(s)
    history.replaceState(null, '', `#/${s}${arg ? `/${arg}` : ''}`)
    toTop()
  }
  useEffect(() => {
    const on = () => { const h = fromHash(); if (h.screen) { setScreenState(h.screen); if (h.screen === 'reading') setReadId(h.arg) } }
    addEventListener('hashchange', on); return () => removeEventListener('hashchange', on)
  }, [])
  const toTab = (t: TabId) => { setMonthEnd(false); if (t === 'reading') setReadId(undefined); setScreen(t) }

  if (screen === 'origins') return <Origins j={j} update={update} onDone={() => setScreen('today')} onClose={() => setScreen(j.originsDone ? 'mosaic' : 'today')} />
  if (screen === 'journal') return <JournalBook j={j} onBack={() => setScreen('mosaic')} />

  return (
    <div className="min-h-dvh">
      <Nav tab={screen} onTab={toTab} onHome={() => toTab('today')} />
      <main>
        {screen === 'today' && <Today j={j} update={update} date={date} setDate={setDate}
          onRead={id => { setReadId(id); setScreen('reading', id) }}
          onWeek={m => { setMonday(m); setScreen('week') }}
          onMonth={() => { setMonthEnd(true); setScreen('portraits') }} />}
        {screen === 'week' && <Week j={j} update={update} monday={monday} setMonday={setMonday} onDay={d => { setDate(d); setScreen('today') }} />}
        {screen === 'mosaic' && <Mosaic j={j} update={update} onRevise={() => setScreen('origins')} onErase={() => { replace(EMPTY); setScreen('today') }} onJournal={() => setScreen('journal')} />}
        {screen === 'portraits' && <Portraits j={j} update={update} startMonthEnd={monthEnd} onRead={id => { setReadId(id); setScreen('reading', id) }} />}
        {screen === 'reading' && <Reading j={j} openId={readId} setOpenId={id => { setReadId(id); setScreen('reading', id) }} />}
      </main>
    </div>
  )
}
