// Hand-drawn stickers from the "Earth, Work, Health & Life History" packs, cut out with transparent backgrounds.
// They are small (about 150–230px across), so show them at or below that size to keep them crisp.
// (The earlier flat tile drawings are in git history.)

const files = import.meta.glob('../assets/stickers/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const STICKERS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace('.webp', ''), url]),
)

function Sticker({ name, className = '' }: { name: string; className?: string }) {
  return <img src={STICKERS[name]} alt="" aria-hidden="true" draggable={false} decoding="async" className={`h-auto select-none ${className}`} />
}

/** The small picture beside each page's title. */
const SPOTS: Record<string, string> = {
  today: 'sunrise-hills',
  week: 'pocket-watch',
  mosaic: 'family-tree',
  reading: 'open-scrapbook',
  origins: 'rooted-tree',
  done: 'sprouting-path',
}

export function Spot({ name, className = '' }: { name: string; className?: string }) {
  return <Sticker name={SPOTS[name] ?? SPOTS.today} className={className} />
}

/** One sticker per portrait. */
const PORTRAITS: Record<string, string> = {
  hills: 'boots-signpost',
  city: 'shopfront',
  page: 'journal-ink',
  garden: 'watering-can',
  cup: 'tea-cup',
  map: 'globe',
  home: 'cottage',
}

export function PortraitArt({ art }: { art: string }) {
  return (
    <div className="flex aspect-[390/180] w-full items-center justify-center rounded-3xl bg-sand" role="img" aria-label="Portrait illustration">
      <Sticker name={PORTRAITS[art] ?? PORTRAITS.hills} className="h-[78%] w-auto" />
    </div>
  )
}
