// Life-cycle emissions per unit of electricity: IPCC AR5 (2014), Annex III, median values,
// gCO2-equivalent per kWh, counting building, fuel and running the plant.
export const SOURCE_INFO = [
  { key: 'coal', label: 'Coal', group: 'Thermal', color: '#6b7083', gco2: 820, note: 'Also the main source of power-sector smoke, ash and sulphur dioxide.' },
  { key: 'gas', label: 'Gas', group: 'Thermal', color: '#a78b6d', gco2: 490, note: 'Cleaner than coal, but still fossil fuel.' },
  { key: 'bio', label: 'Bioenergy', group: 'Renewable', color: '#c9a227', gco2: 230, note: 'Crop waste and biomass. Low-carbon only if the fuel regrows.' },
  { key: 'solar', label: 'Solar', group: 'Renewable', color: '#ffd23f', gco2: 48, note: 'Emissions come from making the panels, not from running them.' },
  { key: 'hydro', label: 'Hydro', group: 'Renewable', color: '#4fb3ff', gco2: 24, note: 'Low-carbon, but big dams flood land and move people.' },
  { key: 'nuclear', label: 'Nuclear', group: 'Nuclear', color: '#b48cff', gco2: 12, note: 'Very low-carbon. The risks are radioactive waste and rare accidents.' },
  { key: 'otherRe', label: 'Waste and other', group: 'Renewable', color: '#e98fb0', gco2: null, note: 'Mostly waste-to-energy plants. No IPCC median is given for these.' },
  { key: 'wind', label: 'Wind', group: 'Renewable', color: '#3ddc97', gco2: 11, note: 'Among the cleanest sources there is.' },
];
