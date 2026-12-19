/* Letralia TRANSMEDIA · aplicación de una sola página, sin dependencias. Los datos llegan en window.LT (datos/transmedia.js). */
(() => {
'use strict';
const D = window.LT, M = D.meta, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const norma = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = (x, d = 0) => x == null ? '–' : x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const mes = m => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][+m.slice(5) - 1];
const VENTANA = M.meses.length > 1 ? `${mes(M.meses[0])}-${mes(M.meses.at(-1))} de ${M.meses.at(-1).slice(0, 4)}` : M.meses.length ? `${mes(M.meses[0])} de ${M.meses[0].slice(0, 4)}` : 'sin datos';
const FECHA = M.fecha.split('-').reverse().join('/');
const LENG = { es: 'Español', ca: 'Catalán', gl: 'Gallego', eu: 'Euskera', en: 'Inglés', fr: 'Francés' }, LENGS = 'español, catalán, gallego, euskera, inglés y francés';
const anio = y => y == null ? 's. f.' : y < 0 ? `${-y} a. C.` : String(y);
const mayus = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const med = l => { const s = [...l].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : null; };
const veces = r => r >= 10 ? N(r) : N(r, 1);

// ------------------------------------------------------------------ formatos: el color es suyo en toda la web
const COL = { lit: '#e6007e', comic: '#ff3b00', escena: '#8b1cf0', cine: '#f5b900', tv: '#0050ff', vj: '#00a84f', otros: '#7a7a7a' };
const UNO = { lit: 'obra literaria', comic: 'cómic', escena: 'obra escénica o musical', cine: 'película', tv: 'serie', vj: 'videojuego', otros: 'obra' };
const DE = { lit: 'las obras literarias', comic: 'los cómics', escena: 'las obras escénicas y musicales', cine: 'las películas', tv: 'las series', vj: 'los videojuegos', otros: 'los otros formatos' };
const FM = M.formatos.map(([k, n], i) => ({ i, k, n, c: 'f-' + k, col: COL[k], uno: UNO[k], de: DE[k] }));
// las cuatro fuentes. Nunca se suman; cada una se lee como percentil dentro del formato de la obra
const F = {
  vis: { n: 'Atención social', f: 'Vistas en Wikipedia', l: 'A', p: 'p_vis' },
  wik: { n: 'Alcance', f: 'Wikipedias con artículo', l: 'W', p: 'p_wik' },
  pub: { n: 'Público de su medio', f: 'IMDb u Open Library', l: 'P', p: 'p_pub' },
  rec: { n: 'Reconocimiento', f: 'Premios y candidaturas', l: 'R', p: 'p_rec' } };
const FK = Object.keys(F), esTop = (o, k) => o[F[k].p] >= 90;

// ------------------------------------------------------------------ obras, enlaces y universos
const O = D.obr.map((a, i) => { const o = { i }; M.campos.forEach((c, k) => o[c] = a[k]); o.b = norma(o.t); o.ma = []; o.hi = []; o.fm = FM[o.f]; o.rec = (2 * o.gan + o.nom) || null; o.tr = FK.filter(k => esTop(o, k)).length; return o; });
D.obr = null;
D.enl.forEach(([h, m, p]) => { O[h].ma.push(O[m]); O[m].hi.push(O[h]); });
const POR = new Map(O.map(o => [o.q, o]));
const linaje = (o, c) => { const s = new Set(), pila = [...o[c]]; while (pila.length) { const x = pila.pop(); if (!s.has(x)) { s.add(x); pila.push(...x[c]); } } return s; };
const grupos = new Map(); O.forEach(o => { let l = grupos.get(o.u); if (!l) grupos.set(o.u, l = []); l.push(o); });
const U = [...grupos.values()].map(l => {
  l.forEach(o => { o.nd = linaje(o, 'hi').size; });
  // año estimado de las obras sin fecha, solo para dibujarlas: junto a sus fuentes o a sus derivadas
  for (let k = 0; k < 3; k++) l.forEach(o => { if (o.ye == null) { const a = o.ma.map(x => x.ye ?? x.y).filter(x => x != null), b = o.hi.map(x => x.ye ?? x.y).filter(x => x != null); o.ye = o.y ?? (a.length ? Math.max(...a) : b.length ? Math.min(...b) : null); } });
  const raices = l.filter(o => !o.ma.length), org = [...raices].sort((a, b) => (a.y ?? 9999) - (b.y ?? 9999) || b.nd - a.nd)[0] || l[0];
  const con = l.filter(o => o.vis), vis = con.reduce((a, o) => a + o.vis, 0), lid = [...con].sort((a, b) => b.vis - a.vis)[0] || null, ys = l.map(o => o.y).filter(y => y != null);
  const der = l.filter(o => o !== org && o.vis).sort((a, b) => b.vis - a.vis)[0] || null;
  const u = { l, org, raices, id: org.q, n: org.t, b: norma(org.t), fs: [...new Set(l.map(o => o.f))].sort((a, b) => a - b), vis, lid, der, esp: org.esp, y0: ys.length ? Math.min(...ys) : null, y1: ys.length ? Math.max(...ys) : null,
    cuota: vis && org.vis ? org.vis / vis * 100 : null, salto: der && org.vis ? der.vis / org.vis : null, ne: l.reduce((a, o) => a + o.ma.length, 0) };
  u.nf = u.fs.length; const baja = new Set(), pila = [org]; while (pila.length) for (const h of pila.pop().hi) if (!baja.has(h)) { baja.add(h); pila.push(h); }
  u.eclipse = !!(lid && lid !== org && org.vis && baja.has(lid));     // solo eclipsa quien desciende del original, no otra fuente del universo
  l.forEach(o => { o.U = u; o.org = o === org; o.ye ??= u.y0 ?? 2000; });
  return u;
}).sort((a, b) => b.nf - a.nf || b.vis - a.vis);
const PORU = new Map(U.map(u => [u.id, u]));
O.forEach(o => { o.deEsp = o.esp || [...linaje(o, 'ma')].some(x => x.esp); });
const ENL = D.enl.map(([h, m, p, c]) => ({ h: O[h], m: O[m], p, c }));
// tres clases de enlace: adaptacion (cambia de formato), version (mismo formato: remake, nueva version) y serie derivada (P2512)
ENL.forEach(e => { e.k = e.p === 'P2512' ? 'spin' : e.h.f !== e.m.f ? 'adap' : 'ver'; });
const REL = new Map(ENL.map(e => [e.h.i + '-' + e.m.i, e])), KREL = { adap: 'adaptación', ver: 'versión en el mismo formato', spin: 'serie derivada' };
const rel = (h, m) => { const e = REL.get(h.i + '-' + m.i); return e ? ` · <b>${KREL[e.k]}</b>${e.c ? '' : ' · sin contrastar'}` : ''; };
const FIRME = new Set(ENL.filter(e => e.c).map(e => e.h.i + '-' + e.m.i)), NFIRME = FIRME.size;
const NCON = Object.fromEntries(FK.map(k => [k, FM.map(f => O.filter(o => o.f === f.i && o[F[k].p] != null).length)]));

// ------------------------------------------------------------------ piezas
const url = (t, q) => `#/${t}/${q}`;
const aO = o => `<a href="${url('obra', o.q)}">${esc(o.t)}</a>`, aU = u => `<a href="${url('universo', u.id)}">${esc(u.n)}</a>`;
const tipo = o => (o.sub || o.fm.uno).toLowerCase();
const fm = (o, t) => `<span class="fm ${o.fm.c}${o.esp ? '' : ' fuera'}" title="${o.esp ? 'Obra española' : 'Obra de fuera de España'}">${esc(t ?? o.fm.n)}</span>`;
const fmF = f => `<span class="fm ${f.c}">${f.n}</span>`;
const fms = u => `<span class="fms" role="img" aria-label="Formatos: ${u.fs.map(i => FM[i].n).join(', ')}">${FM.map(f => `<i class="${u.fs.includes(f.i) ? f.c : 'no'}" title="${f.n}${u.fs.includes(f.i) ? '' : ': no'}"></i>`).join('')}</span>`;
const ORG = '<span class="org">origen</span>';
const casillas = o => `<span class="casillas ${o.fm.c}" role="img" aria-label="En el top 10 % de su formato en: ${FK.filter(k => esTop(o, k)).map(k => F[k].n).join(', ') || 'ninguna'}">${FK.map(k => {
  const on = esTop(o, k), nd = o[F[k].p] == null;
  return `<i class="cs${on ? ' on' : nd ? ' nd' : ''}" title="${F[k].n}: ${on ? 'en el top 10 % de ' + o.fm.de : nd ? 'sin dato comparable' : 'fuera del top 10 %'}">${F[k].l}</i>`; }).join('')}</span>`;
const subO = o => [mayus(tipo(o)), anio(o.y), o.fir].filter(Boolean).map(esc).join(' · ');
const pct = (o, k) => { const v = o[F[k].p]; return v == null ? '<span class="nc-o" title="Sin dato comparable">–</span>' : `<span class="pc${v >= 90 ? ' alto' : ''}">${N(v)}</span><span class="pb ${o.fm.c}" aria-hidden="true"><i style="width:${v}%"></i></span>`; };
const valor = (o, k) => k === 'vis' ? (o.vis ? `${N(o.vis)} vistas` : 'sin vistas') : k === 'wik' ? `${N(o.wik)} ${o.wik === 1 ? 'Wikipedia' : 'Wikipedias'}` : k === 'pub' ? (o.pf === 'ol' ? `${N(o.pub)} lectores en Open Library` : o.pf === 'imdb' ? 'votos en IMDb, solo en percentil' : 'sin dato') : (o.gan || o.nom ? `${N(o.gan)} ${o.gan === 1 ? 'premio' : 'premios'} y ${N(o.nom)} ${o.nom === 1 ? 'candidatura' : 'candidaturas'}` : 'sin premios anotados');
const letra = l => l ? `<span class="letra l-${l}" title="Nota de IMDb: ${{ A: '8 o más', B: 'de 7 a 7,9', C: 'de 6 a 6,9', D: 'de 5 a 5,9', E: 'menos de 5' }[l]}">${l}</span>` : '';
const titulo = t => document.title = (t ? t + ' · ' : '') + 'Letralia TRANSMEDIA';
const barrasH = (l, c = '') => { const m = Math.max(...l.map(x => x[1])) || 1; return `<div class="barras-h ${c}">${l.map(([t, v, e, cl = '']) => `<div class="bh ${cl}"><span class="bh-l">${t}</span><span class="bh-b"><i style="width:${v / m * 100}%${cl ? ';background:var(--p)' : ''}"></i></span><span class="bh-n">${e ?? N(v)}</span></div>`).join('')}</div>`; };
const leyF = (l = FM) => `<p class="ley-f">${l.map(fmF).join('')}<span class="fm f-otros fuera" style="--p:#000">Hueco: obra de fuera de España</span></p>`;
const ico = d => `<svg class="ico" viewBox="0 0 24 24">${d}</svg>`;
const ICO = { uni: ico('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><circle cx="12" cy="6" r="3"/><path d="M10.500 8.600 7.500 14.400M13.500 8.600l3 5.800"/>'), obr: ico('<path d="M4 4h11v16H4zM15 8h5v12h-5M7 8h5M7 12h5M7 16h3"/>'), flu: ico('<path d="M3 6c8 0 10 12 18 12M3 18c8 0 10-12 18-12"/>'), map: ico('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'), tie: ico('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>') };
const NODOS = '<svg viewBox="0 0 32 26"><path d="M8 19 16 7l8 12"/><circle cx="16" cy="7" r="4.200"/><circle cx="8" cy="19" r="4.200"/><circle cx="24" cy="19" r="4.200"/></svg>';
const ctl = (P, grupos) => `<div class="ctl-esc"><div class="vista">${grupos.map(([k, t, ops, c = '']) => `<div class="grupo ${c}"><span class="rot">${t}</span><div class="seg">${ops.map(([o, n]) => `<button${(P[k] ?? '') === String(o) ? ' class="activo"' : ''} data-k="${k}" data-v="${o}">${n}</button>`).join('')}</div></div>`).join('')}</div></div>`;
const OPF = [['', 'Todos'], ...FM.map(f => [f.k, f.n])], fK = k => FM.find(f => f.k === k);
/** los botones de un panel cambian la ruta sin apilar historial y vuelven a pintar */
const cablea = (raiz, P, base, pinta) => $$('.seg button', raiz).forEach(b => b.onclick = () => { if (b.dataset.v === '') delete P[b.dataset.k]; else P[b.dataset.k] = b.dataset.v; delete P.pg; history.replaceState(null, '', `#/${base}?` + new URLSearchParams(P)); const y = scrollY; pinta(); scrollTo(0, y); });

function cabecera(act) {
  const n = [['universos', 'Universos'], ['ver', 'Visualización'], ['indicadores', 'Indicadores'], ['descargas', 'Descargas'], ['acerca', 'Acerca de']];
  $('#cab').innerHTML = `<a class="marca" href="#/"><img src="assets/logo.png" alt=""><span>Letralia <b class="top10">TRANSMEDIA</b></span></a><nav>${n.map(([k, t]) => `<a href="#/${k}"${act === k ? ' class="activo"' : ''}>${t}</a>`).join('')}</nav>
  <a class="jugar-cab${act === 'que-fue-primero' ? ' activo' : ''}" href="#/que-fue-primero" aria-label="¿Qué fue primero?: el juego de Letralia TRANSMEDIA">${NODOS}<span class="top10">Play!</span></a>`;
}
function buscador(caja) {
  const inp = $('input', caja), res = $('.qres', caja), val = (b, q) => b === q ? 0 : b.startsWith(q) ? 1 : (' ' + b).includes(' ' + q) ? 2 : 3;
  inp.addEventListener('input', () => {
    const q = norma(inp.value.trim()), r = []; if (q.length < 2) { res.hidden = true; return; }
    for (const u of U) if (u.b.includes(q)) r.push([val(u.b, q) - 0.5, -u.vis, url('universo', u.id), u.n, `universo · ${u.l.length} obras en ${u.nf} formatos`]);
    for (const o of O) if (o.b.includes(q)) r.push([val(o.b, q), -(o.vis || 0), url('obra', o.q), o.t, `${tipo(o)} · ${anio(o.y)}${o.fir ? ' · ' + o.fir : ''}`]);
    r.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    res.innerHTML = r.slice(0, 12).map(x => `<a href="${x[2]}">${esc(x[3])}<span class="sub">${esc(x[4])}</span></a>`).join('') || '<p class="vacio">Sin resultados</p>'; res.hidden = false;
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('a', res)?.click(); if (e.key === 'Escape') res.hidden = true; });
}

// ------------------------------------------------------------------ el dibujo de un universo: un carril por formato y el tiempo comprimido
const MED = { vis: 'Vistas en Wikipedia', p_vis: 'Atención', p_wik: 'Alcance', p_pub: 'Público', p_rec: 'Reconocimiento' };
function tiempoX(l, x0, x1) {
  const ys = [...new Set(l.map(o => o.ye))].sort((a, b) => a - b), c = [0];
  for (let k = 1; k < ys.length; k++) c.push(c[k - 1] + Math.log2(1 + ys[k] - ys[k - 1]));
  const mx = c.at(-1) || 1, pos = new Map(ys.map((y, k) => [y, ys.length === 1 ? (x0 + x1) / 2 : x0 + c[k] / mx * (x1 - x0)]));
  return { ys, x: y => pos.get(y) };
}
function grafo(u, m = 'vis', sel = null) {
  const W = 1000, ML = 132, MR = 34, MT = 30, T = tiempoX(u.l, ML + 26, W - MR - 20), mx = Math.max(1, ...u.l.map(o => o.vis || 0)), muchos = u.l.length > 60;
  const rad = o => { const v = o[m]; return v == null ? 4 : m === 'vis' ? 4 + Math.sqrt(v / mx) * (muchos ? 20 : 26) : 4 + (v / 100) ** 2 * 19; };
  const ns = u.l.map(o => ({ o, x: T.x(o.ye), r: rad(o), dy: 0 })), de = new Map(ns.map(n => [n.o, n]));
  let y = MT; const carriles = [];
  for (const f of FM) {
    const l = ns.filter(n => n.o.f === f.i).sort((a, b) => b.r - a.r || a.o.i - b.o.i); if (!l.length) continue;
    const pu = [];
    for (const n of l) { for (let k = 0; k < 900; k++) { const dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 3.5; if (pu.every(p => (n.x - p.x) ** 2 + (dy - p.dy) ** 2 >= (n.r + p.r + 1.6) ** 2)) { n.dy = dy; break; } } pu.push(n); }
    const arr = Math.min(...l.map(n => n.dy - n.r)), aba = Math.max(...l.map(n => n.dy + n.r)), alto = Math.max(46, aba - arr + 18), c0 = y + (alto - (aba - arr)) / 2 - arr;
    l.forEach(n => { n.y = c0 + n.dy; }); carriles.push({ f, y, alto, n: l.length }); y += alto + 5;
  }
  const H = y + 4, ticks = []; let ult = -99;
  for (const a of T.ys) { const x = T.x(a); if (x - ult >= 38) { ticks.push([a, x]); ult = x; } }
  const hilos = u.l.flatMap(o => o.ma.map(p => { const a = de.get(p), b = de.get(o), dx = Math.max(18, Math.abs(b.x - a.x) / 2), s = b.x >= a.x ? 1 : -1;
    return `<path class="hilo ${p.fm.c}${FIRME.has(o.i + '-' + p.i) ? '' : ' dud'}" data-h="${o.i}" data-m="${p.i}" d="M${a.x.toFixed(1)},${a.y.toFixed(1)}C${(a.x + s * dx).toFixed(1)},${a.y.toFixed(1)} ${(b.x - s * dx).toFixed(1)},${b.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}"/>`; }));
  // etiquetas: el origen, la obra abierta y las mayores, si caben
  const cajas = [], ets = [];
  for (const n of [de.get(u.org), sel && de.get(sel), ...[...ns].sort((a, b) => b.r - a.r)].filter(Boolean)) {
    if (ets.length >= 16 || ets.some(e => e.n === n)) continue;
    const t = n.o.t.length > 30 ? n.o.t.slice(0, 28).trimEnd() + '…' : n.o.t, an = t.length * 6.3 + 6;
    const ops = [['start', n.x + n.r + 5, n.y + 4], ['end', n.x - n.r - 5, n.y + 4], ['middle', n.x, n.y - n.r - 5], ['middle', n.x, n.y + n.r + 13]].map(([a, x, y]) => ({ a, x, y, c: [a === 'start' ? x : a === 'end' ? x - an : x - an / 2, y - 12, a === 'start' ? x + an : a === 'end' ? x : x + an / 2, y + 3] }));
    const choca = c => c[0] < ML - 2 || c[2] > W || c[1] < MT - 4 || c[3] > H || cajas.some(k => c[0] < k[2] && c[2] > k[0] && c[1] < k[3] && c[3] > k[1]) || ns.some(p => p !== n && p.r > 5 && p.x + p.r > c[0] && p.x - p.r < c[2] && p.y + p.r > c[1] && p.y - p.r < c[3]);
    const e = ops.find(o => !choca(o.c)) || (n.o === u.org || n.o === sel ? ops[0] : null); if (!e) continue;
    cajas.push(e.c); ets.push({ n, h: `<text class="et${n.o.org ? ' o' : ''}" data-o="${n.o.i}" x="${e.x.toFixed(1)}" y="${e.y.toFixed(1)}" text-anchor="${e.a}">${esc(t)}</text>` });
  }
  return `<svg class="grafico uni-g" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="Las obras del universo ${esc(u.n)}, por formato y año">
  <g class="eje">${ticks.map(([a, x]) => `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${MT - 6}" y2="${H - 4}"/><text x="${x.toFixed(1)}" y="14" text-anchor="middle">${anio(a)}</text>`).join('')}</g>
  ${carriles.map(c => `<rect class="carril" x="${ML}" y="${c.y}" width="${W - ML}" height="${c.alto}" style="fill:${c.f.col};fill-opacity:0.055"/><rect x="0" y="${c.y}" width="5" height="${c.alto}" fill="${c.f.col}"/><text class="carril-l" x="13" y="${c.y + c.alto / 2 - 1}">${c.f.n}</text><text class="carril-n" x="13" y="${c.y + c.alto / 2 + 14}">${N(c.n)} ${c.n === 1 ? 'obra' : 'obras'}</text>`).join('')}
  ${hilos.join('')}
  ${ns.map(n => `<a href="${url('obra', n.o.q)}" aria-label="${esc(n.o.t)}"><circle class="nodo ${n.o.fm.c}${n.o.esp ? '' : ' fuera'}${n.o[m] == null ? ' nd' : ''}${n.o === sel ? ' sel' : ''}" data-o="${n.o.i}" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}"/></a>${n.o.org ? `<circle class="aro" data-o="${n.o.i}" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r + 4).toFixed(1)}"/>` : ''}`).join('')}
  ${ets.map(e => e.h).join('')}</svg>`;
}
/** al pasar por una obra se enciende su linaje: de dónde viene y qué ha dado */
function activaGrafo(raiz) {
  $$('.uni-g', raiz).forEach(svg => {
    const fuera = () => { svg.classList.remove('foco'); $$('.on', svg).forEach(x => x.classList.remove('on')); };
    svg.addEventListener('mouseover', e => { const c = e.target.closest('.nodo'); if (!c) return fuera(); const o = O[+c.dataset.o], s = new Set([o, ...linaje(o, 'ma'), ...linaje(o, 'hi')]);
      svg.classList.add('foco'); $$('.nodo,.aro,.et', svg).forEach(x => x.classList.toggle('on', s.has(O[+x.dataset.o]))); $$('.hilo', svg).forEach(x => x.classList.toggle('on', s.has(O[+x.dataset.h]) && s.has(O[+x.dataset.m]))); });
    svg.addEventListener('mouseleave', fuera);
  });
}
const leyG = m => `<p class="uni-ley"><span><svg width="26" height="26"><circle cx="13" cy="13" r="8" fill="#bbb"/><circle cx="13" cy="13" r="12" fill="none" stroke="#000" stroke-width="1.6"/></svg>Obra originaria</span><span><svg width="18" height="18"><circle cx="9" cy="9" r="7" fill="#bbb" stroke="#555"/></svg>Obra española</span><span><svg width="18" height="18"><circle cx="9" cy="9" r="6.500" fill="#fff" stroke="#888" stroke-width="2.400"/></svg>Obra de fuera</span><span><svg width="30" height="12"><path d="M1 10C12 10 18 2 29 2" fill="none" stroke="#888" stroke-width="1.500"/></svg>De la fuente a la derivada</span><span><svg width="30" height="12"><path d="M1 10C12 10 18 2 29 2" fill="none" stroke="#888" stroke-width="1.500" stroke-dasharray="4 4"/></svg>Enlace sin contrastar</span><span>Tamaño: ${m === 'vis' ? 'vistas en Wikipedia' : 'percentil en su formato'}; el más pequeño, sin dato</span></p>`;
/** miniatura para la portada: mismos carriles, sin rótulos */
function mini(u) {
  const W = 300, fs = u.fs, al = 20, H = fs.length * al + 6, T = tiempoX(u.l, 10, W - 14), mx = Math.max(1, ...u.l.map(o => o.vis || 0)), yy = o => 3 + fs.indexOf(o.f) * al + al / 2, l = [...u.l].sort((a, b) => (b.vis || 0) - (a.vis || 0)).slice(0, 70), en = new Set(l);
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${fs.map((f, k) => `<rect x="0" y="${3 + k * al}" width="${W}" height="${al - 2}" fill="${FM[f].col}" fill-opacity="0.07"/>`).join('')}
  ${l.flatMap(o => o.ma.filter(p => en.has(p)).map(p => `<path d="M${T.x(p.ye).toFixed(1)},${yy(p)}C${((T.x(p.ye) + T.x(o.ye)) / 2).toFixed(1)},${yy(p)} ${((T.x(p.ye) + T.x(o.ye)) / 2).toFixed(1)},${yy(o)} ${T.x(o.ye).toFixed(1)},${yy(o)}" fill="none" stroke="${p.fm.col}" stroke-opacity="0.4"/>`)).join('')}
  ${l.reverse().map(o => `<circle cx="${T.x(o.ye).toFixed(1)}" cy="${yy(o)}" r="${(2 + Math.sqrt((o.vis || 0) / mx) * 7).toFixed(1)}" fill="${o.esp ? o.fm.col : '#fff'}" stroke="${o.esp ? 'rgba(0,0,0,.5)' : o.fm.col}" stroke-width="${o.esp ? 0.6 : 1.6}"/>${o.org ? `<circle cx="${T.x(o.ye).toFixed(1)}" cy="${yy(o)}" r="${(4.500 + Math.sqrt((o.vis || 0) / mx) * 7).toFixed(1)}" fill="none" stroke="#000"/>` : ''}`).join('')}</svg>`;
}
/** el camino de un universo: formatos por orden de llegada */
const camino = u => { const v = []; [...u.l].sort((a, b) => a.ye - b.ye || (b.org - a.org)).forEach(o => { if (!v.includes(o.f)) v.push(o.f); }); return v.map(i => fmF(FM[i])).join('<span class="fl">→</span>'); };

// ------------------------------------------------------------------ portada
function inicio() {
  titulo('');
  const li = (l, f) => `<ol>${l.map(x => `<li>${f(x)}</li>`).join('')}</ol>`, UE = U.filter(u => u.esp);
  const saltos = ENL.filter(e => e.h.f !== e.m.f).length, pa = new Set(O.filter(o => !o.esp).flatMap(o => o.pai)).size;
  const cif = [['universos', U.length, 'universos transmedia', `${N(UE.length)} nacen de una obra española`, ICO.uni, 'Ver universos'], ['universos?tipo=obras', O.length, 'obras enlazadas', `${N(O.filter(o => o.esp).length)} son españolas`, ICO.obr, 'Ver obras'],
    ['ver/flujos', saltos, 'cambios de formato', `de ${N(ENL.length)} enlaces; el resto, versiones en el mismo formato`, ICO.flu, 'Ver flujos'], ['ver/tiempo', U.filter(u => u.nf >= 3).length, 'universos en 3 formatos o más', 'del libro a la pantalla y más allá', ICO.tie, 'Ver tiempos'], ['ver/mapa', pa, 'países', 'adaptan o inspiran', ICO.map, 'Ver mapa']];
  const vit = UE.filter(u => u.nf >= 3 && u.l.length >= 4).sort((a, b) => b.vis - a.vis).slice(0, 6);
  const masAd = [...O].filter(o => o.esp && !o.ma.length).sort((a, b) => b.nd - a.nd).slice(0, 10), ecl = UE.filter(u => u.eclipse && u.salto && u.org.vis >= 300).sort((a, b) => b.salto - a.salto).slice(0, 10);
  $('#main').innerHTML = `<div class="pl-raya">${FM.map(f => `<i class="${f.c}"></i>`).join('')}</div><h1 class="lema">Las historias españolas que cambian de formato, medidas con datos abiertos</h1>
  <div class="busca-portada"><input type="search" placeholder="Busca una novela, una serie, un cómic, un videojuego…" aria-label="Buscar"><div class="qres" hidden></div></div>
  <p class="entrada">Una novela se hace serie; un tebeo, película; un videojuego, cómic. Letralia TRANSMEDIA sigue el hilo de esas adaptaciones en Wikidata y en las fichas de Wikipedia, las reúne en universos y enseña dónde ha calado más cada historia y dónde nació. Para comparar una novela con una serie, cada indicador se lee dentro de su formato: las vistas en Wikipedia en ${LENGS}, el alcance, el público de su medio y los premios.</p>
  <div class="cifras-inicio c5">${cif.map(c => `<a href="#/${c[0]}"><b>${N(c[1])}</b><span class="et">${c[2]}</span><span class="sub">${c[3]}</span><span class="ver">${c[4]}${c[5]}</span></a>`).join('')}</div>
  <h2>Seis universos de un vistazo</h2><p class="sub-esc">Cada fila es un formato y cada círculo, una obra: a la izquierda, lo más antiguo; el tamaño son las vistas en Wikipedia (${VENTANA}). El aro negro marca la obra originaria.</p>
  <div class="vitrina">${vit.map(u => `<a class="vit" href="${url('universo', u.id)}"><h3>${esc(u.n)}</h3><span class="sub">${N(u.l.length)} obras · nace como ${esc(tipo(u.org))}${u.org.y != null ? ' en ' + anio(u.org.y) : ''}</span>${mini(u)}<span class="camino">${camino(u)}</span></a>`).join('')}</div>${leyF()}
  <div class="tres"><div><h3>Universos más leídos</h3>${li(UE.slice().sort((a, b) => b.vis - a.vis).slice(0, 10), u => `<span>${aU(u)}<span class="sub">${N(u.vis)} vistas · ${N(u.l.length)} obras</span></span>${fms(u)}`)}<a class="mas" href="#/universos?o=vis">${ICO.uni}Ranking de universos →</a></div>
  <div><h3>Orígenes más adaptados</h3>${li(masAd, o => `<span>${aO(o)}<span class="sub">${esc(mayus(tipo(o)))} · ${anio(o.y)} · ${N(o.nd)} obras derivadas</span></span><span class="ib"><i style="width:${o.nd / masAd[0].nd * 100}%;background:${o.fm.col}"></i></span>`)}<a class="mas" href="#/universos?o=n">${ICO.uni}Los universos más grandes →</a></div>
  <div><h3>Herederos que eclipsan al original</h3>${li(ecl, u => `<span>${aO(u.lid)}<span class="sub">${esc(mayus(tipo(u.lid)))} · ${veces(u.salto)} veces las vistas de ${esc(tipo(u.org) === tipo(u.lid) ? 'la obra original' : 'su ' + tipo(u.org))}</span></span><span class="fm ${u.lid.fm.c}${u.lid.esp ? '' : ' fuera'}"></span>`)}<a class="mas" href="#/ver/eclipses">${ICO.flu}Original frente a heredero →</a></div></div>
  <a class="ge-banda" href="#/ver/flujos">${NODOS.replace('<svg', '<svg fill="none" stroke="#000" stroke-width="1.3"')}<span><b>De qué formato a qué formato</b>${N(ENL.length)} adaptaciones anotadas en Wikidata y Wikipedia: cuánto sale de la literatura, cuánto llega al cine y a la televisión, y qué caminos casi nadie recorre.</span></a>
  <a class="ge-banda" href="#/que-fue-primero">${NODOS.replace('<svg', '<svg fill="none" stroke="#000" stroke-width="1.3"')}<span><b>¿Qué fue primero?</b>Dos obras de la misma historia y una pregunta: cuál es la original. El juego de Letralia TRANSMEDIA.</span></a>`;
  $$('.ge-banda svg circle').forEach(c => c.setAttribute('fill', '#00b3d4'));
  buscador($('.busca-portada'));
}

// ------------------------------------------------------------------ rankings: universos y obras
function universos(P) {
  const obras = P.tipo === 'obras'; titulo(obras ? 'Obras' : 'Universos');
  $('#main').innerHTML = `<h1>${obras ? 'Obras' : 'Universos'}</h1><p class="entrada">${obras ? 'Todas las obras del corpus, cada una medida dentro de su formato. Las casillas marcan en qué fuentes está en el 10 % superior de su formato.' : 'Cada universo reúne las obras enlazadas por adaptación. Se ordenan por el número de formatos que recorren; los empates, por vistas en Wikipedia.'}</p>
  <div class="pestanas"><a href="#/universos"${obras ? '' : ' class="activo"'}>${ICO.uni}Universos</a><a href="#/universos?tipo=obras"${obras ? ' class="activo"' : ''}>${ICO.obr}Obras</a></div><div id="ctl"></div><div id="tabla"></div>`;
  const pinta = () => {
    const q = norma(P.q || '');
    $('#ctl').innerHTML = (obras ? ctl(P, [['esp', 'Procedencia', [['', 'Todas'], ['1', 'Españolas'], ['0', 'De fuera']]], ['pap', 'Papel', [['', 'Todos'], ['o', 'Originarias'], ['d', 'Derivadas']]], ['f', 'Formato', OPF]])
      : ctl(P, [['org', 'Origen', [['', 'Todos'], ['es', 'Español'], ['fuera', 'De fuera']]], ['nf', 'Formatos', [['', 'Dos o más'], ['3', 'Tres o más'], ['4', 'Cuatro o más']]], ['de', 'Nace como', OPF], ['a', 'Llega a', OPF]]))
      + `<div class="panel"><div class="filtros"><label${P.q ? ' class="usado"' : ''}><span>Buscar por título</span><input type="search" id="fq" value="${esc(P.q || '')}"></label></div></div>`;
    cablea($('#ctl'), P, 'universos', pinta);
    $('#fq').oninput = e => { if (e.target.value.trim()) P.q = e.target.value.trim(); else delete P.q; delete P.pg; history.replaceState(null, '', '#/universos?' + new URLSearchParams(P)); tabla(); e.target.closest('label').classList.toggle('usado', !!P.q); };
    tabla();
    function tabla() {
      const qq = norma(P.q || ''); let cols, filas, def;
      if (obras) {
        filas = O.filter(o => (P.esp == null || o.esp === +P.esp) && (!P.pap || (P.pap === 'o') === !o.ma.length) && (!P.f || o.fm.k === P.f) && (!qq || o.b.includes(qq)));
        cols = { tr: ['Top 10 %', 'fuentes', o => o.tr, o => casillas(o)], vis: ['Vistas', 'Wikipedia', o => o.vis, o => N(o.vis)], p_vis: ['Atención', 'percentil', o => o.p_vis, o => pct(o, 'vis')], p_wik: ['Alcance', 'percentil', o => o.p_wik, o => pct(o, 'wik')], p_pub: ['Público', 'percentil', o => o.p_pub, o => pct(o, 'pub')], p_rec: ['Reconoc.', 'percentil', o => o.p_rec, o => pct(o, 'rec')] }; def = 'tr';
      } else {
        filas = U.filter(u => (!P.org || (P.org === 'es') === !!u.esp) && u.nf >= +(P.nf || 2) && (!P.de || u.org.fm.k === P.de) && (!P.a || u.l.some(o => o !== u.org && o.fm.k === P.a)) && (!qq || u.b.includes(qq) || u.l.some(o => o.b.includes(qq))));
        cols = { nf: ['Formatos', '', u => u.nf, u => fms(u)], n: ['Obras', '', u => u.l.length, u => N(u.l.length)], vis: ['Vistas', 'Wikipedia', u => u.vis, u => N(u.vis)], cuota: ['Origen', '% de las vistas', u => u.cuota, u => u.cuota == null ? '–' : N(u.cuota) + ' %'] }; def = 'nf';
      }
      const o = cols[P.o] ? P.o : def, v = cols[o][2];
      if (o !== def) filas = filas.filter(x => v(x) != null);
      filas = [...filas].sort((a, b) => (v(b) ?? -1) - (v(a) ?? -1) || (b.vis || 0) - (a.vis || 0)); if (P.asc) filas.reverse();
      const TAM = 50, pg = Math.min(+P.pg || 0, Math.max(0, Math.ceil(filas.length / TAM) - 1)), trozo = filas.slice(pg * TAM, pg * TAM + TAM);
      $('#tabla').innerHTML = `<div class="sobre-tabla"><p class="recuento">${N(filas.length)} ${obras ? 'obras' : 'universos'}</p></div><div class="tabla-caja"><table><thead><tr><th class="pos">#</th><th>${obras ? 'Obra' : 'Universo'}</th>${obras ? '<th class="c-f">Formato</th>' : ''}${Object.entries(cols).map(([k, c]) => `<th class="n clic${k === o ? ' orden' : ''}" data-o="${k}">${c[0]}${k === o ? `<span class="flecha"> ${P.asc ? '↑' : '↓'}</span>` : ''}<span class="ud">${c[1] || '&nbsp;'}</span></th>`).join('')}${obras ? '' : '<th class="c-l">Donde más se lee</th>'}</tr></thead><tbody>
      ${trozo.map((x, k) => `<tr><td class="pos">${pg * TAM + k + 1}</td>${obras ? `<td class="nom"><span class="l1">${aO(x)}${x.org ? ORG : ''}</span><span class="sub">${[anio(x.y), esc(x.fir)].filter(Boolean).join(' · ')} · universo ${aU(x.U)}</span></td><td>${fm(x, mayus(tipo(x)))}</td>` : `<td class="nom"><span class="l1">${aU(x)}</span><span class="sub">Nace como ${esc(tipo(x.org))}${x.org.y != null ? ' en ' + anio(x.org.y) : ''}${x.org.fir ? ' · ' + esc(x.org.fir) : ''}${x.esp ? '' : ' · origen de fuera de España'}</span></td>`}${Object.values(cols).map(c => `<td class="n">${c[3](x)}</td>`).join('')}${obras ? '' : `<td class="nom">${x.lid ? `<span class="l1">${aO(x.lid)}${x.lid.org ? ORG : ''}</span><span class="sub">${fm(x.lid, mayus(tipo(x.lid)))} · ${anio(x.lid.y)} · ${N(x.lid.vis / x.vis * 100)} % de las vistas</span>` : '<span class="nc">sin vistas</span>'}</td>`}</tr>`).join('')}</tbody></table></div>
      ${filas.length > TAM ? `<div class="pag"><button data-p="${pg - 1}"${pg ? '' : ' disabled'}>← Anteriores</button><span>${N(pg * TAM + 1)}–${N(pg * TAM + trozo.length)} de ${N(filas.length)}</span><button data-p="${pg + 1}"${(pg + 1) * TAM < filas.length ? '' : ' disabled'}>Siguientes →</button></div>` : ''}
      <div class="notas"><p><span class="notas-et">Formatos</span>${FM.map(fmF).join(' &nbsp; ')}</p>${obras ? `<p><span class="notas-et">Casillas</span>${FK.map(k => `<b>${F[k].l}</b> ${F[k].n} (${F[k].f})`).join(' · ')}. Llena: en el 10 % superior de su formato. Punteada: sin dato comparable. La pastilla hueca es una obra de fuera de España.</p>` : `<p><span class="notas-et">Origen</span>Porcentaje de las vistas en Wikipedia del universo (${VENTANA}) que se lleva la obra originaria.</p>`}</div>`;
      $$('#tabla th.clic').forEach(th => th.onclick = () => { if (P.o === th.dataset.o || (!P.o && th.dataset.o === def)) { if (P.asc) delete P.asc; else P.asc = '1'; } else { P.o = th.dataset.o; delete P.asc; } delete P.pg; history.replaceState(null, '', '#/universos?' + new URLSearchParams(P)); tabla(); });
      $$('#tabla .pag button').forEach(b => b.onclick = () => { P.pg = b.dataset.p; history.replaceState(null, '', '#/universos?' + new URLSearchParams(P)); tabla(); $('#tabla').scrollIntoView(); });
    }
  };
  pinta();
}

// ------------------------------------------------------------------ ficha de universo
function frase(u) {
  const o = u.org, l = u.lid, p = [`Nació como <b>${esc(tipo(o))}</b>${o.y != null ? ` en <b>${anio(o.y)}</b>` : ''}${o.fir ? `, de ${esc(o.fir)}` : ''}.`];
  if (!u.vis) p.push('Ninguna de sus obras tiene vistas en las Wikipedias medidas.');
  else if (l === o) p.push(u.l.length > 1 && u.cuota < 99.5 ? `El original sigue mandando: se lleva el <b>${N(u.cuota)} %</b> de las vistas en Wikipedia del universo.` : 'Todas las vistas en Wikipedia son del original.');
  else p.push(`Hoy lo más leído en Wikipedia es <a href="${url('obra', l.q)}"><b>${esc(l.t)}</b></a> (${esc(tipo(l))}, ${anio(l.y)}): se lleva el <b>${N(l.vis / u.vis * 100)} %</b> de las vistas del universo${o.vis ? `, <b>${veces(l.vis / o.vis)} veces</b> las del original` : '; el original no tiene artículo en las lenguas medidas'}.`);
  return p.join(' ');
}
function universo(id, P) {
  const u = PORU.get(id) || POR.get(id)?.U; if (!u) return nada(); titulo(u.n);
  const m = MED[P.m] ? P.m : 'vis', porF = u.fs.map(i => [FM[i], u.l.filter(o => o.f === i)]).map(([f, l]) => [f, l, l.reduce((a, o) => a + (o.vis || 0), 0)]);
  const imp = FK.map(k => { const c = u.l.filter(o => o[F[k].p] != null).sort((a, b) => b[F[k].p] - a[F[k].p] || (b.vis || 0) - (a.vis || 0))[0]; return [k, c]; });
  const cols = { vis: ['Vistas', 'Wikipedia', o => o.vis, o => N(o.vis)], p_vis: ['Atención', 'percentil', o => o.p_vis, o => pct(o, 'vis')], p_wik: ['Alcance', 'percentil', o => o.p_wik, o => pct(o, 'wik')], p_pub: ['Público', 'percentil', o => o.p_pub, o => pct(o, 'pub')], p_rec: ['Reconoc.', 'percentil', o => o.p_rec, o => pct(o, 'rec')] };
  const ord = cols[P.o] ? P.o : 'vis', filas = [...u.l].sort((a, b) => (cols[ord][2](b) ?? -1e9) - (cols[ord][2](a) ?? -1e9) || b.org - a.org); if (P.asc) filas.reverse();
  $('#main').innerHTML = `<p class="volver"><a href="#/universos">← Universos</a></p><p class="tipo">Universo transmedia · ${u.esp ? 'origen español' : 'origen de fuera de España'}</p><h1>${esc(u.n)}</h1>
  <p class="lede" style="max-width:38ch">${frase(u)}</p>
  <div class="cifras">${[[N(u.l.length), u.l.length === 1 ? 'obra' : 'obras', `${N(u.l.filter(o => o.esp).length)} españolas`], [N(u.nf), 'formatos', ''], [u.y0 == null ? '–' : u.y1 === u.y0 ? anio(u.y0) : N(u.y1 - u.y0), u.y0 == null || u.y1 === u.y0 ? 'año' : 'años de recorrido', u.y0 == null ? '' : `${anio(u.y0)} – ${anio(u.y1)}`], [N(u.vis), 'vistas en Wikipedia', VENTANA], [u.cuota == null ? '–' : N(u.cuota) + ' %', 'de las vistas son del original', u.salto && u.eclipse ? `la más leída lo multiplica por ${veces(u.salto)}` : '']].map(c => `<div class="cifra ${u.org.fm.c}" style="--p:#000"><b>${c[0]}</b><span class="ud">${c[1]}</span><span class="pu">${c[2]}</span></div>`).join('')}</div>
  <h2>El universo, obra a obra</h2><p class="sub-esc">Un carril por formato y el tiempo de izquierda a derecha, comprimido para que quepan los siglos. Cada hilo va de la obra fuente a la derivada: continuo si el enlace está contrastado (Wikidata lo da con referencia, o Wikidata y la ficha de Wikipedia coinciden) y discontinuo si lo afirma una sola fuente sin referencia. Pasa por un círculo para encender su linaje; pulsa para abrir la obra.</p>
  ${ctl({ m: m === 'vis' ? '' : m }, [['m', 'Tamaño de los círculos', Object.entries(MED).map(([k, t]) => [k === 'vis' ? '' : k, k === 'vis' ? t : t + ' (percentil)'])]])}
  <div class="graf-caja">${grafo(u, m)}</div>${leyG(m)}
  ${u.esp ? '' : '<p class="ac-nota aviso-exp" style="margin-top:1rem">Este universo nace fuera de España. De él solo se recogen las ramas españolas, lo que deriva de ellas y sus fuentes; no es todo lo que se ha hecho con esta historia.</p>'}
  <h2>Dónde ha impactado más</h2><p class="sub-esc">Para cada fuente, la obra del universo que más destaca entre las de su mismo formato. El percentil dice qué parte de las obras de ese formato, en todo el corpus, queda por debajo.</p>
  <div class="impacto">${imp.map(([k, c]) => `<div class="imp ${c ? c.fm.c : ''}"><span class="k"><i class="cs on" style="--p:#000">${F[k].l}</i>${F[k].n}</span>${c ? `<a class="t" href="${url('obra', c.q)}">${esc(c.t)}</a><span class="s">${fm(c, mayus(tipo(c)))} · ${anio(c.y)}${c.org ? ORG : ''}</span><span class="v">${N(c[F[k].p])} <small>percentil entre ${c.fm.de}</small></span><span class="o">${valor(c, k)}</span>${c.org ? '<span class="o">Es la obra originaria.</span>' : `<span class="o">El original: ${u.org[F[k].p] == null ? 'sin dato comparable' : 'percentil ' + N(u.org[F[k].p]) + ' entre ' + u.org.fm.de}.</span>`}` : '<span class="s" style="margin-top:.5rem">Ninguna obra tiene dato comparable.</span>'}</div>`).join('')}</div>
  ${u.vis ? `<h2>Cómo se reparte la atención</h2><p class="sub-esc">Vistas en Wikipedia (${VENTANA}) por formato. Aquí sí se comparan cifras brutas: una vista es una vista, sea de una novela o de una serie.</p><div class="apilada">${porF.filter(x => x[2]).map(([f, , v]) => `<span class="${f.c}" style="width:${v / u.vis * 100}%" data-g="${f.n}|${N(v)} vistas · ${N(v / u.vis * 100, 1)} %"></span>`).join('')}</div><p class="reparto-l">${porF.map(([f, l, v]) => `<span>${fmF(f)} <b>${N(v / u.vis * 100)} %</b> <span class="gris">· ${N(l.length)} ${l.length === 1 ? 'obra' : 'obras'}</span></span>`).join('')}</p>` : ''}
  <h2>Las obras</h2><div class="tabla-caja" id="tabla"><table><thead><tr><th class="pos">#</th><th>Obra</th><th class="c-f">Formato</th><th class="c-t">Top 10 %</th>${Object.entries(cols).map(([k, c]) => `<th class="n clic${k === ord ? ' orden' : ''}" data-o="${k}">${c[0]}${k === ord ? `<span class="flecha"> ${P.asc ? '↑' : '↓'}</span>` : ''}<span class="ud">${c[1] || '&nbsp;'}</span></th>`).join('')}</tr></thead><tbody>
  ${filas.map((o, k) => `<tr><td class="pos">${k + 1}</td><td class="nom"><span class="l1">${aO(o)}${o.org ? ORG : ''}</span><span class="sub">${[anio(o.y), esc(o.fir), o.cad && 'en ' + esc(o.cad)].filter(Boolean).join(' · ')}</span></td><td>${fm(o, mayus(tipo(o)))}</td><td>${casillas(o)}</td>${Object.values(cols).map(c => `<td class="n">${c[3](o)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="notas"><p><span class="notas-et">Casillas</span>${FK.map(k => `<b>${F[k].l}</b> ${F[k].n} (${F[k].f})`).join(' · ')}. Llena: en el 10 % superior de su formato.</p><p><span class="notas-et">Fuente</span><a href="https://www.wikidata.org/wiki/${u.org.q}" target="_blank" rel="noopener">Wikidata</a>: los enlaces son «basado en», «obra derivada» y «serie derivada», más el campo «basada en» de las fichas de Wikipedia en español e inglés. «Inspirado en» no cuenta. Un hilo discontinuo es un enlace sin contrastar: tómalo como una pista, no como un hecho. Si falta una obra o un enlace, falta allí.</p></div>`;
  const de = `universo/${u.id}`, repinta = () => universo(id, P);
  cablea($('#main'), P, de, repinta); activaGrafo($('#main'));
  $$('#tabla th.clic').forEach(th => th.onclick = () => { if (ord === th.dataset.o) { if (P.asc) delete P.asc; else P.asc = '1'; } else { P.o = th.dataset.o; delete P.asc; } history.replaceState(null, '', `#/${de}?` + new URLSearchParams(P)); const y = scrollY; repinta(); scrollTo(0, y); });
}

// ------------------------------------------------------------------ ficha de obra
const cacheP = new Map();
function portada(o) {
  if (!cacheP.has(o)) cacheP.set(o, (async () => {
    if (o.art) try { const [l, t] = o.art, x = await (await fetch(`https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, '_'))}`)).json(); if (x.thumbnail) return { u: x.thumbnail.source, e: `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}` }; } catch { /* sin red o sin artículo */ }
    return null; })());
  return cacheP.get(o);
}
function obra(q) {
  const o = POR.get(q); if (!o) return nada(); titulo(o.t); const u = o.U;
  const enl = [['Wikidata', 'https://www.wikidata.org/wiki/' + o.q], o.art && [`Wikipedia (${LENG[o.art[0]].toLowerCase()})`, `https://${o.art[0]}.wikipedia.org/wiki/${encodeURIComponent(o.art[1].replace(/ /g, '_'))}`], o.im && ['IMDb', `https://www.imdb.com/title/${o.im}/`], o.ol && ['Open Library', `https://openlibrary.org/works/${o.ol}`]].filter(Boolean);
  const lista = (t, l, vacio, r) => `<div><h3>${t}</h3>${l.length ? `<ul>${l.map(x => `<li>${aO(x)}${x.org ? ORG : ''}<span class="sub">${fm(x, mayus(tipo(x)))} · ${anio(x.y)}${x.fir ? ' · ' + esc(x.fir) : ''}${x.vis ? ' · ' + N(x.vis) + ' vistas' : ''}${r(x)}</span></li>`).join('')}</ul>` : `<p class="nc" style="margin-top:.5rem">${vacio}</p>`}</div>`;
  const hi = [...o.hi].sort((a, b) => (b.vis || 0) - (a.vis || 0)), rk = [...u.l].filter(x => x.vis).sort((a, b) => b.vis - a.vis).indexOf(o) + 1;
  $('#main').innerHTML = `<p class="volver"><a href="${url('universo', u.id)}">← Universo ${esc(u.n)}</a></p><div class="ficha-top"><div><p class="tipo">${fm(o, mayus(tipo(o)))}${o.org ? ' · obra originaria del universo' : o.ma.length ? ' · obra derivada' : ' · una de las fuentes del universo'}</p><h1>${esc(o.t)}</h1>
  <p class="contexto">${[o.fir && esc(o.fir), anio(o.y), o.pai.map(i => esc(D.pai[i][1])).join(', '), o.cad && 'emitida en ' + esc(o.cad)].filter(Boolean).join(' · ')}</p>
  <p class="contexto">${o.vis && u.vis ? `Se lleva el <b>${N(o.vis / u.vis * 100, o.vis / u.vis < 0.01 ? 1 : 0)} %</b> de las vistas en Wikipedia del universo ${aU(u)}${rk ? `: es la ${rk === 1 ? 'más leída' : rk + '.ª más leída'} de sus ${N(u.l.length)} obras` : ''}.` : `Forma parte del universo ${aU(u)}, de ${N(u.l.length)} obras.`}</p></div><figure class="portada-j" id="portada" hidden></figure></div>
  <h2>Cuánto destaca en su formato</h2><p class="sub-esc">Cada fuente, como percentil entre ${o.fm.de} del corpus: 100 es la que más tiene. Así se puede poner al lado de obras de otros formatos.</p>
  <div class="retrato">${FK.map(k => { const v = o[F[k].p]; return `<div class="fila ${o.fm.c}"><span><i class="cs${esTop(o, k) ? ' on' : v == null ? ' nd' : ''}">${F[k].l}</i> ${F[k].n}<span class="fte">${k === 'pub' ? (o.pf === 'ol' ? 'Open Library' : o.pf === 'imdb' ? 'IMDb' : ['lit', 'comic'].includes(o.fm.k) ? 'Open Library' : 'IMDb') : F[k].f}</span></span><span class="barra"><i style="width:${v ?? 0}%"></i></span><span class="val"><b>${v == null ? 'sin percentil' : 'percentil ' + N(v, 1)}</b><span class="sub">${valor(o, k)}${k === 'pub' && o.nl ? ' · nota ' + letra(o.nl) : ''}</span></span></div>`; }).join('')}</div>
  <div class="datos-grupos" style="margin-top:2rem">${o.vl ? `<div class="dg"><h3>Vistas por lengua · ${VENTANA}</h3><dl class="datos-lista">${M.lenguas.map((l, i) => [LENG[l], o.vl[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([l, v]) => `<div><dt>${l}</dt><dd>${N(v)}</dd></div>`).join('')}</dl></div>` : ''}
  <div class="dg"><h3>Otros datos</h3><dl class="datos-lista">${[['Crítica', o.cri != null ? `${N(o.cri, 1)} sobre 100 · ${N(o.ncr)} ${o.ncr === 1 ? 'nota' : 'notas'}` : null], ['Ediciones en Open Library', o.ed ? N(o.ed) : null], ['Premios', o.gan ? N(o.gan) : null], ['Candidaturas', o.nom ? N(o.nom) : null], ['Obras derivadas, directas o no', o.nd ? N(o.nd) : null], ['Procedencia', o.esp ? 'Española' : 'De fuera de España']].filter(x => x[1]).map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <div class="dg"><h3>Enlaces</h3><dl class="datos-lista">${enl.map(([t, h]) => `<div><dt><a href="${h}" target="_blank" rel="noopener">${t}</a></dt><dd>↗</dd></div>`).join('')}</dl></div></div>
  <h2>Su linaje</h2><div class="linaje">${lista('Viene de', o.ma, 'No tiene obra anterior anotada: es un punto de partida.', x => rel(o, x))}${lista(`Ha dado lugar a${hi.length > 12 ? ` · las 12 más leídas de ${N(hi.length)}` : ''}`, hi.slice(0, 12), 'No tiene obras derivadas anotadas.', x => rel(x, o))}</div>
  <h2>En su universo</h2><div class="graf-caja">${grafo(u, 'vis', o)}</div>${leyG('vis')}`;
  activaGrafo($('#main'));
  portada(o).then(p => { const f = $('#portada'); if (p && f) { f.innerHTML = `<img src="${esc(p.u)}" alt=""><figcaption><a href="${esc(p.e)}" target="_blank" rel="noopener">Imagen: Wikipedia</a></figcaption>`; f.hidden = false; } });
}

// ------------------------------------------------------------------ visualización
const VIS = { flujos: 'Flujos entre formatos', eclipses: 'Original frente a heredero', tiempo: 'Cuánto tarda', mapa: 'Quién adapta' };
function ver(v, P) {
  v = VIS[v] ? v : 'flujos'; titulo('Visualización: ' + VIS[v]);
  $('#main').innerHTML = `<h1>Visualización</h1><p class="entrada">Cuatro maneras de mirar los universos: de qué formato a qué formato viajan las historias, cuándo la adaptación se lee más que el original, cuántos años tarda el salto y qué países adaptan lo que nace en España.</p><div class="pestanas pest-vis">${Object.entries(VIS).map(([k, t]) => `<a href="#/ver/${k}"${k === v ? ' class="activo"' : ''}>${t}</a>`).join('')}</div><div class="escenario" id="esc"></div>`;
  const pinta = () => { ({ flujos, eclipses, tiempo, mapa })[v](P); cablea($('#esc'), P, 'ver/' + v, pinta); };
  pinta();
}
const OPESP = ['es', 'Fuente', [['', 'Todas'], ['1', 'Solo fuentes españolas']]];
function flujos(P) {
  const E = ENL.filter(e => (!P.es || e.m.esp) && (!P.x || e.m.f !== e.h.f)), n = FM.length, mat = FM.map(() => FM.map(() => 0)); E.forEach(e => mat[e.m.f][e.h.f]++);
  const sa = mat.map(r => r.reduce((a, b) => a + b, 0)), en = FM.map((f, j) => mat.reduce((a, r) => a + r[j], 0)), tot = E.length || 1;
  const pares = mat.flatMap((r, i) => r.map((c, j) => [i, j, c])).filter(x => x[2]).sort((a, b) => b[2] - a[2]), cruz = pares.filter(x => x[0] !== x[1]);
  const W = 1000, H = 470, X0 = 215, X1 = 785, AN = 16, hueco = 9, top = 26, util = H - top - 6 - hueco * (n - 1), esc1 = util / tot;
  const col = tam => { let y = top; return tam.map(t => { const r = [y, t * esc1]; y += t * esc1 + (t ? hueco : 0); return r; }); }, L = col(sa), R = col(en), oL = L.map(x => x[0]), oR = R.map(x => x[0]);
  const cintas = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = mat[i][j]; if (!c) continue; const h = c * esc1, a = oL[i], b = oR[j]; oL[i] += h; oR[j] += h; const mx = (X0 + AN + X1) / 2;
    cintas.push(`<path class="cinta ${FM[i].c}${P.par === i + '-' + j ? ' sel' : ''}" data-par="${i}-${j}" data-g="${FM[i].n} → ${FM[j].n}|${N(c)} adaptaciones · ${N(c / tot * 100, 1)} %" d="M${X0 + AN},${a.toFixed(1)}C${mx},${a.toFixed(1)} ${mx},${b.toFixed(1)} ${X1},${b.toFixed(1)}L${X1},${(b + h).toFixed(1)}C${mx},${(b + h).toFixed(1)} ${mx},${(a + h).toFixed(1)} ${X0 + AN},${(a + h).toFixed(1)}Z"/>`); }
  const caja = (pos, tam, x, izq) => FM.map((f, i) => tam[i] ? `<rect class="caja ${f.c}" x="${x}" y="${pos[i][0].toFixed(1)}" width="${AN}" height="${Math.max(1.5, pos[i][1]).toFixed(1)}"/><text class="fl-t" x="${izq ? x - 9 : x + AN + 9}" y="${(pos[i][0] + pos[i][1] / 2 + (pos[i][1] > 26 ? -2 : 4)).toFixed(1)}"${izq ? ' text-anchor="end"' : ''}>${f.n}${pos[i][1] > 26 ? '' : ' · ' + N(tam[i])}</text>${pos[i][1] > 26 ? `<text class="fl-s" x="${izq ? x - 9 : x + AN + 9}" y="${(pos[i][0] + pos[i][1] / 2 + 13).toFixed(1)}"${izq ? ' text-anchor="end"' : ''}>${N(tam[i])} · ${N(tam[i] / tot * 100)} %</text>` : ''}` : '').join('');
  const [pi, pj] = (P.par || '').split('-').map(Number), sel = P.par ? E.filter(e => e.m.f === pi && e.h.f === pj).sort((a, b) => (b.h.vis || 0) - (a.h.vis || 0)) : [];
  const mayor = sa.indexOf(Math.max(...sa));
  $('#esc').innerHTML = `<p class="lede">${E.length ? `De <b>${N(E.length)}</b> adaptaciones, <b>${N(sa[mayor] / tot * 100)} %</b> salen de ${FM[mayor].k === 'lit' ? 'la literatura' : FM[mayor].de}.${cruz[0] ? ` El salto más repetido: <b>${FM[cruz[0][0]].n.toLowerCase()} → ${FM[cruz[0][1]].n.toLowerCase()}</b>, ${N(cruz[0][2])} veces.` : ''}` : 'Ninguna adaptación con estos filtros.'}</p>
  ${ctl(P, [OPESP, ['x', 'Adaptaciones', [['', 'Todas'], ['1', 'Solo las que cambian de formato']]]])}
  <div class="graf-caja"><svg class="grafico flu${P.par ? ' foco' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Adaptaciones por formato de la fuente y de la obra derivada"><text class="cab-f" x="${X0 + AN}" y="12" text-anchor="end">FORMATO DE LA FUENTE</text><text class="cab-f" x="${X1}" y="12">FORMATO DE LA OBRA DERIVADA</text>${cintas.join('')}${caja(L, sa, X0, true)}${caja(R, en, X1, false)}</svg></div>
  <p class="sub-esc">Cada cinta es un camino entre formatos y su grosor, el número de adaptaciones anotadas. El color es el del formato de la fuente. Pulsa una cinta para ver sus obras.</p>
  ${P.par && sel.length ? `<h2 class="h-esc">${FM[pi].n} → ${FM[pj].n}: ${N(sel.length)} adaptaciones</h2><div class="tabla-caja"><table><thead><tr><th>Fuente</th><th>Obra derivada</th><th class="n">Vistas de la fuente</th><th class="n">Vistas de la derivada</th></tr></thead><tbody>${sel.slice(0, 40).map(e => `<tr><td class="nom"><span class="l1">${aO(e.m)}</span><span class="sub">${fm(e.m, mayus(tipo(e.m)))} · ${anio(e.m.y)}</span></td><td class="nom"><span class="l1">${aO(e.h)}</span><span class="sub">${fm(e.h, mayus(tipo(e.h)))} · ${anio(e.h.y)}</span></td><td class="n">${N(e.m.vis)}</td><td class="n">${N(e.h.vis)}</td></tr>`).join('')}</tbody></table></div>${sel.length > 40 ? `<p class="sub-esc">Las 40 con la obra derivada más leída, de ${N(sel.length)}.</p>` : ''}`
    : `<h2 class="h-esc">Los caminos más recorridos</h2>${barrasH(pares.slice(0, 14).map(([i, j, c]) => [`${fmF(FM[i])} → ${fmF(FM[j])}`, c, null, FM[i].c]))}`}`;
  $$('#esc .cinta').forEach(c => c.onclick = () => { if (P.par === c.dataset.par) delete P.par; else P.par = c.dataset.par; history.replaceState(null, '', '#/ver/flujos?' + new URLSearchParams(P)); const y = scrollY; flujos(P); cablea($('#esc'), P, 'ver/flujos', () => flujos(P)); scrollTo(0, y); });
}
const lg = (v, a, b, x0, x1) => x0 + (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)) * (x1 - x0);
const corto = v => v >= 1e6 ? N(v / 1e6, v % 1e6 ? 1 : 0) + ' M' : v >= 1000 ? N(v / 1000) + ' mil' : N(v);
function eclipses(P) {
  const L = U.filter(u => u.org.vis && u.der && (!P.es || u.esp) && (!P.de || u.org.fm.k === P.de)), ar = L.filter(u => u.der.vis > u.org.vis);
  const W = 1000, H = 560, ML = 70, MB = 46, MT = 14, MR = 20, mn = 10, mx = Math.max(1e5, ...L.flatMap(u => [u.org.vis, u.der.vis])) * 1.4, X = v => lg(Math.max(mn, v), mn, mx, ML, W - MR), Y = v => lg(Math.max(mn, v), mn, mx, H - MB, MT), tk = []; for (let t = mn; t <= mx; t *= 10) tk.push(t);
  const top = L.filter(u => u.org.vis >= 300).sort((a, b) => b.salto - a.salto), res = L.filter(u => u.der.vis >= 300).sort((a, b) => a.salto - b.salto), li = (l, f) => `<ol>${l.map(x => `<li>${f(x)}</li>`).join('')}</ol>`;
  $('#esc').innerHTML = `<p class="lede">${L.length ? `En <b>${N(ar.length)}</b> de <b>${N(L.length)}</b> universos (<b>${N(ar.length / L.length * 100)} %</b>), una obra derivada se lee hoy en Wikipedia más que su original.` : 'Ningún universo con estos filtros.'}</p>
  ${ctl(P, [['es', 'Origen', [['', 'Todos'], ['1', 'Solo origen español']]], ['de', 'El original es', OPF]])}
  <div class="graf-caja"><svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Vistas del original frente a las de su obra derivada más leída"><path class="zona" d="M${X(mn)},${Y(mn)}L${X(mx)},${Y(mx)}L${X(mn)},${Y(mx)}Z"/>
  ${tk.map(t => `<line class="guia" x1="${X(t)}" x2="${X(t)}" y1="${MT}" y2="${H - MB}"/><line class="guia" x1="${ML}" x2="${W - MR}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${X(t)}" y="${H - MB + 16}" text-anchor="middle">${corto(t)}</text><text x="${ML - 8}" y="${Y(t) + 4}" text-anchor="end">${corto(t)}</text>`).join('')}
  <line class="diag" x1="${X(mn)}" y1="${Y(mn)}" x2="${X(mx)}" y2="${Y(mx)}"/><text class="fuerte" x="${ML + 14}" y="${MT + 20}">El heredero se lee más</text><text class="fuerte" x="${W - MR - 12}" y="${H - MB - 14}" text-anchor="end">El original resiste</text>
  <text x="${(ML + W - MR) / 2}" y="${H - 6}" text-anchor="middle">Vistas del original →</text><text transform="translate(14,${(H - MB + MT) / 2}) rotate(-90)" text-anchor="middle">Vistas de la obra derivada más leída →</text>
  ${L.map(u => `<a href="${url('universo', u.id)}"><circle class="pt-d ${u.der.fm.c}" cx="${X(u.org.vis).toFixed(1)}" cy="${Y(u.der.vis).toFixed(1)}" r="5.500" data-u="${u.id}"/></a>`).join('')}
  ${(() => { const cj = []; return [...L].sort((a, b) => Math.abs(Math.log(b.salto)) - Math.abs(Math.log(a.salto))).filter(u => Math.max(u.org.vis, u.der.vis) >= 3000).slice(0, 40).map(u => { const g = u.der.vis > u.org.vis ? u.der : u.org, t = g.t.length > 26 ? g.t.slice(0, 24) + '…' : g.t, x = X(u.org.vis) + 8, y = Y(u.der.vis) + 4, c = [x, y - 11, x + t.length * 6, y + 3]; if (c[2] > W - 4 || cj.length >= 12 || cj.some(k => c[0] < k[2] && c[2] > k[0] && c[1] < k[3] && c[3] > k[1])) return ''; cj.push(c); return `<text class="et-m" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(t)}</text>`; }).join(''); })()}</svg></div>
  <p class="sub-esc">Un punto por universo, en escala logarítmica: a la derecha, cuanto más se lee el original; arriba, cuanto más se lee su obra derivada más vista. El color es el formato de esa derivada. Sobre la diagonal, la adaptación gana. Vistas de ${VENTANA}.</p>${leyF(FM.filter(f => L.some(u => u.der.f === f.i)))}
  <div class="tres dos"><div><h3>Herederos que eclipsan</h3>${li(top.slice(0, 10), u => `<span>${aO(u.der)}<span class="sub">${fm(u.der, mayus(tipo(u.der)))} · ${veces(u.salto)} veces las vistas de ${esc(u.org.t === u.der.t ? 'su ' + tipo(u.org) : u.org.t)}</span></span>`)}</div>
  <div><h3>Originales que resisten</h3>${li(res.slice(0, 10), u => `<span>${aO(u.org)}<span class="sub">${fm(u.org, mayus(tipo(u.org)))} · ${veces(1 / u.salto)} veces las vistas de su obra derivada más leída${u.org.t === u.der.t ? '' : ', ' + esc(u.der.t)}</span></span>`)}</div></div>`;
}
function tiempo(P) {
  const E = ENL.filter(e => e.h.y != null && e.m.y != null && e.h.y >= e.m.y && (!P.es || e.m.esp) && (!P.de || e.m.fm.k === P.de)), fl = FM.map(f => [f, E.filter(e => e.h.f === f.i)]).filter(x => x[1].length >= 3);
  const W = 1000, ML = 150, MR = 150, al = 62, MT = 24, H = MT + fl.length * al + 30, mxL = Math.max(100, ...E.map(e => e.h.y - e.m.y)), X = d => ML + Math.log10(1 + d) / Math.log10(1 + mxL) * (W - ML - MR), tk = [0, 1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2000].filter(t => t <= mxL);
  const azar = k => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); }, todo = med(E.map(e => e.h.y - e.m.y));
  const lc = fl.find(x => x[0].k === 'cine'), lt = fl.find(x => x[0].k === 'tv');
  $('#esc').innerHTML = `<p class="lede">${E.length ? `Entre una obra y su adaptación pasa una mediana de <b>${N(todo)} años</b>.${lc && lt ? ` Al cine se llega en <b>${N(med(lc[1].map(e => e.h.y - e.m.y)))}</b>; a la televisión, en <b>${N(med(lt[1].map(e => e.h.y - e.m.y)))}</b>.` : ''}` : 'Ninguna adaptación fechada con estos filtros.'}</p>
  ${ctl(P, [OPESP, ['de', 'La fuente es', OPF]])}
  <div class="graf-caja"><svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Años entre la fuente y la obra derivada, por formato de la derivada">${tk.map(t => `<line class="guia" x1="${X(t)}" x2="${X(t)}" y1="${MT - 4}" y2="${H - 26}"/><text x="${X(t)}" y="${H - 10}" text-anchor="middle">${N(t)}</text>`).join('')}<text x="${W - MR + 12}" y="${H - 10}">años después</text>
  ${fl.map(([f, l], k) => { const y = MT + k * al + al / 2, md = med(l.map(e => e.h.y - e.m.y)); return `<rect x="0" y="${y - al / 2 + 3}" width="5" height="${al - 6}" fill="${f.col}"/><text class="fuerte" x="13" y="${y}">${f.n}</text><text x="13" y="${y + 15}">${N(l.length)} adaptaciones</text>
    ${l.map(e => `<a href="${url('obra', e.h.q)}"><circle class="pt-d ${f.c}" cx="${X(e.h.y - e.m.y + (azar(e.h.i) - 0.5) * 0.6).toFixed(1)}" cy="${(y + (azar(e.h.i * 7 + e.m.i) - 0.5) * (al - 20)).toFixed(1)}" r="3.600" data-e="${e.h.i}-${e.m.i}"/></a>`).join('')}
    <line class="med-l" x1="${X(md)}" x2="${X(md)}" y1="${y - al / 2 + 5}" y2="${y + al / 2 - 5}"/><text class="fuerte" x="${W - MR + 12}" y="${y + 4}">mediana: ${N(md)} ${md === 1 ? 'año' : 'años'}</text>`; }).join('')}</svg></div>
  <p class="sub-esc">Cada punto es una adaptación: los años que separan a la obra derivada de su fuente, en escala logarítmica, por formato de la derivada. La raya negra es la mediana. Solo enlaces con las dos fechas en Wikidata.</p>
  <h2 class="h-esc">Las esperas más largas</h2>${barrasH([...E].sort((a, b) => (b.h.y - b.m.y) - (a.h.y - a.m.y)).slice(0, 12).map(e => [`${aO(e.h)} <span class="gris">· de ${esc(e.m.t)} (${anio(e.m.y)})</span>`, e.h.y - e.m.y, N(e.h.y - e.m.y) + ' años', e.h.fm.c]))}`;
}
function mapa(P) {
  const k = P.m === 'vis' ? 'vis' : 'n', base = O.filter(o => !o.esp && o.ma.length && o.deEsp && [...linaje(o, 'ma')].some(x => x.esp) && (!P.f || o.fm.k === P.f)), g = new Map();
  base.forEach(o => o.pai.forEach(i => { let a = g.get(i); if (!a) g.set(i, a = { i, n: 0, vis: 0, l: [] }); a.n++; a.vis += o.vis || 0; a.l.push(o); }));
  const r = [...g.values()].filter(x => x[k] && !['Q29'].includes(D.pai[x.i][0])).sort((a, b) => b[k] - a[k]), MP = window.MAPA, mx = r[0]?.[k] || 1, rad = v => Math.sqrt(v / mx) * 46, xy = x => MP.p[D.pai[x.i][2]], pts = r.filter(xy), u = k === 'n' ? 'obras' : 'vistas';
  $('#esc').innerHTML = `<p class="lede">${r.length ? `<b>${N(base.length)}</b> obras de fuera de España nacen de una historia española. <b>${esc(D.pai[r[0].i][1])}</b> es el país que más ${k === 'n' ? 'adapta' : 'atención reúne'}: <b>${N(r[0][k])}</b> ${u}${r[1] ? `; le sigue <b>${esc(D.pai[r[1].i][1])}</b>, con <b>${N(r[1][k])}</b>` : ''}.` : 'Ninguna obra con estos filtros.'}</p>
  ${ctl(P, [['m', 'Medida', [['', 'Obras'], ['vis', 'Vistas en Wikipedia']]], ['f', 'Formato de la obra derivada', OPF]])}
  <div class="mapa-esc"><svg id="mapa" viewBox="0 10 1000 440"><path class="esfera" d="${MP.b}"/><g id="g-paises">${Object.values(MP.p).map(p => `<path d="${p[0]}"/>`).join('')}</g>
  ${MP.p.ESP ? `<circle cx="${MP.p.ESP[1]}" cy="${MP.p.ESP[2]}" r="5" fill="#00b3d4" stroke="#000" data-g="España|donde nacen estas historias"/>` : ''}
  ${pts.map(x => `<circle class="bb" cx="${xy(x)[1]}" cy="${xy(x)[2]}" r="${Math.max(2, rad(x[k])).toFixed(1)}" data-g="${esc(D.pai[x.i][1])}|${N(x[k])} ${u} · ${esc([...x.l].sort((a, b) => (b.vis || 0) - (a.vis || 0)).slice(0, 3).map(o => o.t).join(', '))}"/>`).join('')}
  ${pts.filter(x => rad(x[k]) >= 14).map(x => `<text class="et-m" text-anchor="middle" x="${xy(x)[1]}" y="${xy(x)[2] + 3}">${esc(D.pai[x.i][1])}</text>`).join('')}</svg></div>
  <p class="sub-esc">País de origen (P495 en Wikidata) de las obras no españolas que derivan, directa o indirectamente, de una obra española. El punto cian es España. Una coproducción cuenta en cada uno de sus países.</p>
  ${r.length ? `<h2 class="h-esc">Los veinte primeros</h2>${barrasH(r.slice(0, 20).map(x => [`${esc(D.pai[x.i][1])} <span class="gris">· ${[...x.l].sort((a, b) => (b.vis || 0) - (a.vis || 0)).slice(0, 2).map(aO).join(', ')}</span>`, x[k]]))}` : ''}`;
}

