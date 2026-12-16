// Flat vector illustrations in the Tessera palette: soft hills, leaves, and suns
// and moons made of loose, hand-cut tiles.
import type { ReactNode } from 'react'

const C = {
  sage: '#7E9C82', sageL: '#B9CDB6', sageD: '#5C7D63',
  clay: '#D6835F', clayL: '#EDB79C',
  gold: '#E2AD52', goldL: '#F2D59A',
  water: '#8AA8B0', waterL: '#C4D6D8',
  navy: '#45607F', sand: '#EADFCF', cream: '#FBF6EE',
}

function rng(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
}

/** One hand-cut tile: a jittered quad with softly rounded corners. */
function tilePath(cx: number, cy: number, s: number, rot: number, seed: number, jitter = 0.18) {
  const r = rng(seed * 7919 + 13)
  const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => {
    const jx = x * s / 2 + (r() - 0.5) * s * jitter * 2
    const jy = y * s / 2 + (r() - 0.5) * s * jitter * 2
    const c = Math.cos(rot), sn = Math.sin(rot)
    return [cx + jx * c - jy * sn, cy + jx * sn + jy * c]
  })
  const k = 0.28 // how much of each edge the rounded corner uses
  const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  let d = ''
  pts.forEach((p, i) => {
    const prev = pts[(i + 3) % 4], next = pts[(i + 1) % 4]
    const a = mix(p, prev, k), b = mix(p, next, k)
    d += `${i ? 'L' : 'M'}${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)} `
  })
  return d + 'Z'
}

function Tile({ x, y, s, rot = 0, seed, fill }: { x: number; y: number; s: number; rot?: number; seed: number; fill: string }) {
  return <path d={tilePath(x, y, s, rot, seed)} fill={fill} />
}

/** A sun made of loose tiles: a ring around a small core. */
function TileSun({ x, y, r, seed = 1, colors = [C.gold, C.goldL, C.clay] }: { x: number; y: number; r: number; seed?: number; colors?: string[] }) {
  const out: ReactNode[] = []
  const n = 9
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed
    out.push(<Tile key={'o' + i} x={x + Math.cos(a) * r * 0.74} y={y + Math.sin(a) * r * 0.74} s={r * 0.4} rot={a + 0.3} seed={seed * 31 + i} fill={colors[i % colors.length]} />)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + seed * 2
    out.push(<Tile key={'i' + i} x={x + Math.cos(a) * r * 0.24} y={y + Math.sin(a) * r * 0.24} s={r * 0.34} rot={a} seed={seed * 17 + i} fill={colors[(i + 1) % colors.length]} />)
  }
  return <g>{out}</g>
}

function Leaf({ x, y, s, rot, fill }: { x: number; y: number; s: number; rot: number; fill: string }) {
  return <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M0 0 C6 -10 18 -12 26 -6 C18 2 8 4 0 0Z" fill={fill} />
}

function Sprig({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 C2 -18 6 -34 14 -50" stroke={C.sageD} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Leaf x={3} y={-14} s={0.7} rot={-40} fill={C.sage} />
      <Leaf x={6} y={-28} s={0.7} rot={-150} fill={C.sageL} />
      <Leaf x={10} y={-40} s={0.6} rot={-55} fill={C.sage} />
    </g>
  )
}

