// Aventure « Le nuage qui écoutait » : là-haut, dans l'Himalaya, un nuage s'est posé sur un monastère et ne veut plus
// partir. Il est arrivé au milieu d'un morceau, et il est très bien élevé : il attend la fin. Personnages, dessins et
// mélodies sont inventés pour l'appli ; aucune prière ni cérémonie n'est rejouée. Les faits et leurs sources sont dans
// docs/aventures/tibet.md.
import { CURVES, TASHI, TINGSHA, cloud, curvePath, rammer, sung, trumpet } from './kits/tibet.js';
import { tune, modeTune, hits, join } from './score.js';

const INK = '#3b3355';
const RE = 62;

// ---------- Petits dessins ----------
/** Un sommet enneigé : le pied au milieu en (x, y), une face au soleil et une face à l'ombre. */
const peak = (x, y, w, hh, c = '#93a5cf', shade = '#7b8dbd', snow = '#fff') => `<path d="M${x - w} ${y}L${x - w * 0.45} ${y - hh * 0.5}L${x - w * 0.3} ${y - hh * 0.62}L${x} ${y - hh}L${x + w * 0.27} ${y - hh * 0.64}L${x + w * 0.5} ${y - hh * 0.48}L${x + w} ${y}Z" fill="${c}"/><path d="M${x} ${y - hh}L${x + w * 0.27} ${y - hh * 0.64}L${x + w * 0.5} ${y - hh * 0.48}L${x + w} ${y}H${x + w * 0.16}L${x + w * 0.04} ${y - hh * 0.36}L${x + w * 0.12} ${y - hh * 0.62}Z" fill="${shade}"/><path d="M${x} ${y - hh}L${x + w * 0.27} ${y - hh * 0.64}L${x + w * 0.21} ${y - hh * 0.55}L${x + w * 0.12} ${y - hh * 0.61}L${x + w * 0.05} ${y - hh * 0.47}L${x - w * 0.05} ${y - hh * 0.6}L${x - w * 0.15} ${y - hh * 0.5}L${x - w * 0.24} ${y - hh * 0.57}L${x - w * 0.3} ${y - hh * 0.62}Z" fill="${snow}"/><path d="M${x} ${y - hh}L${x + w * 0.27} ${y - hh * 0.64}L${x + w * 0.21} ${y - hh * 0.55}L${x + w * 0.12} ${y - hh * 0.61}Z" fill="#c9d6ef" opacity=".8"/>`;
const FLAGS = ['#4f8fe0', '#ffffff', '#e2574c', '#56b06a', '#ffcc3d'];
/** Une corde de drapeaux de prière, toujours dans l'ordre : bleu, blanc, rouge, vert, jaune. */
const flags = ([x0, y0], [x1, y1], drop, n, size = 15, stroke = '#8a7a9a') => {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * drop * t * (1 - t)];
  return `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + drop * 2} ${x1} ${y1}" fill="none" stroke="${stroke}" stroke-width="1.8"/>${Array.from({ length: n }, (_, i) => {
    const [x, y] = at((i + 0.7) / (n + 0.4));
    const [X] = at((i + 0.7) / (n + 0.4) + 0.01);
    const sway = i % 3 - 1;
    const w = size * 0.92 * Math.sign(X - x || 1);
    const h1 = size * 1.05;
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${w.toFixed(1)} ${(((y1 - y0) / Math.abs(x1 - x0)) * size * 0.9 + (0.5 - (i + 0.7) / (n + 0.4)) * drop * 0.12).toFixed(1)}q${(sway * 2 + 1).toFixed(1)} ${(h1 * 0.5).toFixed(1)} ${sway} ${h1.toFixed(1)}q${(-w * 0.5).toFixed(1)} ${2 + sway} ${(-w).toFixed(1)} 0Z" fill="${FLAGS[i % 5]}" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/><path d="M${(x + w * 0.28).toFixed(1)} ${(y + h1 * 0.4).toFixed(1)}h${(w * 0.44).toFixed(1)}M${(x + w * 0.28).toFixed(1)} ${(y + h1 * 0.66).toFixed(1)}h${(w * 0.44).toFixed(1)}" stroke="${INK}" stroke-width=".9" opacity=".35"/>`;
  }).join('')}`;
};
const pane = (x, y, w = 9, hh = 13) => `<path d="M${x - w / 2 - 1.6} ${y}L${x - w / 2 + 0.6} ${y - hh}H${x + w / 2 - 0.6}L${x + w / 2 + 1.6} ${y}Z" fill="#4a3346"/><path d="M${x - w / 2 - 2} ${y - hh}H${x + w / 2 + 2}" stroke="#c98a3c" stroke-width="2.6"/><path d="M${x} ${y - 1}V${y - hh + 1}" stroke="#8c6a7a" stroke-width="1.2"/>`;
/** Un bandeau de branches rouge sombre, tout en haut des murs. */
const frieze = (x0, x1, y, hh = 9) => `<path d="M${x0} ${y}H${x1}V${y + hh}H${x0}Z" fill="#8f3140"/><path d="M${x0 - 2} ${y}H${x1 + 2}M${x0} ${y + hh}H${x1}" stroke="#fffaf0" stroke-width="2.4"/><path d="M${x0 + 5} ${y + hh / 2}H${x1 - 4}" stroke="#ffcf5e" stroke-width="3" stroke-dasharray="0 11" stroke-linecap="round"/>`;
const goldRoof = (x, y, w) => `<path d="M${x - w} ${y}Q${x - w * 0.72} ${y - 3} ${x - w * 0.5} ${y - 14}H${x + w * 0.5}Q${x + w * 0.72} ${y - 3} ${x + w} ${y}Q${x} ${y - 5} ${x - w} ${y}Z" fill="#ffc83d" stroke="#b9791c" stroke-width="1.8" stroke-linejoin="round"/><path d="M${x} ${y - 14}V${y - 25}M${x - w * 0.42} ${y - 14}V${y - 20}M${x + w * 0.42} ${y - 14}V${y - 20}" stroke="#b9791c" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="${y - 26}" r="3" fill="#ffe08a" stroke="#b9791c" stroke-width="1.2"/>`;
/** Le monastère : des murs blancs qui s'étagent dans la pente, une grande salle rouge et un toit doré. */
const monastery = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g fill="#fffaf0" stroke="#c9b6a8" stroke-width="1.6" stroke-linejoin="round"><path d="M-112 4L-107 -40H-52V4ZM52 4V-46H104L109 4Z"/><path d="M-66 4L-59 -72H59L66 4Z"/><path d="M-94 -40L-91 -62H-59V-40Z"/></g><path d="M-36 -72L-33 -108H33L36 -72Z" fill="#b2434f" stroke="#7c2836" stroke-width="1.6" stroke-linejoin="round"/>${frieze(-107, -57, -40)}${frieze(57, 104, -46)}${frieze(-59, 59, -72, 10)}${frieze(-33, 33, -108, 9)}${goldRoof(0, -108, 40)}${[-96, -78].map((a) => pane(a, -14)).join('')}${[72, 91].map((a) => pane(a, -16)).join('')}${[-44, -26, 26, 44].map((a) => pane(a, -40)).join('')}${[-46, 46].map((a) => pane(a, -14)).join('')}${[-20, 0, 20].map((a) => pane(a, -80, 9, 12)).join('')}<path d="M-13 4L-11 -26H11L13 4Z" fill="#b2434f" stroke="#7c2836" stroke-width="1.6"/><path d="M0 4V-26" stroke="#7c2836" stroke-width="1.4"/><path d="M-17 -27H17" stroke="#ffc83d" stroke-width="4"/><circle cx="-4" cy="-9" r="1.8" fill="#ffc83d"/><circle cx="4" cy="-9" r="1.8" fill="#ffc83d"/></g>`;
/** Une meule de foin bien rangée. */
const hay = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 2Q-46 -22 -30 -40Q-14 -60 0 -62Q16 -59 30 -40Q46 -20 40 2Q0 9 -40 2Z" fill="#e2b553" stroke="#a87a28" stroke-width="2.2" stroke-linejoin="round"/><path d="M-26 -2Q-26 -26 -8 -50M-10 0Q-10 -28 0 -52M8 0Q10 -26 4 -50M26 -2Q24 -24 12 -46M-34 -16Q-20 -22 -8 -20M12 -18Q26 -20 36 -14" fill="none" stroke="#c4933a" stroke-width="2" stroke-linecap="round"/><path d="M-6 -60L-12 -72M0 -61L2 -76M6 -59L14 -70" stroke="#a87a28" stroke-width="2" stroke-linecap="round"/><g fill="#ff9fb8" stroke="#c9607f" stroke-width="1"><circle cx="-17" cy="-28" r="3.4"/><circle cx="20" cy="-32" r="3"/></g></g>`;
/** Une page de papier d'herbe, avec sa courbe ; bitten : quelqu'un a croqué un coin. */
const page = (x, y, id, { w = 74, turn = 0, bitten = false, c = '#9b3f52' } = {}) => {
  const hh = w * 0.68;
  const curve = curvePath(CURVES[id].points, 0, bitten ? 0.6 : 1, (t) => -w / 2 + 9 + t * (w - 18), (s) => hh - 9 - (s / 14) * (hh - 18));
  const edge = bitten ? `H${w * 0.24}q-3 5 3 8q-7 3 -2 9q-6 4 0 9q-5 5 1 9q-4 4 1 ${hh - 35}` : `H${w / 2}V${hh}`;
  return `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M${-w / 2} 0${edge}H${-w / 2}Z" fill="#fff3d6" stroke="#cf9f5f" stroke-width="2" stroke-linejoin="round"/><path d="${curve}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
};
/** Dranyen, posé debout, la base en (0, 0) : tête de cheval, six chevilles, six cordes deux par deux, caisse tendue de peau. */
const DRANYEN = '<path d="M-5 -58L-4 -126H4L5 -58Z" fill="#a5472f" stroke="#5b2417" stroke-width="2"/><path d="M-5 -124Q-8 -134 -4 -142Q-2 -153 9 -157L8 -151Q19 -150 25 -141Q26 -136 20 -135Q12 -138 9 -131Q7 -126 5 -124Z" fill="#56b06a" stroke="#2f6b40" stroke-width="2" stroke-linejoin="round"/><path d="M-5 -140Q-13 -144 -9 -152Q-4 -153 -2 -148M-6 -131Q-14 -134 -11 -142" fill="#ffcc3d" stroke="#b9791c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="10" cy="-145" r="1.7" fill="#3b3355"/><path d="M-4 -119H-14M-4 -111H-14M-4 -103H-14M4 -119H14M4 -111H14M4 -103H14" stroke="#5b2417" stroke-width="3" stroke-linecap="round"/><g fill="#fff3dc" stroke="#5b2417" stroke-width="1.2"><circle cx="-15" cy="-119" r="2.9"/><circle cx="-15" cy="-111" r="2.9"/><circle cx="-15" cy="-103" r="2.9"/><circle cx="15" cy="-119" r="2.9"/><circle cx="15" cy="-111" r="2.9"/><circle cx="15" cy="-103" r="2.9"/></g><path d="M-7 -60Q-22 -58 -20 -47Q-16 -42 -21 -36Q-31 -28 -29 -16Q-26 1 0 1Q26 1 29 -16Q31 -28 21 -36Q16 -42 20 -47Q22 -58 7 -60Z" fill="#b5573a" stroke="#5b2417" stroke-width="2.4" stroke-linejoin="round"/><path d="M-18 -31Q-25 -25 -23 -15Q-20 -4 0 -4Q20 -4 23 -15Q25 -25 18 -31Q0 -37 -18 -31Z" fill="#fff0d2" stroke="#5b2417" stroke-width="1.6"/><g fill="none" stroke="#ffcc3d" stroke-width="1.8"><circle cx="-10" cy="-49" r="3.4"/><circle cx="10" cy="-49" r="3.4"/></g><path d="M-12 -14H12L10 -10H-10Z" fill="#7a3a22" stroke="#5b2417" stroke-width="1.2"/><g stroke="#8d6f5c" stroke-width=".9"><path d="M-3.4 -122L-8 -13M-2.4 -122L-6 -13M-.5 -122L-1 -13M.5 -122L1 -13M2.4 -122L6 -13M3.4 -122L8 -13"/></g>';
const put = (art, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
const mist = (y, o = 0.6, c = '#fff') => `<path d="M0 ${y}Q60 ${y - 20} 130 ${y - 6}T270 ${y - 8}T420 ${y - 4}T560 ${y - 12}T680 ${y - 2}V${y + 30}Q560 ${y + 18} 420 ${y + 30}T180 ${y + 26}T0 ${y + 32}Z" fill="${c}" opacity="${o}"/>`;
const grass = (pts, c = '#6f9a5a') => `<path d="${pts.map(([x, y]) => `M${x} ${y}l-4 -9M${x} ${y}l0 -11M${x} ${y}l5 -8`).join('')}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
const stone = (x, y, s = 1) => `<path d="M${x - 16 * s} ${y}Q${x - 18 * s} ${y - 10 * s} ${x - 7 * s} ${y - 13 * s}Q${x + 6 * s} ${y - 17 * s} ${x + 14 * s} ${y - 9 * s}Q${x + 20 * s} ${y - 3 * s} ${x + 16 * s} ${y}Z" fill="#b3b7c9" stroke="#7f849c" stroke-width="1.8" stroke-linejoin="round"/>`;
/** Décor d'extérieur : ciel, sommets, brume, puis le sol et ce qu'on y pose. */
const scene = (sky, low, back, ground, edge, props) => `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="${sky}"/><path d="M0 96Q170 74 340 96T680 90V240H0Z" fill="${low}"/>${back}<path d="M0 196Q150 178 330 194T680 186V240H0Z" fill="${ground}"/><path d="M0 196Q150 178 330 194T680 186" fill="none" stroke="${edge}" stroke-width="4"/>${props}</svg>`;
const wildGoose = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 -7Q-8 -9 0 0Q8 -9 17 -7Q8 -2 3 5H-3Q-8 -2 -17 -7Z" fill="#6d7696"/><path d="M0 1L9 -3" stroke="#6d7696" stroke-width="2.6" stroke-linecap="round"/></g>`;

// ---------- Personnages (même dessin que les compagnons, voir creatureSVG) ----------
const flip = (inner) => `<g transform="translate(120 0) scale(-1 1)">${inner}</g>`;
const both = (inner) => inner + flip(inner);
const pema = {
  name: 'Pema', body: '#d8c0a0', belly: '#fbf1e2', whiskers: true,
  back: both('<ellipse cx="25" cy="41" rx="15.5" ry="17" transform="rotate(-24 25 41)" fill="#cdb18c" stroke="#8a6f52" stroke-width="2.4"/><ellipse cx="26" cy="43" rx="9.6" ry="11" transform="rotate(-24 26 43)" fill="#8d7063"/><path d="M12.5 36Q16 26 26 25" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/>'),
  extra: '<path d="M42 59Q33 58 31 66M78 59Q87 58 89 66" fill="none" stroke="#fbf1e2" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="82" rx="17" ry="10" fill="#fbf1e2"/>',
  front: '<path d="M55.5 73.5Q60 70.5 64.5 73.5Q63 77.5 60 78Q57 77.5 55.5 73.5Z" fill="#6b4436"/><g fill="none" stroke-linecap="round"><path d="M23 82L96 90M20 88L98 83M24 94L95 95M22 85L12 78M22 89L9 89M26 94L14 100M95 90L108 95M97 84L110 79M95 94L106 102" stroke="#a87a28" stroke-width="4.6"/><path d="M23 82L96 90M20 88L98 83M24 94L95 95M22 85L12 78M22 89L9 89M26 94L14 100M95 90L108 95M97 84L110 79M95 94L106 102" stroke="#f0cb63" stroke-width="2.5"/><path d="M30 91L15 84M92 87L112 88" stroke="#8fb558" stroke-width="2.6"/></g><g stroke-width="1.2"><circle cx="110" cy="78" r="5.6" fill="#ff9fb8" stroke="#c9607f"/><circle cx="110" cy="78" r="2" fill="#ffe08a"/><circle cx="11" cy="77" r="4.8" fill="#9db8ff" stroke="#5f78c0"/><circle cx="11" cy="77" r="1.7" fill="#ffe08a"/><circle cx="107" cy="103" r="3.6" fill="#fff" stroke="#b8a47c"/></g><g fill="#cdb18c" stroke="#8a6f52" stroke-width="2"><ellipse cx="42" cy="95" rx="6.6" ry="5.6" transform="rotate(16 42 95)"/><ellipse cx="78" cy="95" rx="6.6" ry="5.6" transform="rotate(-16 78 95)"/></g>',
};
const dawa = {
  name: 'Dawa', body: '#c98a45', belly: '#f3cf94',
  back: `${both('<path d="M27 45Q15 40 17 29Q26 21 36 32Z" fill="#a66b30" stroke="#74461c" stroke-width="2.2" stroke-linejoin="round"/>')}<path d="M92 96Q112 92 117 103Q112 113 92 107Z" fill="#8a5626" stroke="#74461c" stroke-width="2" stroke-linejoin="round"/>`,
  extra: '<path d="M34 47Q42 34 60 33Q78 34 86 47Q74 44 60 46Q46 44 34 47Z" fill="#8a5626"/><ellipse cx="60" cy="85" rx="19" ry="12" fill="#f3cf94"/>',
  front: `<path d="M55.5 86.5H64.5V95Q60 97.5 55.5 95Z" fill="#fff" stroke="#8a7050" stroke-width="1.4" stroke-linejoin="round"/><path d="M60 87V96" stroke="#8a7050" stroke-width="1.2"/><ellipse cx="60" cy="77" rx="5.4" ry="3.8" fill="#5b3524"/><path d="M22 53Q26 28 60 26Q94 28 98 53Q80 41 60 41Q40 41 22 53Z" fill="#3f9fb8" stroke="#1f6377" stroke-width="2.2" stroke-linejoin="round"/><path d="M31 41Q44 32 60 32Q76 32 89 41" fill="none" stroke="#fff3dc" stroke-width="2.8" stroke-dasharray="1 7" stroke-linecap="round"/><path d="M96 48Q106 44 113 50Q108 55 100 54Q108 58 108 66Q99 65 95 55Z" fill="#3f9fb8" stroke="#1f6377" stroke-width="2" stroke-linejoin="round"/>${rammer(8, 114, 1.02, -6)}<ellipse cx="16" cy="88" rx="8" ry="6.4" transform="rotate(-24 16 88)" fill="#a66b30" stroke="#74461c" stroke-width="2"/>`,
};
const rosette = (x, y, r = 4) => `<path d="M${x - r} ${y + r * 0.3}A${r} ${r} 0 0 1 ${x + r * 0.7} ${y - r * 0.7}M${x + r} ${y + r * 0.2}A${r} ${r} 0 0 1 ${x - r * 0.4} ${y + r * 0.95}" fill="none" stroke="#6f7489" stroke-width="${(r * 0.62).toFixed(1)}" stroke-linecap="round"/>`;
const medo = {
  name: 'Médo', body: '#eceef5', whiskers: true,
  back: both('<circle cx="30" cy="38" r="12.5" fill="#dfe2ec" stroke="#83889c" stroke-width="2.4"/><circle cx="30" cy="38" r="6.8" fill="#8f94a8"/>'),
  extra: `${[[48, 38, 3.4], [72, 38, 3.4], [60, 34, 3], [24, 62, 4], [96, 62, 4], [36, 50, 3], [84, 50, 3], [60, 46, 3.4], [22, 78, 3.6], [98, 78, 3.6]].map((r) => rosette(...r)).join('')}<path d="M36 60Q44 55 51 60M69 60Q76 55 84 60" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><ellipse cx="60" cy="84" rx="17" ry="9.5" fill="#fff"/>`,
  front: `<path d="M55 75.5Q60 73 65 75.5Q63.6 80 60 81Q56.4 80 55 75.5Z" fill="#e88a9c" stroke="#a5566a" stroke-width="1.3" stroke-linejoin="round"/><path d="M101 72Q118 80 113 95Q104 112 66 111Q30 112 12 99Q6 92 13 87Q20 85 27 90Q42 97 66 96Q90 96 93 86Q94 78 90 76Q94 69 101 72Z" fill="#eceef5" stroke="#83889c" stroke-width="2.4" stroke-linejoin="round"/>${[[103, 84, 4.4], [94, 98, 4.4], [77, 103.5, 4.2], [59, 104.5, 4.2], [42, 102.5, 4.2]].map((r) => rosette(...r)).join('')}<path d="M29 91.5Q26 98 29 106Q18 103 12 98Q7 92 13 87.5Q20 86 29 91.5Z" fill="#5d6175" stroke="#4a4e60" stroke-width="1.6" stroke-linejoin="round"/>`,
};
const MANE = Array.from({ length: 17 }, (_, i) => { const a = (Math.PI * 2 * i) / 17 - Math.PI / 2; return [60 + 58 * Math.cos(a), 66 + 53 * Math.sin(a)]; });
const tsering = {
  name: 'Tsering', body: '#5a4a54',
  back: `<g fill="#3d3140" stroke="#241b28" stroke-width="2.2">${MANE.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13.5"/>`).join('')}</g><ellipse cx="60" cy="66" rx="60" ry="55" fill="#3d3140"/><path d="M12 40Q8 52 12 62M108 40Q112 52 108 62M28 18Q22 24 20 30M92 18Q98 24 100 30M60 6V14M44 9L46 17M76 9L74 17M10 78Q12 88 18 94M110 78Q108 88 102 94" fill="none" stroke="#6b5a70" stroke-width="2.6" stroke-linecap="round"/>`,
  extra: `<path d="M41 58Q34 52 37 47Q45 46 50 52Q50 58 41 58ZM79 58Q86 52 83 47Q75 46 70 52Q70 58 79 58Z" fill="#d99a55"/><path d="M60 74Q45 72 40 82Q38 95 52 97Q57 98 60 95Q63 98 68 97Q82 95 80 82Q75 72 60 74Z" fill="#d99a55"/>`,
  front: `<path d="M52 74.5Q60 70 68 74.5Q67 81 60 82.5Q53 81 52 74.5Z" fill="#241b28"/><ellipse cx="57" cy="75" rx="2" ry="1.1" fill="#8c7c92"/>${both('<path d="M34 36Q17 36 13 55Q12 71 22 73Q31 72 33 56Q35 46 43 40Z" fill="#33283a" stroke="#241b28" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 45Q19 52 20 62" fill="none" stroke="#6b5a70" stroke-width="2.4" stroke-linecap="round"/>')}<path d="M24 97Q60 116 96 97" fill="none" stroke="#7c2230" stroke-width="13" stroke-linecap="round"/><path d="M24 97Q60 116 96 97" fill="none" stroke="#d9484f" stroke-width="9.4" stroke-linecap="round" stroke-dasharray="2.5 4.2"/><circle cx="60" cy="109" r="6" fill="#ffcc3d" stroke="#a87400" stroke-width="1.8"/><path d="M57 110H63" stroke="#a87400" stroke-width="1.8" stroke-linecap="round"/>`,
};
const WING = '<path d="M22 72Q2 74 -1 96Q4 101 11 98Q12 106 20 104Q23 110 31 105Q36 92 32 78Z" fill="#aab4cc" stroke="#626d8c" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 97Q14 88 20 82M21 103Q22 94 26 87" fill="none" stroke="#626d8c" stroke-width="2" stroke-linecap="round"/>';
const nyima = {
  name: 'Nyima', body: '#f1f4fa',
  back: '<path d="M48 104Q50 118 60 121Q70 118 72 104Z" fill="#aab4cc" stroke="#626d8c" stroke-width="2.2" stroke-linejoin="round"/>',
  extra: '<path d="M30 55Q60 30 90 55" fill="none" stroke="#3a3f58" stroke-width="7.5" stroke-linecap="round"/><path d="M41 37Q60 26 79 37" fill="none" stroke="#3a3f58" stroke-width="6.5" stroke-linecap="round"/><g fill="#ffa53d" stroke="#b9661a" stroke-width="2" stroke-linejoin="round"><path d="M31 109L36 102H48L53 109Q47 113 42 110Q37 113 31 109ZM67 109L72 102H84L89 109Q83 113 78 110Q73 113 67 109Z"/></g>',
  front: `${both(WING)}<path d="M46 77Q60 68 74 77Q73 85 60 92Q47 85 46 77Z" fill="#ffb13d" stroke="#b9661a" stroke-width="2.1" stroke-linejoin="round"/><path d="M48 80Q60 85 72 80" fill="none" stroke="#b9661a" stroke-width="1.8" stroke-linecap="round"/><path d="M55 90Q60 93 65 90L63 93.5Q60 95 57 93.5Z" fill="#3a3f58"/><circle cx="55.5" cy="76.6" r="1.2" fill="#b9661a"/><circle cx="64.5" cy="76.6" r="1.2" fill="#b9661a"/><path d="M29 94Q60 110 91 94L92 101Q60 118 28 101Z" fill="#e2574c" stroke="#96302a" stroke-width="2" stroke-linejoin="round"/><path d="M84 101Q100 99 108 108Q114 116 122 113Q117 124 105 120Q94 113 82 109Z" fill="#e2574c" stroke="#96302a" stroke-width="2" stroke-linejoin="round"/><path d="M96 105L93 112M107 111L103 118" stroke="#ffcc3d" stroke-width="2.6" stroke-linecap="round"/>`,
};

// ---------- Souvenirs ----------
const icon = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true">${inner}</svg>`;
const ICON = {
  trompe: icon(`${put(trumpet(64, 0.86), 7, 13, 0.86, 44)}${put(trumpet(64, 0.86), 57, 13, 0.86, 136)}`),
  courbe: icon('<path d="M12 11H52Q56 11 56 15V49Q56 53 52 53H12Q8 53 8 49V15Q8 11 12 11Z" fill="#fff3d6" stroke="#cf9f5f" stroke-width="2.4"/><path d="M8 14Q3 14 3 9Q3 5 8 5H50Q55 5 55 11M56 50Q61 50 61 55Q61 59 56 59H14Q9 59 9 53" fill="#f3dca8" stroke="#cf9f5f" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 40Q21 14 28 28T41 34T50 20" fill="none" stroke="#9b3f52" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="20" r="4.4" fill="#f0a02e" stroke="#9a5a14" stroke-width="1.8"/>'),
  baton: icon(rammer(32, 60, 0.74, 0) + '<path d="M9 57q5 -4 10 0M45 57q5 -4 10 0M11 47l-5 -4M53 47l5 -4" fill="none" stroke="#c98d4e" stroke-width="3" stroke-linecap="round"/>'),
  dranyen: icon(put(DRANYEN, 16, 56, 0.385, 32)),
  tingsha: icon(put(TINGSHA, 32, 8, 0.72) + '<path d="M22 53q10 6 20 0M16 58q16 8 32 0" fill="none" stroke="#e5a73b" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>'),
  nuage: icon(`${flags([3, 12], [61, 8], 5, 5, 10)}${cloud(32, 45, 0.3, { face: 'sourit', shade: '#a9bbdc' })}`),
};

