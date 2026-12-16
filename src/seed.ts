// Sample pages for demos: a fictional journal kept since 1 January of this year.
import type { Journal } from './store'
import { addDays, daysBetween, monthKey, todayISO, weekKey, isoWeek } from './store'
import { buildPortrait } from './portrait'
import { REFLECTIONS } from './data/items'

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

const MARGINS = [
  'Walked the lake loop before work. Cold and bright, geese overhead.',
  'Rain all day. Soup and a long phone call with Mum.',
  'Smoke from the fires up north, kept the windows shut.',
  'First tomatoes from the balcony pots.',
  'Long drive to the coast and back. Salt on the windscreen.',
  'Helped repaint the shed. Should have opened the door.',
  'Fog on the hills until noon.',
  'Farmers market: peaches, too many.',
  'Didn’t sleep much. Coffee did the rest.',
  'Swam in the reservoir. Colder than it looked.',
  'Trail behind the school, wildflowers everywhere.',
  'Quiet day indoors with a book.',
]

export function sampleJournal(): Journal {
  const today = todayISO()
  const year = today.slice(0, 4)
  const begun = `${year}-01-01`
  const r = rng(7)
  const j: Journal = {
    name: 'Ada', begun, originsDone: true,
    origins: {
      name: 'Ada', W1: '1990s', A1: 'rural', A1_words: 'the orchards outside town, a creek out back',
      C1: 'private_well', G3: { mother: 'Fresno, California', father: 'a farm town near Guadalajara' },
      A3: ['farm', 'highway'], D1: 'never', D6: 'once', B5: 'no', B4: 'mix', C2: 'municipal',
    },
    days: {}, weeks: {}, months: {}, portraits: [],
    chapters: [
      { id: 'c1', title: 'College town', from: 2012, to: 2016, area: 'small_town', water: 'municipal', work: 'office', exposures: ['solvents'], note: 'First job in a lab' },
      { id: 'c2', title: 'Field seasons', from: 2016, to: 2020, area: 'rural', water: 'private_well', work: 'physical', exposures: ['pesticides'], trip: '11 places logged' },
      { id: 'c3', title: 'Now', from: 2020, area: 'suburb', water: 'municipal', work: 'mix', exposures: ['none'], note: 'near the hills' },
    ],
  }
  const n = daysBetween(begun, today)
  for (let i = 0; i <= n; i++) {
    const d = addDays(begun, i)
    if (r() < 0.12 && d !== today) continue // some days skipped
    const m = Number(d.slice(5, 7))
    const summer = m >= 5 && m <= 9
    const out = r()
    j.days[d] = {
      coffee: Math.floor(r() * 3) + 1,
      fruitveg: Math.floor(r() * 4) + (summer ? 2 : 1),
      outdoors: out < 0.12 ? '0' : out < 0.4 ? '0.25' : out < (summer ? 0.7 : 0.85) ? '1' : '2',
      sweat: r() < (summer ? 0.6 : 0.4) ? 'yes' : 'no',
      air: m === 8 || m === 9 ? (r() < 0.4 ? 'smoky' : r() < 0.5 ? 'hazy' : 'clear') : (r() < 0.85 ? 'clear' : 'hazy'),
      ...(r() < 0.3 ? { margin: MARGINS[Math.floor(r() * MARGINS.length)] } : {}),
    }
    if (d === today) { j.days[d] = { coffee: 2, fruitveg: 4, outdoors: '1', sweat: 'yes', margin: MARGINS[0] } }
  }
  // weekly spreads for every finished week
  for (let i = 0; i <= n; i += 7) {
    const mon = isoWeek(addDays(begun, i)).monday
    if (daysBetween(mon, today) < 7) continue
    const u = r()
    j.weeks[weekKey(mon)] = {
      alcohol: Math.floor(r() * 5), organic: ['none', 'once', 'few', 'most'][Math.floor(r() * 4)], nicotine: ['none'],
      unusual: u < 0.6 ? ['nothing'] : u < 0.75 ? ['smoke'] : u < 0.88 ? ['cleaners'] : ['solvents'],
    }
  }
  // month's ends and portraits for finished months
  const thisMonth = monthKey(today)
  for (let m = 1; m <= 12; m++) {
    const mk = `${year}-${String(m).padStart(2, '0')}`
    if (mk >= thisMonth) break
    j.months[mk] = { C4: 4, C5: 'never', A4: ['childhood', 'now'], prompt: REFLECTIONS[m % REFLECTIONS.length], reflection: 'The hills behind the house, mostly.', done: true }
    if (m >= 10) {
      const p = buildPortrait(j, mk, m === 10 ? 'wayfarer' : undefined)
      j.portraits.push({ ...p, kept: true })
    }
  }
  return j
}