const SCENES: Record<string, { vb: string; body: ReactNode }> = {
  welcome: {
    vb: '0 0 400 250',
    body: <>
      <TileSun x={282} y={84} r={46} seed={2} />
      <path d="M0 170 C70 130 130 140 190 160 S310 150 400 132 V250 H0Z" fill={C.sageL} />
      <path d="M0 200 C90 172 170 196 250 186 S360 170 400 178 V250 H0Z" fill={C.sage} />
      <path d="M150 250 C170 222 210 210 236 196 C252 188 262 182 270 176" stroke={C.goldL} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="1 16" />
      <Sprig x={60} y={206} s={1.1} />
      <Sprig x={344} y={196} s={0.9} flip />
      <Tile x={110} y={228} s={12} rot={0.4} seed={5} fill={C.clay} />
      <Tile x={128} y={236} s={9} rot={-0.3} seed={6} fill={C.goldL} />
      <Tile x={300} y={232} s={11} rot={0.7} seed={7} fill={C.water} />
    </>,
  },
  today: {
    vb: '0 0 120 100',
    body: <>
      <TileSun x={70} y={42} r={28} seed={3} />
      <path d="M6 92 C14 76 44 70 70 72 C94 74 112 80 116 90 C117 95 8 97 6 92Z" fill={C.sageL} />
      <Sprig x={22} y={88} s={0.75} />
    </>,
  },
  week: {
    vb: '0 0 140 90',
    body: <>
      {[C.sage, C.gold, C.clay, C.water, C.goldL, C.sage, C.navy].map((f, i) => (
        <Tile key={i} x={14 + i * 18.5} y={52 + Math.sin(i * 1.3) * 10} s={14 + (i % 3) * 2} rot={i * 0.5} seed={20 + i} fill={f} />
      ))}
      <path d="M4 80 C40 70 100 76 136 68" stroke={C.sand} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>,
  },
  mosaic: {
    vb: '0 0 140 100',
    body: <>
      {[[30, 34, C.sage], [56, 28, C.gold], [82, 36, C.clay], [108, 30, C.water], [40, 60, C.water], [66, 56, C.sage], [92, 62, C.gold], [54, 84, C.clay], [80, 86, C.navy], [116, 58, C.goldL]].map(([x, y, f], i) => (
        <Tile key={i} x={x as number} y={y as number} s={20} rot={(i % 4) * 0.25 - 0.3} seed={40 + i} fill={f as string} />
      ))}
    </>,
  },
  reading: {
    vb: '0 0 140 100',
    body: <>
      <path d="M70 34 C56 24 34 22 16 26 V82 C34 78 56 80 70 90Z" fill={C.goldL} />
      <path d="M70 34 C84 24 106 22 124 26 V82 C106 78 84 80 70 90Z" fill={C.sand} />
      <path d="M26 40 C40 37 52 38 62 43 M26 52 C40 49 52 50 62 55 M78 43 C88 38 100 37 114 40 M78 55 C88 50 100 49 114 52" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8" />
      <Sprig x={118} y={30} s={0.6} />
      <Tile x={30} y={16} s={10} rot={0.4} seed={61} fill={C.clay} />
    </>,
  },
  origins: {
    vb: '0 0 140 100',
    body: <>
      <TileSun x={108} y={28} r={16} seed={4} />
      <path d="M8 86 C16 66 60 58 96 60 C120 62 134 72 134 84 C134 92 10 94 8 86Z" fill={C.sageL} />
      <path d="M44 74 V52 L60 40 L76 52 V74Z" fill={C.clay} />
      <path d="M40 54 L60 37 L80 54" stroke={C.clayL} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M56 74 V62 H64 V74Z" fill={C.cream} />
      <Sprig x={26} y={80} s={0.75} />
      <path d="M18 94 C30 84 80 82 120 88 C126 92 124 97 116 97 H24 C16 97 14 96 18 94Z" fill={C.sage} />
    </>,
  },
  done: {
    vb: '0 0 140 100',
    body: <>
      <path d="M8 88 C14 70 60 62 100 64 C124 66 134 76 134 86 C134 94 10 96 8 88Z" fill={C.sageL} />
      {[C.sage, C.gold, C.clay, C.water, C.navy].map((f, i) => (
        <Tile key={i} x={36 + i * 17} y={56 - Math.abs(i - 2) * 7} s={15} rot={i * 0.3 - 0.6} seed={80 + i} fill={f} />
      ))}
      <Sprig x={18} y={84} s={0.7} />
      <Sprig x={124} y={80} s={0.6} flip />
    </>,
  },
}

export function Spot({ name, className = '' }: { name: keyof typeof SCENES | string; className?: string }) {
  const s = SCENES[name] ?? SCENES.today
  return <svg viewBox={s.vb} className={className} aria-hidden>{s.body}</svg>
}

