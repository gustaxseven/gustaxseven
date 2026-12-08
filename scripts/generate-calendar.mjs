import fs from 'node:fs';

const days = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (!Array.isArray(days) || days.length < 350) throw new Error('Invalid contribution data');
const total = days.reduce((sum, day) => sum + day.contributionCount, 0);
if (!total) throw new Error('Refusing to publish an empty calendar');
const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const first = new Date(`${days[0].date}T00:00:00Z`);
const start = new Date(first.getTime() - first.getUTCDay() * 86400000);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const weekOf = date => Math.floor((date.getTime() - start.getTime()) / 604800000);

fs.mkdirSync('dist', { recursive: true });
for (const [mode, colors, text] of [
  ['light', ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'], '#57606a'],
  ['dark', ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'], '#8b949e']
]) {
  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 172" role="img" aria-label="${total} GitHub contributions in the last year">`,
    `<text x="42" y="16" fill="${text}" font-family="Arial, sans-serif" font-size="13">${total} contributions in the last year</text>`];
  const seen = new Set();
  for (const day of days) {
    const d = new Date(`${day.date}T00:00:00Z`);
    const week = weekOf(d);
    const month = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    if (!seen.has(month)) {
      seen.add(month);
      parts.push(`<text x="${42 + week * 15}" y="36" fill="${text}" font-family="Arial, sans-serif" font-size="10">${months[d.getUTCMonth()]}</text>`);
    }
    const index = levels.indexOf(day.contributionLevel);
    if (index < 0 || !Number.isInteger(day.contributionCount)) throw new Error(`Invalid contribution for ${day.date}`);
    parts.push(`<rect x="${42 + week * 15}" y="${44 + d.getUTCDay() * 15}" width="12" height="12" rx="2" fill="${colors[index]}"><title>${day.date}: ${day.contributionCount} contributions</title></rect>`);
  }
  for (const [label, row] of [['Mon', 1], ['Wed', 3], ['Fri', 5]]) {
    parts.push(`<text x="3" y="${54 + row * 15}" fill="${text}" font-family="Arial, sans-serif" font-size="10">${label}</text>`);
  }
  parts.push(`<text x="675" y="162" fill="${text}" font-family="Arial, sans-serif" font-size="10">Less</text>`);
  colors.forEach((color, index) => parts.push(`<rect x="${702 + index * 15}" y="151" width="12" height="12" rx="2" fill="${color}"/>`));
  parts.push(`<text x="782" y="162" fill="${text}" font-family="Arial, sans-serif" font-size="10">More</text></svg>`);
  fs.writeFileSync(`dist/contribution-calendar-${mode}.svg`, parts.join(''));
  console.log(`contribution-calendar-${mode}.svg: ${days.length} days, ${total} contributions`);
}
