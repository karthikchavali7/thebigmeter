# Bijli Kundli · your electricity horoscope

Enter a birth date and a home state; get a Bijli Rashi (a playful power sign for your birth month) and a card of
real numbers: India's electricity use per person the year you were born, what your state's grid used on your
birthday, how your state makes its power (coal, gas, solar, wind, hydro, nuclear, bioenergy) and how harmful each
source is, and where your state ranks. Every card has its own link, a link-preview image and a phone-story image.

## Data

`npm run data` downloads the sources into `data/raw/` (git-ignored) and writes `lib/data/grid.json`.

- Grid-India daily state demand, via Zenodo record 14983362 (CC BY 4.0)
- Ember India monthly electricity data (CC BY 4.0)
- World Bank EG.USE.ELEC.KH.PC (CC BY 4.0)
- IPCC AR5 life-cycle emissions medians

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

## Hosting

No database and no API keys. Card pages (`/k/STATE/DATE[/NAME]`) and images (`/api/card`) are built on first
request and then cached by the CDN, so traffic spikes are served from cache. Set `NEXT_PUBLIC_SITE_URL` to the
public domain so share links and previews point at it.
