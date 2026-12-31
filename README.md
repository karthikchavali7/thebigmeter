# The Big Meter

India's electricity, live. How much the country is using right now, what is making it, and how every state compares.

**Live site: https://thebigmeter.vercel.app**

[![A 3D map of India with each state raised by its live electricity load](docs/screenshot.jpg)](https://thebigmeter.vercel.app)

- **3D map**: every state rises with its live load. Colour it by use, main source, imports or yesterday's shortage, and click a state for its details.
- **Gauges**: live output from coal, hydro, solar and wind, nuclear, gas and other renewables, with the CO2 each adds per unit.
- **House meter**: units used and CO2 emitted across India since you opened the page.
- **State vs state**: two states compared live.

Numbers update by themselves about once a minute. Each state's generation by source is monthly data, because no live
version is published. There is also no countrywide feed of district-level use or local power cuts.

Built with Next.js, Three.js (React Three Fiber) and GSAP. An independent project, not a government site.

## Live data

| Route | Source | Refreshed |
|---|---|---|
| `/api/live` | MERIT India (national), Vidyut Pravah (yesterday, price) | 45 s |
| `/api/states` | MERIT India, one light request per state | 100 s |
| `/api/shortage` | Vidyut Pravah state pages, each kept for 4 hours | 3 min |

Each route is one stored response shared by every visitor (Next.js ISR), so traffic never reaches the government
sites. If a refresh fails, the last good reading stays up with its own timestamp. The sources are public web pages, not
documented APIs: if their markup changes, fix the parsers in `lib/live.js`.

`npm run data` rebuilds `lib/data/mix.json`, each state's generation by source over the latest 12 months (Ember, CC BY 4.0).

State boundaries: DataMeet India community, CC BY 4.0, simplified. CO2 per unit: IPCC AR5 WG3 Annex III medians.

## Run

    npm install
    npm run dev
