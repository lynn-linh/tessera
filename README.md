# Tessera

*One tile a day, a mosaic over a lifetime.* A life journal of places, work, water and days: a companion to [Mosaic](https://github.com/lynn-linh/mosaic), the MERQ Proxy Edition questionnaire, built for INFO 290 Data and the Body (UC Berkeley School of Information).

Each prompt comes from a Mosaic item (codes in `src/data/items.ts`). It's asked once, as life changes, monthly, weekly or daily, depending on how often it changes.

| Screen | What it does |
|---|---|
| Cover | Open the journal, or leaf through a sample journal |
| Chapter 0 · Origins | Asked once, 12 pages (W1, A1, C1, G3, A3, D1, D6, B5, B4, C2) |
| Today | 30 seconds a day: coffee or tea (D2), fruit and vegetables (C6), time outdoors, sweat (D3), the air, one line in the margin |
| Week | The weekly spread: alcohol (D4), organic food (C7), vaping (D5), anything unusual breathed or handled |
| Mosaic | One tile per week, and chapters as life changes (A2, C2, B4, B1–B3, C3) |
| Portraits | Month's end (C4, C5, A4, a reflection), then a portrait drawn only from what was written |
| Reading | Primers, essays and evidence pieces with PubMed sources |

It's a proof of concept, not a validated tool. Everything stays in the browser's local storage; nothing is sent anywhere. The person can download the journal as JSON.

## Develop

```bash
npm install
npm run dev
```

`npm run build` makes one self-contained `dist/index.html`. Add `?today=YYYY-MM-DD` to pin the date for demos.
