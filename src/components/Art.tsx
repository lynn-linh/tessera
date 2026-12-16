// Portrait illustrations, drawn in the tile colours.
const SAGE = '#6E8B74', SAGE_L = '#B5C9B4', CLAY = '#D07A5A', BLUE = '#7F9EA8', GOLD = '#CFA448', SUN = '#E7C27A', INK = '#4A6650', SKY = '#EFE3CE', NAVY = '#2E4A70'

function Scene({ art }: { art: string }) {
  switch (art) {
    case 'city':
      return <>
        <circle cx="78" cy="58" r="22" fill={SUN} />
        {[[30, 80, 54, 92, BLUE], [86, 52, 50, 120, CLAY], [138, 88, 58, 84, SAGE], [198, 66, 46, 106, BLUE], [248, 36, 56, 136, GOLD], [306, 76, 74, 96, CLAY]].map(([x, y, w, h, c], i) =>
          <g key={i}><rect x={x as number} y={y as number} width={w as number} height={h as number} fill={c as string} />
            {Array.from({ length: Math.floor((h as number) / 34) }).map((_, k) => <g key={k} fill="#F6EFE2"><rect x={(x as number) + 12} y={(y as number) + 14 + k * 30} width="8" height="6" /><rect x={(x as number) + (w as number) - 20} y={(y as number) + 14 + k * 30} width="8" height="6" /></g>)}</g>)}
        <path d="M232 38V20h70v18" stroke="#4A2E22" strokeWidth="3" fill="none" />
        <path d="M14 170h360" stroke="#4A2E22" strokeWidth="4" />
      </>
    case 'garden':
      return <>
        <circle cx="300" cy="50" r="22" fill={SUN} />
        <path d="M0 110 Q190 92 390 112 V180 H0Z" fill={SAGE_L} />
        {[0, 1, 2, 3].map(r => <path key={r} d={`M${-20 + r * 10} ${124 + r * 15} Q190 ${112 + r * 14} ${410} ${126 + r * 15}`} stroke={r % 2 ? SAGE : INK} strokeWidth="6" fill="none" strokeDasharray="2 14" strokeLinecap="round" />)}
        {[60, 120, 180, 240, 300].map((x, i) => <g key={x}><path d={`M${x} 118v-22`} stroke={INK} strokeWidth="2.5" /><circle cx={x} cy={92} r="7" fill={i % 2 ? CLAY : GOLD} /></g>)}
      </>
    case 'cup':
      return <>
        <circle cx="300" cy="52" r="22" fill={SUN} />
        <path d="M0 150 H390 V180 H0Z" fill={SAGE_L} />
        <path d="M140 80h92v44a30 30 0 0 1-30 30h-32a30 30 0 0 1-30-30z" fill={CLAY} />
        <path d="M232 92h12a16 16 0 0 1 0 32h-12" stroke={CLAY} strokeWidth="8" fill="none" />
        <path d="M168 40c0 10 10 12 10 22M196 36c0 10 10 12 10 22" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      </>
    case 'map':
      return <>
        <path d="M30 30 L130 46 L250 26 L360 44 V160 L250 142 L130 162 L30 146Z" fill={SAGE_L} stroke={SAGE} strokeWidth="2" />
        <path d="M130 46V162M250 26V142" stroke={SAGE} strokeWidth="1.5" />
        <path d="M60 130 C110 70, 160 140, 210 90 S 300 60, 330 70" stroke={CLAY} strokeWidth="3.5" strokeDasharray="9 8" fill="none" />
        {[[60, 130], [210, 90], [330, 70]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill={NAVY} />)}
      </>
    case 'home':
      return <>
        <circle cx="300" cy="50" r="22" fill={SUN} />
        <path d="M0 130 Q190 112 390 132 V180 H0Z" fill={SAGE_L} />
        <path d="M130 84 L190 40 L250 84 V150 H130Z" fill={GOLD} />
        <path d="M118 90 L190 36 L262 90" stroke={CLAY} strokeWidth="9" fill="none" strokeLinejoin="round" />
        <rect x="176" y="110" width="28" height="40" fill={CLAY} /><rect x="146" y="96" width="20" height="18" fill="#F6EFE2" /><rect x="214" y="96" width="20" height="18" fill="#F6EFE2" />
      </>
    case 'page':
      return <>
        <circle cx="318" cy="48" r="20" fill={SUN} />
        <rect x="96" y="36" width="200" height="130" rx="4" fill="#FBF6EC" stroke={SAGE} strokeWidth="2" />
        <path d="M118 36v130" stroke="#E3A58F" strokeWidth="2" />
        {[64, 88, 112, 136].map(y => <path key={y} d={`M128 ${y}h150`} stroke="#D9CDB9" strokeWidth="1.5" />)}
        <path d="M132 82c14-8 24 4 36-2s22-6 30 0M132 106c18-6 30 4 48-2" stroke={NAVY} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    default: // hills
      return <>
        <path d="M150 44q8-7 16 0q8-7 16 0M186 34q8-7 16 0q8-7 16 0" stroke="#4A4A4A" strokeWidth="2" fill="none" />
        <circle cx="292" cy="56" r="26" fill={SUN} />
        <path d="M0 120 Q60 80 120 100 T240 92 T390 96 V180 H0Z" fill={SAGE_L} />
        <path d="M0 146 Q100 116 200 138 T390 126 V180 H0Z" fill="#87A28B" />
        <path d="M96 170 L300 100" stroke={CLAY} strokeWidth="4" strokeDasharray="10 8" />
        {[[58, 124], [330, 108]].map(([x, y]) => <path key={x} d={`M${x} ${y}v-34M${x - 14} ${y - 18}l14-16 14 16`} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      </>
  }
}

export function PortraitArt({ art }: { art: string }) {
  return (
    <div className="relative mx-1 my-2">
      <div className="-rotate-1 bg-[#FBF6EC] p-2.5 shadow-[0_3px_8px_rgba(60,40,20,.18)]">
        <svg viewBox="0 0 390 180" className="block w-full" role="img" aria-label="Portrait illustration" style={{ background: SKY }}>
          <Scene art={art} />
        </svg>
      </div>
      <span className="absolute -top-1 -left-2 size-0 border-t-[22px] border-r-[22px] border-t-kicker border-r-transparent" aria-hidden />
      <span className="absolute -right-2 -bottom-2 size-0 border-b-[22px] border-l-[22px] border-b-kicker border-l-transparent" aria-hidden />
    </div>
  )
}

/** The 3×3 tile emblem on the cover. */
export function Emblem({ size = 46 }: { size?: number | string }) {
  const c = [SAGE, CLAY, '#EAD9BC', GOLD, '#EAD9BC', BLUE, '#EAD9BC', SAGE, CLAY]
  return (
    <div className="inline-grid grid-cols-3 gap-2 rounded-md border border-[#7a5a44] p-3">
      {c.map((col, i) => <span key={i} className="rounded-[4px]" style={{ width: size, height: size, background: col }} />)}
    </div>
  )
}
