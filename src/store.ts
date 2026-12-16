import { useCallback, useEffect, useState } from 'react'
import type { Kind } from './data/items'

export type Day = { coffee?: number; fruitveg?: number; outdoors?: string; sweat?: string; air?: string; margin?: string }
export type Week = { alcohol?: number; organic?: string; nicotine?: string[]; vape?: string /* older journals: yes/no */; unusual?: string[] }
export type Month = { C4?: number; C5?: string; A4?: string[]; prompt?: string; reflection?: string; done?: boolean }
export type Chapter = {
  id: string; title: string; from: number; to?: number
  area?: string; water?: string; work?: string; exposures?: string[]; warning?: string
  trip?: string; note?: string
}
export type PortraitItem = { kind: Kind; text: string; source: string; quote?: boolean }
export type Portrait = {
  id: string; month: string; n: number; archetype: string; title: string; art: string
  text: string; items: PortraitItem[]; reading?: string; kept?: boolean; words?: string
}
export type Parents = { mother?: string; father?: string; motherUnsure?: boolean; fatherUnsure?: boolean; pns?: boolean }

export type Journal = {
  name?: string
  units?: 'miles' | 'km'
  begun?: string // ISO date
  origins: Record<string, string | string[] | Parents | undefined>
  originsDone?: boolean
  days: Record<string, Day>
  weeks: Record<string, Week>
  months: Record<string, Month>
  chapters: Chapter[]
  portraits: Portrait[]
}

const KEY = 'tessera-journal-v1'
export const EMPTY: Journal = { origins: {}, days: {}, weeks: {}, months: {}, chapters: [], portraits: [] }

function load(): Journal {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...EMPTY, ...JSON.parse(raw) }
  } catch { /* fall through */ }
  return EMPTY
}

export function useJournal() {
  const [j, setJ] = useState<Journal>(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(j)) } catch { /* storage full or blocked */ } }, [j])
  const update = useCallback((fn: (j: Journal) => Journal) => setJ(prev => fn(prev)), [])
  const replace = useCallback((next: Journal) => setJ(next), [])
  return { j, update, replace }
}

// ---------- dates ----------
// "Today" can be pinned with ?today=YYYY-MM-DD for demos and screenshots.
export function todayISO(): string {
  const p = new URLSearchParams(location.search).get('today')
  if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) return p
  return iso(new Date())
}
export function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function parse(s: string) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export function addDays(s: string, n: number) { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
export function daysBetween(a: string, b: string) { return Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000) }

/** ISO week: Monday start. Returns { year, week, monday }. */
export function isoWeek(s: string) {
  const d = parse(s)
  const dow = (d.getDay() + 6) % 7
  const monday = addDays(s, -dow)
  const th = parse(addDays(monday, 3))
  const year = th.getFullYear()
  const jan4 = new Date(year, 0, 4)
  const w1 = addDays(iso(jan4), -((jan4.getDay() + 6) % 7))
  const week = Math.floor(daysBetween(w1, monday) / 7) + 1
  return { year, week, monday }
}
export function weekKey(s: string) { const w = isoWeek(s); return `${w.year}-W${String(w.week).padStart(2, '0')}` }
export function monthKey(s: string) { return s.slice(0, 7) }

export const fmt = {
  long: (s: string) => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }),
  short: (s: string) => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
  full: (s: string) => parse(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  weekday: (s: string) => parse(s).toLocaleDateString('en-GB', { weekday: 'long' }),
  month: (m: string) => parse(m + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
}

// ---------- derived ----------
export const DAY_FIELDS: (keyof Day)[] = ['coffee', 'fruitveg', 'outdoors', 'sweat', 'air', 'margin']
export const DAY_FIELD_KIND: Record<keyof Day, Kind> = {
  coffee: 'habits', fruitveg: 'water', outdoors: 'place', sweat: 'habits', air: 'place', margin: 'words',
}
export function isSet(d: Day | undefined, f: keyof Day) {
  const v = d?.[f]
  return v !== undefined && v !== '' && v !== null
}
export function setCount(d?: Day) { return DAY_FIELDS.filter(f => isSet(d, f)).length }

export function weekDays(monday: string) { return Array.from({ length: 7 }, (_, i) => addDays(monday, i)) }

export function weekSummary(j: Journal, monday: string) {
  const days = weekDays(monday).map(d => j.days[d])
  const sweat = days.filter(d => d?.sweat === 'yes').length
  const outdoors = days.reduce((s, d) => s + (d?.outdoors ? Number(d.outdoors) : 0), 0)
  const cups = days.filter(d => d?.coffee !== undefined)
  const cupsAvg = cups.length ? cups.reduce((s, d) => s + (d!.coffee ?? 0), 0) / cups.length : undefined
  const margins = days.filter(d => d?.margin?.trim()).length
  const fv = days.filter(d => (d?.fruitveg ?? 0) >= 5).length
  const smoky = days.filter(d => d?.air === 'smoky' || d?.air === 'hazy').length
  const written = days.filter(d => setCount(d) > 0).length
  return { sweat, outdoors, cupsAvg, margins, fv, smoky, written }
}

/** One tile per week: its colour is the kind of entry that stood out most. */
export function weekTile(j: Journal, monday: string): { kind: Kind; strength: number } | null {
  const s = weekSummary(j, monday)
  const w = j.weeks[weekKey(monday)]
  if (s.written === 0 && !w) return null
  const workish = (w?.unusual ?? []).filter(u => ['solvents', 'sprays', 'metal', 'cleaners'].includes(u)).length
  const scores: [Kind, number][] = [
    ['place', s.outdoors / 2.2 + s.smoky * 0.6],
    ['habits', s.sweat * 0.5 + (s.cupsAvg ?? 0) * 0.3 + (w?.alcohol ?? 0) * 0.15],
    ['words', s.margins * 1.1],
    ['water', s.fv * 0.9 + (w?.organic === 'most' ? 1.8 : w?.organic === 'few' ? 1 : 0)],
    ['work', workish * 3.5],
  ]
  scores.sort((a, b) => b[1] - a[1])
  return { kind: scores[0][0], strength: Math.min(1, (s.written + (w ? 1 : 0)) / 6) }
}

export function birthYear(j: Journal) {
  const d = j.origins.W1
  return typeof d === 'string' && /^\d{4}s$/.test(d) ? Number(d.slice(0, 4)) : undefined
}

/** Miles by default in the US, kilometres elsewhere, until the person picks. */
export function units(j: Journal): 'miles' | 'km' {
  if (j.units) return j.units
  return /-(US|LR|MM)$/i.test(navigator.language) ? 'miles' : 'km'
}

export function uid() { return Math.random().toString(36).slice(2, 10) }

export function toRoman(n: number) {
  const r: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let s = ''
  for (const [v, l] of r) while (n >= v) { s += l; n -= v }
  return s
}
