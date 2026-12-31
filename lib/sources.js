// Colours are checked for colour-blind separation in this order. CO2 figures are life-cycle medians
// from IPCC AR5 WG3 Annex III (2014), in grams of CO2-equivalent per unit (kWh).
export const SOURCES = [
  { key: 'thermal', label: 'Coal (thermal)', color: '#8f4a2a', co2: '820 g', g: 820, note: 'The most harmful: the most CO₂, plus smoke, ash and sulphur.' },
  { key: 'hydro', label: 'Hydro', color: '#1f7fc4', co2: '24 g', g: 24, note: 'Low carbon, but big dams flood land and displace people.' },
  { key: 'solarWind', label: 'Solar and wind', color: '#c79a00', co2: '11 to 48 g', g: 48, note: 'Among the cleanest. The live feed reports the two together.' },
  { key: 'nuclear', label: 'Nuclear', color: '#7a4fb5', co2: '12 g', g: 12, note: 'Very low carbon. The risks are radioactive waste and rare accidents.' },
  { key: 'gas', label: 'Gas', color: '#d9822b', co2: '490 g', g: 490, note: 'Cleaner than coal, still a fossil fuel.' },
  { key: 'other', label: 'Other renewables', color: '#1e8a5a', co2: 'varies', g: null, note: 'Biomass, small hydro and waste-to-energy.' },
];

// Tonnes of CO2 per second from coal and gas, at the medians above. MW x g/kWh / 3,600,000 = t/s.
export const co2PerSecond = (mw) => ((mw.thermal || 0) * 820 + (mw.gas || 0) * 490) / 3.6e6;
