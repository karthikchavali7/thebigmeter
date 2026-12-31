import { prettyDate } from './kundli';
import { SOURCE_INFO } from './sources';

// The four facts on the card, as plain text, shared by the page and the share image.
export function cardFacts(k) {
  const st = k.state.name;
  const facts = [];

  const { life } = k;
  facts.push({
    label: life.clamped ? `India in ${life.year}` : 'The year you were born',
    big: `${life.thenKwh.toLocaleString('en-IN')} kWh`,
    small: life.year === life.nowYear
      ? `per Indian, per year, in ${life.year}.`
      : `per Indian a year in ${life.year}. By ${life.nowYear} it was ${life.nowKwh.toLocaleString('en-IN')} kWh, ${life.times}× as much.`,
  });

  const b = k.birthday;
  if (b) {
    facts.push({
      label: b.kind === 'born' ? 'The day you were born' : 'Your birthday on the grid',
      big: `${b.mu.toLocaleString('en-IN')} million units`,
      small: b.kind === 'born'
        ? `used by ${st} on ${prettyDate(b.date)}: enough to run ${b.fans} ceiling fans all day.`
        : `used by ${st} on ${prettyDate(b.date)}: enough to run ${b.fans} ceiling fans all day.${b.first ? ` ${b.first.growth >= 0 ? `${b.first.growth}% more` : `${-b.first.growth}% less`} than on the same day in ${b.first.date.slice(0, 4)}.` : ''}`,
    });
  }

  const p = k.power;
  if (p) {
    facts.push({
      label: `How ${st} makes power`,
      big: `${Math.round(p.clean)}% clean`,
      small: `${topSources(p)}${p.clean2019 != null ? `. In 2019 it was ${Math.round(p.clean2019)}% clean` : ''}.`,
    });
  }

  const r = k.rank;
  if (r) {
    facts.push({
      label: 'Power rank',
      big: `#${r.rank} of ${r.of}`,
      small: `${st} used ${r.twh.toLocaleString('en-IN')} TWh in ${r.year}.`,
    });
  }
  return facts;
}

function topSources(p) {
  const top = SOURCE_INFO.map((x) => [x.label.toLowerCase(), p[x.key] || 0])
    .filter(([, v]) => v >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const text = top.map(([l, v]) => `${Math.round(v)}% ${l}`).join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function shareText(k, url) {
  const fans = k.birthday ? ` On my birthday, ${k.state.name} used enough power to run ${k.birthday.fans} ceiling fans!` : '';
  return `My Wattstrology chart ⚡ I'm a ${k.rashi.name}, ${k.rashi.title}.${fans} What's your power sign? ${url}`;
}
