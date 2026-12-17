import type { ReactNode } from 'react'
import type { Kind, Opt } from '../data/items'
import { KIND_COLOR } from '../data/items'

export function toTop() { window.scrollTo(0, 0) }

/** A quiet line above a title. */
export function Label({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-[15px] text-ink-soft ${className}`}>{children}</p>
}

export function Title({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h1 className={`font-serif text-[clamp(2rem,7.5vw,2.6rem)] leading-[1.08] font-medium tracking-[-0.015em] text-ink ${className}`}>{children}</h1>
}

/** A question or section heading. */
export function H2({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-[17px] leading-snug font-medium text-ink ${className}`}>{children}</h2>
}

export function Screen({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[38rem] px-6 pt-8 pb-28 sm:px-8 sm:pt-12 sm:pb-20 ${className}`}>{children}</div>
}

/** A soft, borderless answer. Selected: sage. */
export function Chip({ on, onClick, children, full }: { on?: boolean; onClick: () => void; children: ReactNode; full?: boolean }) {
  return (
    <button type="button" aria-pressed={!!on} onClick={onClick}
      className={`text-left text-[15.5px] leading-snug transition-colors ${full ? 'w-full rounded-2xl px-5 py-3.5' : 'rounded-full px-[18px] py-2.5'} ${on
        ? 'bg-go text-white'
        : 'bg-sand text-ink hover:bg-sand-deep'}`}>
      {children}
    </button>
  )
}

export function Choices({ options, value, onChange, multi, list }: {
  options: Opt[]; value: string | string[] | undefined; onChange: (v: string | string[]) => void; multi?: boolean; list?: boolean
}) {
  const sel = multi ? (Array.isArray(value) ? value : []) : value
  const pick = (o: Opt) => {
    if (!multi) return onChange(sel === o.value ? '' : o.value)
    const cur = sel as string[]
    if (cur.includes(o.value)) return onChange(cur.filter(v => v !== o.value))
    if (o.exclusive) return onChange([o.value])
    const excl = options.filter(x => x.exclusive).map(x => x.value)
    onChange([...cur.filter(v => !excl.includes(v)), o.value])
  }
  return (
    <div className={list ? 'flex flex-col gap-2' : 'flex flex-wrap gap-2'}>
      {options.map(o => (
        <Chip key={o.value} full={list} on={multi ? (sel as string[]).includes(o.value) : sel === o.value} onClick={() => pick(o)}>{o.label}</Chip>
      ))}
    </div>
  )
}

export function Stepper({ value, onChange, max = 20, label }: { value?: number; onChange: (n: number) => void; max?: number; label: string }) {
  const v = value ?? 0
  const btn = 'grid size-11 place-items-center rounded-full bg-sand text-[22px] leading-none text-ink hover:bg-sand-deep disabled:opacity-40'
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} aria-label={`Fewer: ${label}`} disabled={value !== undefined && v <= 0} onClick={() => onChange(Math.max(0, v - 1))}>−</button>
      <span className={`w-10 text-center font-serif text-[1.7rem] ${value === undefined ? 'text-ink-faint' : 'text-ink'}`} aria-live="polite">{value ?? '–'}</span>
      <button type="button" className={btn} aria-label={`More: ${label}`} disabled={v >= max} onClick={() => onChange(Math.min(max, v + 1))}>+</button>
    </div>
  )
}

export function Primary({ children, onClick, disabled, className = '' }: { children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-go px-7 py-3 text-[16px] font-medium text-white transition-colors hover:bg-[#4E6D55] disabled:opacity-45 ${className}`}>
      {children}
    </button>
  )
}

