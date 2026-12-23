// Aventure « La grotte de cristal » : un grand cristal endormi, et six salles où les sons durent, se répondent et s'empilent.
// Personnages, dessins et mélodies sont inventés pour l'appli. Presque tout est écrit dans la « gamme de cristal »
// (le mode lydien : la gamme de Do avec un Fa♯).
import { gem, spark } from './kits/cristal.js'; // le kit d'abord : instruments, gamme, bruits, défis
import { tune, modeTune, join, loop } from './score.js';

// ---------- Petits dessins ----------
const INK = '#3b3355';
const f1 = (v) => Number(v.toFixed(1));
/** Stalactite (h > 0, pointe en bas) ou stalagmite (h < 0). */
const spike = (x, y, w, hh, fill) => `<path d="M${f1(x - w / 2)} ${y}Q${f1(x - w * 0.12)} ${f1(y + hh * 0.45)} ${x} ${y + hh}Q${f1(x + w * 0.12)} ${f1(y + hh * 0.45)} ${f1(x + w / 2)} ${y}Z" fill="${fill}"/>`;
const droplet = (x, y, k = 1, fill = '#a9e2ff') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -9Q7 1 6 5A6 6 0 0 1 -6 5Q-7 1 0 -9Z" fill="${fill}" stroke="#5fa9e2" stroke-width="1.4"/>`;
const rings = (x, y, k = 1, c = '#d9f3ff') => `<g fill="none" stroke="${c}" stroke-width="2.4"><ellipse cx="${x}" cy="${y}" rx="${f1(16 * k)}" ry="${f1(3.6 * k)}"/><ellipse cx="${x}" cy="${y}" rx="${f1(34 * k)}" ry="${f1(7.4 * k)}" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="${f1(54 * k)}" ry="${f1(11.5 * k)}" opacity=".32"/></g>`;
const bowl = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 -30Q-28 0 0 0T30 -30Z" fill="#cfeffc" stroke="#5fa9e2" stroke-width="2.4"/><path d="M-20 -22Q-17 -9 -6 -5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cy="-30" rx="30" ry="6.5" fill="#92d3f8" stroke="#5fa9e2" stroke-width="2.4"/></g>`;
/** Une pierre levée qui chante, avec un peu de mousse. */
const stone = (x, y, w, hh, fill = '#b4b8c6', moss = true) => `<g transform="translate(${x} ${y})"><path d="M${f1(-w * 0.5)} 0Q${f1(-w * 0.62)} ${f1(-hh * 0.6)} ${f1(-w * 0.32)} ${f1(-hh * 0.92)}Q0 ${f1(-hh * 1.08)} ${f1(w * 0.34)} ${f1(-hh * 0.9)}Q${f1(w * 0.6)} ${f1(-hh * 0.5)} ${f1(w * 0.48)} 0Z" fill="${fill}" stroke="#6f7488" stroke-width="2"/><path d="M${f1(-w * 0.26)} ${f1(-hh * 0.16)}Q${f1(-w * 0.34)} ${f1(-hh * 0.5)} ${f1(-w * 0.18)} ${f1(-hh * 0.78)}" fill="none" stroke="#dfe1ea" stroke-width="${f1(w * 0.1)}" stroke-linecap="round"/>${moss ? `<path d="M${f1(-w * 0.4)} ${f1(-hh * 0.86)}Q0 ${f1(-hh * 1.16)} ${f1(w * 0.4)} ${f1(-hh * 0.84)}Q${f1(w * 0.24)} ${f1(-hh * 0.72)} ${f1(w * 0.1)} ${f1(-hh * 0.86)}Q${f1(-w * 0.06)} ${f1(-hh * 0.7)} ${f1(-w * 0.16)} ${f1(-hh * 0.86)}Z" fill="#86c47a" stroke="#4f9152" stroke-width="1.6"/>` : ''}</g>`;
/** Spirale taillée à facettes : le dessin de la coquille. */
const spiral = (cx, cy, r, turns, a0 = 0) => {
  const sides = 8;
  return Array.from({ length: Math.round(turns * sides) + 1 }, (_, i) => { const a = a0 + (i / sides) * 2 * Math.PI; const k = r * (1 - i / (turns * sides + 1.5)); return `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * k)} ${f1(cy + Math.sin(a) * k)}`; }).join('');
};
/** Géode ouverte : une écorce de caillou, des rubans d'agate, et des pointes violettes tournées vers le centre. */
const geodeArt = (cx, cy, r, { teeth = 16, heart = '#4a2f86' } = {}) => {
  const ring = (k, wobble) => `${Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 2 * Math.PI; const q = r * k * (1 + wobble * (0.6 * Math.sin(5 * a + 1) + 0.4 * Math.sin(9 * a))); return `${i ? 'L' : 'M'}${f1(cx + Math.cos(a) * q)} ${f1(cy + Math.sin(a) * q)}`; }).join('')}Z`;
  const tooth = (i) => { const a = (i / teeth) * 2 * Math.PI; const d = Math.PI / teeth; const at = (b, k) => `${f1(cx + Math.cos(b) * r * k)} ${f1(cy + Math.sin(b) * r * k)}`; const tip = at(a, i % 2 ? 0.5 : 0.42); return `<path d="M${at(a - d, 0.76)}L${tip}L${at(a, 0.77)}Z" fill="${i % 2 ? '#e6d5ff' : '#d3b6fb'}"/><path d="M${at(a, 0.77)}L${tip}L${at(a + d, 0.76)}Z" fill="${i % 2 ? '#a783ea' : '#9169d8'}"/>`; };
  return `<path d="${ring(1, 0.035)}" fill="#8f8a9c" stroke="#5f596f" stroke-width="${f1(Math.max(1.5, r * 0.045))}" stroke-linejoin="round"/><path d="${ring(0.88, 0.02)}" fill="#efe9f4"/><path d="${ring(0.83, 0.02)}" fill="#b9cdea"/><path d="${ring(0.79, 0.02)}" fill="#6844ad"/><circle cx="${cx}" cy="${cy}" r="${f1(r * 0.62)}" fill="${heart}"/>${Array.from({ length: teeth }, (_, i) => tooth(i)).join('')}`;
};
/** Le Cœur : un grand cristal entouré de cinq pointes, avec son visage (endormi ou réveillé). */
const heart = (x, y, k, awake) => {
  const c = awake ? ['violet', 'bleu', 'vert', 'corail', 'rose', 'or'] : ['nuit', 'nuit', 'nuit', 'nuit', 'nuit', 'nuit'];
  const face = awake
    ? `<path d="M-15 -78q5 -9 10 0M5 -78q5 -9 10 0" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M-7 -68Q0 -56 7 -68Z" fill="#ff7d96" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
    : `<path d="M-15 -80q5 6 10 0M5 -80q5 6 10 0M-3 -66q3 3 6 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k})">${gem(-44, 0, 26, 84, c[0], -20)}${gem(44, 0, 26, 92, c[1], 19)}${gem(-27, 0, 30, 126, c[2], -10)}${gem(28, 0, 30, 118, c[3], 10)}${gem(0, 0, 58, 168, c[5])}${gem(-38, 2, 18, 38, c[4], -8)}${gem(38, 2, 18, 44, c[4], 9)}${face}<ellipse cx="-19" cy="-68" rx="5" ry="3" fill="#ff8fab" opacity=".6"/><ellipse cx="19" cy="-68" rx="5" ry="3" fill="#ff8fab" opacity=".6"/></g>`;
};
const rays = (x, y, r0, r1, c, n = 14) => `<g stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".55">${Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI + 0.1; const p = (r) => `${f1(x + Math.cos(a) * r)} ${f1(y + Math.sin(a) * r)}`; return `<path d="M${p(r0)}L${p(i % 2 ? r1 : (r0 + r1) / 2)}"/>`; }).join('')}</g>`;
const sparks = (pts, c = '#fff') => pts.map(([x, y, r = 5]) => spark(x, y, r, c)).join('');

/** Une salle de la grotte : fond éclairé au milieu, plafond de stalactites, sol. */
const cave = ({ back, light, roof, floor, teeth = [] }, props, front = '') => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${back}"/><ellipse cx="340" cy="136" rx="290" ry="118" fill="${light}" opacity=".5"/><ellipse cx="340" cy="140" rx="186" ry="96" fill="${light}" opacity=".75"/>${props}<path d="M0 0H680V30Q610 58 540 44T400 36T270 38T130 46T0 34Z" fill="${roof}"/>${teeth.map(([x, w, hh]) => spike(x, 34, w, hh, roof)).join('')}<path d="M0 196Q170 178 340 190T680 186V240H0Z" fill="${floor}"/>${front}</svg>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const perlette = {
  name: 'Perlette', body: '#a5defa',
  // La pointe de la goutte, un peu penchée, comme si elle rêvait.
  extra: '<path d="M24 54Q34 40 46 30Q58 19 60 3Q61 -6 69 -3Q75 0 72 9Q69 20 80 31Q90 41 96 54Q60 78 24 54Z" fill="#a5defa"/><path d="M27 50Q34 40 46 30Q58 19 60 3Q61 -6 69 -3Q75 0 72 9Q69 20 80 31Q88 39 93 50" fill="none" stroke="#6694ab" stroke-width="2.4" stroke-linecap="round"/><path d="M33 58Q38 44 50 35" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" opacity=".8"/><circle cx="31" cy="68" r="3" fill="#fff" opacity=".8"/><path d="M30 96Q60 110 90 96" fill="none" stroke="#d6f3ff" stroke-width="5" stroke-linecap="round" opacity=".9"/>',
  // Des cils de rêveuse, et une petite flaque à la place des pieds.
  front: '<path d="M37 63l-5 -3M36.5 67.5l-5.5 -1M83 63l5 -3M83.5 67.5l5.5 -1" stroke="#3b3355" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="60" cy="110" rx="50" ry="9" fill="#7cc4ee" stroke="#4f97c4" stroke-width="2"/><path d="M28 109Q44 103 60 105M66 113Q82 113 94 108" fill="none" stroke="#e2f6ff" stroke-width="2.6" stroke-linecap="round"/>',
};
const gravillon = {
  name: 'Gravillon', body: '#b3b6c2',
  back: '<path d="M108 98L117 58" stroke="#a5672c" stroke-width="5" stroke-linecap="round"/><circle cx="117" cy="54" r="7" fill="#e8b878" stroke="#a5672c" stroke-width="2"/><g stroke="#6f7488" stroke-width="2.2"><ellipse cx="8" cy="78" rx="11" ry="9.5" fill="#cdb79f"/><ellipse cx="5" cy="94" rx="8.5" ry="7.5" fill="#9aa0b4"/><ellipse cx="111" cy="80" rx="10" ry="9" fill="#9aa0b4"/><ellipse cx="110" cy="95" rx="8.5" ry="7.5" fill="#cdb79f"/></g>',
  extra: '<path d="M17 74Q26 60 22 48M103 70Q94 58 99 46M36 104Q44 96 60 98Q78 99 86 105" fill="none" stroke="#8a8ea0" stroke-width="2.4" stroke-linecap="round"/><path d="M18 66Q18 42 40 34Q54 32 52 40Q46 42 47 50Q38 48 37 57Q28 56 27 66Q22 72 18 66Z" fill="#86c47a" stroke="#4f9152" stroke-width="2" stroke-linejoin="round"/><path d="M28 50q4 -6 9 -5M25 60q1 -4 4 -5" fill="none" stroke="#c9eaa9" stroke-width="2.6" stroke-linecap="round"/>',
  // Trois galets en équilibre sur la tête, et une petite fleur.
  front: '<g stroke="#6f7488" stroke-width="2.2"><ellipse cx="62" cy="27" rx="25" ry="10.5" fill="#cdb79f"/><ellipse cx="59" cy="12" rx="17" ry="8" fill="#9aa0b4"/><ellipse cx="63" cy="1" rx="10" ry="5.5" fill="#e5ddd2"/></g><path d="M47 24Q53 20 60 21M50 10Q54 7 58 7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M38 38Q34 30 30 27" fill="none" stroke="#4f9152" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff" stroke="#d9a9c0" stroke-width="1"><circle cx="30" cy="21" r="3.6"/><circle cx="35" cy="25" r="3.6"/><circle cx="32" cy="31" r="3.6"/><circle cx="25" cy="30" r="3.6"/><circle cx="24" cy="24" r="3.6"/></g><circle cx="29.5" cy="26.5" r="3" fill="#ffcf3f"/>',
};
const pagou = {
  name: 'Pagou', body: '#ff9f7d',
  back: '<g fill="none" stroke="#c4583a" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 92L6 96L-1 108M28 102L14 108L10 117M96 92L114 96L121 108M92 102L106 108L110 117"/></g>',
  // La coquille de cristal l'enveloppe comme un grand capuchon, avec sa spirale taillée à facettes.
  extra: `<path d="M12 70L5 46L17 20L42 2L76 -4L104 8L118 34L116 58L107 72L98 60L78 53H42L22 60Z" fill="#7fd6cf" stroke="#2f8f8a" stroke-width="2.6" stroke-linejoin="round"/><path d="M5 46L17 20L42 2L40 24L22 60L12 70Z" fill="#c9f6ee"/><path d="M42 2L76 -4L70 18L40 24Z" fill="#a9ebe3"/><path d="M104 8L118 34L116 58L107 72L98 60Z" fill="#4fb3b0"/><path d="${spiral(79, 27, 23, 2.1, 2.4)}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/><path d="${spiral(79, 27, 23, 2.1, 2.4)}" fill="none" stroke="#2f8f8a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 70L22 60L42 53H78L98 60L107 72" fill="none" stroke="#2f8f8a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>${spark(30, 25, 7)}${spark(112, 20, 4.5)}`,
  // Deux longues antennes, une grosse pince et une petite.
  front: '<g fill="none" stroke="#c4583a" stroke-width="2.6" stroke-linecap="round"><path d="M50 58Q44 40 26 36"/><path d="M69 58Q74 44 60 34"/></g><g fill="#ff8a63" stroke="#c4583a" stroke-width="2.2" stroke-linejoin="round"><path d="M30 104Q20 112 9 106Q-3 98 1 84Q4 74 14 75Q10 84 15 88Q20 82 25 77Q34 88 30 104Z"/><path d="M92 106Q101 111 108 105Q115 97 111 88Q107 82 102 85Q105 91 101 93Q97 90 94 87Q88 97 92 106Z"/></g>',
};
const violine = {
  name: 'Violine', body: '#ece0ff',
  back: geodeArt(60, 60, 61, { teeth: 18 }),
  extra: `${gem(47, 36, 13, 25, 'violet', -16)}${gem(74, 36, 13, 24, 'rose', 17)}${gem(60, 36, 17, 36, 'violet')}`,
  front: `<path d="M52 101L60 92L68 101L60 111Z" fill="#bd9bf3" stroke="#6844ad" stroke-width="1.8" stroke-linejoin="round"/><path d="M52 101H68M60 92V111" stroke="#6844ad" stroke-width="1.1"/>${spark(103, 22, 6)}${spark(16, 34, 4.5)}`,
};
const olmi = {
  name: 'Olmi', body: '#fbdcd6',
  // Une queue d'anguille, et trois branchies rouges en plumeau de chaque côté.
  back: '<path d="M86 100Q124 108 119 78Q116 62 106 60Q112 74 104 84Q98 90 86 90Z" fill="#fbdcd6" stroke="#9c8985" stroke-width="2.4" stroke-linejoin="round"/><path d="M112 70Q116 86 104 95" fill="none" stroke="#f3b8ae" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke-linecap="round"><g stroke="#e8566a" stroke-width="6"><path d="M28 50Q14 40 8 24M22 58Q6 54 -1 42M20 66Q6 68 -1 62M92 50Q106 40 112 24M98 58Q114 54 121 42"/></g><g stroke="#ff9aa6" stroke-width="2.6"><path d="M14 38l-8 -1M10 30l-7 -4M17 41l3 -11M12 32l5 -8M8 53l-6 4M4 49l-1 -8M10 54l0 -8M9 67l-4 5M8 67l-3 -6M106 38l8 -1M110 30l7 -4M103 41l-3 -11M108 32l-5 -8M112 53l6 4M116 49l1 -8M110 54l0 -8"/></g></g>',
  extra: '<path d="M38 100Q60 108 82 100M42 94Q60 100 78 94" fill="none" stroke="#f3b8ae" stroke-width="2.4" stroke-linecap="round"/><path d="M50 40Q60 36 70 40" fill="none" stroke="#f3b8ae" stroke-width="2.4" stroke-linecap="round"/>',
  // Ses yeux dorment sous la peau : deux petits points pâles, sous un museau tout rond.
  front: '<ellipse cx="44" cy="69" rx="11.5" ry="11" fill="#fbdcd6"/><ellipse cx="76" cy="69" rx="11.5" ry="11" fill="#fbdcd6"/><circle cx="43" cy="69" r="3" fill="#dcaaa2"/><circle cx="77" cy="69" r="3" fill="#dcaaa2"/><path d="M57 75.5v.1M63 75.5v.1" stroke="#b98a83" stroke-width="2.6" stroke-linecap="round"/><g fill="#fbdcd6" stroke="#9c8985" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M22 86Q10 88 7 97M7 97l-6 -1M7 97l-3 5M7 97l3 5" fill="none"/></g>',
};
const lumignon = {
  name: 'Lumignon', body: '#d9a878', wears: 'cristalLampe',
  // Sa queue se relève derrière lui, avec trois anneaux qui brillent dans le noir.
  back: '<circle cx="104" cy="20" r="25" fill="#e4ff7a" opacity=".3"/><circle cx="104" cy="20" r="18" fill="#e4ff7a" opacity=".4"/><path d="M84 100Q124 100 113 62Q108 44 106 32" fill="none" stroke="#7d5434" stroke-width="25" stroke-linecap="round"/><path d="M84 100Q124 100 113 62Q108 44 106 32" fill="none" stroke="#c08a58" stroke-width="20" stroke-linecap="round"/><path d="M99 94l15 9M106 82l19 2M103 68l19 -5" stroke="#7d5434" stroke-width="2.4" stroke-linecap="round"/><path d="M94 50Q91 24 96 12Q104 2 112 12Q119 26 119 45Q107 54 94 50Z" fill="#eaff8f" stroke="#9fb83a" stroke-width="2.4" stroke-linejoin="round"/><path d="M94 36Q106 41 118 33M94 23Q105 28 116 20" fill="none" stroke="#9fb83a" stroke-width="2.2" stroke-linecap="round"/><g fill="none" stroke="#7d5434" stroke-width="3" stroke-linecap="round"><path d="M44 34Q38 20 26 18"/><path d="M64 31Q66 16 78 12"/></g><circle cx="25" cy="18" r="3.8" fill="#7d5434"/><circle cx="79" cy="11" r="3.8" fill="#7d5434"/>',
  extra: '<path d="M27 94Q60 106 93 94M35 102.5Q60 110 85 102.5" fill="none" stroke="#a87443" stroke-width="2.6" stroke-linecap="round"/><path d="M24 89Q60 100 96 89" fill="none" stroke="#f0cda4" stroke-width="3" stroke-linecap="round"/>',
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  bol: icon('<path d="M8 26Q9 57 32 57T56 26Z" fill="#cfeffc" stroke="#3f7fbd" stroke-width="2.6"/><path d="M16 34Q19 47 28 51" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M50 36Q47 47 40 51" fill="none" stroke="#92d3f8" stroke-width="4" stroke-linecap="round"/><ellipse cx="32" cy="26" rx="24" ry="6.5" fill="#92d3f8" stroke="#3f7fbd" stroke-width="2.6"/><path d="M39 21L54 6" stroke="#a5672c" stroke-width="4.5" stroke-linecap="round"/><circle cx="38" cy="22" r="5.5" fill="#f9a3c8" stroke="#ae4a7c" stroke-width="2"/><path d="M8 17Q14 11 21 12M11 9Q17 4 25 6" fill="none" stroke="#ffbf2e" stroke-width="3" stroke-linecap="round"/>'),
  lithophone: icon(`<path d="M4 23L60 27M4 47L60 41" stroke="#b98d5c" stroke-width="4" stroke-linecap="round"/>${[[10, 50], [21.5, 45], [33, 39], [44, 33], [54.5, 27]].map(([x, l], i) => `<rect x="${x - 4.8}" y="${35 - l / 2}" width="9.6" height="${l}" rx="4" fill="${['#9aa0b4', '#b4b8c6', '#a7a3b8', '#bcc0cc', '#a9b4bd'][i]}" stroke="#5d6278" stroke-width="2"/><path d="M${x - 1.8} ${35 - l / 2 + 6}v${l * 0.3}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}<path d="M36 60L58 47" stroke="#a5672c" stroke-width="4" stroke-linecap="round"/><circle cx="35" cy="60" r="4" fill="#e8b878" stroke="#a5672c" stroke-width="1.8"/>`),
  coquille: icon(`<path d="M30 5L48 10L58 26L57 45L48 58H24L26 49L10 41L5 26L14 11Z" fill="#7fd6cf" stroke="#2f8f8a" stroke-width="2.6" stroke-linejoin="round"/><path d="M30 5L14 11L5 26L10 41L20 25Z" fill="#c9f6ee"/><path d="M58 26L57 45L48 58H36L46 40Z" fill="#4fb3b0"/><path d="M26 49L24 58H48L42 48Z" fill="#ffb092" stroke="#2f8f8a" stroke-width="2" stroke-linejoin="round"/><path d="${spiral(31, 28, 18, 2.2, 1.4)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="${spiral(31, 28, 18, 2.2, 1.4)}" fill="none" stroke="#2f8f8a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`),
  geode: icon(`${geodeArt(32, 32, 28.5, { teeth: 12 })}${spark(32, 32, 8)}`),
  diapason: icon('<path d="M21 7V29Q21 40 32 40T43 29V7" fill="none" stroke="#3f7fbd" stroke-width="9.5" stroke-linecap="round"/><path d="M32 40V55" stroke="#3f7fbd" stroke-width="8" stroke-linecap="round"/><path d="M21 7V29Q21 40 32 40T43 29V7" fill="none" stroke="#a9dcf7" stroke-width="5.2" stroke-linecap="round"/><path d="M32 41V55" stroke="#a9dcf7" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="56" r="5" fill="#ffdb70" stroke="#b47a14" stroke-width="2"/><path d="M12 9Q7 16 12 23M5 6Q-1 16 5 26M52 9Q57 16 52 23M59 6Q65 16 59 26" fill="none" stroke="#ff9f5c" stroke-width="2.8" stroke-linecap="round"/>'),
  lampe: icon('<path d="M8 38Q32 19 56 38" fill="none" stroke="#2f4f63" stroke-width="12" stroke-linecap="round"/><path d="M8 38Q32 19 56 38" fill="none" stroke="#5c8fa8" stroke-width="8" stroke-linecap="round"/><path d="M32 9V3M17 14l-4 -5M47 14l4 -5M8 24l-5 -3M56 24l5 -3" stroke="#ffbf2e" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="32" r="17" fill="#ffe08a" stroke="#a8741a" stroke-width="2.6"/><path d="M32 18L43 25V39L32 46L21 39V25Z" fill="#92d3f8" stroke="#3f7fbd" stroke-width="2" stroke-linejoin="round"/><path d="M32 18L21 25V39L28 33V26Z" fill="#e6f8ff"/><path d="M32 46L43 39V25L36 29V37Z" fill="#5fa9e2"/><path d="M13 47Q32 60 51 47" fill="none" stroke="#5c8fa8" stroke-width="5" stroke-linecap="round"/>'),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const DO = 60;
const lyd = (text, tonic = DO) => modeTune('cristalLydien', tonic, text);
const rest = (beats) => Object.assign([], { beats });
const up = (notes, semis = 12) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + semis })), { beats: notes.beats });
const one = (midi, len = 8, beats = len) => Object.assign([{ midi, at: 0, len }], { beats });
const together = (midis, len, beats = len) => Object.assign(midis.map((midi) => ({ midi, at: 0, len })), { beats });
/** Monte ou descend de `k` marches dans la gamme de cristal. */
const LYD = [0, 2, 4, 6, 7, 9, 11];
export function climb(midi, k) {
  const d = LYD.indexOf(midi % 12) + k;
  return 12 * (Math.floor(midi / 12) + Math.floor(d / 7)) + LYD[((d % 7) + 7) % 7];
}
const lifted = (motif, k) => Object.assign(motif.map((n) => ({ ...n, midi: climb(n.midi, k) })), { beats: motif.beats });
/** Le même motif, reparti chaque fois d'une autre marche. */
export const walk = (motif, steps) => join(...steps.map((k) => lifted(motif, k)));

