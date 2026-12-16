import type { Journal } from '../store'
import { fmt, todayISO } from '../store'
import { Emblem } from '../components/Art'
import { Icon } from '../components/ui'

export function Cover({ j, onOpen, onToday, onSample }: { j: Journal; onOpen: () => void; onToday: () => void; onSample: () => void }) {
  const begun = j.begun ?? todayISO()
  const started = !!j.originsDone
  return (
    <div className="grain relative flex min-h-dvh flex-col overflow-hidden text-cream">
      <div className="pointer-events-none absolute inset-y-0 right-10 w-8 bg-cover-deep" aria-hidden />
      <div className="relative m-5 flex flex-1 flex-col items-center rounded-[28px] border-2 border-dashed border-[#B08A68] px-6 pt-14 pb-10 text-center">
        <p className="text-[15px] font-semibold tracking-[0.35em] text-[#D8B48E]">VOLUME I</p>
        <div className="mt-8"><Emblem size={40} /></div>
        <h1 className="mt-10 font-serif text-[clamp(4rem,19vw,5.2rem)] leading-none font-semibold tracking-[-0.02em] text-[#F0E2C4] [text-shadow:0_3px_0_rgba(0,0,0,.25)]">Tessera</h1>
        <p className="mt-6 font-serif text-[1.55rem] leading-snug text-[#E8CFA4] italic">a life journal of places,<br />work, water and days</p>

        <div className="mt-12 w-full max-w-[22rem] rounded-md bg-[#F1E6D0] px-6 py-5 text-ink shadow-[0_4px_0_rgba(0,0,0,.35)]">
          <p className="text-[12px] font-medium tracking-[0.16em] whitespace-nowrap text-ink-soft">THIS JOURNAL BELONGS TO</p>
          <p className="mt-1 border-b border-[#C8B593] pb-2 font-hand text-[2.2rem] leading-tight text-pen">{j.name || '[Your name]'}</p>
          <p className="mt-2 text-[15px] text-ink-soft">begun {fmt.full(begun)}</p>
        </div>

        <button type="button" onClick={started ? onToday : onOpen}
          className="mt-12 inline-flex w-full max-w-[22rem] items-center justify-center gap-3 rounded-lg border-2 border-cover-deep bg-[#F6EFE2] px-6 py-4 text-[19px] font-semibold text-ink shadow-[5px_5px_0_#1d120c] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none">
          <Icon name="reading" className="size-6" /> {started ? 'Turn to today' : 'Open the journal'}
        </button>
        {started
          ? <button type="button" onClick={onOpen} className="mt-7 text-[17px] font-medium text-[#F0E2C4] underline underline-offset-4">Reread Chapter 0</button>
          : <button type="button" onClick={onSample} className="mt-7 text-[17px] font-medium text-[#F0E2C4] underline underline-offset-4">Leaf through a sample journal</button>}

        <p className="mt-auto pt-12 text-[14px] text-[#E2CDAE]">A Mosaic companion · kept on your device</p>
      </div>
      <span className="absolute bottom-0 left-1/2 h-12 w-8 -translate-x-1/2 bg-[#9A4A2A] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]" aria-hidden />
    </div>
  )
}