export function Quiet({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-[16px] font-medium text-ink-soft hover:bg-sand hover:text-ink ${className}`}>
      {children}
    </button>
  )
}

export function TextInput({ value, onChange, placeholder, rows = 1, label }: { value?: string; onChange: (s: string) => void; placeholder?: string; rows?: number; label: string }) {
  const cls = 'w-full resize-none rounded-2xl bg-sand px-4 py-3 text-[16px] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none'
  return rows > 1
    ? <textarea aria-label={label} rows={rows} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={cls} />
    : <input aria-label={label} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} className={cls} />
}

export function Tile({ kind, size = 14, faint, empty, title }: { kind?: Kind; size?: number; faint?: number; empty?: boolean; title?: string }) {
  return (
    <span title={title} className={`inline-block shrink-0 ${empty ? 'bg-sand-deep/80' : ''}`}
      style={{ width: size, height: size, borderRadius: Math.max(3, size * 0.3), background: empty ? undefined : kind ? KIND_COLOR[kind] : undefined, opacity: faint }} />
  )
}

export function Dots({ n }: { n: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {[1, 2, 3].map(i => <span key={i} className={`size-2 rounded-full ${i <= n ? 'bg-go' : 'bg-sand-deep'}`} />)}
    </span>
  )
}

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export function Icon({ name, className = 'size-6' }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    today: <><circle cx="12" cy="12" r="4" {...P} /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" {...P} /></>,
    week: <><rect x="3.5" y="5" width="17" height="15" rx="3" {...P} /><path d="M3.5 10h17M8 3v3.5M16 3v3.5" {...P} /></>,
    mosaic: <><rect x="4" y="4" width="7" height="7" rx="2.2" {...P} /><rect x="13" y="4.5" width="7" height="6.5" rx="2.2" {...P} /><rect x="4.5" y="13" width="6.5" height="7" rx="2.2" {...P} /><rect x="13" y="13" width="7" height="7" rx="2.2" {...P} /></>,
    portraits: <><circle cx="12" cy="9" r="3.5" {...P} /><path d="M5 20c1.3-3.6 3.9-5.3 7-5.3s5.7 1.7 7 5.3" {...P} /></>,
    reading: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" {...P} /><path d="M12 6.5v13" {...P} /></>,
    cup: <><path d="M5 9h10v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" {...P} /><path d="M15 10.5h1.5a2 2 0 0 1 0 4H15" {...P} /></>,
    leaf: <><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" {...P} /><path d="M5 19l7-7" {...P} /></>,
    search: <><circle cx="11" cy="11" r="6" {...P} /><path d="M20 20l-4.5-4.5" {...P} /></>,
    plus: <path d="M12 5v14M5 12h14" {...P} />,
    left: <path d="M15 5l-7 7 7 7" {...P} />,
    right: <path d="M9 5l7 7-7 7" {...P} />,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" {...P} />,
    close: <path d="M6 6l12 12M18 6L6 18" {...P} />,
    book: <><path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z" {...P} /><path d="M5 17a3 3 0 0 1 3-3h11" {...P} /></>,
  }
  return <svg viewBox="0 0 24 24" className={className} aria-hidden>{paths[name]}</svg>
}

export const TABS = [
  { id: 'today', label: 'Today' }, { id: 'week', label: 'Week' }, { id: 'mosaic', label: 'Mosaic' },
  { id: 'portraits', label: 'Portraits' }, { id: 'reading', label: 'Library' },
] as const
export type TabId = typeof TABS[number]['id']

/** Phones: a light bar at the bottom. Computers: a simple header. */
export function Nav({ tab, onTab, onHome }: { tab?: TabId; onTab: (t: TabId) => void; onHome: () => void }) {
  return (
    <>
      <header className="no-print sticky top-0 z-20 hidden border-b border-line bg-cream/90 backdrop-blur sm:block">
        <div className="mx-auto flex max-w-[60rem] items-center justify-between px-8 py-3.5">
          <button type="button" onClick={onHome} className="flex items-center gap-2.5 font-serif text-[1.3rem] font-medium">
            <img src="./favicon.svg" alt="" className="size-7" /> Tessera
          </button>
          <nav aria-label="Journal sections" className="flex gap-1">
            {TABS.map(t => (
              <button key={t.id} type="button" onClick={() => onTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
                className={`rounded-full px-4 py-2 text-[15px] ${tab === t.id ? 'bg-sand font-medium text-ink' : 'text-ink-soft hover:text-ink'}`}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <nav aria-label="Journal sections" className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        {TABS.map(t => (
          <button key={t.id} type="button" onClick={() => onTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-[12px] ${tab === t.id ? 'font-medium text-go' : 'text-ink-faint hover:text-ink-soft'}`}>
            <Icon name={t.id} className="size-6" />
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}

/** A soft prompt card for gentle nudges. */
export function Nudge({ tone = 'go', label, title, onClick }: { tone?: 'go' | 'clay'; label: string; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left ${tone === 'go' ? 'bg-go-soft' : 'bg-clay-soft'}`}>
      <span><span className={`block text-[14px] ${tone === 'go' ? 'text-go' : 'text-clay'}`}>{label}</span><span className="mt-0.5 block text-[16.5px] font-medium">{title}</span></span>
      <Icon name="arrow" className={`size-5 shrink-0 ${tone === 'go' ? 'text-go' : 'text-clay'}`} />
    </button>
  )
}
