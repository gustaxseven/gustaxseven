import fs from 'node:fs';

const [contributionsPath, statsPath] = process.argv.slice(2);
if (!contributionsPath || !statsPath) {
  throw new Error('Usage: node scripts/generate-profile-card.mjs <contribution-days.json> <profile-stats.json>');
}

const days = JSON.parse(fs.readFileSync(contributionsPath, 'utf8'));
const stats = JSON.parse(fs.readFileSync(statsPath, 'utf8'));
if (!Array.isArray(days) || days.length < 350) throw new Error('Invalid contribution calendar');
if (stats.username !== 'gustaxseven') throw new Error('Unexpected profile username');
for (const key of ['public_repos', 'stars', 'followers']) {
  if (!Number.isSafeInteger(stats[key]) || stats[key] < 0) throw new Error(`Invalid ${key} metric`);
}
const contributions = days.reduce((sum, day) => {
  if (!Number.isSafeInteger(day.contributionCount) || day.contributionCount < 0) {
    throw new Error(`Invalid contribution count for ${day.date}`);
  }
  return sum + day.contributionCount;
}, 0);
if (contributions <= 0) throw new Error('Refusing to publish an empty contribution total');

const [year, month, day] = stats.updated_at.split('-').map(Number);
const dateLabel = `${String(day).padStart(2, '0')} ${[
  'jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'
][month - 1]} ${year}`;
const number = value => new Intl.NumberFormat('pt-BR').format(value);
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="700" viewBox="0 0 1560 700" role="img" aria-labelledby="title desc">
  <title id="title">Estatísticas do GitHub de gustaxseven</title>
  <desc id="desc">${number(contributions)} contribuições nos últimos 12 meses, ${number(stats.public_repos)} repositórios públicos, ${number(stats.stars)} estrelas e ${number(stats.followers)} ${stats.followers === 1 ? 'seguidor' : 'seguidores'}. Dados consultados em ${dateLabel}.</desc>
  <defs>
    <linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4f1eb"/><stop offset=".5" stop-color="#888785"/><stop offset="1" stop-color="#e6e3de"/></linearGradient>
    <linearGradient id="surface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#101011"/><stop offset=".58" stop-color="#080809"/><stop offset="1" stop-color="#111112"/></linearGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#eeece6" stop-opacity=".75"/><stop offset="1" stop-color="#eeece6" stop-opacity=".13"/></linearGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e7e4de"/><stop offset=".45" stop-color="#777572"/><stop offset=".72" stop-color="#e7e4de"/><stop offset="1" stop-color="#8e8c89"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12 M6 0V12" stroke="#e9e6e1" stroke-opacity=".35" stroke-width="1"/></pattern>
    <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.1" cy="1.1" r=".6" fill="#fff" fill-opacity=".2"/></pattern>
    <clipPath id="inner"><path d="M33 22 L91 29 L151 16 L226 27 L302 14 L382 26 L460 16 L538 27 L617 14 L697 30 L780 17 L866 27 L951 13 L1037 27 L1124 15 L1210 29 L1298 15 L1380 27 L1473 16 L1528 35 L1518 83 L1536 132 L1518 187 L1538 239 L1518 296 L1535 353 L1517 410 L1535 467 L1518 524 L1537 580 L1519 636 L1488 675 L1420 662 L1341 678 L1262 663 L1180 680 L1098 663 L1016 679 L934 662 L850 680 L769 663 L687 679 L605 662 L523 679 L442 662 L359 679 L278 663 L197 678 L118 663 L55 676 L25 657 L38 602 L20 548 L38 491 L20 434 L39 377 L21 320 L39 263 L21 206 L39 149 L23 94 Z"/></clipPath>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="17"/></filter>
  </defs>
  <rect width="1560" height="700" fill="#080809"/>
  <path d="M22 18 L91 25 L151 12 L226 23 L302 10 L382 22 L460 12 L538 23 L617 10 L697 26 L780 13 L866 23 L951 9 L1037 23 L1124 11 L1210 25 L1298 11 L1380 23 L1473 12 L1540 31 L1529 82 L1547 132 L1529 187 L1549 239 L1529 296 L1546 353 L1528 410 L1546 467 L1529 524 L1548 580 L1530 636 L1499 687 L1420 674 L1341 690 L1262 675 L1180 692 L1098 675 L1016 691 L934 674 L850 692 L769 675 L687 691 L605 674 L523 691 L442 674 L359 691 L278 675 L197 690 L118 675 L55 688 L16 667 L29 602 L11 548 L29 491 L11 434 L30 377 L12 320 L30 263 L12 206 L30 149 L14 94 Z" fill="url(#frame)"/>
  <g clip-path="url(#inner)">
    <path d="M33 22 L91 29 L151 16 L226 27 L302 14 L382 26 L460 16 L538 27 L617 14 L697 30 L780 17 L866 27 L951 13 L1037 27 L1124 15 L1210 29 L1298 15 L1380 27 L1473 16 L1528 35 L1518 83 L1536 132 L1518 187 L1538 239 L1518 296 L1535 353 L1517 410 L1535 467 L1518 524 L1537 580 L1519 636 L1488 675 L1420 662 L1341 678 L1262 663 L1180 680 L1098 663 L1016 679 L934 662 L850 680 L769 663 L687 679 L605 662 L523 679 L442 662 L359 679 L278 663 L197 678 L118 663 L55 676 L25 657 L38 602 L20 548 L38 491 L20 434 L39 377 L21 320 L39 263 L21 206 L39 149 L23 94 Z" fill="url(#surface)"/>
    <ellipse cx="780" cy="380" rx="760" ry="330" fill="url(#glow)"/>
    <rect x="1080" y="45" width="450" height="600" fill="url(#hatch)" opacity=".34"/>
    <rect x="20" y="20" width="1520" height="660" fill="url(#dots)" opacity=".34"/>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" fill="#f2f0ec">
    <circle cx="116" cy="98" r="35" fill="#e6e3de" stroke="#d9d7d2" stroke-width="5"/>
    <circle cx="116" cy="98" r="43" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="8"/>
    <text x="116" y="107" text-anchor="middle" fill="#111" font-size="21" font-weight="900">G7</text>
    <text x="169" y="78" fill="#e3313d" font-size="13" font-weight="800" letter-spacing="4">PERFIL • ESTATÍSTICAS</text>
    <text x="169" y="123" font-size="42" font-weight="900" letter-spacing="4">GITHUB</text>
    <path d="M425 99 H1287" stroke="url(#rule)"/>
    <g fill="#e3313d" opacity=".92"><path d="M1300 112l26-32h18l-26 32z"/><path d="M1353 112l26-32h18l-26 32z"/><path d="M1406 112l26-32h18l-26 32z"/><path d="M1459 112l26-32h16l-26 32z"/></g>
    <path d="M80 157 H1480" stroke="#eceae5" stroke-opacity=".45"/>
    <path d="M547 193 V532 M1014 193 V532" stroke="#ebe8e2" stroke-opacity=".38"/>
    <text x="313" y="255" text-anchor="middle" fill="#c7c4bf" font-size="13" font-weight="800" letter-spacing="3">ÚLTIMOS 12 MESES</text>
    <text x="313" y="381" text-anchor="middle" font-size="136" font-weight="900" letter-spacing="2">${number(contributions)}</text>
    <text x="313" y="444" text-anchor="middle" font-size="28" font-weight="800">CONTRIBUIÇÕES</text>
    <text x="313" y="480" text-anchor="middle" fill="#b8b5b1" font-size="17">No gráfico público do perfil</text>
    <text x="780" y="216" text-anchor="middle" fill="#c7c4bf" font-size="13" font-weight="800" letter-spacing="3">PROJETOS NO PERFIL</text>
    <circle cx="780" cy="337" r="98" fill="none" stroke="#fff" stroke-opacity=".04" stroke-width="12"/>
    <circle cx="780" cy="337" r="96" fill="#0b0b0c" stroke="url(#ring)" stroke-width="8"/>
    <text x="780" y="374" text-anchor="middle" font-size="105" font-weight="900">${number(stats.public_repos)}</text>
    <text x="780" y="484" text-anchor="middle" font-size="27" font-weight="800">REPOSITÓRIOS PÚBLICOS</text>
    <text x="780" y="522" text-anchor="middle" fill="#b8b5b1" font-size="17">Visíveis para qualquer pessoa</text>
    <text x="1247" y="255" text-anchor="middle" fill="#c7c4bf" font-size="13" font-weight="800" letter-spacing="3">RECONHECIMENTO</text>
    <text x="1247" y="381" text-anchor="middle" font-size="136" font-weight="900" letter-spacing="2">${number(stats.stars)}</text>
    <text x="1247" y="444" text-anchor="middle" font-size="28" font-weight="800">ESTRELAS</text>
    <text x="1247" y="480" text-anchor="middle" fill="#b8b5b1" font-size="17">Somadas nos repositórios públicos</text>
    <path d="M80 571 H1480" stroke="#eceae5" stroke-opacity=".45"/>
    <g fill="#e3313d"><path d="M82 620l22-27h13l-22 27z"/><path d="M121 620l22-27h13l-22 27z"/><path d="M160 620l22-27h13l-22 27z"/></g>
    <path d="M220 607 H1077" stroke="url(#rule)"/>
    <a href="https://github.com/gustaxseven"><text x="1097" y="614" fill="#edeae5" font-size="20" font-weight="700">github.com/gustaxseven</text></a>
    <rect x="1360" y="592" width="117" height="32" fill="none" stroke="#eceae5" stroke-opacity=".35"/>
    <text x="1418" y="613" text-anchor="middle" fill="#e8e5df" font-size="11" font-weight="800" letter-spacing="1">${number(stats.followers)} SEGUIDOR${stats.followers === 1 ? '' : 'ES'}</text>
    <text x="1478" y="655" text-anchor="end" fill="#9e9b96" font-size="12">Dados públicos do GitHub · consultados em ${dateLabel}</text>
  </g>
</svg>
`;

fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/profile-card.svg', svg, 'utf8');
console.log(`dist/profile-card.svg: ${contributions} contributions, ${stats.public_repos} public repositories, ${stats.stars} stars, ${stats.followers} followers`);
