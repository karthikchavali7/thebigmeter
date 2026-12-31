// Bijli Rashi: a playful sign for each birth month. The names and traits are for fun;
// the grid fact on each sign comes from the real seasonal pattern in the data.
export const RASHIS = [
  { name: 'Thandi Watt', title: 'The Cool Current', glyph: '❄', trait: 'Calm, efficient and very hard to overload.', lucky: 'Geyser' },
  { name: 'Basant Spark', title: 'The Rising Spark', glyph: '✶', trait: 'Quietly builds momentum while others are still asleep.', lucky: 'The first table fan of the year' },
  { name: 'Exam Lamp', title: 'The Midnight Oil', glyph: '◉', trait: 'Focused, determined, does their best work at 2 a.m.', lucky: 'LED desk lamp' },
  { name: 'Cooler King', title: 'The Early Defender', glyph: '◈', trait: 'Practical. Prepares for the heat before anyone else notices it.', lucky: 'Desert cooler' },
  { name: 'Loo Warrior', title: 'The Heatwave Fighter', glyph: '☀', trait: 'Stays strong when the pressure is at its highest.', lucky: 'AC set to 24°C' },
  { name: 'Peak Raja', title: 'Ruler of Peak Demand', glyph: '♛', trait: 'Huge energy, impossible to ignore, keeps a whole country busy.', lucky: 'The entire national grid' },
  { name: 'Monsoon Turbine', title: 'The Wind Rider', glyph: '✺', trait: 'Free-spirited and at their best when the winds pick up.', lucky: 'Wind turbine' },
  { name: 'Humid Hustler', title: 'The Never-Off Fan', glyph: '❂', trait: 'Persistent. Keeps going long after everyone else has stopped.', lucky: 'Ceiling fan at speed 5' },
  { name: 'Steady Surge', title: 'The Long Summer', glyph: '≋', trait: 'Reliable, consistent and the friend who never lets you down.', lucky: 'Inverter battery' },
  { name: 'Utsav Lights', title: 'The Festival Spark', glyph: '✧', trait: 'Warm, celebratory and lights up every room they walk into.', lucky: 'String lights' },
  { name: 'Diya Dimmer', title: 'The Golden Glow', glyph: '❁', trait: 'Knows when to slow down. Wise beyond their wattage.', lucky: 'Clay diya' },
  { name: 'Razai Mode', title: 'The Blanket Keeper', glyph: '☾', trait: 'Cosy, loyal and impossible to pull out of bed.', lucky: 'Room heater' },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function rashiFor(month, seasonal) {
  const r = RASHIS[month - 1];
  const rel = seasonal[month - 1];
  const rank = [...seasonal].sort((a, b) => b - a).indexOf(rel) + 1;
  const pct = Math.round(Math.abs(rel - 1) * 100);
  const side = rel >= 1 ? 'above' : 'below';
  const ord = ['', 'busiest', '2nd busiest', '3rd busiest', '4th busiest', '5th busiest', '6th busiest', '7th busiest', '8th busiest', '9th busiest', '10th busiest', '2nd quietest', 'quietest'][rank];
  const fact = pct === 0
    ? `In ${MONTHS[month - 1]}, India uses about as much power as its yearly average.`
    : `${MONTHS[month - 1]} is the grid's ${ord} month: India uses about ${pct}% ${side} its yearly average.`;
  return { ...r, month: MONTHS[month - 1], fact };
}