const oneOf = (a) => a[Math.floor(Math.random() * a.length)];
const COLORS = { bol: '#3f9fd8', pierres: '#7f8a4e', pagou: '#2f9d92', geode: '#8a63d2', lac: '#4676c9', coeur: '#d9668f' };

// 1. Les salles : trois gouttes espacées, puis un silence où l'on entend la salle.
const PLOCS = ['5:5 3:5 8:4', '3:5 5:5 6:4', '8:5 6:5 5:4', '5:5 6:5 3:4'].map((t) => lyd(t));
const ROOMS = {
  niche: (p) => ({ pulse: 0.2, parts: [{ instrument: 'goutte', notes: join(p, rest(8)), vel: 0.9 }] }),
  salle: (p) => ({ pulse: 0.2, parts: [{ instrument: 'cristalSalle', notes: join(p, rest(8)), vel: 0.9 }] }),
  voute: (p) => ({ pulse: 0.2, parts: [{ instrument: 'cristalVoute', notes: join(p, rest(12)), vel: 0.9 }] }),
  puits: (p) => ({ pulse: 0.2, echo: 1.7, parts: [{ instrument: 'goutte', notes: join(p, rest(8)), vel: 0.9 }] }),
};
const RAIN = lyd('5:2 3:2 6 5:3 | 4:2 2:2 5 4:3 | 3:2 5:2 8 7 5:2 | 6 4 2 0 1:4');

