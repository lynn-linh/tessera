// Tessera's prompts. Each one comes from a Mosaic questionnaire item (code in `code`).
// Wording follows the Tessera design pages where they show it, and Mosaic's
// questions.json otherwise. Lines marked DRAFT are new to Tessera and need review.

export type Kind = 'place' | 'work' | 'water' | 'habits' | 'words'
export type Opt = { value: string; label: string; exclusive?: boolean }

export const KIND_LABEL: Record<Kind, string> = {
  place: 'Place', work: 'Work', water: 'Water and food', habits: 'Habits', words: 'Your words',
}
export const KIND_COLOR: Record<Kind, string> = {
  place: 'var(--color-t-place)', work: 'var(--color-t-work)', water: 'var(--color-t-water)',
  habits: 'var(--color-t-habits)', words: 'var(--color-t-words)',
}

const PNS: Opt = { value: 'pns', label: 'Prefer not to say', exclusive: true }
const UNSURE: Opt = { value: 'unsure', label: 'Not sure', exclusive: true }

// A1 / A2, as worded on the Tessera Origins page.
export const AREA: Opt[] = [
  { value: 'city', label: 'A city' }, { value: 'suburb', label: 'A suburb' },
  { value: 'large_town', label: 'A large town' }, { value: 'small_town', label: 'A small town' },
  { value: 'village', label: 'A village' }, { value: 'rural', label: 'Rural' },
  { value: 'uninhabited', label: 'Mostly wild land' }, { value: 'other', label: 'Somewhere else' },
  UNSURE, PNS,
]
// C1 / C2 (Mosaic "water" list)
export const WATER: Opt[] = [
  { value: 'municipal', label: 'Municipal water supply' }, { value: 'community_well', label: 'Community well' },
  { value: 'private_well', label: 'Private well' }, { value: 'bottled', label: 'Bottled water' },
  { value: 'rainwater', label: 'Rainwater or cistern' }, { value: 'surface', label: 'River, lake or pond (not municipal)' },
  { value: 'spring', label: 'Spring water (unbottled)' }, { value: 'other', label: 'Other' },
  UNSURE, PNS,
]
export const YES_NO: Opt[] = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }, UNSURE, PNS]
// B4
export const WORK_KIND: Opt[] = [
  { value: 'physical', label: 'Mostly physical or outdoor' }, { value: 'care', label: 'Care or service' },
  { value: 'office', label: 'Office or desk' }, { value: 'home', label: 'At home or unpaid' },
  { value: 'mix', label: 'A mix' }, PNS,
]
// A3
export const NEAR: Opt[] = [
  { value: 'farm', label: 'Farm fields' }, { value: 'factory', label: 'Factory or plant' },
  { value: 'highway', label: 'Major highway' }, { value: 'golf', label: 'Golf course' },
  { value: 'landfill', label: 'Landfill' }, { value: 'none', label: 'None of the above', exclusive: true },
  UNSURE, PNS,
]
// A4
export const NATURE: Opt[] = [
  { value: 'childhood', label: 'Yes, growing up' }, { value: 'adult', label: 'Yes, as an adult' },
  { value: 'now', label: 'Yes, where I live now' }, { value: 'no', label: 'No, not at any point', exclusive: true },
  UNSURE, PNS,
]
export const OFTEN: Opt[] = [
  { value: 'often', label: 'Often' }, { value: 'sometimes', label: 'Sometimes' },
  { value: 'rarely', label: 'Rarely' }, { value: 'never', label: 'Never' }, PNS,
]
export const DECADES: Opt[] = ['1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s']
  .map(d => ({ value: d, label: d })).concat([PNS])
export const C4_SCALE = ['Very hard', 'Hard', 'In between', 'Easy', 'Very easy']

// ---------- Chapter 0 · Origins: asked once, about 12 pages ----------
export type OriginPage =
  | { id: string; code?: string; kind: Kind; kicker: string; type: 'name' | 'intro' | 'end' | 'parents'; prompt: string; note?: string; help?: string }
  | { id: string; code?: string; kind: Kind; kicker: string; type: 'single' | 'multi'; prompt: string; options: Opt[]; note?: string; help?: string; words?: boolean; distance?: boolean }

