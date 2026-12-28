// Draws the nine wall charts on the home page: `npm run charts` writes src/assets/charts/*.svg.
// Every drawing is computed, not sketched: a bouncing ball under gravity, a stem section from a Voronoi
// diagram, folded and faulted strata, the real stars around Orion (scripts/data/orion-field.json), Euclid's proof
// of the Pythagorean theorem. No dependencies. Change a number, run it again, look at the page.
import fs from 'node:fs';

const out = new URL('../src/assets/charts/', import.meta.url);
fs.mkdirSync(out, { recursive: true });
const r1 = n => String(Math.round(n * 10) / 10);
const P = [300, 360]; // portrait sheet
const W = [620, 360]; // wide sheet
const svg = ([w, h], body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
const save = (name, text) => { fs.writeFileSync(new URL(`${name}.svg`, out), text); console.log(name.padEnd(13), (text.length / 1024).toFixed(1) + ' KB'); };
function random(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- Chemistry: the table in the colors of real salts
{
  const symbols = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const place = z => {
    if (z === 1) return [1, 1]; if (z === 2) return [18, 1];
    if (z <= 4) return [z - 2, 2]; if (z <= 10) return [z + 8, 2];
    if (z <= 12) return [z - 10, 3]; if (z <= 18) return [z, 3];
    if (z <= 36) return [z - 18, 4]; if (z <= 54) return [z - 36, 5];
    if (z <= 56) return [z - 54, 6]; if (z <= 71) return [z - 54, 8.35]; if (z <= 86) return [z - 68, 6];
    if (z <= 88) return [z - 86, 7]; if (z <= 103) return [z - 86, 9.35]; return [z - 100, 7];
  };
  const kind = z => {
    if ([3, 11, 19, 37, 55, 87].includes(z)) return ['#c8203f', '#fff'];
    if ([4, 12, 20, 38, 56, 88].includes(z)) return ['#ee6a1f', '#000'];
    if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return ['#6b2a83', '#fff'];
    if ([9, 17, 35, 53, 85, 117].includes(z)) return ['#0b4fb3', '#fff'];
    if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return ['#5aa9e6', '#000'];
    if ([5, 14, 32, 33, 51, 52].includes(z)) return ['#12805c', '#fff'];
    if ([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z)) return ['#8bbf3f', '#000'];
    if (z >= 57 && z <= 71) return ['#e0568f', '#000'];
    if (z >= 89 && z <= 103) return ['#b98ad0', '#000'];
    return ['#f5c518', '#000'];
  };
  const s = 32, x0 = 22, y0 = 22;
  let body = `<rect width="620" height="360" fill="#fff"/>`;
  symbols.forEach((sym, i) => {
    const z = i + 1, [c, r] = place(z), [fill, ink] = kind(z), x = x0 + (c - 1) * s, y = y0 + (r - 1) * s;
    body += `<rect x="${r1(x)}" y="${r1(y)}" width="30" height="30" fill="${fill}"/><text x="${r1(x + 15)}" y="${r1(y + 20.5)}" fill="${ink}">${sym}</text>`;
  });
  save('chemistry', svg(W, `<g font-size="14" font-weight="700" text-anchor="middle">${body}</g>`));
}

// ---------------------------------------------------------------- Physics: a strobe photograph of a bouncing ball
{
  const floor = 300, ball = 8.5, g = 2100, dt = 1 / 48, vx = 128, bounce = 0.8;
  let x = -10, y = 46, vy = 60, balls = [];
  for (let i = 0; x < 312; i++) {
    balls.push([x, y]);
    let t = dt;
    while (t > 0) {
      const a = g / 2, b = vy, c = y - (floor - ball);
      const hit = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
      if (hit > 1e-6 && hit <= t) { x += vx * hit; vy = -(vy + g * hit) * bounce; y = floor - ball - 1e-6; t -= hit; if (Math.abs(vy) < 40) { vy = 0; x += vx * t; t = 0; } }
      else { x += vx * t; y += vy * t + a * t * t; vy += g * t; t = 0; }
    }
  }
  let body = `<rect width="300" height="360" fill="#000"/><rect y="${floor}" width="300" height="60" fill="#161616"/>`;
  body += `<g fill="#fff" stroke="#000" stroke-width=".9">${balls.map(([a, b]) => `<circle cx="${r1(a)}" cy="${r1(b)}" r="${ball}"/>`).join('')}</g>`;
  // The boxwood meter stick at the foot of the picture.
  body += `<rect y="322" width="300" height="38" fill="#f2b90f"/><path stroke="#000" stroke-width="1" d="${Array.from({ length: 61 }, (_, i) => `M${i * 5 + 0.5} 322v${i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6}`).join('')}"/>`;
  body += `<g font-size="12" font-weight="700" fill="#000" text-anchor="middle">${[1, 2, 3, 4, 5].map(i => `<text x="${i * 50 + 0.5}" y="350">${i * 10}</text>`).join('')}</g>`;
  save('physics', svg(P, body));
}

// ---------------------------------------------------------------- Biology: a stem section, safranin and fast green
{
  const rnd = random(11), cx = 318, cy = 388, R = 338;
  const bundles = [96, 119, 142, 165].map(d => (d + 90) * Math.PI / 180).map(a => ({ a, r: 222 }));
  const tissue = (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
    if (r > R) return null;
    if (r > R - 11) return 'epidermis';
    if (r > R - 34) return 'collenchyma';
    for (const b of bundles) {
      const a = Math.atan2(dy, dx), da = ((a - b.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI, u = r - b.r, v = da * r;
      const half = 27 * Math.sqrt(Math.max(0, 1 - ((u - 2) / 47) ** 2));
      if (Math.abs(v) < half) return u > 32 ? 'cap' : u > 13 ? 'phloem' : u > 7 ? 'cambium' : 'xylem';
    }
    return r > 262 ? 'cortex' : 'pith';
  };
  const spacing = { epidermis: 8, collenchyma: 8, cortex: 14, cap: 5.6, phloem: 5.4, cambium: 4.6, xylem: 9, pith: 21 };
  const look = { // wall, lumen, wall thickness
    epidermis: ['#8c1230', '#f6c9d2', 1.5], collenchyma: ['#0b7f78', '#cfeae6', 2.2], cortex: ['#0b7f78', '#eaf6f4', 1],
    cap: ['#a8152f', '#f3a9b6', 1.7], phloem: ['#0a6a64', '#8fd0c8', 1], cambium: ['#0a6a64', '#c6e8e3', .8], xylem: ['#c21f3a', '#fdeef1', 2.2], pith: ['#2f9b92', '#f7fbfb', 1],
  };
  const pts = [];
  for (let tries = 0; tries < 90000; tries++) {
    const x = rnd() * 330 - 15, y = rnd() * 390 - 15, t = tissue(x, y);
    if (!t) continue;
    const s = spacing[t] * (t === 'xylem' ? 0.62 + rnd() * 0.75 : 0.9 + rnd() * 0.2);
    if (pts.every(p => (p.x - x) ** 2 + (p.y - y) ** 2 > ((s + p.s) / 2) ** 2)) pts.push({ x, y, s, t });
  }
  const guards = Array.from({ length: 300 }, (_, i) => { const a = Math.PI + (i / 299) * (Math.PI / 2) * 1.04 - 0.03; return { x: cx + Math.cos(a) * (R + 5), y: cy + Math.sin(a) * (R + 5) }; });
  const cell = p => { // Voronoi cell by clipping a box with the bisector of every near neighbor
    let poly = [[p.x - 24, p.y - 24], [p.x + 24, p.y - 24], [p.x + 24, p.y + 24], [p.x - 24, p.y + 24]];
    for (const q of p.t === 'epidermis' ? [...pts, ...guards] : pts) {
      if (q === p || Math.abs(q.x - p.x) > 50 || Math.abs(q.y - p.y) > 50) continue;
      const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, nx = q.x - p.x, ny = q.y - p.y, side = ([x, y]) => (x - mx) * nx + (y - my) * ny, next = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
        if (sa <= 0) next.push(a);
        if (sa * sb < 0) { const k = sa / (sa - sb); next.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
      }
      poly = next; if (!poly.length) break;
    }
    return poly;
  };
  const centroid = poly => { let a = 0, x = 0, y = 0; poly.forEach(([x1, y1], i) => { const [x2, y2] = poly[(i + 1) % poly.length], k = x1 * y2 - x2 * y1; a += k; x += (x1 + x2) * k; y += (y1 + y2) * k; }); return [x / (3 * a), y / (3 * a)]; };
  for (let pass = 0; pass < 2; pass++) { const moved = pts.map(p => centroid(cell(p))); pts.forEach((p, i) => { if (tissue(...moved[i]) === p.t) [p.x, p.y] = moved[i]; }); }
  const groups = {};
  for (const p of pts) {
    if (p.x < -14 || p.y < -14) continue;
    const poly = cell(p), [gx, gy] = centroid(poly), wall = look[p.t][2];
    const lim = poly.map(([x, y]) => { const d = Math.hypot(x - gx, y - gy); const k = Math.max(0.2, (d - wall) / d); return [gx + (x - gx) * k, gy + (y - gy) * k]; });
    const mid = lim.map((a, i) => { const b = lim[(i + 1) % lim.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; });
    let d = `M${r1(mid.at(-1)[0])} ${r1(mid.at(-1)[1])}`;
    lim.forEach((a, i) => { d += `Q${r1(a[0])} ${r1(a[1])} ${r1(mid[i][0])} ${r1(mid[i][1])}`; });
    (groups[p.t] ??= []).push(d);
  }
  const ring = (t, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${look[t][0]}"/>`;
  let body = `<rect width="300" height="360" fill="#fbf4f8"/>` + ring('epidermis', R + 1) + ring('cortex', R - 11) + ring('pith', 262);
  for (const b of bundles) { const x = cx + Math.cos(b.a) * (b.r + 2), y = cy + Math.sin(b.a) * (b.r + 2), deg = r1(b.a * 180 / Math.PI); body += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${deg})"><ellipse rx="49" ry="28" fill="${look.phloem[0]}"/><path d="M5 -28A49 28 0 0 0 5 28Z" fill="${look.xylem[0]}"/><path d="M30 -23A49 28 0 0 1 30 23Z" fill="${look.cap[0]}"/></g>`; }
  for (const [t, d] of Object.entries(groups)) body += `<path fill="${look[t][1]}" d="${d.join('')}"/>`;
  save('biology', svg(P, body));
}

// ---------------------------------------------------------------- Earth science: folded, faulted strata
{
  const colors = [['#f9f97f'], ['#fd9a52', 'sand'], ['#7fc64e', 'brick'], ['#34b2c9', 'shale'], ['#b04ec4', 'sand'], ['#f04028', 'shale'], ['#67a599', 'brick'], ['#cb8c37', 'sand'], ['#009270', 'shale'], ['#f7899f', 'granite']];
  const top = [18, 20, 42, 34, 26, 30, 42, 34, 34, 200];
  const surface = x => 128 - 62 * Math.exp(-(((x - 92) / 46) ** 2)) - 34 * Math.exp(-(((x - 168) / 34) ** 2)) + 26 * Math.exp(-(((x - 262) / 60) ** 2)) - 6 * Math.sin(x / 13) * Math.exp(-(((x - 110) / 70) ** 2));
  const fold = x => -58 * Math.cos((x - 92) / 46) * Math.exp(-(((x - 92) / 150) ** 2)) + 6 * Math.sin(x / 37);
  const faultX = y => 214 + (y - 180) * 0.34;
  let body = `<rect width="300" height="360" fill="#e9f5fb"/>`, depth = 40;
  const line = (d, shift) => { const p = []; for (let x = -20; x <= 340; x += 5) p.push(`${x} ${r1(148 + d + fold(x) * (1 - d / 620) + shift)}`); return p; };
  let left = '', right = '';
  colors.forEach(([fill, pattern], i) => {
    const d0 = depth - 90; depth += top[i];
    for (const [side, shift] of [['l', 0], ['r', 46]]) {
      const d = `M${line(d0, shift).join('L')}V900H-20Z`;
      const shape = `<path d="${d}" fill="${fill}"/>${pattern ? `<path d="${d}" fill="url(#${pattern})"/>` : ''}<path d="M${line(d0, shift).join('L')}" fill="none" stroke="#000" stroke-width="1.1"/>`;
      if (side === 'l') left += shape; else right += shape;
    }
  });
  const ground = []; for (let x = -4; x <= 304; x += 4) ground.push(`${x} ${r1(surface(x))}`);
  const fy = 262, fx = faultX(fy);
  body += `<g clip-path="url(#land)"><rect width="300" height="360" fill="#7fc64e"/><g clip-path="url(#west)">${left}</g><g clip-path="url(#east)">${right}</g><path d="M${r1(faultX(0))} 0L${r1(faultX(380))} 380" stroke="#000" stroke-width="2.6"/>`;
  body += `<g fill="none" stroke="#fff" stroke-width="2.4">${[14, 27, 41, 56].map((r, i) => `<circle cx="${r1(fx)}" cy="${fy}" r="${r}" stroke-opacity="${1 - i * 0.16}"/>`).join('')}</g><circle cx="${r1(fx)}" cy="${fy}" r="5.5" fill="#fff" stroke="#000" stroke-width="1.6"/></g>`;
  body += `<path d="M${ground.join('L')}" fill="none" stroke="#000" stroke-width="2"/>`;
  const defs = `<clipPath id="land"><path d="M${ground.join('L')}V360H-4Z"/></clipPath><clipPath id="west"><path d="M-10 -10H${r1(faultX(-10))}L${r1(faultX(380))} 380H-10Z"/></clipPath><clipPath id="east"><path d="M310 -10H${r1(faultX(-10))}L${r1(faultX(380))} 380H310Z"/></clipPath>`
    + `<pattern id="sand" width="9" height="9" patternUnits="userSpaceOnUse"><g fill="#000" fill-opacity=".55"><circle cx="2" cy="2" r=".9"/><circle cx="6.5" cy="6.5" r=".9"/></g></pattern>`
    + `<pattern id="brick" width="18" height="12" patternUnits="userSpaceOnUse"><path d="M0 .5H18M0 6.5H18M4.5 .5V6.5M13.5 6.5V12" stroke="#000" stroke-opacity=".5" fill="none"/></pattern>`
    + `<pattern id="shale" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M1 2H8M9 6H16" stroke="#000" stroke-opacity=".5" fill="none"/></pattern>`
    + `<pattern id="granite" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M2 4h5M4.500 1.500v5M10 12h5M12.500 9.500v5" stroke="#000" stroke-opacity=".55" fill="none"/></pattern>`;
  save('earth', svg(P, body, defs));
}

// ---------------------------------------------------------------- Astronomy: Orion on a glass negative
{
  const { stars, lines, centre: [r0, d0] } = JSON.parse(fs.readFileSync(new URL('./data/orion-field.json', import.meta.url)));
  const rad = Math.PI / 180, scale = 392;
  const project = ([ra, dec]) => { // gnomonic, east to the left as on the sky
    const da = (ra - r0) * rad, d = dec * rad, d00 = d0 * rad, c = Math.sin(d00) * Math.sin(d) + Math.cos(d00) * Math.cos(d) * Math.cos(da);
    return [150 - scale * Math.cos(d) * Math.sin(da) / c, 172 - scale * (Math.cos(d00) * Math.sin(d) - Math.sin(d00) * Math.cos(d) * Math.cos(da)) / c];
  };
  const inside = ([x, y], m = 0) => x > -m && x < 300 + m && y > -m && y < 360 + m;
  const rnd = random(5);
  let body = `<rect width="300" height="360" fill="#e4ebf0"/>`;
  body += `<g fill="#000" fill-opacity=".32">${Array.from({ length: 420 }, () => `<circle cx="${r1(rnd() * 300)}" cy="${r1(rnd() * 360)}" r="${r1(0.25 + rnd() ** 3 * 0.55)}"/>`).join('')}</g>`;
  body += `<path fill="none" stroke="#1f3f8f" stroke-width="1.1" d="${lines.flatMap(([, segs]) => segs).flatMap(seg => { const p = seg.map(project); return p.slice(1).filter((_, i) => inside(p[i], 30) || inside(p[i + 1], 30)).map((q, i) => { const a = p[p.indexOf(q) - 1]; const len = Math.hypot(q[0] - a[0], q[1] - a[1]), k = Math.min(0.3, 7 / len); return `M${r1(a[0] + (q[0] - a[0]) * k)} ${r1(a[1] + (q[1] - a[1]) * k)}L${r1(q[0] + (a[0] - q[0]) * k)} ${r1(q[1] + (a[1] - q[1]) * k)}`; }); }).join('')}"/>`;
  let names = '';
  body += `<g fill="#000">${stars.map(([ra, dec, mag, name]) => { const p = project([ra, dec]); if (!inside(p, 8)) return ''; const r = Math.max(0.7, 6.6 * 10 ** (-0.105 * (mag + 1.4))); if (name && inside(p, -14)) { const right = !['Betelgeuse', 'Aldebaran'].includes(name), drop = name === 'Sirius' ? 20 : 4; if (['Betelgeuse', 'Rigel', 'Sirius', 'Aldebaran', 'Bellatrix'].includes(name)) names += `<text x="${r1(p[0] + (right ? r + 5 : -r - 5))}" y="${r1(p[1] + drop)}" text-anchor="${right ? 'start' : 'end'}">${name}</text>`; } return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(r)}"/>`; }).join('')}</g>`;
  body += `<g fill="#1f3f8f" font-size="15" font-style="italic" font-family="Georgia,'Times New Roman',serif">${names}</g>`;
  save('astronomy', svg(P, body));
}

// ---------------------------------------------------------------- Geometry: Euclid I.47 told in color
{
  // Right angle at C; each leg's square has the color of the part of the big square with the same area.
  const c = 128, a = c * 0.6, b = c * 0.8, A = [86, 196], B = [A[0] + c, A[1]], C = [A[0] + a * a / c, A[1] - a * b / c];
  const foot = [C[0], A[1]], q = p => p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');
  const square = (p, s) => { const dx = s[0] - p[0], dy = s[1] - p[1]; return [p, s, [s[0] + dy, s[1] - dx], [p[0] + dy, p[1] - dx]]; };
  const fill = (points, color) => `<path fill="${color}" d="M${q(points)}Z"/>`;
  let body = `<rect width="300" height="360" fill="#fff"/>`;
  body += fill(square(A, C), '#d3271d') + fill(square(C, B), '#14508f') + fill([A, foot, [foot[0], A[1] + c], [A[0], A[1] + c]], '#d3271d') + fill([foot, B, [B[0], A[1] + c], [foot[0], A[1] + c]], '#14508f') + fill([A, C, B], '#f6b91a');
  body += `<path fill="none" stroke="#000" stroke-width="3.5" stroke-linejoin="miter" d="M${q([A, C, B])}Z"/><path stroke="#fff" stroke-width="3" d="M${r1(foot[0])} ${A[1] + 2}V${A[1] + c}"/>`;
  save('geometry', svg(P, `<rect width="300" height="360" fill="#fff"/><g transform="translate(150 182) scale(1.12) translate(-146 -186)">${body.replace(/<rect[^>]*>/, '')}</g>`));
}

// ---------------------------------------------------------------- Spreadsheets: a column chart made of cells
{
  const cw = 58, ch = 29, x0 = 40, y0 = 70, cols = 10, rows = 10, heights = [2, 3, 3, 5, 4, 6, 7], green = '#0f7a49';
  let body = `<rect width="620" height="360" fill="#fff"/><rect width="620" height="42" fill="${green}"/><text x="20" y="28" font-size="19" font-weight="700" fill="#fff">=SUM(C9:I9)</text>`;
  body += `<rect y="42" width="620" height="28" fill="#dfeee6"/><rect y="42" width="40" height="318" fill="#dfeee6"/>`;
  body += `<path stroke="#a9cbb9" stroke-width="1" d="${Array.from({ length: cols + 1 }, (_, i) => `M${x0 + i * cw + .5} 42V360`).join('')}${Array.from({ length: rows + 1 }, (_, i) => `M0 ${y0 + i * ch + .5}H620`).join('')}"/>`;
  body += `<g font-size="14" font-weight="600" fill="#0b5a36" text-anchor="middle">${Array.from({ length: cols }, (_, i) => `<text x="${x0 + i * cw + cw / 2}" y="61">${'ABCDEFGHIJ'[i]}</text>`).join('')}${Array.from({ length: rows }, (_, i) => `<text x="20" y="${y0 + i * ch + 20}">${i + 1}</text>`).join('')}</g>`;
  heights.forEach((h, i) => { for (let k = 0; k < h; k++) body += `<rect x="${x0 + (i + 2) * cw + 2.5}" y="${y0 + (7 - k) * ch + 2.500}" width="${cw - 4}" height="${ch - 4}" fill="${i === 6 ? '#f5c518' : green}"/>`; });
  body += `<g font-size="16" font-weight="700" fill="#000" text-anchor="end">${heights.map((h, i) => `<text x="${x0 + (i + 3) * cw - 9}" y="${y0 + 8 * ch + 20}">${h * 10}</text>`).join('')}<text x="${x0 + 2 * cw - 9}" y="${y0 + 8 * ch + 20}">300</text></g>`;
  body += `<rect x="${x0 + cw}" y="${y0 + 8 * ch}" width="${cw}" height="${ch}" fill="none" stroke="#000" stroke-width="3.500"/><rect x="${x0 + 2 * cw - 5}" y="${y0 + 9 * ch - 5}" width="10" height="10" fill="#000" stroke="#fff" stroke-width="2"/>`;
  save('spreadsheets', svg(W, body));
}

// ---------------------------------------------------------------- KidsCode: blocks that snap together
{
  // A block with a notch on top and a tab below; `inner` makes a C-shaped block that holds others.
  const notch = (x, dir) => dir > 0 ? `h16l5 7h14l5 -7` : `h-0l-5 7h-14l-5 -7h-16`;
  const block = (x, y, w, h, fill, label, first) => `<path fill="${fill}" d="M${x} ${y}${first ? `h${w}` : `${notch(x, 1)}h${w - 40}`}v${h}h${-(w - 40)}${notch(x, -1)}z"/>${label}`;
  const text = (x, y, words, value) => `<text x="${x}" y="${y}" font-size="21" font-weight="700" fill="#fff">${words}</text>${value ? `<rect x="${value[1]}" y="${y - 20}" width="${value[2] ?? 34}" height="27" rx="13.5" fill="#fff"/><text x="${value[1] + (value[2] ?? 34) / 2}" y="${y}" font-size="19" font-weight="700" text-anchor="middle" fill="#000">${value[0]}</text>` : ''}`;
  let body = `<rect width="300" height="360" fill="#ffcf3f"/>`;
  body += `<path fill="#000" d="M34 72q0 -26 26 -26h60q26 0 26 26h100v46h-172l-5 7h-14l-5 -7h-16z"/>${text(52, 102, 'when I press go')}`;
  // repeat: a C block
  body += `<path fill="#0b6b57" d="M34 118h16l5 7h14l5 -7h172v46h-152l-5 7h-14l-5 -7h-16v98h16l5 7h14l5 -7h152v34h-172l-5 7h-14l-5 -7h-16z"/>${text(52, 148, 'repeat', ['3', 128])}`;
  body += block(54, 164, 192, 49, '#d6452b', text(72, 196, 'step', ['2', 124]));
  body += block(54, 213, 192, 49, '#2355c4', text(72, 245, 'turn left'));
  save('kids', svg(P, body));
}

// ---------------------------------------------------------------- Fiction & Fact Library: a shelf of its tools
{
  const o = '#e4551b', b = '#1f55a5', n = '#1c2150', w = '#ffffff';
  const books = [['Plot Diagram Builder', o, n, 46, 268], ['Fables', w, n, 32, 214], ['Fiction or Nonfiction', n, '#ffcb2e', 52, 290], ['Figurative Language', o, '#fff', 38, 252], ['Fact or Opinion', b, '#fff', 58, 226], ['Main Idea', w, b, 34, 282], ['Cause and Effect', b, '#ffcb2e', 46, 262], ['Reading Level', n, '#fff', 40, 238], ['Parts of Speech', '#ffcb2e', n, 52, 256], ['Context Clues', o, '#fff', 36, 224], ['Word Builder', n, '#fff', 48, 276], ['Reading Speed', b, '#fff', 40, 244]];
  const total = books.reduce((s, k) => s + k[3], 0) + (books.length - 1) * 2;
  let x = (620 - total) / 2, body = `<rect width="620" height="360" fill="#ffcb2e"/><rect y="326" width="620" height="34" fill="${n}"/>`;
  books.forEach(([title, fill, ink, width, height], i) => {
    const y = 326 - height, band = fill === w ? o : ink, mid = x + width / 2, size = Math.min(31, width * 0.68);
    const stroke = fill === '#ffcb2e' ? ` stroke="${n}" stroke-width="2"` : '';
    body += `<rect x="${r1(x + (stroke ? 1 : 0))}" y="${y}" width="${width - (stroke ? 2 : 0)}" height="${height}" fill="${fill}"${stroke}/>`;
    body += i % 3 === 0 ? `<path fill="${band}" d="M${r1(x)} ${y + 14}h${width}v4h${-width}zM${r1(x)} ${326 - 22}h${width}v4h${-width}z"/>` : i % 3 === 1 ? `<rect x="${r1(x)}" y="${326 - 34}" width="${width}" height="20" fill="${band}"/>` : `<circle cx="${r1(mid)}" cy="${326 - 24}" r="${r1(width * 0.2)}" fill="${band}"/>`;
    body += `<text transform="translate(${r1(mid - size * 0.35)} ${y + 28}) rotate(90)" font-size="${r1(size)}" font-weight="800" fill="${ink}">${title}</text>`;
    x += width + 2;
  });
  save('reading', svg(W, `<g font-family="'Sofia Sans Extra Condensed'">${body}</g>`));
}