// ---------- Musique (mélodies composées pour l'appli) ----------
const rest = (beats) => Object.assign([], { beats });
const held = (beats, ...notes) => Object.assign(notes.map(([midi, at, len, vel]) => ({ midi, at, len, ...(vel && { vel }) })), { beats });
/** Deux trompes en relais : chacune commence un peu avant que l'autre s'arrête. */
const relay = (midi, spans, beats) => ({ instrument: 'dungchen', notes: held(beats, ...spans.map(([at, len, vel]) => [midi, at, len, vel])), vel: 0.62 });

const MORNING = tune('A4:3 G4 E4:2 G4:2 | A4 C5 D5:4 - - | C5:2 A4 G4 A4:2 E4:2 | G4 E4 D4:5 -');
/** Le chant du chantier : le premier groupe s'arrête en l'air, le second ramène la mélodie à la maison. */
const CALL = tune('A4:2 C5 A4 G4:2 E4:2');
const REPLY = tune('G4:2 A4 G4 E4:2 D4:2');
const CALL2 = tune('D5:2 C5 A4 C5:2 A4:2');
/** La chanson du pont : lente comme une promenade, ou vive comme une ronde. */
const BRIDGE = tune('D4 E4 G4:2 A4 G4 E4:2 | G4 A4 C5:2 D5 C5 A4:2 | C5 D5 C5 A4 G4 A4 G4 E4 | D4 E4 G4 E4 D4:4');
const strum = (n) => Object.assign(Array.from({ length: n }, (_, i) => ({ midi: [50, 57, 62, 57][i % 4], at: i, len: 1 })), { beats: n });
const WORK = 'D-p-D-p-';
const work = (text) => hits(text.replaceAll('D', 'X').replaceAll('p', 'x'));
/** Chacun tape à son idée : des coups à côté les uns des autres. */
const MESSY = held(16, ...[0, 0.7, 2.6, 3.1, 4.9, 5.4, 6.2, 8.4, 8.9, 10.3, 11.7, 12.2, 13.9, 14.3].map((at, i) => [i % 3 === 1 ? 60 : 45, at, 1]));

