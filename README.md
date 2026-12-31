# The Big Meter

India's electricity, live: national load on a running meter, generation by source with its CO2, a state heat map,
state vs state, and yesterday's shortages.

## Live data

| Route | Source | Refreshed |
|---|---|---|
| `/api/live` | MERIT India (national), Vidyut Pravah (yesterday, price) | 45 s |
| `/api/states` | MERIT India, one light request per state | 100 s |
| `/api/shortage` | Vidyut Pravah state pages, each kept for 4 hours | 10 min |

Each route is one stored response shared by every visitor (Next.js ISR), so traffic never reaches the government
sites. If a refresh fails, the last good reading stays up with its own timestamp. The sources are public web pages, not
documented APIs: if their markup changes, fix the parsers in `lib/live.js`.

`npm run data` rebuilds `lib/data/mix.json`, each state's generation by source over the latest 12 months (Ember, CC BY 4.0).

State boundaries: DataMeet India community, CC BY 4.0, simplified. CO2 per unit: IPCC AR5 WG3 Annex III medians.

## Run

    npm install
    npm run dev
