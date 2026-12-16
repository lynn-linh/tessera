import type { Journal } from '../store'
import { Spot } from '../components/Art'
import { Primary, Quiet } from '../components/ui'

export function Welcome({ j, onBegin, onToday, onSample }: { j: Journal; onBegin: () => void; onToday: () => void; onSample: () => void }) {
  const started = !!j.originsDone
  return (
    <div className="mx-auto flex min-h-dvh max-w-[34rem] flex-col px-6 pt-10 pb-8 sm:justify-center sm:pt-16">
      <div className="flex items-center gap-2.5">
        <img src="./favicon.svg" alt="" className="size-8" />
        <span className="font-serif text-[1.35rem] font-medium">Tessera</span>
      </div>

      <Spot name="welcome" className="mt-8 w-full rounded-[28px] bg-sand" />

      <h1 className="mt-8 font-serif text-[clamp(2.3rem,9vw,3rem)] leading-[1.05] font-medium tracking-[-0.02em]">
        {started && j.name ? <>Welcome back, {j.name}.</> : <>One tile a day,<br />a mosaic over a lifetime.</>}
      </h1>
      <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">
        A small journal of the places, work, water and days that make up a life. About thirty seconds a day.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {started
          ? <Primary onClick={onToday}>Today’s page</Primary>
          : <Primary onClick={onBegin}>Begin</Primary>}
        {started
          ? <Quiet onClick={onBegin}>Revisit where you began</Quiet>
          : <Quiet onClick={onSample}>See a sample journal</Quiet>}
      </div>

      <p className="mt-auto pt-12 text-[14px] text-ink-faint">A companion to Mosaic · kept only on this device</p>
    </div>
  )
}
