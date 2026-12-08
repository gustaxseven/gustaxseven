import fs from 'node:fs';
import { PacmanRenderer } from 'pacman-contribution-graph';

const days = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (!Array.isArray(days) || days.length < 350) throw new Error('Invalid contribution data');
const hasActivity = days.some(day => day.contributionCount > 0);

// The package expects GitHub's GraphQL response. Feed it the same public calendar
// data already fetched from GitHub, without storing or passing a private token.
globalThis.fetch = async url => {
  if (url !== 'https://api.github.com/graphql') throw new Error(`Unexpected URL: ${url}`);
  const body = { data: { user: { contributionsCollection: { contributionCalendar: {
    weeks: [{ contributionDays: days }]
  } } } } };
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

fs.mkdirSync('dist', { recursive: true });
for (const [theme, filename] of [['github', 'pacman-contribution-graph.svg'], ['github-dark', 'pacman-contribution-graph-dark.svg']]) {
  let svg = '';
  const renderer = new PacmanRenderer({
    platform: 'github', username: 'gustaxseven', gameTheme: theme,
    githubSettings: { accessToken: 'public-calendar-data' },
    svgCallback: value => { svg = value; }, gameOverCallback: () => {}, pointsIncreasedCallback: () => {}
  });
  await renderer.start();
  const frames = Number(svg.match(/<frames>(\d+)<\/frames>/)?.[1] ?? -1);
  if (!svg.startsWith('<svg') || frames < 0 || (hasActivity && frames === 0)) {
    throw new Error(`Refusing to publish invalid or empty ${theme} Pac-Man SVG`);
  }
  fs.writeFileSync(`dist/${filename}`, svg);
  console.log(`${filename}: ${frames} frames`);
}