// ---------- Portrait scenes ----------
function PortraitScene({ art }: { art: string }) {
  switch (art) {
    case 'city':
      return <>
        <TileSun x={80} y={56} r={26} seed={5} />
        {[[30, 80, 54, 100, C.water], [92, 56, 50, 124, C.clay], [148, 92, 56, 88, C.sage], [210, 70, 46, 110, C.water], [262, 44, 54, 136, C.gold], [322, 84, 54, 96, C.clay]].map(([x, y, w, h, f], i) =>
          <g key={i}><rect x={x as number} y={y as number} width={w as number} height={h as number} rx="6" fill={f as string} />
            {Array.from({ length: Math.floor((h as number) / 36) }).map((_, k) => <rect key={k} x={(x as number) + (w as number) / 2 - 5} y={(y as number) + 16 + k * 32} width="10" height="9" rx="2" fill={C.cream} opacity=".85" />)}</g>)}
        <path d="M0 180 V172 C120 168 260 170 390 172 V180Z" fill={C.sageL} />
      </>
    case 'garden':
      return <>
        <TileSun x={300} y={54} r={28} seed={6} />
        <path d="M0 110 C120 92 260 100 390 112 V180 H0Z" fill={C.sageL} />
        {[60, 120, 180, 240, 300].map((x, i) => <Sprig key={x} x={x} y={150} s={1.1} flip={i % 2 === 1} />)}
        {[60, 120, 180, 240, 300].map((x, i) => <circle key={x} cx={x + (i % 2 ? -12 : 12)} cy={112} r={7} fill={i % 2 ? C.clay : C.gold} />)}
        <path d="M0 160 C120 150 260 158 390 150 V180 H0Z" fill={C.sage} />
      </>
    case 'cup':
      return <>
        <TileSun x={300} y={54} r={26} seed={7} />
        <path d="M0 150 C130 140 260 146 390 140 V180 H0Z" fill={C.sageL} />
        <path d="M142 74h92v48a32 32 0 0 1-32 32h-28a32 32 0 0 1-32-32z" fill={C.clay} />
        <path d="M234 88h10a17 17 0 0 1 0 34h-10" stroke={C.clay} strokeWidth="9" fill="none" />
        <path d="M172 34c0 10 9 12 9 22M200 30c0 10 9 12 9 22" stroke={C.sageD} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    case 'map':
      return <>
        <path d="M34 34 C90 40 120 28 170 36 S260 24 356 40 V150 C300 140 240 158 180 148 S80 160 34 146Z" fill={C.sageL} />
        <path d="M70 128 C110 70 160 140 210 92 S300 62 330 74" stroke={C.clay} strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" fill="none" />
        {[[70, 128, C.navy], [210, 92, C.gold], [330, 74, C.navy]].map(([x, y, f]) => <Tile key={x as number} x={x as number} y={y as number} s={18} rot={0.3} seed={x as number} fill={f as string} />)}
      </>
    case 'home':
      return <>
        <TileSun x={306} y={52} r={26} seed={8} />
        <path d="M0 130 C120 112 260 122 390 130 V180 H0Z" fill={C.sageL} />
        <path d="M134 144 V90 L190 50 L246 90 V144Z" fill={C.gold} />
        <path d="M122 94 L190 44 L258 94" stroke={C.clay} strokeWidth="10" fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="176" y="108" width="28" height="36" rx="4" fill={C.clay} />
        <Sprig x={100} y={150} s={1} />
        <path d="M0 160 C130 150 260 160 390 152 V180 H0Z" fill={C.sage} />
      </>
    case 'page':
      return <>
        <TileSun x={318} y={50} r={24} seed={9} />
        <rect x="100" y="34" width="190" height="130" rx="10" fill={C.cream} />
        {[66, 90, 114, 138].map(y => <path key={y} d={`M124 ${y} H266`} stroke={C.sand} strokeWidth="3" strokeLinecap="round" />)}
        <path d="M128 84c14-8 24 4 36-2s22-6 30 0M128 108c18-6 30 4 48-2" stroke={C.navy} strokeWidth="3" fill="none" strokeLinecap="round" />
        <Sprig x={70} y={170} s={1} />
      </>
    default: // hills
      return <>
        <TileSun x={290} y={58} r={32} seed={2} />
        <path d="M0 116 C60 84 130 96 200 108 S320 90 390 96 V180 H0Z" fill={C.sageL} />
        <path d="M0 146 C100 120 200 144 280 134 S360 126 390 130 V180 H0Z" fill={C.sage} />
        <path d="M110 180 C150 160 220 150 290 128" stroke={C.goldL} strokeWidth="6" strokeDasharray="1 14" strokeLinecap="round" fill="none" />
        <Sprig x={60} y={150} s={1} />
      </>
  }
}

export function PortraitArt({ art }: { art: string }) {
  return (
    <svg viewBox="0 0 390 180" className="block w-full rounded-3xl bg-sand" role="img" aria-label="Portrait illustration">
      <PortraitScene art={art} />
    </svg>
  )
}