/** Les coups de cymbales se rapprochent, de plus en plus vite, jusqu'au temps `to`. */
const closer = (to, beats) => held(beats, ...[4, 2.9, 2.05, 1.4, 0.95, 0.62, 0.38, 0.2].map((d, i) => [i < 5 ? 45 : 60, to - d, 1, 0.72 + i * 0.04]));

const SPACE = 4; // pulsations de silence avant le retour
const TAIL = 7; // le dernier son s'en va
const COLORS = { trompes: '#c9824a', courbes: '#c0627a', toit: '#8a6fae', pont: '#3f9f7c', cour: '#5a72c0', col: '#4d9fd6' };
const COMPOSE = {
  type: 'compose', slots: 3, shape: [0, 1, 2, 0], pulse: 0.5, tonic: RE, preview: 'lingbu',
  start: 'Écris la fin de la musique du matin !',
  slotNames: [['Le départ', 'il reviendra à la fin'], ['Le chemin', 'on s’éloigne'], ['Le grand ciel', 'le plus loin possible']],
  ask: 'Choisis trois phrases. Après le grand ciel, tout se tait un moment… puis la première phrase revient, et c’est la fin.',
  hint: 'Le nuage attend encore la fin… La première phrase revient tout au bout : touche la case Le départ pour la vider, et choisis une carte 🏠, qui finit sur Ré.',
  praise: 'Chut… Il a écouté jusqu’au bout. Et il s’en va, sur la pointe des pieds !',
  cookLabel: '☁️ Jouer pour le nuage', doneLabel: 'C’est la fin ! ✨',
  layers: [['dungchen', 'Trompes', '#c9824a'], ['dranyen', 'Dranyen', '#3f9f7c'], ['gyaling', 'Hautbois', '#c0627a'], ['tibetChant', 'Voix grave', '#5a72c0'], ['rolmo', 'Cymbales', '#cf9a10']].map(([id, name, color]) => ({ id, name, color })),
  cards: [
    { id: 'aube', name: 'Aube', color: '#f0a92e', home: true, notes: tune('D4:2 G4 A4 G4 E4 D4:2') },
    { id: 'neige', name: 'Neige', color: '#5cbdf0', home: true, notes: tune('A4:2 G4 A4 E4 G4 D4:2') },
    { id: 'sentier', name: 'Sentier', color: '#6fbf73', home: true, notes: tune('E4 G4 A4:2 C5 A4 D5:2') },
    { id: 'vent', name: 'Vent', color: '#7d86d8', notes: tune('A4 C5 D5:2 C5 A4 G4:2') },
    { id: 'oies', name: 'Oies', color: '#e0708c', notes: tune('D5:2 E5 D5 A4 C5 A4:2') },
    { id: 'torrent', name: 'Torrent', color: '#3fb5a6', notes: tune('E4 G4 A4 G4 C5 A4 E4:2') },
  ],
  // Départ, chemin, grand ciel ; puis un seul son qu'on écoute disparaître ; et le départ revient, avec tout le monde.
  arrange(phrases, layers) {
    const n = phrases[0].beats;
    const back = 3 * n + SPACE;
    const total = back + n + TAIL;
    const [a, b, c, again] = phrases;
    const last = again.at(-1);
    const coming = Object.assign([...again.slice(0, -1), { ...last, len: last.len + 3 }], { beats: n + TAIL });
    const full = (notes) => join(notes, rest(total - notes.beats));
    const parts = [
      { instrument: 'lingbu', notes: join(a, b, c, rest(SPACE), coming), vel: 0.62 },
      { instrument: 'tingsha', notes: held(total, [45, 3 * n, 1], [45, back + n, 1, 0.8]), vel: 0.62 },
    ];
    if (layers.has('dungchen')) parts.push({ ...relay(38, [[0, n + 0.8], [n - 0.4, n + 0.6], [2 * n - 0.6, n + 0.3], [back - 0.5, n + 3.6]], total), vel: 0.42 });
    if (layers.has('dranyen')) parts.push({ instrument: 'dranyen', notes: join(rest(n), strum(2 * n), rest(SPACE), strum(n), rest(TAIL)), vel: 0.42 });
    if (layers.has('gyaling')) parts.push({ instrument: 'gyaling', notes: join(rest(2 * n), c, rest(SPACE), coming), vel: 0.34 });
    if (layers.has('tibetChant')) parts.push({ instrument: 'tibetChant', notes: held(total, [38, n, n - 0.6], [45, 2 * n, n - 0.8], [38, back, n + 2.4]), vel: 0.5 });
    if (layers.has('rolmo')) parts.push({ instrument: 'rolmo', notes: full(join(held(2 * n, [45, 0, 1, 0.6]), closer(n, n))), vel: 0.72 });
    return { pulse: 0.5, parts };
  },
};
const FINALE = ['aube', 'vent', 'oies', 'aube'].map((id) => COMPOSE.cards.find((c) => c.id === id).notes);