// 2. La danse des cailloux.
const STONES = lyd('1 3 5 3 4:2 2:2 | 3 5 7 5 6:2 4:2 | 8 7 5 3 4 5 6:2 | 5 4 2 0 1:4');
const STONES_LOW = lyd('1:2 5:2 2:2 6:2 | 3:2 7:2 2:2 6:2 | 1:2 5:2 2:2 6:2 | 5:2 2:2 1:2 1:2', DO - 12);

// 3. Le motif de Pagou : un petit pas chassé.
const HOP = lyd('1:2 3 2:2 5');
const HOP_BASS = (steps) => join(...steps.map((k) => lifted(lyd('1:3 5:3', DO - 12), k)));
const MOTIFS = [
  ['1:2 2 1:3', '1:2 3 1:3', '3:2 2 3:3'], // il finit où il a commencé
  ['3 2 1:4', '5:2 3 1:3', '1 2 3:4', '1:2 3 5:3'], // il monte ou il descend, lui aussi : c'est le piège
  ['1:2 3 2:2 5', '5 4 3:2 1:2', '1 3 2 3 1:2', '3:2 1 2:3'],
].map((list) => list.map((t) => lyd(t)));
const STEPS = { monte: [0, 1, 2, 3], descend: [3, 2, 1, 0], reste: [1, 1, 1, 1] };
const OTHERS = [lyd('5 5 3 3 6:2'), lyd('2:3 7:3'), lyd('6 5 6 5 6 5')];

// 4. L'accord qui pousse.
const grow = (midis, gap = 3, hold = 6) => Object.assign(midis.map((midi, i) => ({ midi, at: i * gap, len: (midis.length - i) * gap + hold })), { beats: midis.length * gap + hold });
const TOWERS = tune('C4 E4 G4 B4 C5:4 | D4 F#4 A4 C5 D5:4 | E4 G4 B4 D5 E5:4 | D4 F#4 A4 C5 D5:4 | C4 E4 G4 B4 E5:4 | C5:8');
const TOWERS_TOP = tune('G5:4 E5:4 | A5:4 F#5:4 | B5:3 A5 G5:4 | F#5:3 G5 A5:4 | G5:2 E5:2 B4:4 | C5:8');