export const ORIGINS: OriginPage[] = [
  { id: 'name', kind: 'words', kicker: 'The first page', type: 'name',
    prompt: 'Whose journal is this?', note: 'A first name or a nickname is enough. It stays on this device.' },
  { id: 'W1', code: 'W1', kind: 'habits', kicker: 'When you began', type: 'single',
    prompt: 'Which decade were you born in?', options: DECADES,
    note: 'Age shapes how long exposures have had to add up.' },
  { id: 'A1', code: 'A1', kind: 'place', kicker: 'Where you began', type: 'single', words: true,
    prompt: 'Where did you spend most of your childhood?', options: AREA,
    note: 'Places carry exposures, so where you grew up matters. Asked once; you can revise it any time from Chapter 0.' },
  { id: 'C1', code: 'C1', kind: 'water', kicker: 'The water you grew up on', type: 'single',
    prompt: 'Growing up, where did your drinking water mostly come from?', options: WATER,
    note: 'Well and surface water can carry farm chemicals.' },
  { id: 'A3', code: 'A3', kind: 'place', kicker: 'Your neighbours', type: 'multi', distance: true,
    prompt: 'Have you ever lived within about a mile of any of these?', options: NEAR, help: 'If you’re not sure, we welcome your best guess.' },
  { id: 'D1', code: 'D1', kind: 'habits', kicker: 'Old habits', type: 'single',
    prompt: 'Have you ever smoked regularly?', options: [{ value: 'never', label: 'Never' }, { value: 'used_to', label: 'Used to' }, { value: 'currently', label: 'Currently' }, PNS] },
  { id: 'D6', code: 'D6', kind: 'habits', kicker: 'Knocks along the way', type: 'single',
    prompt: 'Have you ever had a head injury that knocked you out or caused a concussion?',
    options: [{ value: 'never', label: 'Never' }, { value: 'once', label: 'Once' }, { value: 'more', label: 'More than once' }, UNSURE, PNS] },
  { id: 'B5', code: 'B5', kind: 'work', kicker: 'Service', type: 'single',
    prompt: 'Have you ever served in the military?', options: YES_NO,
    note: 'Military service can bring exposures such as pesticides, exhaust, metals, contaminated water and head injuries.' },
  { id: 'B4', code: 'B4', kind: 'work', kicker: 'Your working life', type: 'single',
    prompt: 'What kind of work have you done longest?', options: WORK_KIND },
  { id: 'C2', code: 'C2', kind: 'water', kicker: 'Where you are now', type: 'single',
    prompt: 'Where does your drinking water mostly come from today?', options: WATER,
    note: 'Your water source can change over a lifetime. Later changes go in a new chapter.' },
  { id: 'G3', code: 'G3', kind: 'words', kicker: 'Before you', type: 'parents',
    prompt: 'Where were your parents born?', help: 'In your own words: a town, a region or a country. Provide as much or as little information as you want to share.' },
  { id: 'end', kind: 'words', kicker: 'Chapter 0 is written', type: 'end',
    prompt: 'That’s where you began.' },
]

// ---------- Today's page: daily, 30 seconds ----------
export const OUTDOORS: Opt[] = [
  { value: '0', label: 'None' }, { value: '0.25', label: 'Under 30 min' },
  { value: '1', label: 'About an hour' }, { value: '2', label: '2 hours +' },
]
export const SWEAT: Opt[] = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'Not today' }]
export const AIR: Opt[] = [
  { value: 'clear', label: 'Clear' }, { value: 'hazy', label: 'Hazy' },
  { value: 'smoky', label: 'Smoky' }, { value: 'unsure', label: 'Not sure' },
]

// ---------- The weekly spread ----------
export const ORGANIC: Opt[] = [
  { value: 'none', label: 'Not this week' }, { value: 'once', label: 'Once' },
  { value: 'few', label: 'A few times' }, { value: 'most', label: 'Most of my shopping' },
]
export const NICOTINE: Opt[] = [
  { value: 'vape', label: 'Vaping (nicotine-containing vapes)' }, { value: 'pouches', label: 'Nicotine pouches' },
  { value: 'cigarettes', label: 'Smoked cigarettes' }, { value: 'cigars', label: 'Smoked cigars' },
  { value: 'smokeless', label: 'Smokeless tobacco' }, { value: 'hookah', label: 'Hookah' },
  { value: 'none', label: 'None of these', exclusive: true }, { ...PNS, exclusive: true },
]
export const UNUSUAL: Opt[] = [
  { value: 'solvents', label: 'Paint or solvents' }, { value: 'smoke', label: 'Wildfire smoke' },
  { value: 'sprays', label: 'Garden or pest sprays' }, { value: 'cleaners', label: 'Harsh cleaners' },
  { value: 'metal', label: 'Metal dust or fumes' },
  { value: 'nothing', label: 'Nothing unusual', exclusive: true },
]

// ---------- A new chapter: as life changes ----------
export const CHAPTER_EXPOSURES: Opt[] = [
  { value: 'pesticides', label: 'Pesticides, herbicides or fumigants' },
  { value: 'solvents', label: 'Solvents, degreasers or paint thinners' },
  { value: 'metals', label: 'Metals: welding, mining, smelting, batteries' },
  { value: 'none', label: 'None of these', exclusive: true }, UNSURE, PNS,
]

// ---------- Month's end: monthly, 3 minutes ----------
export const REFLECTIONS = [
  'Where did you feel most like yourself this month?',
  'What did the air, water or light feel like where you were?',
  'What place would you go back to from this month?',
  'What did your hands spend the most time doing?',
]

/** "about a mile" in the person's units: 1 mile ≈ 1.6 km, said as "about 1.5 kilometres". */
export function inUnits(text: string, metric: boolean) {
  return metric ? text.replace('about a mile', 'about 1.5 kilometres') : text
}

export function label(opts: Opt[], v?: string) {
  return opts.find(o => o.value === v)?.label
}