/** Une demande de courbe, ou la même mélodie en marches. */
const glideScore = (id) => ({ pulse: 0.46, parts: [{ instrument: 'tibetChant', notes: sung(id, 14), vel: 0.85 }] });
const STAIRS = tune('B2:2 D3:2 E3:2 G3 A3:2 G3 E3:2 D3:2 B2:3');

export default {
  id: 'tibet',
  title: 'Le nuage qui écoutait',
  subtitle: 'Des trompes immenses, un toit qui danse et un nuage très bien élevé',
  color: '#9b3f52',
  icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M1 44L15 19L20 26L30 6L47 44Z" fill="currentColor" opacity=".45"/><path d="M30 6L23.4 19.2L27 22L31 17.6L35 22.4L36.6 20.8Z" fill="currentColor"/><path d="M12 43Q4.5 43 5 35.8Q5.6 30.4 11 30.8Q13 24 19.6 25.4Q25 21.6 29.4 27.4Q36.6 25.8 37.8 32.2Q43.6 32.6 43 37.8Q42.2 43 36.4 43Z" fill="currentColor"/><path d="M15.4 34q2.4 2.4 4.8 0M27 34q2.4 2.4 4.8 0M21.8 37.6q1.8 1.4 3.6 0" fill="none" stroke="#9b3f52" stroke-width="2.1" stroke-linecap="round"/></svg>',
  intro: 'Tout en haut des montagnes, un nuage s’est posé sur le monastère, il y a trois semaines… et il ne veut plus partir ! On a crié. On a soufflé. On a même agité des écharpes. Rien à faire. {ami} et toi, vous allez monter voir ce qu’il attend.',
  outro: 'Le nuage a écouté jusqu’au dernier petit bout de son. Puis il est parti vers la mer, sur la pointe des pieds. Au monastère, on lui garde une place au fond : il a promis de revenir. Tu peux rejouer chaque étape, et lui composer une autre fin quand tu veux.',
  // Peu de notes, beaucoup d'air : la flûte et le luth se répondent de loin, et les trompes tiennent le fond.
  music: {
    level: 1.2, mode: 'tibetNuage', tonic: 62, pulse: 0.38, rest: [6, 12], leads: [['lingbu', 0.2], ['dranyen', 0.3]], kinds: ['calme', 'seul', 'duo', 'canon'],
    pad: { kind: 'souffle', chords: [[1, 4], [2, 5], [1, 3], [1, 4]], octave: -12, vel: 0.1 },
    cells: ['4:3 3 2:2 3:2', '1 2 3:3 4 3:2', '4 5 6:4 5:2', '5:2 4 3 4:4', '3 2 1:6', '2:2 3 2 1:4', '6:3 5 4:4', '4 3 2 3 1:4'],
    steps: {
      courbes: { leads: [['lingbu', 0.2]], kinds: ['seul', 'calme', 'duo'] },
      toit: { pulse: 0.32, leads: [['dranyen', 0.3], ['lingbu', 0.18]], kinds: ['berce', 'seul', 'duo'], ostinato: [{ instrument: 'dranyen', vel: 0.12, octave: -12, cell: '1:2 4 3 1:2 4:2' }] },
      pont: { leads: [['dranyen', 0.32]], kinds: ['berce', 'seul', 'echo'], ostinato: [{ instrument: 'dranyen', vel: 0.12, octave: -12, cell: '1 4 6 4 3 4 6 4' }] },
      cour: { pulse: 0.46, rest: [9, 16], leads: [['lingbu', 0.17]], kinds: ['calme', 'seul'], pad: { kind: 'voix', chords: [[1, 4], [1, 3]], octave: -12, vel: 0.09 } },
      col: { leads: [['lingbu', 0.2], ['gyaling', 0.08], ['dranyen', 0.3]], pad: { kind: 'orgue', chords: [[1, 4], [2, 5], [3, 6], [1, 4]], octave: -12, vel: 0.08 } },
    },
  },
  bag: 'Dans ma besace de montagne',
  replayLabel: '🎶 Rejouer ma musique pour le nuage',
  reward: { accessory: 'tibetBonnet', name: 'Bonnet de nuage', text: 'Un gros bonnet de laine à oreillettes. Et le pompon ? C’est un petit bout de nuage : il l’a laissé pour dire merci. {ami} peut le porter aussi, même avec de très longues oreilles.' },

  // .map-before : le nuage assis sur le monastère ; .map-after : le grand ciel d'altitude.
  map: `<svg viewBox="0 0 680 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="680" height="340" fill="#6db7ee"/><path d="M0 70Q170 48 340 72T680 60V340H0Z" fill="#a9d8f7"/>
    <g class="map-after"><circle cx="96" cy="56" r="42" fill="#fff3b8" opacity=".55"/><circle cx="96" cy="56" r="25" fill="#ffd45e"/>${[[196, 34], [214, 26], [232, 20], [250, 27], [268, 36]].map(([x, y]) => wildGoose(x, y, 0.62)).join('')}</g>
    ${peak(62, 230, 128, 128, '#a9bade', '#8fa2cd')}${peak(236, 236, 150, 170, '#9fb2dc', '#8699c9')}${peak(640, 250, 170, 214, '#9fb2dc', '#8699c9')}${peak(478, 240, 150, 208, '#8fa4d4', '#768abf')}
    <path d="M0 214Q90 186 190 200T360 172T520 176T680 150V340H0Z" fill="#a5b489"/>
    <path d="M250 214Q262 168 318 158H468Q506 164 520 204L540 262H240Z" fill="#b9a58c"/><path d="M262 206L276 178M300 220L306 184M470 220L462 186M500 214L488 184M344 226L342 196M424 228L428 198" stroke="#96836c" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 254Q110 222 214 236T402 214T680 200V340H0Z" fill="#8fb070"/>
    <path d="M322 214Q316 236 336 252Q360 272 338 296Q322 314 338 340H396Q376 314 392 294Q410 268 378 250Q354 236 346 212Z" fill="#7cc6ea" stroke="#e8f4fb" stroke-width="4"/><path d="M342 244q8 -5 15 0M362 272q9 -5 17 0M350 306q9 -5 17 0M364 328q8 -5 15 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
    <path d="M0 300Q140 274 322 296L330 340H0ZM402 340L408 292Q540 262 680 270V340Z" fill="#79a35f"/>
    ${monastery(392, 166, 0.86)}
    ${flags([478, 92], [604, 58], 20, 9, 14)}${flags([640, 64], [680, 44], 5, 3, 13)}<path d="M622 66V30" stroke="#8a5a3c" stroke-width="4" stroke-linecap="round"/><path d="M604 76Q612 60 622 62Q634 60 642 76Z" fill="#b3b7c9" stroke="#7f849c" stroke-width="2"/>
    <g transform="translate(16 297)">${put(trumpet(112, 0.92), 0, 0, 1, 1)}${put(trumpet(112, 0.92), 16, 21, 1, 1)}</g>
    ${hay(140, 250, 0.52)}${hay(232, 242, 0.42)}${hay(116, 262, 0.4)}
    <g transform="translate(222 316)"><path d="M-34 6V-22H34V6Z" fill="#fffaf0" stroke="#c9b6a8" stroke-width="1.8"/>${frieze(-36, 36, -27, 8)}${pane(-16, -2, 9, 12)}${pane(16, -2, 9, 12)}${rammer(-12, -27, 0.34)}${rammer(8, -27, 0.34)}</g>
    <g><path d="M306 278Q354 296 416 262" fill="none" stroke="#7a4a2c" stroke-width="7"/><path d="M306 278Q354 296 416 262" fill="none" stroke="#d9a066" stroke-width="4" stroke-dasharray="5 3"/><path d="M306 258Q356 280 416 242M306 254V282M416 238V266" fill="none" stroke="#7a4a2c" stroke-width="3" stroke-linecap="round"/><path d="M322 264V284M340 270V288M358 271V287M376 266V282M396 254V273" stroke="#7a4a2c" stroke-width="1.8"/></g>
    <g transform="translate(566 238)"><path d="M-26 0V-34H26V0Z" fill="#fffaf0" stroke="#c9b6a8" stroke-width="1.8"/>${frieze(-28, 28, -40, 8)}<path d="M-9 0V-22H9V0Z" fill="#b2434f" stroke="#7c2836" stroke-width="1.4"/></g>
    ${grass([[52, 246], [174, 306], [262, 330], [452, 318], [520, 300], [640, 300], [600, 324]])}${stone(470, 296, 0.8)}${stone(650, 250, 0.9)}${stone(156, 332, 0.8)}
    <rect class="map-before" width="680" height="340" fill="#d3dbe9" style="mix-blend-mode:multiply"/>
    <g class="map-before">${cloud(610, 60, 1, { o: 0.92, c: '#f4f6fb', shade: '#cdd6e6' })}${cloud(150, 74, 1.1, { o: 0.9, c: '#f1f4fa', shade: '#cdd6e6' })}${mist(196, 0.5)}${mist(246, 0.3)}${cloud(388, 118, 1.62, { face: 'dort', o: 0.97, c: '#fff', shade: '#cbd5e8' })}</g>
    <g fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"><path d="M96 246Q130 226 160 218"/><path d="M198 226Q232 262 268 272"/><path d="M306 272Q354 290 388 252"/><path d="M420 246Q462 240 492 226"/><path d="M536 212Q590 196 606 136"/></g></svg>`,

  steps: [
    {
      id: 'trompes', name: 'Le rocher aux trompes', learn: 'le souffle en relais', pos: [11, 75], ambience: 'tibetVallee', color: COLORS.trompes,
      scene: scene('#b9c9e2', '#d8e1f0', `${peak(120, 190, 150, 150, '#a9b9d9', '#95a7cb')}${peak(560, 190, 170, 170, '#a9b9d9', '#95a7cb')}${peak(330, 190, 130, 110, '#bccae4', '#a9b9d9')}${mist(130, 0.75)}${cloud(330, 62, 1.15, { o: 0.95 })}${mist(170, 0.7)}`, '#8fae74', '#6f9059',
        `<g>${put(trumpet(316, 1.6), 566, 122, 1, 168)}${put(trumpet(316, 1.6), 584, 148, 1, 169)}</g><g stroke="#7c2836" stroke-width="2.2" stroke-linejoin="round"><path d="M322 224L330 186H366L374 224Z" fill="#b2434f"/><path d="M326 186Q328 174 338 180Q348 188 358 180Q368 174 370 186Z" fill="#ffc83d" stroke="#b9791c"/></g><path d="M334 200H362M331 212H365" stroke="#ffc83d" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${stone(150, 226, 1.4)}${stone(560, 214, 1.2)}${grass([[210, 222], [232, 232], [356, 230], [420, 224], [456, 236], [120, 236], [620, 226]])}`),
      who: { creature: TASHI, role: 'le petit yak aux grands poumons' },
      story: [
        'Pouuuuuu… pfff. Pouuuuuu… pfff. Oh, de la visite ! Je suis Tashi. Excuse le « pfff » : c’est quand je reprends mon souffle.',
        'Chaque matin, on joue de la trompe à deux, et toute la vallée l’entend. Mais dans ce brouillard, je ne vois même plus le bout de la mienne ! Alors je souffle tout seul, et ma musique est pleine de trous.',
        'Et c’est bizarre : à chaque trou, le nuage descend d’un cran. Regarde, il a mangé le sentier ! Tu veux bien prendre la deuxième trompe ?',
      ],
      discover: {
        title: 'Un souffle qui ne finit jamais',
        text: 'Pour remplir une trompe aussi longue, il faut beaucoup d’air… et personne n’a un souffle sans fin. Le secret, c’est d’être deux. Pendant que l’un respire, l’autre tient la note. Chacun commence un peu avant que l’autre s’arrête, et le son ne se casse jamais.',
        demos: [
          { label: 'Tashi tout seul… pfff', score: { pulse: 0.5, parts: [relay(38, [[0, 6], [8, 6], [16, 6]], 23)] } },
          { label: 'À deux, en relais', score: { pulse: 0.5, parts: [relay(38, [[0, 7], [6, 7.2], [12, 7], [18, 5]], 24)] } },
          { label: 'Les trois notes de la trompe', score: { pulse: 0.5, parts: [{ instrument: 'dungchen', vel: 0.66, notes: held(19, [38, 0, 5], [45, 5, 4], [50, 9, 3], [38, 12, 6]) }] } },
          { label: 'Le hautbois se promène au-dessus', score: { pulse: 0.42, parts: [relay(38, [[0, 13], [12, 13], [24, 11]], 36), { instrument: 'gyaling', notes: join(rest(3), MORNING), vel: 0.55 }] } },
        ],
        pads: { instrument: 'dungchen', midis: [38, 45, 50], text: 'Trois notes, c’est tout ! Essaie la plus grave : on la sent presque dans le ventre.' },
        truth: 'Cette trompe s’appelle dungchen. Elle peut mesurer plus de quatre mètres : ses tubes s’emboîtent, comme une longue-vue, pour voyager. On en joue toujours au moins à deux. Matin et soir, on peut l’entendre depuis le toit des monastères.',
        legendTitle: '🪷 Dans le bouddhisme tibétain…',
        legend: '« Dung », en tibétain, c’est la conque : un grand coquillage dans lequel on souffle. La conque blanche fait partie des huit signes qui portent chance. Son appel, qui va dans toutes les directions, représente l’enseignement du Bouddha. Un coquillage, tout là-haut, si loin de la mer !',
      },
      challenge: {
        type: 'tibetRelais', skill: 'listening',
        start: 'À deux, sans un seul trou !',
        ready: 'Garde le doigt posé sur ta trompe pour souffler. Relâche pour respirer.',
        go: 'Tashi souffle… Quand il va respirer, c’est à toi de tenir la note !',
        hint: 'Il y a eu un petit trou. Commence avant que Tashi s’arrête, et attends qu’il revienne.',
        help: 'Regarde la barre de Tashi : souffle quand elle arrive presque au bout, et relâche quand la suivante a commencé.',
        praise: ['Bien tenu ! Maintenant, respire.', 'Aucun trou ! Reprends de l’air.', 'On dirait une seule trompe !'],
        finish: 'Un seul son, du début à la fin ! On ne sait même plus qui souffle.',
        levels: [
          { goal: 3, hold: [4, 4.4], rest: [1.6, 1.8], air: 5.5, room: 0.5 },
          { goal: 4, hold: [3.2, 4.2], rest: [1.7, 2.3], air: 4.6, room: 0.36 },
          { goal: 5, hold: [2.8, 4.4], rest: [1.6, 2.5], air: 4.2, room: 0.3, fog: true },
        ],
      },
      win: 'Pas un seul trou ! Et regarde : le nuage s’est poussé d’un tout petit pas. Voilà le sentier. On dirait presque qu’il écoutait…',
      souvenir: { id: 'trompe', listen: 1, name: 'La trompe dungchen', icon: ICON.trompe, text: 'Elle se replie comme une longue-vue. Sinon, il faudrait un très, très grand sac.' },
    },
    {
      id: 'courbes', name: 'La bibliothèque de foin', learn: 'la musique dessinée en courbes', pos: [27, 62], ambience: 'tibetGrenier', color: COLORS.courbes,
      scene: scene('#c5d3e8', '#e3eaf5', `${peak(90, 190, 130, 130, '#b3c2df', '#a0b0d2')}${peak(600, 190, 150, 150, '#b3c2df', '#a0b0d2')}${mist(140, 0.8)}${mist(176, 0.7)}`, '#a9bd7c', '#879c5d',
        `<path d="M176 204V74M504 204V70" stroke="#8a5a3c" stroke-width="7" stroke-linecap="round"/><path d="M172 84Q340 108 508 80" fill="none" stroke="#8a5a3c" stroke-width="3"/>${page(228, 92, 'riviere', { w: 84, turn: 3 })}${page(338, 96, 'colline', { w: 88, turn: -1, c: '#3f7fb0' })}${page(448, 90, 'plume', { w: 84, turn: -4, bitten: true, c: '#3f9f7c' })}${[[196, 87.6], [258, 91.6], [306, 95], [370, 94.4], [414, 91.4], [474, 85]].map(([x, y]) => `<path d="M${x - 2.4} ${y - 5}h4.8v13h-4.8Z" fill="#e2b553" stroke="#8a5a1c" stroke-width="1.3"/>`).join('')}${hay(250, 222, 0.98)}${hay(338, 230, 0.86)}${hay(424, 224, 1)}${hay(560, 206, 0.6)}${hay(110, 208, 0.7)}<g transform="translate(300 234)"><path d="M-20 -8Q0 -14 20 -8V-2Q0 4 -20 -2Z" fill="#fff3d6" stroke="#cf9f5f" stroke-width="2"/></g>${grass([[180, 230], [380, 236], [496, 230], [620, 220], [60, 226]], '#7f9a50')}`),
      who: { creature: pema, role: 'le pika qui range tout' },
      story: [
        'Trois mille sept cent deux brins… trois mille sept cent trois… Oh, bonjour ! Je suis Pema. Je range le foin par couleur, et la musique par forme.',
        'Ici, je n’écris pas les mélodies avec des ronds et des queues. Je dessine le chemin de la voix : elle monte, elle ondule, elle redescend. J’ai déjà noté le vent, la rivière, et Tashi qui ronfle.',
        'Mais j’écris sur du papier d’herbe… et hier, j’ai eu un petit creux. Crounch. Il manque la fin de plusieurs pages. Tu m’aides à les retrouver ?',
      ],
      discover: {
        title: 'La musique en courbes',
        text: 'Au piano, on monte un escalier : chaque touche est une marche. La voix, elle, peut glisser comme sur un toboggan, en passant par tous les sons entre deux notes. Une courbe montre cela très bien. Elle monte ? La voix devient plus aiguë. Elle descend ? La voix devient plus grave.',
        demos: [
          { label: 'En marches d’escalier', score: { pulse: 0.36, parts: [{ instrument: 'tibetChant', notes: STAIRS, vel: 0.85 }] } },
          { label: 'En glissant : la colline', score: glideScore('colline') },
          { label: 'La rivière', score: glideScore('riviere') },
          { label: 'L’oiseau qui se pose', score: glideScore('oiseau') },
        ],
        truth: 'Dans des monastères tibétains, certains chants sont notés avec des courbes, qu’on appelle yang-yig. La page donne parfois des images pour guider la voix : couler comme une rivière, ou rester léger comme un chant d’oiseau. Son âge exact est un mystère : sans doute plusieurs centaines d’années.',
        legendTitle: '🪷 Dans les monastères tibétains…',
        legend: 'Au monastère de Gyuto, on commence vers dix ans. Pendant cinq ans, on apprend par cœur deux mille cinq cents pages ! Ensuite vient un chant étonnant, plus grave que presque toutes les voix du monde : quand un moine chante une note très basse, on en entend une autre, tout là-haut.',
      },
      challenge: {
        type: 'tibetCourbe', skill: 'listening',
        start: 'Ta voix glisse au bout du doigt !',
        pickHint: 'Suis la voix avec ton doigt, dans l’air : est-ce qu’elle finit en haut ou en bas ? Combien de fois ondule-t-elle ?',
        finishHelp: 'Je t’aide : voici les traces de la fin, en pointillé. Emmène la perle dessus.',
        levels: [
          { games: ['follow', 'pick', 'follow', 'pick'], curves: ['colline', 'vallee', 'oiseau', 'envol', 'riviere'], near: 2.8, apart: 3.6, room: 4, cut: 0.6 },
          { games: ['follow', 'pick', 'finish', 'pick', 'finish'], curves: ['riviere', 'oiseau', 'envol', 'sommets', 'marmotte', 'colline'], near: 2.3, apart: 2.7, room: 3.4, cut: 0.62 },
          { games: ['pick', 'finish', 'pick', 'finish', 'finish'], curves: ['sommets', 'dodo', 'plume', 'drapeau', 'riviere', 'marmotte'], near: 2, apart: 2.2, room: 2.9, cut: 0.52 },
        ],
      },
      win: 'Mes pages sont réparées ! Enfin… presque. La toute dernière page de la musique du matin, je l’ai mangée en entier. Oups. Elle était délicieuse.',
      souvenir: { id: 'courbe', listen: 2, name: 'La courbe de chant', icon: ICON.courbe, text: 'Une mélodie qu’on peut suivre du doigt. Ne pas laisser près d’un pika.' },
    },
    {
      id: 'toit', name: 'Le toit qui danse', learn: 'le chant qui fait travailler ensemble', pos: [42, 80], ambience: 'tibetTerrasse', color: COLORS.toit,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#bccbe4"/><path d="M0 110Q170 84 340 108T680 100V240H0Z" fill="#dbe4f2"/>${peak(150, 196, 150, 140, '#aebfdf', '#9aacd1')}${peak(520, 196, 160, 150, '#aebfdf', '#9aacd1')}${mist(150, 0.75)}${cloud(340, 58, 1.3, { o: 0.97 })}<g stroke="#6fb4dd" stroke-width="3" stroke-linecap="round"><path d="M262 104v9M298 122v9M336 108v9M372 124v9M412 106v9M446 118v9M230 122v9"/></g><path d="M0 168H680V240H0Z" fill="#dcb98a"/><path d="M0 168H680" stroke="#a67c4c" stroke-width="3"/><path d="M28 210h20M84 224h26M190 230h22M262 214h16M318 230h26M400 216h20M470 230h24M560 214h20M620 228h24" stroke="#c49c67" stroke-width="3" stroke-linecap="round"/><path d="M0 146H680V168H0Z" fill="#fffaf0"/>${frieze(0, 680, 132, 14)}<g>${[[40, 132], [640, 132]].map(([x, y]) => `<path d="M${x - 12} ${y}V${y - 22}Q${x} ${y - 32} ${x + 12} ${y - 22}V${y}Z" fill="#ffc83d" stroke="#b9791c" stroke-width="2"/><path d="M${x} ${y - 27}V${y - 40}" stroke="#b9791c" stroke-width="3" stroke-linecap="round"/><path d="M${x - 12} ${y - 9}H${x + 12}" stroke="#b9791c" stroke-width="2"/>`).join('')}</g>${[[216, 0], [268, 1], [320, 2], [372, 0], [424, 1], [470, 2]].map(([x, k], i) => `<g transform="translate(${x} ${196 - (i % 2) * 8})">${rammer(17, i % 2 ? -8 : 2, 0.72)}<path d="M-12 2Q-17 -25 -11 -35Q-13 -51 0 -52Q13 -51 11 -35Q17 -25 12 2Z" fill="#c98a45" stroke="#74461c" stroke-width="2"/><path d="M-8 1Q-10 -20 0 -23Q10 -20 8 1Z" fill="#f3cf94"/><path d="M-13 -41Q0 -57 13 -41L11 -48Q0 -60 -11 -48Z" fill="${['#e2574c', '#ffcc3d', '#56b06a'][k]}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-4.6" cy="-37" r="1.9" fill="${INK}"/><circle cx="4.6" cy="-37" r="1.9" fill="${INK}"/><ellipse cx="0" cy="-32.6" rx="2.6" ry="1.8" fill="#5b3524"/><path d="M-1.8 -30V-26H1.8V-30Z" fill="#fff" stroke="#74461c" stroke-width=".8"/><path d="M10 -17Q15 -14 17 -19" fill="none" stroke="#74461c" stroke-width="4" stroke-linecap="round"/></g>`).join('')}</svg>`,
      who: { creature: dawa, role: 'la marmotte cheffe de chantier' },
      story: [
        'Zzz… Hein ? Présente ! Je suis Dawa, la cheffe du chantier. Je ne dormais pas : je vérifiais mes paupières.',
        'Ce nuage goutte sur notre toit depuis trois semaines. Un toit plat, tout en terre ! Il faut le damer : on tape, on tape, jusqu’à ce qu’il soit lisse comme une assiette.',
        'Tout seul, c’est long et ça donne sommeil. Mais à plusieurs, en chantant, c’est une danse ! Un coup de bâton, un pas, un coup de bâton… Tu viens ?',
      ],
      discover: {
        title: 'Chanter pour taper ensemble',
        text: 'Comment taper tous au même moment, sans chef qui compte ? On chante ! Le chant donne la pulsation : le bâton tombe avec la voix, et les pieds dansent entre les coups. Un groupe chante, puis l’autre lui répond. On oublie qu’on travaille.',
        demos: [
          { label: 'Chacun à son idée', score: { pulse: 0.27, parts: [{ instrument: 'tibetDame', notes: join(MESSY, MESSY), vel: 0.75 }] } },
          { label: 'Le bâton et le pied', score: { pulse: 0.27, parts: [{ instrument: 'tibetDame', notes: join(...Array(4).fill(work(WORK))), vel: 0.8 }] } },
          { label: 'Avec le chant', score: { pulse: 0.27, parts: [{ instrument: 'lingbu', notes: join(CALL, rest(8), CALL2, rest(8)), vel: 0.7 }, { instrument: 'dranyen', notes: join(rest(8), REPLY, rest(8), REPLY), vel: 0.9 }, { instrument: 'tibetDame', notes: join(...Array(4).fill(work(WORK))), vel: 0.7 }] } },
        ],
        pads: { instrument: 'lingbu', midis: [62, 64, 67, 69, 72, 74], text: 'Voici les notes du chant, sur la flûte lingbu. Invente ta chanson de chantier !' },
        truth: 'Au Tibet, bien des toits et des sols anciens sont en « arga » : une terre mêlée de petits cailloux, qu’on mouille et qu’on dame très longtemps. Deux groupes chantent à tour de rôle, et les bâtons tombent en rythme, tous ensemble. À la fin, le sol est dur, lisse, et l’eau ne passe plus.',
        legendTitle: '🪷 Dans le bouddhisme tibétain…',
        legend: 'Samye est le premier monastère du Tibet : il a plus de mille deux cents ans. On raconte que, pendant le chantier, des esprits défaisaient chaque nuit ce que les maçons avaient construit le jour. Un maître venu de loin, Padmasambhava, les aurait apaisés en dansant.',
      },
      challenge: {
        type: 'tibetArka', skill: 'listening', draw: 4, pulse: [0.32, 0.28, 0.245],
        start: 'Au travail… enfin, à la danse ! Le chant tourne : entre quand tu veux.',
        hint: 'Regarde la ligne sous les dessins : elle montre où tes coups sont tombés. Et chante « boum » et « pas » !',
        song: [CALL, REPLY],
        patterns: [
          [['Boum, pas', 'D---p---'], ['La promenade', 'D-p-D-p-'], ['Deux pas, boum', 'p-p-D---'], ['Boum, deux pas', 'D---p-p-'], ['Boum, boum, pas', 'D-D-p---']],
          [['Le petit saut', 'D-ppD---'], ['La bascule', 'D-p-D-pp'], ['Trois pas', 'ppp-D---'], ['Boum boum pas pas', 'D-D-p-p-'], ['La marmotte pressée', 'D-ppD-p-']],
          [['Le toit penché', 'D--pD-p-'], ['La ronde', 'D-ppD-pp'], ['Le contretemps', 'D--D--p-'], ['Le saut du yak', 'ppD-ppD-'], ['Le grand toit', 'D-pD-pD-']],
        ].map((level) => level.map(([name, text]) => ({ name, hits: text }))),
      },
      win: 'Lisse comme une assiette ! Et tu as remarqué ? Pendant qu’on chantait, le nuage gouttait en rythme. Ploc, ploc. Ploc, ploc. Il a… il a de l’or… zzz.',
      souvenir: { id: 'baton', listen: 2, name: 'Le bâton du toit', icon: ICON.baton, text: 'Un manche, une pierre plate, et une chanson. Sans la chanson, il est beaucoup plus lourd.' },
    },
    {
      id: 'pont', name: 'Le pont aux drapeaux', learn: 'le dranyen et cinq notes qui flottent', pos: [59, 70], ambience: 'tibetPont', color: COLORS.pont,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#a9cdec"/><path d="M0 100Q170 78 340 98T680 92V240H0Z" fill="#cde3f5"/>${peak(330, 200, 190, 176, '#a3b8de', '#8da3d0')}${peak(80, 210, 130, 120, '#b2c4e4', '#9db1d8')}${peak(610, 210, 140, 130, '#b2c4e4', '#9db1d8')}${mist(176, 0.75)}${cloud(196, 196, 0.8, { o: 0.95 })}${cloud(400, 226, 1.05, { o: 0.97 })}<path d="M0 240V168Q50 156 108 166L126 184L118 240Z" fill="#a8937c" stroke="#84705b" stroke-width="2.6"/><path d="M680 240V160Q624 150 572 162L556 182L566 240Z" fill="#a8937c" stroke="#84705b" stroke-width="2.6"/><path d="M0 168Q50 156 108 166M572 162Q624 150 680 160" stroke="#7fa35f" stroke-width="8" fill="none"/><path d="M104 172Q340 232 576 168" fill="none" stroke="#7a4a2c" stroke-width="13"/><path d="M104 172Q340 232 576 168" fill="none" stroke="#d9a066" stroke-width="8.5" stroke-dasharray="9 4"/><path d="M104 128Q340 196 576 124" fill="none" stroke="#6d7285" stroke-width="4.4" stroke-dasharray="7 3"/><path d="M104 176V118M576 172V114" stroke="#7a4a2c" stroke-width="9" stroke-linecap="round"/><path d="M150 141V181M196 151V190M242 158V196M288 162V200M338 163.5V201M388 162V199M434 157V195M482 149V187M530 138V178" stroke="#6d7285" stroke-width="2.4"/>${flags([104, 120], [576, 116], 26, 17, 25)}${put(DRANYEN, 340, 210, 0.98, 9)}</svg>`,
      who: { creature: medo, role: 'la panthère des neiges timide' },
      story: [
        'Ne me cherche pas, je suis cachée derrière ma queue… Ah. Tu m’as trouvée. Je suis Médo. Avec ce nuage, je pensais être tranquille.',
        'Les panthères des neiges ne savent pas rugir. Tu peux rire, j’ai l’habitude. Alors moi, je joue du dranyen. C’est plus joli, et ça ne réveille pas Dawa.',
        'Hier, je me suis arrêtée au milieu d’une chanson. Et le nuage… a soupiré ! Il s’était approché tout près. Tu veux bien jouer avec moi ? À deux, je suis moins timide.',
      ],
      discover: {
        title: 'Cinq notes qui flottent',
        text: 'Ma chanson n’a que cinq notes : Ré, Mi, Sol, La et Do. Pas de Fa, pas de Si ! Alors elle n’est ni tout à fait gaie, ni tout à fait triste : elle flotte. Et sur le dranyen, les cordes vont deux par deux, comme des jumelles. On les pince ensemble, et la note scintille.',
        demos: [
          { label: 'Avec Fa et Si', score: { pulse: 0.36, parts: [{ instrument: 'dranyen', notes: modeTune('re', RE, '1 2 3 4 5 6 7 8:2 7 6 5 4 3 2 1:3'), vel: 0.9 }] } },
          { label: 'Seulement cinq notes', score: { pulse: 0.36, parts: [{ instrument: 'dranyen', notes: modeTune('tibetNuage', RE, '1 2 3 4 5 6:2 5 4 3 2 1:3'), vel: 0.9 }] } },
          { label: 'La chanson, en promenade', score: { pulse: 0.36, parts: [{ instrument: 'dranyen', notes: BRIDGE, vel: 0.95 }] } },
          { label: 'La même, pour danser', score: { pulse: 0.2, parts: [{ instrument: 'dranyen', notes: join(BRIDGE, BRIDGE), vel: 0.95 }, { instrument: 'dranyen', notes: strum(64), vel: 0.4 }, { instrument: 'tibetDame', notes: join(rest(32), ...Array(4).fill(work('D-p-D-pp'))), vel: 0.42 }] } },
        ],
        pads: { instrument: 'dranyen', midis: [62, 64, 67, 69, 72, 74], text: 'Joue dans n’importe quel ordre : ces notes s’entendent toutes bien. Finis sur Ré, et tu es à la maison.' },
        truth: 'Au Tibet, au Bhoutan ou au Ladakh, le dranyen accompagne les chansons et les danses. Son nom veut dire « son agréable », et sa tête est souvent sculptée en tête de cheval. C’est vrai aussi : les panthères des neiges ne rugissent pas. Quand il fait froid, elles s’enroulent dans leur longue queue, comme dans une écharpe.',
        legendTitle: '📖 On raconte…',
        legend: 'Thangtong Gyalpo a vécu il y a environ six cents ans. Il construisait des ponts suspendus à de grosses chaînes de fer. Pour les payer, il aurait réuni sept sœurs qui chantaient et dansaient de village en village. Ainsi serait né l’opéra tibétain, qu’on joue encore aujourd’hui, avec des masques.',
      },
      challenge: {
        type: 'echo', skill: 'listening', instrument: 'dranyen',
        start: 'Médo joue, et tu réponds. Tout doucement, elle est timide !',
        hint: 'Presque ! Est-ce que la mélodie monte, ou est-ce qu’elle descend ? Réécoute.',
        pads: [[62, 64, 67, 69], [62, 64, 67, 69, 72], [62, 64, 67, 69, 72, 74]],
        lengths: [[2, 3, 3, 4], [3, 4, 4, 5], [4, 5, 5, 6]],
      },
      win: 'Personne ne s’est enfui. Même pas moi ! Et tu as vu le nuage ? Il se balançait. Je crois… je crois qu’il aime la musique.',
      souvenir: { id: 'dranyen', listen: 2, name: 'Le dranyen', icon: ICON.dranyen, text: 'Six cordes, deux par deux : même les cordes sont moins timides à deux.' },
    },
    {
      id: 'cour', name: 'La cour où l’on écoute', learn: 'écouter un son jusqu’au bout', pos: [75, 60], ambience: 'tibetCour', color: COLORS.cour,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#565f98"/><path d="M0 92Q170 70 340 92T680 86V240H0Z" fill="#6f79ae"/><g fill="#fff6cf"><circle cx="110" cy="92" r="1.8"/><circle cx="164" cy="70" r="1.4"/><circle cx="232" cy="84" r="1.8"/><circle cx="470" cy="78" r="1.8"/><circle cx="520" cy="96" r="1.4"/><circle cx="582" cy="72" r="1.8"/></g>${cloud(340, 98, 1.5, { face: 'dort', c: '#eef1fb', shade: '#aab4d8' })}<path d="M0 134H216V204H0ZM464 134H680V204H464Z" fill="#e8e4f0"/><path d="M216 134H464V204H216Z" fill="#dcd6e8"/>${frieze(0, 216, 126, 14)}${frieze(464, 680, 126, 14)}${frieze(216, 464, 134, 12)}${[60, 130].map((x) => pane(x, 180, 20, 26)).join('')}${[550, 620].map((x) => pane(x, 180, 20, 26)).join('')}<path d="M0 204H680V240H0Z" fill="#8f86a8"/><path d="M0 204H680M40 218H170M230 226H450M520 218H650M110 232H220M470 234H590" stroke="#776e93" stroke-width="2.6" stroke-linecap="round"/><path d="M278 222V122M402 222V122" stroke="#7a3322" stroke-width="8" stroke-linecap="round"/><path d="M262 124Q340 108 418 124" fill="none" stroke="#7a3322" stroke-width="9" stroke-linecap="round"/><path d="M262 124Q340 108 418 124" fill="none" stroke="#c96a43" stroke-width="4" stroke-linecap="round"/><ellipse cx="340" cy="226" rx="52" ry="8" fill="#b2434f" stroke="#7c2836" stroke-width="2"/>${put(TINGSHA, 340, 118, 1.5)}<g><path d="M236 224h20l-4 9h-12Z" fill="#c98a3c" stroke="#7a4a1c" stroke-width="1.6"/><circle cx="246" cy="214" r="15" fill="#ffd98a" opacity=".35"/><path d="M246 224Q239 216 246 205Q253 216 246 224Z" fill="#ffcf5a"/></g><g><path d="M426 224h20l-4 9h-12Z" fill="#c98a3c" stroke="#7a4a1c" stroke-width="1.6"/><circle cx="436" cy="214" r="15" fill="#ffd98a" opacity=".35"/><path d="M436 224Q429 216 436 205Q443 216 436 224Z" fill="#ffcf5a"/></g></svg>`,
      who: { creature: tsering, role: 'le vieux chien qui entend tout' },
      story: [
        'Halte ! Qui va là ? Ah, c’est toi. J’ai reconnu tes pas depuis le pont. Et ton ventre aussi : tu as faim. Je suis Tsering, je garde la porte.',
        'Depuis trois semaines, tout le monde crie : « Va-t’en, nuage ! Pousse-toi ! » Mais personne ne lui a demandé ce qu’il voulait. Personne ne l’a écouté.',
        'Écouter, ça s’apprend. On fait sonner une tingsha, une seule fois. Et on suit le son jusqu’à ce qu’il n’y ait plus rien. C’est tout. Assieds-toi là, il y a de la place.',
      ],
      discover: {
        title: 'Écouter jusqu’au bout',
        text: 'Un son ne s’arrête pas d’un coup. Il devient petit, puis minuscule, puis… est-ce qu’il est encore là ? Quand on le suit jusqu’au bout, on entend soudain tout ce qui est autour. Et parfois, on découvre même un son caché dans un autre son.',
        demos: [
          { label: 'Une tingsha, jusqu’au bout', score: { pulse: 0.5, parts: [{ instrument: 'tingsha', notes: held(14, [45, 0.4, 1]), vel: 0.85 }] } },
          { label: 'Et derrière… qui est là ?', score: { pulse: 0.5, parts: [{ instrument: 'tibetCloche', notes: held(16, [45, 0.4, 1]), vel: 0.8 }, { instrument: 'tibetYak', notes: held(16, [60, 9, 1]), vel: 0.36 }] } },
          { label: 'Une voix très, très grave', score: { pulse: 0.5, parts: [{ instrument: 'tibetChant', notes: held(15, [38, 0, 13]), vel: 0.95 }] } },
          { label: 'La petite note cachée dedans', score: { pulse: 0.5, parts: [{ instrument: 'lingbu', notes: held(20, [81, 0, 2.6], [81, 3.4, 2.6]), vel: 0.4 }, { instrument: 'tibetChant', notes: held(20, [38, 6.6, 12]), vel: 0.95 }] } },
        ],
        pads: { instrument: 'tibetChant', midis: [38, 40, 43, 45], text: 'Essaie la voix grave, et tends l’oreille : quand la grosse note change, la petite note cachée change aussi.' },
        truth: 'Faire attention à une seule chose, son souffle ou un son, et y revenir doucement quand on pense à autre chose : c’est une façon de méditer. Suivre sa respiration est un des plus anciens exercices du bouddhisme. Beaucoup de gens le font aussi sans être bouddhistes. Il n’y a rien à gagner, et rien à rater.',
        legendTitle: '🥣 Et les « bols chantants tibétains » ?',
        legend: 'On dit souvent que ces bols sont très anciens, et qu’ils viennent des monastères du Tibet. Mais ceux qui ont cherché n’en ont trouvé aucune preuve ! C’étaient des bols ordinaires, pour manger ou pour les offrandes. On a commencé à en jouer ainsi vers 1970, et la mode a fait le tour du monde. Le son est joli quand même.',
      },
      challenge: {
        type: 'tibetEcoute', skill: 'listening',
        start: 'Rien à attraper, rien à taper. On écoute.',
        early: 'Pas si vite ! Le son est encore là, tout petit. Attends qu’il s’en aille vraiment.',
        hint: 'Je crois que c’était quelqu’un d’autre… On réécoute, tout doucement ?',
        help: 'Cette fois, le visiteur passe un peu plus près de nous. Écoute après le milieu du son.',
        reveal: 'Un souffle… C’est le nuage ! Il écoutait avec toi, depuis le début.',
        finish: 'Chut… Regarde qui est là. Il n’a jamais été fâché : il écoute !',
        levels: [
          { rounds: 3, guests: ['goutte', 'yak', 'neige', 'souffle'], vel: 0.42 },
          { rounds: 4, guests: ['goutte', 'yak', 'neige', 'oiseau', 'souffle'], vel: 0.3 },
          { rounds: 4, guests: ['goutte', 'yak', 'neige', 'oiseau', 'souffle'], vel: 0.24, two: true },
        ],
      },
      win: 'Tu l’as entendu, toi aussi. Ce n’est pas un nuage qui boude, c’est un nuage qui écoute ! Et il attend quelque chose. Monte voir Nyima, au col : elle vole assez haut pour lui parler.',
      souvenir: { id: 'tingsha', listen: 0, name: 'La tingsha', icon: ICON.tingsha, text: 'Deux petites cymbales et une lanière. Un seul coup suffit : après, on écoute.' },
    },
    {
      id: 'col', name: 'Le col du grand ciel', learn: 'une musique qui respire', pos: [90, 34], ambience: 'tibetCol', color: COLORS.col,
      scene: `<svg viewBox="0 0 680 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="680" height="240" fill="#5fb0ec"/><path d="M0 92Q170 68 340 92T680 84V240H0Z" fill="#9ad2f7"/><circle cx="452" cy="64" r="36" fill="#fff3b8" opacity=".5"/><circle cx="452" cy="64" r="21" fill="#ffd45e"/>${peak(96, 196, 150, 140, '#9fb4e0', '#879dd0')}${peak(566, 196, 170, 162, '#9fb4e0', '#879dd0')}${peak(270, 196, 130, 104, '#b2c4e8', '#9db1dc')}${[[196, 92], [214, 84], [232, 77], [250, 84], [268, 92]].map(([x, y]) => wildGoose(x, y, 0.72)).join('')}${mist(150, 0.9)}${cloud(120, 184, 1.05, { o: 0.96 })}${cloud(560, 186, 1.1, { o: 0.96 })}${mist(196, 0.95)}${cloud(396, 128, 0.98, { face: 'dort', shade: '#b9cdea' })}<path d="M0 240V226Q180 196 340 204T680 222V240Z" fill="#a8a08e"/><path d="M0 226Q180 196 340 204T680 222" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M262 206V88" stroke="#7a4a2c" stroke-width="6" stroke-linecap="round"/><path d="M262 92L258 76L266 76Z" fill="#ffc83d" stroke="#b9791c" stroke-width="1.6"/>${flags([30, 158], [262, 96], 20, 10, 20)}${flags([262, 96], [680, 150], 34, 17, 20)}<g>${stone(238, 214, 1.1)}${stone(268, 217, 1.2)}${stone(296, 215, 1)}${stone(252, 201, 1)}${stone(280, 201, 1)}${stone(265, 188, 0.8)}</g></svg>`,
      who: { creature: nyima, role: 'l’oie à tête barrée, pilote de haute montagne' },
      story: [
        'Ici Nyima. Altitude : cinq mille mètres. Visibilité : zéro ! Enfin, sauf au-dessus, où il fait un temps superbe. J’ai traversé le nuage ce matin, et je lui ai posé la question.',
        'Il est arrivé il y a trois semaines, en plein milieu de la musique du matin. Et c’est un nuage très bien élevé : il ne part jamais avant la fin d’un morceau. Or la fin… Pema l’a mangée !',
        'Alors il attend. Poliment. Dans nos pattes. Il ne reste qu’une solution : {ami} et toi, vous allez écrire une nouvelle fin. Avec de l’air dedans, s’il vous plaît. C’est pour un nuage.',
      ],
      discover: {
        title: 'Une musique qui respire',
        text: 'La musique, ce sont des notes… et de l’air entre les notes. Voici une forme qui respire. D’abord un départ, un chemin, et un grand ciel. Puis un espace : on écoute un seul son disparaître. Et le départ revient. C’est la même phrase, mais tu ne l’écoutes plus pareil.',
        demos: [
          { label: 'Sans respirer', score: { pulse: 0.36, parts: [{ instrument: 'lingbu', notes: join(...FINALE), vel: 0.7 }] } },
          { label: 'Avec un espace avant le retour', score: COMPOSE.arrange(FINALE, new Set()) },
          { label: 'Les cymbales se rapprochent', score: { pulse: 0.5, parts: [{ instrument: 'rolmo', notes: join(closer(5, 6), closer(5, 6), held(4, [45, 0, 1])), vel: 1 }] } },
          { label: 'Tous ensemble', score: COMPOSE.arrange(FINALE, new Set(COMPOSE.layers.map((l) => l.id))) },
        ],
        pads: { instrument: 'gyaling', midis: [62, 64, 67, 69, 72, 74], drone: [38, 45, 50], text: 'Le hautbois gyaling. Allume le bourdon, joue trois notes… et laisse un peu d’air avant la suite.' },
        truth: 'Les oies à tête barrée traversent vraiment l’Himalaya. Elles nichent en Mongolie et passent l’hiver au Tibet ou en Inde. Des savants en ont suivi une jusqu’à 7 290 mètres ! Mais elles ne restent pas tout là-haut : elles suivent les montagnes, montent, redescendent, remontent. C’est moins fatigant.',
        legendTitle: '🪷 Dans le bouddhisme tibétain…',
        legend: 'Aux cols et sur les toits, on accroche des drapeaux de prière de cinq couleurs, toujours dans le même ordre : bleu, blanc, rouge, vert, jaune. On y voit souvent le cheval de vent, « lungta ». On dit que le vent emporte les bons souhaits partout, pour tout le monde.',
      },
      challenge: COMPOSE,
      win: 'Écoute… Plus rien. Le dernier petit bout de son vient de partir, et le nuage aussi. Il m’a laissé un message : « Merci, c’était très beau. Et la fin a un petit goût d’herbe. »',
      souvenir: { id: 'nuage', listen: 1, name: 'Le nuage bien élevé', icon: ICON.nuage, text: 'Il a attendu la fin. Et après la fin, il a encore écouté un peu.' },
    },
  ],
};