// 5. L'onde.
const E = 64;
const twoTones = (gap, len = 15) => ({ pulse: 0.3, parts: [{ instrument: 'cristal', notes: one(E, len), vel: 0.85 }, { instrument: 'cristal', notes: one(E + gap, len), vel: 0.7 }] });
const LULLABY = lyd('3:3 5 4:4 | 2:3 4 3:4 | 5:3 7 6:4 | 4:2 2:2 1:4');
const shifted = (notes, d) => Object.assign(notes.map((n) => ({ ...n, midi: n.midi + d })), { beats: notes.beats });

// 6. Le thème et ses lumières.
const QUESTION = lyd('1:2 3:2 5:3 4 | 2:2 4:2 5:4');
const ANSWER = lyd('5:3 4 3:2 5:2 | 4:2 2:2 1:4');
/** Lumière bleue : chaque note longue se partage en gouttes, qui tournent autour d'elle. */
export function inDrops(phrase) {
  const last = phrase.at(-1);
  const out = phrase.flatMap((n) => Array.from({ length: n === last ? 2 : n.len }, (_, b) => ({ midi: climb(n.midi, [0, 1, 0, -1][b % 4]), at: n.at + b, len: 1 })));
  out.push({ midi: last.midi, at: last.at + 2, len: last.len - 2 });
  return Object.assign(out, { beats: phrase.beats });
}
const PRISM = lyd('1 3 5 7 5 7 8 7 | 2 4 6 8 5 3 1:2');
const GROUND = lyd('1:8 2:4 1:4', DO - 12);
const GROUND_FIFTH = lyd('5:8 6:4 5:4', DO - 12);
const PEBBLES = lyd('1 - 5 - 1 - 5 - | 2 - 6 - 1 - 1 -', DO - 12);
const COMPOSE = {
  type: 'compose', slots: 2, shape: [0, 1, 0, 1, 0, 1], pulse: 0.2, tonic: DO, preview: 'cristal',
  start: 'Un thème, et trois lumières pour le faire briller !',
  slotNames: [['A', 'la question'], ['B', 'la réponse']],
  ask: 'Choisis une question (A) et une réponse (B) : voilà ton thème ! Lumignon l’éclaire ensuite deux fois autrement.',
  hint: 'La lumière tremble encore… Ta réponse reste en l’air. Touche la case B pour la vider, puis choisis une carte 🏠 qui finit sur Do.',
  praise: 'Regarde ! Toutes les facettes s’allument, l’une après l’autre ! 💎',
  cookLabel: '💡 Éclairer le Cœur', doneLabel: 'C’est mon morceau ! ✨',
  layers: [['cristal', 'Bol de cristal', COLORS.bol], ['goutte', 'Gouttes', '#4f8fe0'], ['lithophone', 'Lithophone', COLORS.pierres], ['geode', 'Géode', COLORS.geode]].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'lueur', name: 'Lueur', color: '#f0b429', notes: QUESTION },
    { id: 'bulle', name: 'Bulle', color: '#5cbdf0', notes: lyd('5 5 6 5 3:2 5:2 | 6:2 4:2 7:4') },
    { id: 'reflet', name: 'Reflet', color: '#b197fc', notes: lyd('8:2 7 5 7:2 5:2 | 4 5 6 4 3:4') },
    { id: 'galet', name: 'Galet', color: '#9aa0b4', home: true, notes: ANSWER },
    { id: 'source', name: 'Source', color: '#4fc3b0', home: true, notes: lyd('3 4 5 6 7:2 5:2 | 4:2 6 7 8:4') },
    { id: 'mousse', name: 'Mousse', color: '#7dbb6a', home: true, notes: lyd('8:2 7 6 5:2 3:2 | 4 3 2 0 1:4') },
  ],
  // Le même thème trois fois : tout simple, puis en gouttes, puis dans toutes les couleurs.
  arrange(phrases, layers) {
    const has = (id) => layers.has(id);
    const facet = (i) => (phrases.length === 6 ? Math.floor(i / 2) : 2);
    const lead = ['cristal', 'geode', 'lithophone', 'goutte'].find(has) || 'cristal';
    const line = (make) => join(...phrases.map((p, i) => make(p, facet(i)) || rest(p.beats)));
    const parts = [
      { instrument: lead, notes: line((p, f) => (f === 2 ? up(p) : p)), vel: 0.72 },
      { instrument: 'cristal', notes: line(() => GROUND), vel: 0.4 },
      { instrument: 'cristal', notes: line((p, f) => f && GROUND_FIFTH), vel: 0.26 },
    ];
    if (has('goutte')) parts.push({ instrument: 'goutte', notes: line((p, f) => (f === 1 ? inDrops(up(p)) : null)), vel: 0.5 });
    if (has('lithophone')) parts.push({ instrument: 'lithophone', notes: line((p, f) => f && PEBBLES), vel: 0.5 }, { instrument: 'lithophone', notes: line((p, f) => (f === 2 ? p : null)), vel: 0.42 });
    if (has('geode')) parts.push({ instrument: 'geode', notes: line((p, f) => (f === 2 ? PRISM : null)), vel: 0.42 });
    return { pulse: 0.2, parts };
  },
};
const ALL_LAYERS = new Set(COMPOSE.layers.map((l) => l.id));
const THEME = [QUESTION, ANSWER];

