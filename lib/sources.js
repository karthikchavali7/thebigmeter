// Colours are checked for colour-blind separation in this order. CO2 figures are life-cycle medians
// from IPCC AR5 WG3 Annex III (2014), in grams of CO2-equivalent per unit (kWh).
export const SOURCES = [
  { key: 'thermal', label: 'Coal (thermal)', color: '#c0674a', co2: '820 g', g: 820, note: 'The most harmful: the most CO₂, plus smoke, ash and sulphur.' },
  { key: 'hydro', label: 'Hydro', color: '#4a9bd8', co2: '24 g', g: 24, note: 'Low carbon, but big dams flood land and displace people.' },
  { key: 'solarWind', label: 'Solar and wind', color: '#b8920f', co2: '11 to 48 g', g: 48, note: 'Among the cleanest. The live feed reports the two together.' },
  { key: 'nuclear', label: 'Nuclear', color: '#a57fdc', co2: '12 g', g: 12, note: 'Very low carbon. The risks are radioactive waste and rare accidents.' },
  { key: 'gas', label: 'Gas', color: '#d2772c', co2: '490 g', g: 490, note: 'Cleaner than coal, still a fossil fuel.' },
  { key: 'other', label: 'Other renewables', color: '#45ab8c', co2: 'varies', g: null, note: 'Biomass, small hydro and waste-to-energy.' },
];

// Tonnes of CO2 per second from coal and gas, at the medians above. MW x g/kWh / 3,600,000 = t/s.
export const co2PerSecond = (mw) => ((mw.thermal || 0) * 820 + (mw.gas || 0) * 490) / 3.6e6;
