import { useEffect, useState } from 'react'
import { EMPTY, addDays, isoWeek, parse, todayISO, useJournal } from './store'
import { sampleJournal } from './seed'
import { TabBar, toTop, type TabId } from './components/ui'
import { Cover } from './views/Cover'
import { Origins } from './views/Origins'
import { Today } from './views/Today'
import { Week } from './views/Week'
import { Mosaic } from './views/Mosaic'
import { Portraits } from './views/Portraits'
import { Reading } from './views/Reading'

type Screen = 'cover' | 'origins' | TabId
const SCREENS: Screen[] = ['cover', 'origins', 'today', 'week', 'mosaic', 'portraits', 'reading']

function fromHash(): { screen?: Screen; arg?: string } {
  const [s, arg] = location.hash.replace(/^#\/?/, '').split('/')
  return SCREENS.includes(s as Screen) ? { screen: s as Screen, arg } : {}
}

export default function App() {
  const { j, update, replace } = useJournal()
  const today = todayISO()
  const [screen, setScreenState] = useState<Screen>(() => fromHash().screen ?? (j.originsDone ? 'today' : 'cover'))
  const [date, setDate] = useState(today)
  // The spread looks back: early in the week (Mon–Wed) it opens on the week just finished.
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
  // Coming back from Origins without finishing stays on the cover.
  const toTab = (t: TabId) => { setMonthEnd(false); if (t === 'reading') setReadId(undefined); setScreen(t) }

  let body
  if (screen === 'cover') {
    body = <Cover j={j} onOpen={() => setScreen('origins')} onToday={() => setScreen('today')}
      onSample={() => { replace(sampleJournal()); setScreen('today') }} />
  } else if (screen === 'origins') {
    body = <Origins j={j} update={update} onDone={() => setScreen('today')} onClose={() => setScreen(j.originsDone ? 'mosaic' : 'cover')} />
  } else {
    body = (
      <>
        <main className="flex flex-1 flex-col">
          {screen === 'today' && <Today j={j} update={update} date={date} setDate={setDate}
            onRead={id => { setReadId(id); setScreen('reading', id) }}
            onWeek={m => { setMonday(m); setScreen('week') }}
            onMonth={() => { setMonthEnd(true); setScreen('portraits') }} />}
          {screen === 'week' && <Week j={j} update={update} monday={monday} setMonday={setMonday} onDay={d => { setDate(d); setScreen('today') }} />}
          {screen === 'mosaic' && <Mosaic j={j} update={update} onRevise={() => setScreen('origins')} onErase={() => { replace(EMPTY); setScreen('cover') }} />}
          {screen === 'portraits' && <Portraits j={j} update={update} startMonthEnd={monthEnd} onRead={id => { setReadId(id); setScreen('reading', id) }} />}
          {screen === 'reading' && <Reading j={j} openId={readId} setOpenId={id => { setReadId(id); setScreen('reading', id) }} />}
        </main>
      </>
    )
  }

  const tabs = screen !== 'cover' && screen !== 'origins'
  return (
    // On a computer the journal is one notebook page, about A4 in proportion (1:1.4), on a desk.
    <div className="h-dvh bg-[#E2D6C2] sm:grid sm:place-items-center sm:p-6">
      <div className="relative flex h-full flex-col overflow-hidden bg-paper [container-type:size] sm:aspect-[5/7] sm:h-[min(100%,1180px)] sm:max-w-full sm:rounded-[4px_12px_12px_4px] sm:shadow-[0_1px_0_#cbbb9f,0_14px_40px_rgba(60,40,20,.22),-6px_0_0_#3a2219]">
        {screen === 'cover' ? body : (
          <div id="sheet" className="flex flex-1 flex-col overflow-y-auto overscroll-contain">{body}</div>
        )}
        {tabs && <TabBar tab={screen as TabId} onTab={toTab} />}
      </div>
    </div>
  )
}