export default {
  id: 'cristal',
  title: 'La grotte de cristal',
  subtitle: 'Des gouttes qui chantent, une géode timide et un grand cristal endormi',
  color: '#5b63d3',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><path d="M17 44V17L24 4L31 17V44Z"/><path d="M4 44L7 27L13 21L14.5 29V44ZM44 44L41 27L35 21L33.5 29V44Z"/><path d="M39 3Q39.8 8.2 45 9Q39.8 9.8 39 15Q38.2 9.8 33 9Q38.2 8.2 39 3Z"/></g></svg>',
  intro: 'Tout au fond de la grotte vit le Cœur, un cristal géant qui change les sons en lumière. Mais ce soir, il s’est endormi, et tout devient sombre… Dans chaque salle, un habitant garde une de ses facettes. {ami} et toi, vous allez les réveiller en musique !',
  outro: 'Le Cœur est réveillé, et la grotte brille de mille couleurs ! Tu peux rendre visite à ses habitants, et inventer de nouvelles lumières quand tu veux.',
  // Des lames de cristal dans une très grande salle, avec le Fa dièse lumineux du mode lydien.
  music: {
    level: 1.3, mode: 'cristalLydien', tonic: 72, pulse: 0.5, rest: [7, 14], leads: [['cristal', 0.36], ['geode', 0.3]], kinds: ['calme', 'seul', 'duo', 'echo'],
    pad: { kind: 'verre', chords: [[1, 5], [2, 6], [3, 7], [1, 5]], octave: -24, vel: 0.9 },
    ostinato: [{ instrument: 'cristal', vel: 0.14, octave: -12, cell: '1 5 9 10 9 5 9 5' }],
    cells: ['1:2 3:2 5:4', '4 5 8:6', '8 7 5:2 4:4', '5 4 3:2 1:4', '2:2 4:2 6:4', '3 2 1:5', '9:2 8 7 5:4', '5:2 3 2 1:4', '3 5 7:2 6:4'],
    steps: {
      gouttes: { rest: [9, 18], kinds: ['calme', 'echo', 'calme', 'seul'], leads: [['cristal', 0.36]] },
      pierres: { leads: [['lithophone', 0.4, -12], ['cristal', 0.34]], kinds: ['duo', 'berce', 'seul', 'calme'] },
      escalier: { kinds: ['marche', 'berce', 'marche', 'calme'], pulse: 0.42 },
      geode: { leads: [['geode', 0.32], ['cristal', 0.34]], pad: { kind: 'verre', chords: [[1, 5], [1, 3, 5], [2, 4, 6], [1, 3, 5]], octave: -24, vel: 1 } },
      lac: { pulse: 0.62, leads: [['geode', 0.3]], kinds: ['calme', 'seul', 'echo'], pad: { kind: 'orgue', chords: [[1, 5], [2, 6]], octave: -24, vel: 0.8 } },
      coeur: { kinds: ['berce', 'canon', 'duo', 'calme'] },
    },
  },
  bag: 'Les facettes réveillées',
  replayLabel: '🎶 Écouter mon thème et ses lumières',
  reward: { accessory: 'cristalLampe', name: 'Lampe de cristal', text: 'Une lampe d’explorateur, avec un petit éclat de la lumière du Cœur. {ami} peut la porter partout, même en plein jour !' },

  // La grotte en coupe. .map-before : elle dort dans la pénombre ; .map-after : le Cœur éclaire toutes les salles.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#c4e8f7"/>
    <g class="map-after"><circle cx="196" cy="20" r="12" fill="#ffdb70"/><path d="M250 22q8 -11 17 -3q11 -5 14 5h-32ZM470 18q7 -9 14 -3q9 -4 12 5h-27Z" fill="#fff"/></g>
    <path d="M0 36Q90 26 180 38T360 34T540 38T680 32V340H0Z" fill="#8a7bb0"/>
    <path d="M0 36Q90 26 180 38T360 34T540 38T680 32V45Q600 50 520 49T360 46T180 50T0 47Z" fill="#7cc48a"/>
    ${[[24, 34, 1], [140, 34, 0.8], [318, 34, 1], [342, 33, 0.7], [410, 36, 0.9], [560, 36, 1], [640, 33, 0.8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 -26L10 -8H5L12 4H2V9H-2V4H-12L-5 -8H-10Z" fill="#4f9d6c"/>`).join('')}
    <path d="M0 214Q60 202 90 222M210 92Q250 72 300 82T372 74M0 322Q80 316 130 330M300 326Q400 338 500 322M664 60Q640 66 640 84M230 214Q262 224 306 214" fill="none" stroke="#7768a0" stroke-width="5" stroke-linecap="round"/>
    ${gem(18, 268, 9, 20, 'vert', -16)}${gem(28, 270, 8, 15, 'bleu', 12)}${gem(330, 316, 9, 18, 'rose', 10)}${gem(318, 317, 8, 14, 'or', -14)}${gem(656, 96, 8, 17, 'violet', 14)}${gem(212, 128, 8, 16, 'corail', -8)}
    <g fill="none" stroke="#6d5e98" stroke-width="12"><path d="M58 38L78 92" stroke-width="44"/><path d="M96 170L146 226M250 244L286 208M330 196L372 220M442 206L462 150M530 128L574 140" stroke-width="46"/><ellipse cx="92" cy="132" rx="80" ry="54"/><ellipse cx="172" cy="262" rx="112" ry="52"/><ellipse cx="292" cy="158" rx="78" ry="60"/><circle cx="410" cy="252" r="66"/><ellipse cx="470" cy="116" rx="88" ry="50"/><ellipse cx="594" cy="192" rx="76" ry="126"/></g>
    <g fill="none" stroke-width="34"><path d="M58 32L78 92" stroke="#bfe9f8"/><path d="M96 170L146 226" stroke="#d5e0da"/><path d="M250 244L286 208" stroke="#d3e3c6"/><path d="M330 196L372 220" stroke="#c9d6ee"/><path d="M442 206L462 150" stroke="#c0c5ee"/><path d="M530 128L574 140" stroke="#dbcdea"/></g>
    <ellipse cx="92" cy="132" rx="80" ry="54" fill="#bfe9f8"/><ellipse cx="172" cy="262" rx="112" ry="52" fill="#f1dfbf"/><ellipse cx="292" cy="158" rx="78" ry="60" fill="#b9eedd"/><ellipse cx="470" cy="116" rx="88" ry="50" fill="#b3cbf2"/><ellipse cx="594" cy="192" rx="76" ry="126" fill="#ffd9e6"/>
    ${geodeArt(410, 252, 66, { teeth: 18, heart: '#ecdcff' })}
    ${[[62, 14, 26], [116, 16, 34], [138, 10, 20]].map(([x, w, hh]) => spike(x, 84, w, hh, '#8a7bb0')).join('')}${droplet(116, 130, 0.7)}${droplet(138, 118, 0.6)}<path d="M94 174Q112 160 152 162Q160 154 166 148Q158 176 128 181Q106 184 94 174Z" fill="#69b7ea"/>${rings(132, 170, 0.42)}
    ${stone(168, 304, 27, 62, '#a9adbc')}${stone(197, 304, 23, 50, '#bfb3a4')}${stone(222, 303, 19, 38, '#a9adbc')}${stone(243, 300, 15, 27, '#bfb3a4')}
    <path d="M268 214V198H286V182H304V166H322V150H340V134H363Q376 160 360 186Q338 214 300 217Q282 218 268 214Z" fill="#5fc4ae" stroke="#2f8f8a" stroke-width="2.4" stroke-linejoin="round"/><path d="M268 198H286V182H304V166H322V150H340V134H363" fill="none" stroke="#e2fff6" stroke-width="3.5" stroke-linejoin="round"/>${gem(277, 197, 7, 13, 'or')}${gem(295, 181, 7, 13, 'or')}${gem(313, 165, 7, 13, 'or')}${gem(331, 149, 7, 13, 'or')}${gem(350, 133, 9, 18, 'or')}
    <path d="M388 134Q470 122 552 134Q532 164 470 166Q408 164 388 134Z" fill="#5a8fe0"/><path d="M494 143h36M480 152h30M500 160h14" stroke="#cfe4ff" stroke-width="2.6" stroke-linecap="round"/>${gem(506, 137, 16, 42, 'bleu')}${gem(520, 137, 10, 22, 'violet', 12)}
    ${[[446, 10, 18], [470, 13, 26], [528, 10, 16]].map(([x, w, hh]) => spike(x, 70, w, hh, '#8a7bb0')).join('')}
    <path d="M532 262Q594 244 660 258Q640 314 594 318Q552 314 532 262Z" fill="#e9a9c4"/>
    <g class="map-after"><circle cx="608" cy="188" r="92" fill="#fff3c0" opacity=".6"/>${rays(608, 180, 62, 104, '#ffcf4f', 16)}</g>
    <g class="map-before">${heart(608, 284, 1.04, false)}</g><g class="map-after">${heart(608, 284, 1.04, true)}</g>
    <g class="map-after">${gem(30, 150, 8, 20, 'bleu', -14)}${gem(42, 158, 7, 14, 'vert', 10)}${gem(78, 296, 10, 26, 'or', -10)}${gem(92, 302, 8, 17, 'corail', 12)}${gem(232, 190, 8, 20, 'vert', -8)}${gem(398, 102, 8, 18, 'rose', -16)}${sparks([[60, 104, 6], [150, 140, 5], [106, 240, 6], [258, 268, 5], [262, 126, 6], [330, 116, 5], [410, 252, 11], [414, 90, 5], [548, 104, 6], [540, 160, 6], [654, 150, 6], [560, 300, 5], [636, 90, 7]])}${sparks([[584, 80, 6], [26, 122, 5], [500, 88, 5]], '#ffdb70')}</g>
    <rect class="map-before" width="680" height="340" fill="#5a62b8" style="mix-blend-mode:multiply"/>
    <g class="map-before"><path d="M214 9a11 11 0 1 0 9 17a9 9 0 1 1 -9 -17Z" fill="#fff3c4"/>${[[40, 10], [92, 16], [282, 12], [388, 9], [452, 16], [520, 8], [604, 12], [664, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff6cf"/>`).join('')}${sparks([[116, 122, 4], [150, 164, 4], [106, 246, 4], [222, 258, 4], [350, 112, 5], [313, 148, 4], [410, 252, 7], [506, 92, 5], [414, 92, 4], [608, 104, 6], [570, 230, 4], [648, 226, 5]], '#cfe6ff')}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M72 172Q84 206 104 226"/><path d="M152 236Q196 214 226 178"/><path d="M276 176Q300 232 334 250"/><path d="M372 226Q414 196 424 150"/><path d="M462 128Q520 150 538 212"/></g></svg>`,

  steps: [
    {
      id: 'gouttes', name: 'La salle des gouttes', learn: 'la résonance', pos: [9.5, 42], ambience: 'cristalGouttes', color: COLORS.bol,
      scene: cave({ back: '#2c3a80', light: '#4a69b8', roof: '#202a62', floor: '#3b4f9a', teeth: [[60, 40, 84], [150, 34, 44], [212, 30, 78], [292, 28, 40], [340, 40, 62], [392, 26, 36], [470, 32, 70], [560, 38, 52], [630, 44, 92]] },
        `<path d="M340 90L246 216H434Z" fill="#a9dcff" opacity=".22"/>${droplet(340, 118, 1.2)}${droplet(212, 128, 0.9)}${droplet(470, 120, 0.9)}`,
        `<ellipse cx="340" cy="212" rx="196" ry="21" fill="#5cb1e8"/><ellipse cx="340" cy="210" rx="180" ry="16" fill="#7cc7f2"/>${rings(340, 210, 1.5)}${bowl(340, 208, 0.95)}${droplet(340, 160, 0.9)}${spike(18, 240, 60, -76, '#4a5fae')}${spike(664, 240, 66, -90, '#4a5fae')}`),
      who: { creature: perlette, role: 'la goutte rêveuse' },
      story: [
        'Ploc ! Oh, des visiteurs ! Je suis Perlette. Je tombe, je redeviens nuage, je retombe… Ça laisse du temps pour rêver.',
        'D’habitude, ma salle est toute bleue. Mais le Cœur de la grotte s’est endormi, et la lumière baisse de salle en salle.',
        'Pour le réveiller, il faut des sons qui durent. Écoute bien : ici, un seul petit « ploc » remplit toute la salle !',
      ],
      discover: {
        title: 'Les sons qui durent',
        text: 'Un son sec s’arrête tout de suite. Un son qui résonne continue tout seul, comme une balançoire qu’on a poussée. Et dans une grande salle, il rebondit longtemps sur les murs : c’est la réverbération.',
        demos: [
          { label: 'Un son sec', score: { pulse: 0.25, parts: [{ instrument: 'lithophone', notes: join(one(72, 1, 4), one(72, 1, 4)) }] } },
          { label: 'Un son qui dure', score: { pulse: 0.25, parts: [{ instrument: 'cristal', notes: one(72, 14, 18) }] } },
          { label: 'Dans une petite niche', score: ROOMS.niche(PLOCS[0]) },
          { label: 'Sous une voûte immense', score: ROOMS.voute(PLOCS[0]) },
          { label: 'La pluie de Perlette', score: { pulse: 0.3, parts: [{ instrument: 'cristalSalle', notes: join(RAIN, rest(4)), vel: 0.85 }, { instrument: 'cristal', notes: join(lyd('1:8 2:8 3:8 2:4 1:8', DO - 12)), vel: 0.45 }, { instrument: 'cristal', notes: lyd('5:8 6:8 7:8 6:4 5:8', DO - 12), vel: 0.3 }] } },
        ],
        pads: { instrument: 'cristal', midis: [60, 62, 64, 67, 69, 72], text: 'Touche un seul bol, et attends que son chant s’arrête. Ensuite, touche plusieurs bols à la suite : leurs sons s’empilent !' },
        truth: 'Dans certaines grottes décorées il y a plus de dix mille ans, des chercheurs ont mesuré les sons. Les dessins y sont un peu plus nombreux là où la grotte résonne ! Était-ce fait exprès ? On n’en est pas encore sûr.',
        legendTitle: '🌧️ Un récit des Mayas',
        legend: 'Au Mexique, les anciens Mayas racontaient que Chaak, le dieu de la pluie, vivait dans les grottes. Il y gardait l’eau dans des jarres, et le tonnerre était le bruit d’une jarre qui se brise. Des paysans mayas le prient encore aujourd’hui.',
      },
      challenge: {
        type: 'quiz', skill: 'listening', emoji: '💧', goal: 4,
        start: 'Je vais tomber quatre fois. Ferme les yeux, et devine où !',
        ask: 'Où tombe la goutte ?',
        hint: 'Écoute juste après le « ploc » : est-ce que le silence revient vite, ou est-ce que la salle chante encore ?',
        choices: (level) => [
          { id: 'niche', label: 'Une petite niche', sub: 'le son s’arrête vite', color: '#f0a35c' },
          ...(level > 0 ? [{ id: 'salle', label: 'Une salle ronde', sub: 'il reste un peu', color: '#4fc3b0' }] : []),
          { id: 'voute', label: 'Une voûte immense', sub: 'il dure très longtemps', color: '#5c8fe8' },
          ...(level > 1 ? [{ id: 'puits', label: 'Un puits à écho', sub: 'il revient, puis revient', color: '#b197fc' }] : []),
        ],
        compare: (level) => [
          { label: '🐚 Exemple : la niche', score: ROOMS.niche(PLOCS[3]) },
          ...(level > 0 ? [{ label: '⚪ Exemple : la salle ronde', score: ROOMS.salle(PLOCS[3]) }] : []),
          { label: '🌌 Exemple : la voûte', score: ROOMS.voute(PLOCS[3]) },
        ],
        question(level) {
          const answer = oneOf([['niche', 'voute'], ['niche', 'salle', 'voute'], ['niche', 'salle', 'voute', 'puits']][level]);
          return { answer, score: ROOMS[answer](oneOf(PLOCS.slice(0, 3))) };
        },
      },
      win: 'Ploc, ploc, ploc ! Ma salle redevient toute bleue. Tu vois, je ne rêvais pas !',
      souvenir: { id: 'bol', listen: 4, name: 'Le bol de cristal', icon: ICON.bol, text: 'On l’effleure, et il chante longtemps, longtemps…' },
    },
    {
      id: 'pierres', name: 'Les pierres qui chantent', learn: 'le lithophone et la gamme de cristal', pos: [17.5, 77], ambience: 'cristalPierres', color: COLORS.pierres,
      scene: cave({ back: '#3a3560', light: '#6b5f8e', roof: '#2a2549', floor: '#6d6077', teeth: [[44, 50, 60], [130, 34, 84], [226, 36, 40], [454, 36, 46], [548, 34, 88], [640, 50, 58]] },
        `${stone(252, 200, 46, 142, '#a9adbc')}${stone(302, 200, 42, 120, '#bfb3a4')}${stone(348, 200, 37, 98, '#a3a7b8')}${stone(390, 200, 33, 78, '#c3b7a8')}${stone(427, 200, 28, 58, '#a9adbc')}${stone(166, 202, 60, 90, '#7d7a95', false)}${stone(530, 202, 66, 104, '#7d7a95', false)}${sparks([[300, 58, 5], [388, 100, 4], [452, 132, 4], [232, 44, 4]], '#ffe9a6')}`,
        `<path d="M270 226q8 -9 18 -4q9 -5 15 5ZM372 230q6 -7 13 -3q8 -4 12 4Z" fill="#86c47a"/><path d="M322 222L372 214" stroke="#a5672c" stroke-width="5" stroke-linecap="round"/><circle cx="319" cy="222" r="7" fill="#e8b878" stroke="#a5672c" stroke-width="2"/>`),
      who: { creature: gravillon, role: 'le golem de galets' },
      story: [
        'Boum. Boum. Pardon, c’est mon pas. Je m’appelle Gravillon. Oui, je sais : pour un gravillon, je suis un peu grand.',
        'Mes pierres chantent quand on les tape tout doucement. Tong, tang, ting ! Chacune a sa note.',
        'Mais depuis qu’il fait noir, elles sont mélangées, et la mousse les a toutes recouvertes ! Tu m’aides à les ranger ? Avec tes oreilles, s’il te plaît.',
      ],
      discover: {
        title: 'La pierre qui chante',
        text: 'Un lithophone est un instrument en pierre. Une grande pierre a la voix grave, une petite pierre a la voix aiguë. Mes huit pierres forment une gamme un peu magique : à la place du Fa, il y a un Fa♯ (Fa dièse), juste un peu plus haut. C’est le mode lydien, et on dirait qu’il flotte !',
        demos: [
          { label: 'De la plus grande à la plus petite', score: { pulse: 0.26, parts: [{ instrument: 'lithophone', notes: lyd('1:2 3:2 5:2 8:2 10:2 12:4', DO - 12) }] } },
          { label: 'La gamme de Do', score: { pulse: 0.24, parts: [{ instrument: 'lithophone', notes: modeTune('do', DO, '1:2 2:2 3:2 4:4 5:2 6:2 7:2 8:4') }] } },
          { label: 'La gamme de cristal', score: { pulse: 0.24, parts: [{ instrument: 'lithophone', notes: lyd('1:2 2:2 3:2 4:4 5:2 6:2 7:2 8:4') }, { instrument: 'cristal', notes: lyd('1:12 1:8', DO - 12), vel: 0.4 }] } },
          { label: 'La danse des cailloux', score: { pulse: 0.19, parts: [{ instrument: 'lithophone', notes: join(STONES, STONES), vel: 0.8 }, { instrument: 'lithophone', notes: join(STONES_LOW, STONES_LOW), vel: 0.6 }, { instrument: 'goutte', notes: join(rest(32), loop(lyd('- - 8 - - - 9 -'), 24), lyd('- - 9 - 8:4')), vel: 0.55 }] } },
        ],
        pads: { instrument: 'lithophone', midis: [60, 62, 64, 66, 67, 69, 71, 72], text: 'Voici mes huit pierres. Cherche le Fa♯, la quatrième : c’est elle qui fait flotter la gamme !' },
        truth: 'Il y a plus de quatre mille ans, on taillait déjà des pierres pour en faire des lithophones. Et aux États-Unis, dans les grottes de Luray, un drôle d’orgue joue sur 37 vraies stalactites, avec des petits marteaux de caoutchouc !',
        legend: 'En Bretagne, au Guildo, de grosses pierres tintent quand on les frappe. On raconte que le géant Gargantua les avait avalées par mégarde… et qu’il a eu une terrible indigestion !',
      },
      challenge: {
        type: 'cristalPierres', skill: 'listening', instrument: 'lithophone', scale: [60, 62, 64, 66, 67, 69, 71, 72],
        start: 'La plus grave d’abord, la plus aiguë à la fin. Prends ton temps, les pierres ne sont pas pressées !',
        hint: 'Il reste une pierre à la voix plus grave. Réécoute-les toutes, l’une après l’autre.',
        stones: [{ counts: [3, 3, 4], gap: 2 }, { counts: [4, 4, 5], gap: 1 }, { counts: [5, 6, 6], gap: 1 }],
      },
      win: 'Boum, boum, bravo ! Tout est rangé, de la plus grosse voix à la plus petite. Bon, il ne reste plus qu’à ranger… moi.',
      souvenir: { id: 'lithophone', listen: 3, name: 'Le lithophone', icon: ICON.lithophone, text: 'Des pierres bien rangées, et un petit maillet pour les faire rire.' },
    },
    {
      id: 'escalier', name: 'L’escalier de Pagou', learn: 'le motif qui marche', pos: [39.5, 42], ambience: 'cristalRiviere', color: COLORS.pagou,
      scene: cave({ back: '#1f4a63', light: '#3b8a94', roof: '#173a50', floor: '#2b6a78', teeth: [[40, 44, 70], [120, 34, 40], [196, 34, 78], [470, 30, 38], [566, 36, 74], [642, 48, 50]] },
        `<path d="M236 206V180H274V156H312V132H350V108H388V84H470V206Z" fill="#58bfae" stroke="#2f8f8a" stroke-width="2.4" stroke-linejoin="round"/><path d="M236 180H274V156H312V132H350V108H388V84H470" fill="none" stroke="#d9fff4" stroke-width="5" stroke-linejoin="round"/>${[[255, 179], [293, 155], [331, 131], [369, 107], [408, 83]].map(([x, y]) => `${gem(x - 8, y, 9, 20, 'or')}${gem(x + 7, y, 9, 13, 'corail')}`).join('')}<path d="M446 84Q452 130 448 206H470V84Z" fill="#9fdcf4" opacity=".8"/>${sparks([[300, 92, 6], [250, 122, 5], [424, 52, 5]], '#e2fff6')}`,
        `<path d="M0 214Q170 200 340 212T680 206V240H0Z" fill="#4aa9cf"/><path d="M70 226q12 -6 24 0t24 0M290 224q12 -6 24 0t24 0M470 230q12 -6 24 0t24 0" fill="none" stroke="#dff5ff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`),
      who: { creature: pagou, role: 'le bernard-l’ermite' },
      story: [
        'Clic, clac, clic ! Je suis Pagou. J’ai remonté la rivière depuis la mer, et j’ai trouvé ici la plus belle des coquilles.',
        'Un cristal répète toujours le même dessin. Alors moi, je répète toujours la même danse… et je monte d’une marche !',
        'Mais dans le noir, je ne sais plus si je monte ou si je descends. Tu veux bien écouter mes pas ?',
      ],
      discover: {
        title: 'Le motif qui marche',
        text: 'Un motif est une toute petite idée musicale, de quelques notes. Si on le rejoue une note plus haut, puis encore une note plus haut, la musique grimpe comme sur un escalier. Cela s’appelle une marche, ou une séquence.',
        demos: [
          { label: 'Le motif', score: { pulse: 0.24, parts: [{ instrument: 'cristal', notes: HOP, vel: 0.85 }] } },
          { label: 'Il monte l’escalier', score: { pulse: 0.22, parts: [{ instrument: 'cristal', notes: join(walk(HOP, [0, 1, 2, 3]), one(72, 6)), vel: 0.8 }] } },
          { label: 'Il redescend', score: { pulse: 0.22, parts: [{ instrument: 'cristal', notes: join(walk(HOP, [3, 2, 1, 0]), one(60, 6)), vel: 0.8 }] } },
          { label: 'La promenade de Pagou', score: { pulse: 0.2, parts: [
            { instrument: 'geode', notes: join(walk(HOP, [0, 1, 2, 3]), lyd('8:3 7 6 4'), walk(HOP, [3, 2, 1]), lyd('2 0 2 1:3')), vel: 0.72 },
            { instrument: 'cristal', notes: join(HOP_BASS([0, 1, 2, 3, 4, 3, 2, 1]), one(48, 6)), vel: 0.42 },
            { instrument: 'lithophone', notes: loop(tune('- C5 C5 - C5 C5'), 54), vel: 0.3 }] } },
        ],
        pads: { instrument: 'cristal', midis: [60, 62, 64, 66, 67, 69, 71, 72], text: 'Invente un motif de trois notes. Joue-le, puis recommence en partant de la note d’à côté !' },
        truth: 'Un vrai cristal, c’est aussi un motif qui se répète ! Dans un grain de sel, de minuscules atomes sont rangés toujours de la même façon, comme les dessins d’un papier peint.',
        legend: 'On raconte qu’on entend la mer dans les coquillages. C’est joli, mais ce n’est pas elle : la coquille fait résonner les petits bruits qui sont autour de toi !',
      },
      challenge: {
        type: 'quiz', skill: 'listening', emoji: '🐚', goal: 4,
        start: 'Clic, clac ! Écoute mes pas dans l’escalier.',
        ask: 'Que fait le motif de Pagou ?',
        hint: 'Écoute seulement la première note de chaque motif : part-elle plus haut que la fois d’avant, ou plus bas ?',
        choices: (level) => [
          { id: 'monte', label: 'Il monte les marches', color: '#f0b429' },
          { id: 'descend', label: 'Il descend les marches', color: '#5cbdf0' },
          ...(level > 0 ? [{ id: 'reste', label: 'Il reste sur sa marche', color: '#6fbf73' }] : []),
          ...(level > 1 ? [{ id: 'change', label: 'Il change de motif', color: '#b197fc' }] : []),
        ],
        compare: (level) => [
          { label: '↗ Exemple qui monte', score: { pulse: 0.2, parts: [{ instrument: 'cristal', notes: walk(MOTIFS[level][0], STEPS.monte), vel: 0.8 }] } },
          { label: '↘ Exemple qui descend', score: { pulse: 0.2, parts: [{ instrument: 'cristal', notes: walk(MOTIFS[level][0], STEPS.descend), vel: 0.8 }] } },
        ],
        question(level) {
          const answer = oneOf(['monte', 'descend', 'reste', 'change'].slice(0, 2 + level));
          const motif = oneOf(MOTIFS[level]);
          const notes = answer === 'change'
            ? join(motif, lifted(motif, 1), ...oneOf([[OTHERS[0], OTHERS[1]], [OTHERS[2], OTHERS[0]], [OTHERS[1], OTHERS[2]]]))
            : walk(motif, STEPS[answer]);
          return { answer, score: { pulse: [0.24, 0.2, 0.18][level], parts: [{ instrument: oneOf(['cristal', 'geode', 'lithophone']), notes, vel: 0.85 }] } };
        },
      },
      win: 'Clic, clac, hourra ! Je suis arrivé tout en haut, et ma coquille brille comme un sou neuf !',
      souvenir: { id: 'coquille', listen: 3, name: 'La coquille de cristal', icon: ICON.coquille, text: 'Une spirale qui refait toujours le même tour, un peu plus petit.' },
    },
    {
      id: 'geode', name: 'La géode timide', learn: 'l’accord qui pousse', pos: [52.5, 74], ambience: 'cristalGeode', color: COLORS.geode,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#3b2a6b"/><ellipse cx="340" cy="140" rx="300" ry="140" fill="#5c43a0"/><ellipse cx="340" cy="140" rx="190" ry="96" fill="#8a6bd0"/><ellipse cx="340" cy="140" rx="112" ry="62" fill="#c3a8f2"/>${[[24, 40, 30, 96, 118], [90, 6, 32, 104, 150], [176, -8, 32, 92, 166], [258, -10, 30, 82, 176], [340, -12, 36, 92, 180], [424, -10, 30, 80, 186], [506, -8, 32, 94, 195], [592, 4, 34, 104, 212], [660, 44, 30, 96, 240]].map(([x, y, w, hh, a], i) => gem(x, y, w, hh, ['violet', 'rose', 'violet', 'bleu'][i % 4], a)).join('')}${[[18, 236, 40, 110, 24], [84, 240, 36, 82, 10], [240, 226, 24, 46, -8], [276, 224, 28, 66, 4], [318, 222, 32, 92, -6], [360, 222, 34, 104, 5], [402, 224, 28, 62, -4], [438, 226, 24, 44, 9], [600, 240, 36, 84, -10], [664, 236, 42, 112, -22]].map(([x, y, w, hh, a], i) => gem(x, y, w, hh, ['violet', 'rose', 'bleu', 'violet', 'rose'][i % 5], a)).join('')}<path d="M0 214Q170 202 340 212T680 208V240H0Z" fill="#54407f"/>${sparks([[300, 96, 7], [392, 84, 9], [250, 116, 5], [446, 122, 6], [338, 100, 5]])}</svg>`,
      who: { creature: violine, role: 'la géode timide' },
      story: [
        'Oh… bonjour. Fermée, j’ai l’air d’un caillou tout gris. Mais quand on me parle doucement, je m’ouvre un peu.',
        'Je suis Violine. Dans une vraie grotte, on vient avec un adulte, et on regarde les cristaux sans les toucher : il leur faut si longtemps pour pousser !',
        'Ici, c’est différent : mes cristaux poussent en musique, une note après l’autre. Tu veux en faire grandir un avec moi ?',
      ],
      discover: {
        title: 'L’accord qui pousse',
        text: 'Pose une note, saute la suivante, pose celle d’après : Do, Mi, Sol. C’est un accord parfait ! Sur la portée, ses notes s’empilent bien droit, comme les étages d’une tour. Ajoute encore un étage, le Si, et l’accord se met à briller.',
        demos: [
          { label: 'Une seule note', score: { pulse: 0.25, parts: [{ instrument: 'geode', notes: one(60, 6, 8), vel: 0.8 }] } },
          { label: 'Do, Mi, Sol : l’accord parfait', score: { pulse: 0.25, parts: [{ instrument: 'geode', notes: join(tune('C4:2 E4:2 G4:2'), together([60, 64, 67], 8)), vel: 0.62 }] } },
          { label: 'Avec Si, il brille', score: { pulse: 0.25, parts: [{ instrument: 'geode', notes: join(tune('C4:2 E4:2 G4:2 B4:2'), together([60, 64, 67, 71], 8)), vel: 0.56 }] } },
          { label: 'Le cristal grandit', score: { pulse: 0.25, parts: [{ instrument: 'cristal', notes: grow([48, 55, 60, 64, 67, 71, 74, 78], 3, 8), vel: 0.42 }] } },
          { label: 'La forêt de cristal', score: { pulse: 0.21, parts: [{ instrument: 'geode', notes: TOWERS, vel: 0.5 }, { instrument: 'cristal', notes: TOWERS_TOP, vel: 0.5 }, { instrument: 'cristal', notes: tune('C3:8 D3:8 E3:8 D3:8 C3:8 C3:8'), vel: 0.4 }] } },
        ],
        truth: 'Au Mexique, dans la grotte de Naica, des cristaux de gypse mesurent jusqu’à 11 mètres, presque la longueur d’un autobus ! Ils ont poussé dans l’eau chaude pendant des centaines de milliers d’années.',
        legend: 'Dans l’Antiquité, des savants croyaient que le cristal de roche était de la glace, durcie par un froid terrible. En grec ancien, « krystallos » voulait d’ailleurs dire « glace » !',
      },
      challenge: {
        type: 'cristalPousse', skill: 'chords', instrument: 'geode', midis: [60, 62, 64, 65, 67, 69, 71, 72],
        start: 'Une note, on saute, une note… Doucement, il pousse !',
        hint: 'Trop loin ! Il manque un étage entre les deux. Saute une seule note.',
        rounds: [
          [{ root: 60, size: 3 }, { root: 65, size: 3 }, { root: 62, size: 3 }],
          [{ root: 64, size: 3 }, { root: 60, size: 4 }, { root: 69, size: 3, down: true }, { root: 62, size: 4 }],
          [{ root: 62, size: 4 }, { root: 71, size: 4, down: true }, { root: 65, size: 3 }, { root: 72, size: 4, down: true }],
        ],
      },
      win: 'Regarde… je me suis ouverte en grand ! Je ne savais pas que j’étais aussi violette.',
      souvenir: { id: 'geode', listen: 4, name: 'La petite géode', icon: ICON.geode, text: 'Grise dehors, étincelante dedans. Comme quoi, il faut écouter les cailloux.' },
    },
    {
      id: 'lac', name: 'Le lac sans vagues', learn: 'les sons qui ondulent', pos: [65.5, 35], ambience: 'cristalLac', color: COLORS.lac,
      scene: cave({ back: '#1f2c5f', light: '#36539a', roof: '#172149', floor: '#2a4486', teeth: [[36, 46, 56], [112, 30, 90], [190, 34, 44], [262, 24, 66], [420, 26, 58], [500, 34, 46], [580, 32, 86], [650, 44, 52]] },
        `${sparks([[150, 62, 4], [226, 84, 3], [300, 60, 3], [384, 70, 4], [462, 90, 3], [540, 70, 4]], '#bfe0ff')}<circle cx="340" cy="128" r="62" fill="#a9dcff" opacity=".25"/>`,
        `<path d="M0 190Q170 178 340 184T680 180V240H0Z" fill="#3f7fcb"/><path d="M296 186Q318 172 340 174T386 187Q340 196 296 186Z" fill="#7b7f9c" stroke="#565a78" stroke-width="2"/>${gem(322, 182, 18, 52, 'violet', -11)}${gem(359, 182, 17, 46, 'rose', 12)}${gem(340, 184, 30, 104, 'bleu')}<g transform="translate(0 377) scale(1 -1)" opacity=".28">${gem(340, 184, 30, 50, 'bleu')}</g><g fill="none" stroke="#cfe6ff" stroke-width="2.6" opacity=".75"><path d="M268 200Q340 216 412 200"/><path d="M226 206Q340 234 454 206" opacity=".7"/><path d="M180 212Q340 252 500 212" opacity=".45"/></g>`),
      who: { creature: olmi, role: 'le protée à l’oreille fine' },
      story: [
        'Chut… tu entends ? Moi, je ne vois rien du tout : dans le noir, à quoi bon ? Alors j’écoute. Je suis Olmi, un protée.',
        'Ce cristal attend sa note. Chante-lui presque la bonne, et les deux sons se bousculent : ça ondule, wou, wou, wou !',
        'Trouve la note exacte, et l’onde s’arrête. Le lac devient lisse… et le cristal s’allume. Enfin, c’est ce qu’on m’a dit !',
      ],
      discover: {
        title: 'Les battements',
        text: 'Quand deux sons sont presque pareils, ils s’aident, puis se gênent, puis s’aident encore : le son ondule. Ce sont des battements. Plus les deux sons se rapprochent, plus l’onde ralentit. Quand ils sont tout à fait pareils, elle disparaît !',
        demos: [
          { label: 'Presque pareils : ça ondule vite', score: twoTones(0.3) },
          { label: 'Plus proches : ça ralentit', score: twoTones(0.08) },
          { label: 'Pareils : l’onde s’arrête', score: twoTones(0) },
          { label: 'Le cristal répond', score: { pulse: 0.3, parts: [{ instrument: 'flute', notes: tune('C4:3 -:2 D4:3 -:2 E4:3 -:9'), vel: 0.8 }, { instrument: 'cristal', notes: join(rest(11), one(64, 11)), vel: 0.5 }, { instrument: 'geode', notes: join(rest(13), one(76, 8, 9)), vel: 0.22 }] } },
          { label: 'La berceuse du lac', score: { pulse: 0.3, parts: [{ instrument: 'cristal', notes: join(LULLABY, rest(3)), vel: 0.55 }, { instrument: 'cristal', notes: join(shifted(LULLABY, 0.07), rest(3)), vel: 0.45 }, { instrument: 'cristal', notes: lyd('1:8 2:4 1:4 3:4 2:4 2:4 1:7', DO - 12), vel: 0.42 }] } },
        ],
        truth: 'Pour accorder un piano, on écoute ces ondulations, et on règle la corde jusqu’à ce qu’elles disparaissent. Et dans une montre à quartz, un minuscule cristal vibre 32 768 fois par seconde pour compter le temps !',
        legend: 'Autrefois, en Slovénie, les inondations faisaient parfois sortir des protées de leur grotte. Les gens croyaient voir des bébés dragons ! Le vrai protée est aveugle, mais il sent et il entend très bien.',
      },
      challenge: {
        type: 'cristalAccorder', skill: 'listening',
        start: 'Doucement… Laisse l’eau se calmer.',
        hint: 'L’onde s’agite ! Reviens un peu, et cherche de l’autre côté.',
        // span : écart, en hertz, d'un bout à l'autre du curseur ; zone : ce qui suffit pour réussir ; blind : à l'oreille seule.
        rounds: [
          [{ midi: 64, span: 13, zone: 1 }, { midi: 67, span: 13, zone: 1 }, { midi: 62, span: 13, zone: 0.9 }],
          [{ midi: 64, span: 15, zone: 0.7 }, { midi: 69, span: 15, zone: 0.7 }, { midi: 66, span: 15, zone: 0.7, blind: true }],
          [{ midi: 67, span: 18, zone: 0.55 }, { midi: 62, span: 18, zone: 0.55, blind: true }, { midi: 71, span: 18, zone: 0.55, blind: true }],
        ],
      },
      win: 'Plus une seule vague… C’est si beau que j’ai presque cru le voir !',
      souvenir: { id: 'diapason', listen: 4, name: 'Le diapason d’Olmi', icon: ICON.diapason, text: 'Une petite fourche qui donne toujours la même note : parfait pour s’accorder.' },
    },
    {
      id: 'coeur', name: 'Le Cœur de la grotte', learn: 'le thème et ses variations', pos: [80, 72], ambience: 'cristalCoeur', color: COLORS.coeur,
      scene: cave({ back: '#4a2f6e', light: '#a75f9c', roof: '#35204f', floor: '#7d4a80', teeth: [[44, 48, 66], [124, 34, 42], [198, 32, 72], [262, 26, 34], [424, 28, 38], [488, 34, 76], [566, 34, 44], [644, 50, 70]] },
        `<circle cx="340" cy="126" r="116" fill="#ffd0a8" opacity=".35"/><circle cx="340" cy="126" r="82" fill="#ffe3b0" opacity=".5"/>${rays(340, 128, 96, 150, '#ffe3a0', 18)}`,
        `<g transform="translate(0 -4)">${heart(340, 218, 1.06, true).replace(/<path d="M-15 -78.*?stroke-linejoin="round"\/>/, `<path d="M-15 -80q5 6 10 0M5 -80q5 6 10 0M-4 -67q4 4 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`)}</g><path d="M262 224Q340 208 418 224Q340 238 262 224Z" fill="#96608f"/>${sparks([[262, 74, 7], [424, 88, 8], [240, 132, 5], [446, 146, 5]])}${gem(38, 226, 20, 56, 'bleu', -12)}${gem(64, 230, 16, 34, 'vert', 10)}${gem(640, 226, 20, 60, 'or', 12)}${gem(612, 230, 16, 34, 'rose', -10)}`),
      who: { creature: lumignon, role: 'le ver luisant' },
      story: [
        'Par ici, suivez la lumière ! Je suis Lumignon, le gardien du Cœur. Enfin… son veilleur de nuit. Enfin… sa petite lampe.',
        'Vous avez réveillé cinq facettes ! Regardez le Cœur : si je l’éclaire en bleu, en rose ou en doré, c’est toujours le même cristal, et pourtant il change.',
        'La musique sait faire ça aussi. Choisis un thème, et nous l’éclairerons de trois façons. Je crois que le Cœur n’attend que toi !',
      ],
      discover: {
        title: 'Thème et variations',
        text: 'Un thème est une mélodie facile à retenir. Une variation, c’est le même thème sous une autre lumière : avec plus de petites notes, d’autres instruments, un accompagnement tout neuf… Écoute bien : le thème est toujours là, à l’intérieur !',
        demos: [
          { label: 'Le thème', score: { pulse: 0.2, parts: [{ instrument: 'cristal', notes: join(...THEME), vel: 0.75 }, { instrument: 'cristal', notes: join(GROUND, GROUND), vel: 0.4 }] } },
          { label: 'En gouttes', score: { pulse: 0.2, parts: [{ instrument: 'goutte', notes: join(...THEME.map((p) => inDrops(up(p)))), vel: 0.75 }, { instrument: 'cristal', notes: join(...THEME), vel: 0.45 }, { instrument: 'cristal', notes: join(GROUND, GROUND), vel: 0.4 }] } },
          { label: 'En mille couleurs', score: COMPOSE.arrange(THEME, ALL_LAYERS) },
          { label: 'Thème et variations', score: COMPOSE.arrange([...THEME, ...THEME, ...THEME], ALL_LAYERS) },
        ],
        truth: 'Mozart a écrit douze variations sur une chanson française, « Ah ! vous dirai-je, maman ». Tu connais sûrement cet air : c’est aussi celui de « Twinkle, Twinkle, Little Star » !',
        legend: 'On raconte que Bach a écrit ses trente « Variations Goldberg » pour un comte qui n’arrivait pas à dormir. C’est une belle histoire, mais les historiens n’en sont pas sûrs du tout.',
      },
      challenge: COMPOSE,
      win: 'Il s’allume ! Le Cœur s’allume ! Toute la grotte chante avec toi ! Tiens, prends ma lampe : moi, j’ai déjà ma lumière.',
      souvenir: { id: 'lampe', listen: 3, name: 'La lampe de Lumignon', icon: ICON.lampe, text: 'Pour éclairer les choses autrement, et les redécouvrir.' },
    },
  ],
};