// ------------------------------------------------------------------ indicadores, descargas y acerca de
function indicadores() {
  titulo('Indicadores');
  const h = (n, t) => `<h2 id="ind-${n}"><span class="ac-n">0${n}</span>${t}</h2>`, cob = k => O.filter(o => o[F[k].p] != null).length, ej = U.find(u => u.esp && u.eclipse && u.nf >= 3) || U[0];
  const FI = { vis: `Lecturas de personas (sin robots) del artículo de la obra en ${LENGS}, en ${VENTANA}. Es la única cifra que también se compara en bruto: una vista es una vista.`, wik: 'En cuántas ediciones de Wikipedia, de cualquier lengua, tiene artículo la obra. Mide hasta dónde ha viajado.', pub: 'La atención en el sitio de referencia de cada medio. Cine, televisión y videojuegos: votos en IMDb (solo se publica el percentil y la nota en letras). Libros y cómics: lectores que la tienen en sus estanterías de Open Library.', rec: 'Premios (2 puntos) y candidaturas (1) que anota Wikidata, de la obra y de las personas premiadas «por la obra».' };
  const LIM = [['f-lit', 'El corpus es Wikidata', `Solo hay universo si alguien ha anotado el enlace «basado en», y lo anotado no siempre es cierto: de ${N(ENL.length)} enlaces, solo ${N(NFIRME)} están contrastados (con referencia en Wikidata, o con Wikidata y Wikipedia de acuerdo). El resto los afirma una sola fuente y van con hilo discontinuo. Faltan adaptaciones, sobre todo de cómics, teatro y videojuegos, y las obras recientes tardan en llegar.`], ['f-tv', 'Atención de hoy, no de entonces', `Las vistas son de ${VENTANA}: un estreno o un aniversario de esos meses las infla, y una serie reciente parte con ventaja frente a una novela de 1950.`], ['f-cine', 'Percentiles dentro del corpus', 'El percentil compara con las obras del mismo formato que están en algún universo, no con todas las que existen: son obras que ya han sido adaptadas o son adaptaciones. Con menos de 20 obras con dato en un formato, no hay percentil.'], ['f-vj', 'Público: dos fuentes distintas', 'IMDb y Open Library no miden lo mismo ni tienen el mismo tamaño. Por eso solo se comparan percentiles, nunca cifras. Lo escénico, lo musical y los otros formatos no tienen fuente de público.'], ['f-comic', 'Qué es español', 'Si Wikidata da país de origen (P495), manda el país; si no, la nacionalidad (P27) de quien firma. Incluye los estados históricos (Corona de Castilla, Corona de Aragón, Imperio español…). Una coproducción solo cuenta si está en una lengua de España o la escribe, crea o dirige alguien español. Sin país, hace falta que lo sea más de la mitad de quienes firman. Una obra sin ningún dato de origen figura como no española.'], ['f-escena', 'Universos de fuera', 'Si la historia nace fuera de España, solo se sigue lo español y lo que deriva de ello: el universo de «Hamlet» aquí son sus ramas españolas, no todo Hamlet.']];
  $('#main').innerHTML = `<h1>Indicadores</h1><p class="lede ind-lede">Una novela y una serie no se miden igual. Aquí cada obra se compara con las de su formato, y luego los formatos se ponen lado a lado.</p>
  <nav class="ac-indice ind-ix">${['Qué es un universo', 'Los formatos', 'Las cuatro fuentes', 'Cómo se normaliza', 'Límites'].map((t, i) => `<a href="#ind-${i + 1}" data-ir="ind-${i + 1}"><span class="ac-n">0${i + 1}</span>${t}</a>`).join('')}</nav>
  ${h(1, 'Qué es un universo')}<p class="sub-ind">Un universo es un grupo de obras unidas por adaptación en Wikidata: «basado en» (P144), «obra derivada» (P4969) y «serie derivada» (P2512). «Inspirado en» (P941) no entra: mezcla parodias, guiños e influencias. Cada enlace es de una de tres clases: <b>adaptación</b> si la obra derivada cambia de formato (${N(ENL.filter(e => e.k === 'adap').length)}), <b>versión</b> si se queda en el mismo, como un remake (${N(ENL.filter(e => e.k === 'ver').length)}), y <b>serie derivada</b> (${N(ENL.filter(e => e.k === 'spin').length)}). A esos enlaces se suman los del campo «basada en» de las fichas de Wikipedia en español e inglés, cuando apuntan a otra obra y Wikidata no dice nada entre las dos (en la descarga van marcados como WP). Cada enlace lleva además si está <b>contrastado</b>: Wikidata lo da con una referencia propia, o Wikidata y Wikipedia dicen lo mismo. Los enlaces revisados a mano y descartados están, con su motivo, en <code>revision/enlaces_fuera.csv</code>. Entra si recorre al menos <b>dos formatos</b> y tiene al menos <b>una obra española</b>. Desde cada obra española se baja a todo lo que deriva de ella, sea de donde sea, y se sube hasta sus fuentes.</p>
  <p class="sub-ind">La <b>obra originaria</b> es la que no se basa en ninguna otra; si hay varias, la más antigua. Da nombre al universo. Hay ${N(U.length)} universos con ${N(O.length)} obras y ${N(ENL.length)} enlaces; ${N(U.filter(u => u.esp).length)} nacen de una obra española. Un ejemplo: ${aU(ej)}.</p>
  ${h(2, 'Los formatos')}<p class="sub-ind">Cada obra tiene un formato, según su clase en Wikidata (P31), y cada formato un color en toda la web. Si una obra encaja en varios, manda este orden: videojuego, televisión, cine, cómic, escena y música, otros, literatura.</p>
  <div class="tabla-caja"><table class="def"><thead><tr><th>Formato</th><th>Qué incluye</th><th class="n">Obras</th><th class="n">Españolas</th><th class="n">Originarias</th></tr></thead><tbody>${FM.map(f => { const l = O.filter(o => o.f === f.i); return `<tr><td>${fmF(f)}</td><td>${{ lit: 'Novelas, cuentos, poemas, obras de teatro como texto, sagas y otras obras escritas', comic: 'Tebeos, series de cómic, tiras, novelas gráficas y manga', escena: 'Óperas, zarzuelas, musicales, ballets, montajes, canciones y discos', cine: 'Largometrajes, cortos, películas de animación y sagas de cine', tv: 'Series, miniseries, programas, series web y telefilmes', vj: 'Videojuegos', otros: 'Radio, pódcast y juegos de mesa' }[f.k]}</td><td class="n">${N(l.length)}</td><td class="n">${N(l.filter(o => o.esp).length)}</td><td class="n">${N(l.filter(o => o.org).length)}</td></tr>`; }).join('')}</tbody></table></div>
  ${h(3, 'Las cuatro fuentes')}<p class="sub-ind">Miden atención, no calidad. Nunca se suman: si discrepan, se ve.</p>
  <div class="ki-fichas k4">${FK.map((k, i) => `<div class="ki-ficha"><p class="ki-n">FUENTE ${i + 1}</p><h3><i class="cs on" style="--p:#000">${F[k].l}</i> ${F[k].n}</h3><p class="ki-pl gris">${F[k].f}</p><p class="ki-que">${FI[k]}</p><dl class="ki-cifras"><div><dd>${N(cob(k))}</dd><dt>obras con percentil</dt></div></dl></div>`).join('')}</div>
  <p class="nota-ind">La crítica (notas con escala que anota Wikidata, sobre 100) se enseña en la ficha de cada obra, pero casi solo existe para cine, series y videojuegos, y no entra en la comparación.</p>
  ${h(4, 'Cómo se normaliza')}<p class="sub-ind">Cada cifra se convierte en un <b>percentil dentro del formato</b>: el porcentaje de obras de ese formato, entre todas las del corpus, que tienen esa cifra o menos. Una novela en el percentil 95 de vistas está entre las novelas más leídas; una serie en el 60, a media tabla entre las series. Así se sabe dónde ha calado más una historia sin que el tamaño de cada medio lo decida.</p>
  <div class="ders"><div class="der"><h3>Top 10 %</h3><p>Una casilla llena quiere decir percentil 90 o más en esa fuente, entre las obras de su formato.</p></div><div class="der"><h3>Cuota del origen</h3><p>Porcentaje de las vistas en Wikipedia del universo que se lleva la obra originaria. Es la única medida que usa cifras brutas entre formatos.</p></div><div class="der"><h3>Eclipse</h3><p>Hay eclipse cuando una obra derivada tiene más vistas que el original. El salto es cuántas veces lo multiplica.</p></div><div class="der"><h3>Sin dato</h3><p>Sin artículo, sin ficha o sin premios no hay percentil: la casilla va punteada y la obra no cuenta en esa fuente.</p></div></div>
  ${h(5, 'Límites')}<div class="lims">${LIM.map(([c, t, p]) => `<div class="lim ${c}"><p class="lim-n">${t}</p><p>${p}</p></div>`).join('')}</div>`;
  $$('[data-ir]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.ir).scrollIntoView({ behavior: 'smooth' }); });
}
function descargas() {
  titulo('Descargas');
  const FU = [['Wikidata', 'https://www.wikidata.org/wiki/Wikidata:Licensing', 'CC0. Obras, formatos, fechas, países, autoría, cadenas, enlaces de adaptación, notas de la crítica, premios y candidaturas.'], ['Vistas de Wikipedia', 'https://dumps.wikimedia.org/other/pageview_complete/readme.html', 'CC0. Volcados mensuales de Wikimedia.'], ['Open Library', 'https://openlibrary.org/developers/api', 'Datos abiertos de Internet Archive: lectores y ediciones de cada obra.'], ['IMDb Non-Commercial Datasets', 'https://developer.imdb.com/non-commercial-datasets/', 'Solo uso personal y no comercial. Information courtesy of IMDb (https://www.imdb.com). Used with permission. Aquí solo se publican percentiles de votos y la nota en letras.'], ['Natural Earth', 'https://www.naturalearthdata.com/', 'Dominio público. Mapa.'], ['Imágenes de las obras', 'https://es.wikipedia.org/', 'Se cargan al vuelo desde el artículo de Wikipedia, sin guardarlas aquí. Los derechos son de sus titulares y se muestran solo para identificar cada obra.']];
  $('#main').innerHTML = `<h1>Descargas</h1><p class="entrada">El corpus completo en dos tablas: ${N(O.length)} obras con su formato, año, países, universo e indicadores, y ${N(ENL.length)} enlaces de adaptación entre ellas.</p><p class="acciones"><a class="boton" style="text-decoration:none" href="datos/obras.csv" download>Descargar obras.csv</a><a class="boton" style="text-decoration:none" href="datos/enlaces.csv" download>Descargar enlaces.csv</a></p>
  <div class="bloque"><h2>Qué no llevan</h2><p>Los votos y las notas de IMDb no están en los ficheros: su licencia no permite redistribuirlos. Va el percentil de público, la nota en letras y el identificador de Wikidata de cada obra, que permite cruzarla con las fuentes oficiales.</p></div>
  <div class="bloque"><h2>Fuentes y licencias</h2><ul class="enlaces-lista">${FU.map(([t, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a><span class="sub">${d}</span></li>`).join('')}</ul></div>`;
}
function acerca() {
  titulo('Acerca de');
  const CC = 'https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es', en = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`, doi = d => en('https://doi.org/' + d, 'https://doi.org/' + d), ol = l => `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const SEC = [['equipo', 'Equipo de desarrollo'], ['proyecto', 'En el marco del proyecto LETRAL-IA'], ['ia', 'Declaración de uso de inteligencia artificial'], ['licencia', 'Licencia'], ['citar', 'Cómo citar']];
  const sec = (i, h) => `<section class="ac-sec" id="ac-${SEC[i][0]}"><h2 class="ac-h"><span class="ac-n">0${i + 1}</span>${SEC[i][1]}</h2>${h}</section>`;
  const persona = (ini, n, rol, c) => `<div class="ac-persona"><span class="ac-mono" aria-hidden="true">${ini}</span><div><p class="ac-nombre">${n}</p><p class="ac-rol">${rol}</p><ul class="ac-cargos">${c.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`;
  const ficha = [['Título', 'Tecnologías del escritor: producción, circulación y recepción de la cultura literaria en la era de la inteligencia artificial'], ['Referencia', 'PID2023-152400OB-I00'], ['Investigadores principales', 'Ana Gallego Cuiñas<br>Daniel Torres-Salinas'], ['Equipo de investigación', 'Wenceslao Arroyo-Machado'], ['Institución', 'Universidad de Granada'], ['Financiación', 'MICIU/AEI/10.13039/501100011033 y FEDER, UE']];
  $('#main').innerHTML = `<h1>Acerca de</h1><p class="entrada">Letralia TRANSMEDIA parte de una idea: las historias no se quedan en su formato, y los datos lo muestran. Reúne en universos las obras españolas enlazadas por adaptación, dice cuál es la originaria y mide dónde ha calado más cada historia. Es abierta, no pide registro y dice de dónde sale cada cifra.</p>
  <nav class="ac-indice" aria-label="Acerca de">${SEC.map(([id, t], i) => `<a href="#ac-${id}" data-ir="ac-${id}"><span class="ac-n">0${i + 1}</span>${t}</a>`).join('')}</nav>
  ${sec(0, `<div class="ac-personas ac-resp">${persona('WA', 'Wenceslao Arroyo-Machado', 'Investigador responsable de Letralia TRANSMEDIA', ['INGENIO (CSIC-Universitat Politècnica de València)', 'Equipo de investigación del proyecto LETRAL-IA', 'Coautor de <i>Cultumetría crítica. Teoría y técnica en la era del dato</i>'])}${persona('DT', 'Daniel Torres-Salinas', 'Profesor Titular del Departamento de Información y Comunicación de la Universidad de Granada', ['Director del grupo de investigación Evaluación de la Ciencia y la Comunicación Científica (EC3)'])}${persona('AG', 'Ana Gallego Cuiñas', 'Catedrática del Departamento de Literatura Española de la Universidad de Granada', ['Directora del Instituto de Estudios Iberoamericanos y Culturas del Sur', 'Directora del grupo de investigación LETRAL'])}</div>
  <p class="ac-nota aviso-exp">Letralia TRANSMEDIA es una versión beta de investigación, en desarrollo y corrección, y puede contener errores. Es un estudio independiente: no tiene vinculación con Wikimedia, IMDb, Open Library, Netflix ni las compañías, cadenas y editoriales que aparecen.</p>`)}
  ${sec(1, `<div class="ac-g"><div class="ac-txt"><p>LETRAL-IA es un proyecto de I+D+i de la Universidad de Granada que analiza y cartografía la cultura literaria en español del siglo XXI con herramientas teóricas, sociológicas y computacionales, del big data a la inteligencia artificial.</p><p>TRANSMEDIA cruza los caminos de ${en('https://letralia.github.io/letralia-top10/es/index.html', 'Letralia TOP10')}, ${en('https://letralia.github.io/letralia-topgames/', 'Letralia TOPGAMES')} y ${en('https://letralia.github.io/letralia-movies/', 'Letralia MOVIES')}: el libro, el videojuego y el cine dejan de mirarse por separado y se sigue a la historia de un formato a otro. Los indicadores miden atención, no calidad; las reglas y los límites están en <a href="#/indicadores">Indicadores</a>.</p><a class="ac-web" href="https://letralia.eu" target="_blank" rel="noopener"><img src="assets/logo.png" alt=""><span><span class="gris">Web del proyecto</span><b>letralia.eu</b></span></a></div>
  <dl class="ac-ficha">${ficha.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></div><h3 class="ac-sub">Marco</h3><ul class="ac-refs"><li>Gallego Cuiñas, A., Torres-Salinas, D. y Arroyo-Machado, W. (2027). <i>Cultumetría crítica. Teoría y técnica en la era del dato</i>. De Gruyter. ${doi('10.1515/9783112226995')}</li><li>Torres-Salinas, D. y Gallego Cuiñas, A. (2026). <i>Atlas cultumétrico de la ficción editada en España, 2001-2025</i> [informe técnico de resultados]. Proyecto LETRAL-IA. Granada. Zenodo. ${doi('10.5281/zenodo.25002350')}</li></ul>`)}
  ${sec(2, `<p class="ac-intro">Letralia TRANSMEDIA se ha desarrollado con la asistencia de modelos de inteligencia artificial generativa de Anthropic (Claude), utilizados a través de la herramienta Claude Code en diciembre de 2026.</p><div class="ac-ia3"><div class="ac-ia-c ac-ia-1"><h3>Qué hicieron las personas</h3>${ol(['Concebir Letralia TRANSMEDIA: seguir las historias españolas de un formato a otro y ver dónde calan más y dónde nacen.', 'Aportar el marco: la cultumetría crítica y el modelo de Letralia TOP10, TOPGAMES y MOVIES.', 'Pedir la normalización entre formatos y orientar las fuentes.', 'Decidir su publicación. El investigador responsable responde del contenido.'])}</div><div class="ac-ia-c ac-ia-2"><h3>En qué ayudó la IA</h3>${ol(['Programar la recogida de los datos, los cálculos y la web.', 'Proponer las reglas concretas: qué es un universo, los formatos, las cuatro fuentes y el percentil por formato.', 'Diseñar las visualizaciones y redactar los textos.'])}</div><div class="ac-ia-c ac-ia-3"><h3>Garantías</h3>${ol(['Ninguna cifra procede de un modelo de lenguaje: todas se calculan con scripts a partir de las fuentes.', 'Las fuentes nunca se suman y cada ficha enlaza con su origen.', 'Ningún enlace entre obras es inventado: todos están en Wikidata.', 'Los errores heredados de las fuentes no se han corregido uno a uno.'])}</div></div>`)}
  ${sec(3, `<div class="ac-lic"><a class="ac-cc" href="${CC}" target="_blank" rel="noopener"><span>CC</span><b>BY-NC-ND 4.0</b></a><ul class="ac-sellos"><li><span class="ac-sello">BY</span><b>Reconocimiento</b><span>Cita siempre la fuente</span></li><li><span class="ac-sello">NC</span><b>No comercial</b><span>Ningún uso con fines comerciales</span></li><li><span class="ac-sello">ND</span><b>Sin obras derivadas</b><span>Solo se comparte tal como está</span></li></ul></div><p class="ac-intro">Los textos, el diseño y los indicadores propios de Letralia TRANSMEDIA se publican con la licencia Creative Commons Reconocimiento-NoComercial-SinObraDerivada 4.0 Internacional.</p><p class="ac-sinlucro">Letralia TRANSMEDIA es un proyecto de investigación sin ánimo de lucro y sin ninguna intención comercial.</p><p class="ac-nota">Los datos de terceros, las imágenes y los logotipos no están cubiertos por esta licencia: conservan la suya, que consta en <a href="#/descargas">Descargas</a>. ${en(CC, 'Texto de la licencia')}.</p>`)}
  ${sec(4, `<p class="ac-cita-et">La plataforma</p><div class="ac-cita"><p class="cita" id="cita-web">Arroyo-Machado, W., Torres-Salinas, D. y Gallego Cuiñas, A. (2026). Letralia TRANSMEDIA: las historias españolas que cambian de formato [plataforma web], versión beta. Proyecto LETRAL-IA, Universidad de Granada. https://letralia.github.io/letralia-transmedia/</p><button type="button" class="boton" data-copiar="cita-web">Copiar la cita</button></div><p class="ac-nota">Versión beta, diciembre de 2026. Datos del ${FECHA}.</p>`)}
  <section class="ac-inst"><h2>Instituciones</h2><div class="ac-logos"><a href="https://www.ugr.es" target="_blank" rel="noopener"><img class="lg-ugr" src="assets/logo_ugr.svg" alt="Universidad de Granada"></a><span><img class="lg-letral" src="assets/logo_proyecto_letral.png" alt="Proyecto Letral"></span><span><img class="lg-ec3" src="assets/logo_ec3.png" alt="EC3 investigación"></span></div></section>
  <section class="ac-inst ac-fin"><h2>Financiación</h2><p>Proyecto PID2023-152400OB-I00 financiado por:</p><img src="assets/logo_financiacion.svg" alt="Ministerio de Ciencia, Innovación y Universidades; Cofinanciado por la Unión Europea; Agencia Estatal de Investigación"></section>`;
  $$('[data-ir]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.ir).scrollIntoView({ behavior: 'smooth' }); });
  $$('[data-copiar]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copiar).textContent); b.textContent = 'Copiada'; } catch { getSelection().selectAllChildren(document.getElementById(b.dataset.copiar)); b.textContent = 'Cita seleccionada'; } setTimeout(() => b.textContent = 'Copiar la cita', 1800); });
}
const nada = () => { titulo('No encontrado'); $('#main').innerHTML = '<h1>No está en el corpus</h1><p class="entrada"><a href="#/">Volver al inicio</a></p>'; };

// ------------------------------------------------------------------ el juego: ¿qué fue primero?
function juego() {
  titulo('¿Qué fue primero?');
  const bolsa = ENL.filter(e => e.m.f !== e.h.f && e.m.y != null && e.h.y != null && e.h.y > e.m.y && (e.m.vis || 0) + (e.h.vis || 0) >= 2000), faciles = bolsa.filter(e => e.h.y - e.m.y >= 15), az = l => l[Math.floor(Math.random() * l.length)]; let racha = 0, rec = 0;
  try { rec = +localStorage.getItem('lt-record') || 0; } catch { /* sin almacenamiento */ }
  function ronda() {
    const e = az(racha < 4 && faciles.length > 20 ? faciles : bolsa); if (!e) { $('#main').innerHTML = '<h1>¿Qué fue primero?</h1><p class="entrada">No hay parejas suficientes para jugar.</p>'; return; }
    const par = Math.random() < 0.5 ? [e.m, e.h] : [e.h, e.m];
    const carta = o => `<button class="carta ${o.fm.c}" data-q="${o.q}"><span class="fm ${o.fm.c}">${esc(mayus(tipo(o)))}</span><span class="t">${esc(o.t)}</span><span class="s">${esc(o.fir || '')}</span><span class="r"></span></button>`;
    $('#main').innerHTML = `<p class="tipo">El juego</p><h1>¿Qué fue primero?</h1><p class="entrada">Dos obras de la misma historia, en dos formatos. Una se basa en la otra. Un fallo y la racha vuelve a cero.</p><div class="marcador"><div><b>${racha}</b>racha</div><div><b>${rec}</b>récord</div></div><h2>¿Cuál es la obra original?</h2><div class="duelo">${carta(par[0])}<span class="vs">o</span>${carta(par[1])}</div><p id="fin" aria-live="polite"></p>`;
    $$('.carta').forEach(x => x.onclick = () => {
      const bien = x.dataset.q === e.m.q; racha = bien ? racha + 1 : 0;
      $$('.carta').forEach(y => { const o = POR.get(y.dataset.q); y.disabled = true; $('.r', y).textContent = anio(o.y); if (o !== e.m) y.classList.add('mal'); });
      if (racha > rec) { rec = racha; try { localStorage.setItem('lt-record', rec); } catch { /* sin almacenamiento */ } }
      $('#fin').innerHTML = `${bien ? '<b>Correcto.</b>' : '<b>No.</b>'} ${aO(e.h)} (${esc(tipo(e.h))}, ${anio(e.h.y)}) se basa en ${aO(e.m)} (${esc(tipo(e.m))}, ${anio(e.m.y)}): ${N(e.h.y - e.m.y)} años después. Universo ${aU(e.m.U)}. <button class="boton" id="otra" style="margin-left:.6rem">${bien ? 'Siguiente' : 'Otra vez'}</button>`;
      $('#otra').onclick = ronda; $('#otra').focus();
    });
  }
  ronda();
}

// ------------------------------------------------------------------ globo y rutas
const globo = document.createElement('div'); globo.className = 'globo'; globo.hidden = true; document.body.append(globo);
const globoO = o => `<b>${esc(o.t)}</b><span class="gl">${esc(mayus(tipo(o)))} · ${anio(o.y)}${o.esp ? '' : ' · de fuera de España'}${o.org ? ' · obra originaria' : ''}</span>${o.fir ? `<span class="gl">${esc(o.fir)}</span>` : ''}<span class="gv">${o.vis ? N(o.vis) + ' vistas' : 'Sin vistas'}${o.p_vis != null ? ' · percentil ' + N(o.p_vis) : ''}</span>${o.p_pub != null ? `<span class="gv">Público: percentil ${N(o.p_pub)}</span>` : ''}`;
document.addEventListener('mousemove', e => {
  const t = e.target.closest?.('[data-o], [data-g], [data-u], [data-e]'); if (!t || t.tagName === 'TH') { globo.hidden = true; return; }
  if (t.dataset.g) { const [a, b] = t.dataset.g.split('|'); globo.innerHTML = `<b>${esc(a)}</b>${esc(b)}`; }
  else if (t.dataset.u) { const u = PORU.get(t.dataset.u); globo.innerHTML = `<b>${esc(u.n)}</b><span class="gl">Original: ${esc(tipo(u.org))}, ${anio(u.org.y)} · ${N(u.org.vis)} vistas</span><span class="gl">Derivada más leída: ${esc(u.der.t)} (${esc(tipo(u.der))}, ${anio(u.der.y)}) · ${N(u.der.vis)} vistas</span>`; }
  else if (t.dataset.e) { const [h, m] = t.dataset.e.split('-').map(i => O[+i]); globo.innerHTML = `<b>${esc(h.t)}</b><span class="gl">${esc(mayus(tipo(h)))} · ${anio(h.y)}</span><span class="gl">De ${esc(m.t)} (${esc(tipo(m))}, ${anio(m.y)})</span><span class="gv">${N(h.y - m.y)} años después</span>`; }
  else globo.innerHTML = globoO(O[+t.dataset.o]);
  globo.hidden = false; globo.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - globo.offsetWidth - 8)) + 'px'; globo.style.top = Math.max(8, Math.min(e.clientY + 14, innerHeight - globo.offsetHeight - 8)) + 'px';
});
function ruta() {
  const [c, q = ''] = location.hash.replace(/^#\/?/, '').split('?'), [a = '', b = ''] = c.split('/'), P = Object.fromEntries(new URLSearchParams(q));
  globo.hidden = true; cabecera(a === 'universo' || a === 'obra' ? 'universos' : a);
  const R = { '': inicio, universos: () => universos(P), universo: () => universo(b, P), obra: () => obra(b), ver: () => ver(b, P), indicadores, descargas, acerca, 'que-fue-primero': juego };
  (R[a] || nada)(); scrollTo(0, 0);
}
addEventListener('hashchange', ruta); ruta();
})();
