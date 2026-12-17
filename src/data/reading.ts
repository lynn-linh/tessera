// The library. Every source below was checked against its PubMed record
// through NCBI E-utilities on 15 Dec 2026. Article text checked against each abstract on 16 Dec 2026.

import type { Kind } from './items'

export type Shelf = 'primer' | 'evidence' | 'essay'
export type Article = {
  id: string; shelf: Shelf; mins: number; kind: Kind
  title: string; blurb: string
  evidence?: { dots: 1 | 2 | 3; label: string }
  topics: string[] // matched against what the person writes about
  body: string[]
  sources: { label: string; url: string }[]
}

const pm = (id: string) => `https://pubmed.ncbi.nlm.nih.gov/${id}/`

export const SHELF_LABEL: Record<Shelf, string> = { primer: 'Primer', evidence: 'The evidence', essay: 'Essay' }

export const ARTICLES: Article[] = [
  {
    id: 'exposome', shelf: 'primer', mins: 2, kind: 'place',
    title: 'What is the exposome?',
    blurb: 'Christopher Wild’s term for every environmental exposure across a lifetime.',
    topics: ['place', 'water', 'work', 'origins'],
    body: [
      'Your genome is the set of instructions you were born with. In 2005 the epidemiologist Christopher Wild proposed a word for everything else: the exposome, meaning all the environmental exposures a person meets from before birth onward, including lifestyle factors such as diet.',
      'Wild argued that genes could already be measured precisely but lifetime exposures could not, and called measuring them the outstanding challenge for the field.',
    ],
    sources: [{ label: 'Wild, 2005', url: pm('16103423') }],
  },
  {
    id: 'epigenetics', shelf: 'primer', mins: 2, kind: 'words',
    title: 'Epigenetics and the environment',
    blurb: 'Chemical marks on DNA, and how surroundings can change them.',
    topics: ['words', 'origins'],
    body: [
      'Epigenetics is the study of chemical marks on and around DNA that change which genes are switched on or off, without changing the genetic code itself.',
      'Chemical pollutants, diet, temperature changes and other stresses can have long-lasting effects on these marks, and through them on development, metabolism and health, sometimes even in the next generation. How this happens is still largely unknown, especially in humans.',
    ],
    sources: [{ label: 'Feil & Fraga, 2012', url: pm('22215131') }],
  },
  {
    id: 'embodiment', shelf: 'essay', mins: 2, kind: 'place',
    title: 'Ecosocial perspective',
    blurb: 'Nancy Krieger’s theory of how the social world shapes health.',
    topics: ['place', 'origins', 'words', 'work'],
    body: [
      'The epidemiologist Nancy Krieger describes health through what she calls an ecosocial perspective. Its central idea is embodiment: we biologically incorporate the material and social world we live in, from the womb onward.',
      'On this view, differences in health between groups come from the lives people have led, such as where they could live, what work they did and how they were treated, rather than from fixed traits of those groups.',
      'Krieger also asks who and what is accountable for these patterns.',
    ],
    sources: [{ label: 'Krieger, 2001', url: pm('11511581') }],
  },
  {
    id: 'coffee', shelf: 'evidence', mins: 2, kind: 'habits',
    title: 'Coffee, tea and Parkinson’s',
    blurb: 'Coffee drinkers were less often diagnosed with Parkinson’s in long-running studies.',
    evidence: { dots: 3, label: 'fairly consistent' },
    topics: ['coffee'],
    body: [
      'Large studies that followed people for years found that those who drank more coffee were less likely to be diagnosed with Parkinson’s disease later. A 2002 meta-analysis of 13 studies found coffee drinkers had about a 30% lower risk than non-drinkers.',
      'In a 2001 study of about 135,000 US health professionals, men who had the most caffeine had less than half the risk of those who had the least. In women the lowest risk was at moderate intake, 1 to 3 cups of coffee a day. A 2007 Finnish study found that drinking 3 or more cups of tea a day was also linked to lower risk.',
      'These are observational studies. They show an association, not that coffee prevents Parkinson’s.',
    ],
    sources: [
      { label: 'Ascherio et al., 2001', url: pm('11456310') },
      { label: 'Hernán et al., 2002', url: pm('12205639') },
      { label: 'Hu et al., 2007', url: pm('17712848') },
    ],
  },
  {
    id: 'greenspace', shelf: 'evidence', mins: 2, kind: 'place',
    title: 'Green space and health',
    blurb: 'A review of 143 studies on living near or spending time in green space.',
    evidence: { dots: 2, label: 'mixed' },
    topics: ['outdoors', 'place', 'air'],
    body: [
      'A 2018 review pooled 143 studies. More green space was linked to lower stress hormone levels, heart rate and blood pressure, and to lower rates of type 2 diabetes and death from heart disease.',
      'Most of the studies were observational, and the authors note that several pooled results are limited by poor study quality and large differences between studies.',
    ],
    sources: [{ label: 'Twohig-Bennett & Jones, 2018', url: pm('29982151') }],
  },
  {
    id: 'solvents', shelf: 'evidence', mins: 2, kind: 'work',
    title: 'Solvents like TCE: what’s known',
    blurb: 'A twin study of a common industrial solvent and Parkinson’s.',
    evidence: { dots: 2, label: 'growing' },
    topics: ['solvents', 'work'],
    body: [
      'Trichloroethylene (TCE) is a solvent used for decades to degrease metal, and it is a common groundwater contaminant.',
      'A 2012 study of 99 twin pairs, in which one twin developed Parkinson’s and the other did not, found that past exposure to TCE at work or in hobbies was linked to about six times the risk. Two related solvents, PERC and carbon tetrachloride, pointed the same way but did not reach statistical significance. Twins share much of their genetics and upbringing, which helps rule those out.',
      'The study was small, exposure was estimated by experts from interviews rather than measured, and the authors say the findings need to be repeated in other groups.',
    ],
    sources: [{ label: 'Goldman et al., 2012', url: pm('22083847') }],
  },
  {
    id: 'work', shelf: 'essay', mins: 2, kind: 'work',
    title: 'Work exposures and brain disease',
    blurb: 'Pesticides, metals and electromagnetic fields at work, pooled across 66 studies.',
    topics: ['work', 'pesticides', 'metals', 'sprays'],
    body: [
      'A 2019 review pooled 66 studies of work exposures and ALS, Parkinson’s and Alzheimer’s disease. Work with pesticides was linked to about 35% higher risk of ALS and 66% higher risk of Parkinson’s. Work with lead was linked to about 50% higher risk of ALS or Parkinson’s; other metals showed no increase.',
      'Work around electromagnetic fields was linked to a modestly higher risk of ALS and Alzheimer’s, but not Parkinson’s.',
    ],
    sources: [{ label: 'Gunnarsson & Bodin, 2019', url: pm('30691095') }],
  },
]

export function article(id?: string) { return ARTICLES.find(a => a.id === id) }
