// The reading room. Every source below was checked against its PubMed record
// through NCBI E-utilities on 15 Dec 2026. Article text is a DRAFT for review.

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
    id: 'exposome', shelf: 'primer', mins: 6, kind: 'place',
    title: 'What is the exposome?',
    blurb: 'Everything you meet over a lifetime, from air to work, and why it adds up.',
    topics: ['place', 'water', 'work', 'origins'],
    body: [
      'Your genome is the set of instructions you were born with. In 2005 the epidemiologist Christopher Wild proposed a word for everything else: the exposome, meaning all the environmental exposures a person meets from conception onward.',
      'That includes the obvious, such as the air in your town, the water in your tap, and the chemicals you handle at work. It also includes the less obvious, such as diet, stress, sleep, and the neighbourhood you could afford to live in.',
      'The idea is hard to measure, because exposures change from year to year and most of them leave no record. That is why this journal asks about places, water and work as a life story, chapter by chapter, rather than as a single snapshot.',
      'A journal like this can’t measure your exposome. What it can do is keep a careful, plain-language record of the parts you know about, in your own words.',
    ],
    sources: [{ label: 'Wild, 2005', url: pm('16103423') }],
  },
  {
    id: 'epigenetics', shelf: 'primer', mins: 8, kind: 'words',
    title: 'Epigenetics, without the hype',
    blurb: 'How experience can mark which genes get used, and what tests can’t tell you yet.',
    topics: ['words', 'origins'],
    body: [
      'Epigenetics is the study of chemical marks on and around DNA that change which genes are switched on or off, without changing the genetic code itself.',
      'Some of these marks respond to the environment. Researchers have found patterns linked to things such as smoking, diet and early-life conditions. Many of these findings are still being worked out, and the size and meaning of the effects is often unclear.',
      'What epigenetics does not do, at least not yet, is tell an individual what their future holds. Consumer “epigenetic age” tests are not a diagnosis, and their results can vary between labs.',
      'The useful idea for this journal is a simpler one: the body keeps some record of where it has been. That is a reason to be curious about your own history, not a reason to worry about it.',
    ],
    sources: [{ label: 'Feil & Fraga, 2012', url: pm('22215131') }],
  },
  {
    id: 'embodiment', shelf: 'essay', mins: 10, kind: 'place',
    title: 'How places get under the skin',
    blurb: 'Nancy Krieger’s idea of embodiment, in plain words.',
    topics: ['place', 'origins', 'words', 'work'],
    body: [
      'The epidemiologist Nancy Krieger describes health through what she calls an ecosocial perspective. Its central idea is embodiment: we literally incorporate, biologically, the material and social world we live in, from the womb onward.',
      'On this view, patterns of health across groups are not explained by fixed traits of those groups. They are explained by the lives people have led: where they could live, what work was open to them, what was in their water and air, and how they were treated.',
      'That is why Tessera, like Mosaic, asks about places, work, water and days instead of asking for categories. The categories are shorthand. The life is the thing itself.',
      'Krieger also asks who is accountable for these patterns. A journal can’t answer that, but it can make a person’s own record visible to them.',
    ],
    sources: [{ label: 'Krieger, 2001', url: pm('11511581') }],
  },
  {
    id: 'coffee', shelf: 'evidence', mins: 5, kind: 'habits',
    title: 'Coffee, tea and the brain',
    blurb: 'What the studies show, and what they don’t.',
    evidence: { dots: 3, label: 'fairly consistent' },
    topics: ['coffee'],
    body: [
      'Caffeine is one of the more consistent findings in research on Parkinson’s disease. Large studies that followed people for years found that those who drank more coffee were less likely to be diagnosed with Parkinson’s later. A 2002 meta-analysis pooling earlier studies found the same direction.',
      'In one large cohort, the pattern was clearer in men than in women, and studies of tea have pointed the same way.',
      'What this does not mean: that coffee prevents Parkinson’s, or that you should drink more of it. These are observational studies. People who drink coffee differ in many ways from people who don’t, and the studies can’t rule all of that out.',
      'Your daily cups are logged here because caffeine is part of your exposure story, not because there is a target number.',
    ],
    sources: [
      { label: 'Ascherio et al., 2001', url: pm('11456310') },
      { label: 'Hernán et al., 2002', url: pm('12205639') },
      { label: 'Hu et al., 2007', url: pm('17712848') },
    ],
  },
  {
    id: 'greenspace', shelf: 'evidence', mins: 7, kind: 'place',
    title: 'Green space and health',
    blurb: 'Parks, trails and fresh air, read carefully.',
    evidence: { dots: 2, label: 'mixed' },
    topics: ['outdoors', 'place', 'air'],
    body: [
      'A 2018 review pooled more than a hundred studies on greenspace and health. Living near or spending time in green space was linked to a range of better outcomes, including lower stress markers.',
      'The evidence is mixed, though. Many studies are cross-sectional, green neighbourhoods also tend to be wealthier, and “green space” is measured in very different ways. Some outcomes showed clear links and others didn’t.',
      'For brain and movement health specifically, the research is still young.',
      'Tessera counts your time outdoors because it is part of where you have been, and because the air outdoors (clear, hazy or smoky) is part of what you breathed.',
    ],
    sources: [{ label: 'Twohig-Bennett & Jones, 2018', url: pm('29982151') }],
  },
  {
    id: 'solvents', shelf: 'evidence', mins: 6, kind: 'work',
    title: 'Solvents like TCE: what’s known',
    blurb: 'Degreasers and dry-cleaning chemicals at work and home.',
    evidence: { dots: 2, label: 'growing' },
    topics: ['solvents', 'work'],
    body: [
      'Trichloroethylene (TCE) is a solvent that has been used for decades to degrease metal and, in the past, in dry cleaning. It can also turn up in groundwater near where it was used or dumped.',
      'A 2012 study of twins, where one twin developed Parkinson’s and the other did not, found that past work exposure to TCE was linked to a higher risk. Twin studies help because twins share much of their genetics and upbringing.',
      'The evidence is growing but is based on relatively few studies, and people rarely know exactly which chemicals they handled years ago.',
      'If you have worked with degreasers, paint thinners or dry-cleaning chemicals, note it in a chapter. It is one of the questions Mosaic asks too.',
    ],
    sources: [{ label: 'Goldman et al., 2012', url: pm('22083847') }],
  },
  {
    id: 'work', shelf: 'essay', mins: 6, kind: 'work',
    title: 'How the work we do becomes part of our health story',
    blurb: 'Jobs are one of the best records we have of lifelong exposure.',
    topics: ['work', 'pesticides', 'metals', 'sprays'],
    body: [
      'The tasks you perform at work are one of the most reliable records of your lifetime environmental, physical and chemical exposures. People often remember their jobs long after they have forgotten where they lived in a given year.',
      'A 2019 review pooled studies of work exposures and diseases that affect the brain and movement. Work with pesticides was linked to a higher risk of Parkinson’s disease and ALS; for some metals, such as lead, the review also found links, while for others the evidence was weak.',
      'These are links across populations, not predictions for one person. Most people exposed at work never develop these conditions.',
      'That’s why each new chapter in Tessera asks what kind of work you did and what you handled. Over time those chapters become a work history in your own words.',
    ],
    sources: [{ label: 'Gunnarsson & Bodin, 2019', url: pm('30691095') }],
  },
]

export function article(id?: string) { return ARTICLES.find(a => a.id === id) }
