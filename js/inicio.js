/* Un solo estado para toda la página: lo que eliges en una sección se refleja en las demás */
const S = { region: 'Chiapas', linea: 'negocio', pres: 'grano', tos: 'medio', kg: 20, frec: 'mes', zona: 'cdmx', cot: null };
const VALE = { region: REGIONES, linea: Object.keys(LINEAS), pres: ['grano', 'molido'], tos: ['medio', 'intenso'], frec: Object.keys(FRECS), zona: Object.keys(LOTE.envio.zonas) };
let tocado = false; // ya eligió algo: su cotización lo acompaña arriba y en las otras páginas
try { const v = JSON.parse(sessionStorage.lote || 'null'), g = v && { ...S, ...v }; if (g && g.kg >= 1 && g.kg <= 2000 && Object.keys(VALE).every(k => VALE[k].includes(g[k]))) { Object.assign(S, g); tocado = true; } } catch (_) {}
$('#dos').innerHTML = [['grano', 'Grano', 'Para moler al momento.', '<ellipse cx="20" cy="20" rx="12" ry="17" transform="rotate(28 20 20)" fill="currentColor"/><path d="M27 6q-14 11-14 28" stroke="var(--f)" stroke-width="2.6" fill="none"/>'], ['molido', 'Molido', 'Listo para tu cafetera.', [[20, 8], [13, 15], [26, 15], [7, 23], [20, 22], [33, 23], [4, 32], [14, 31], [25, 31], [36, 32]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="currentColor"/>`).join('')]].map(([k, n, t, i]) => `<button type="button" class="lin" data-pres="${k}"><svg viewBox="0 0 40 40" aria-hidden="true">${i}</svg><b>${n}</b><span>${t}</span></button>`).join('');
$('#esc').innerHTML = ESCALONES.map((k, i) => `<button type="button" data-rango="${k}" style="--h:${100 - i * 10}%"><b></b><span>${k}${k === ESCALA.tope ? '+' : ''} kg</span></button>`).join('');
$('#cargas').innerHTML = [10, 38, 66, 94].map(x => `<g class="carga"><rect x="${x}" y="22" width="25" height="56" rx="3" fill="#cda871" stroke="#7a5526"/><path d="M${x} 32v-7q0-3 3-3h19q3 0 3 3v7z" fill="#3b4a2f"/><circle cx="${x + 12.5}" cy="44" r="6" fill="none" stroke="#3b4a2f" stroke-width="1.6"/><path d="M${x + 5} 57h15" stroke="#b5532a" stroke-width="2.4"/></g>`).join('');

$('#frecs').innerHTML = Object.entries(FRECS).map(([k, f]) => `<button type="button" class="chip" data-frec="${k}">${f.n}</button>`).join('');

const CAJAS = [9, 18, 27, 36];
$('#porCaja').innerHTML = CAJAS.map(k => `<button type="button" class="chip" data-caja="${k}">${cajasDe(k).txt.replace(/^1 c/, 'C')}<small>${k} kg</small></button>`).join('');
/* dibujo de las cajas de una entrega, a escala: grande de 60 × 36, chica de 30 × 26 */
const caja = (x, y, w, h, n) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="2" fill="#cda871"/><path d="M0 ${h * .17}h${w}" stroke="#a9824c" stroke-width="1"/><rect x="${w / 2 - 5}" width="10" height="${h * .3}" fill="#e3c999"/><text x="${w / 2}" y="${h * .66}" text-anchor="middle" font-family="Arimo,Arial,sans-serif" font-weight="700" font-size="${h * .27}" fill="#3b4a2f">LOTE</text><path d="M${w / 2 - h * .36} ${h * .72}h${h * .72}" stroke="#b5532a" stroke-width="1.6"/><text x="${w / 2}" y="${h * .9}" text-anchor="middle" font-family="Hanken Grotesk,Arial,sans-serif" font-weight="600" font-size="8" fill="#1e1b17">${n} bolsas</text></g>`;
const dibujaCajas = ({ g, c }) => {
  const f = g > 6 ? 3 : g > 2 ? 2 : 1, col = Math.ceil(g / f), w = col * 124 + c * 64 - 4, W = Math.max(270, w), H = Math.max(104, f * 74), x0 = (W - w) / 2;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet">${Array.from({ length: g }, (_, i) => caja(x0 + Math.floor(i / f) * 124, H - 72 - i % f * 74, 120, 72, 18)).join('')}${c ? caja(x0 + col * 124, H - 52, 60, 52, 9) : ''}</svg>`;
};

const PRES = { 'grano-medio': 'Grano, tueste medio', 'grano-intenso': 'Grano, tueste intenso', 'molido-medio': 'Molido, tueste medio', 'molido-intenso': 'Molido, tueste intenso' };
let previo = {};
function pinta() {
  const tipo = `${S.pres}-${S.tos}`, pk = precioKg(S.linea, S.kg), env = envioMes(S.kg, S.frec, S.zona, S.cot), total = pk * S.kg + (env.total || 0), marca = (sel, ok) => $$(sel).forEach(b => b.setAttribute('aria-pressed', ok(b)));
  marca('[data-pres]', b => b.dataset.pres === S.pres);
  marca('[data-rango]', b => escalon(+b.dataset.rango) === escalon(S.kg));
  $$('[data-rango]').forEach(b => { const p = precioKg(S.linea, +b.dataset.rango); b.firstChild.textContent = p ? mx(p) : ''; });
  $$('[data-kg]').forEach(o => o.textContent = S.kg);
  $$('[data-kilos]').forEach(r => { r.value = S.kg; r.style.setProperty('--p', Math.min(1, (S.kg - 1) / 149) * 100 + '%'); r.setAttribute('aria-valuetext', S.kg + ' kilos al mes'); });
  if (previo.tipo !== tipo) { $('#bolsaViva').innerHTML = bolsa({ tipo, region: S.region }); $('#enBolsas').innerHTML = Array.from({ length: LOTE.envio.gratisDesde }, () => bolsa({ tipo, region: S.region })).join(''); }
  pintaEnvio(env, marca);
  if (previo.pres !== S.pres) $('#repisa').innerHTML = VALE.tos.map(t => `<button type="button" data-tos="${t}" aria-label="Tostado ${t}">${bolsa({ tipo: `${S.pres}-${t}`, region: S.region })}<span>${t === 'medio' ? 'Medio<small>Dulce y balanceado</small>' : 'Intenso<small>Más cuerpo, ideal con leche</small>'}</span></button>`).join('');
  $$('#repisa button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tos === S.tos));
  previo = { pres: S.pres, tipo };
  $('#tira1').textContent = `Café de ${S.region}`; $('#tira2').textContent = PRES[tipo]; $('#bolsaTxt').textContent = `Café de ${S.region}. ${PRES[tipo]}`;
  $('#miTot').hidden = !tocado; $('#miTot').textContent = mx(total);
  $('#calc').innerHTML = `<div class="fila"><span>Tu café</span><b>${S.region}. ${PRES[tipo]}</b></div><div class="fila"><span>Volumen</span><b>${S.kg} kg al mes</b></div><div class="fila"><span>Precio por kilo</span><b>${mx(pk)}</b></div><div class="fila"><span>Envío</span><b>${envioTxt(env)}<small>${env.d}</small>${env.nota ? `<small>${env.nota}</small>` : ''}<small>${env.local || env.pu === null ? LOTE.envio.zonas[S.zona] : 'A ' + estadoDe(S.cot.cp)}</small><a href="#envios">${env.local || env.pu !== null ? 'Cambiar entregas' : 'Cotizar mi envío'}</a></b></div>
    <div class="tot"><span>Total estimado al mes</span><b>${mx(total)}</b></div><p class="nota">${env.total === null ? 'No incluye el envío. ' : ''}IVA del café por separado.</p>`;
  const q = new URLSearchParams({ linea: S.linea, region: S.region, pres: S.pres, tostado: S.tos, kg: S.kg, frec: S.frec, zona: S.zona });
  $$('[data-cotiza]').forEach(a => a.href = 'cotizar.html?' + q + (a.dataset.cotiza && '#' + a.dataset.cotiza));
  dispatchEvent(new Event('eleccion'));
}
/* envíos: las bolsas se llenan con los kilos de cada entrega; local, con cinco no se cobra; al resto del país lo cotiza Skydropx */
function pintaEnvio(e, marca) {
  const min = LOTE.envio.gratisDesde, cp = $('#enCp').value;
  $$('[data-zona]').forEach(b => { const on = b.dataset.zona === S.zona; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  $('#panCdmx').hidden = !e.local; $('#panResto').hidden = e.local; marca('#frecs [data-frec]', b => b.dataset.frec === S.frec);
  $$('#enBolsas .bolsa').forEach((b, i) => b.classList.toggle('va', i < Math.floor(e.porE)));
  $('.en-esc').classList.toggle('por-caja', !e.local); $('#enCajas').innerHTML = dibujaCajas(e.cajas); marca('#porCaja [data-caja]', b => +b.dataset.caja === e.porE);
  let t, x; const mas = !e.local && e.pu !== null && S.cot.mas;
  if (!e.local) {
    t = e.pu === null ? 'Cotiza tu envío' : `${mx(e.pu)} por entrega`;
    x = e.pu === null ? `<p>${S.cot ? 'Cambiaste los kilos. Vuelve a cotizar para ver el precio nuevo.' : 'Escribe tu código postal y te damos el precio de cada entrega.'}</p>` : `<p>A ${estadoDe(S.cot.cp)}, CP ${S.cot.cp}${S.cot.paq ? ', por ' + S.cot.paq : ''}.${S.cot.dias ? ` Llega en ${S.cot.dias} ${S.cot.dias === 1 ? 'día' : 'días'}.` : ''} ${e.v > 1 ? `Son ${mx(e.total)} al mes. ` : ''}Va en ${e.cajas.txt}.</p>${mas ? `<div class="en-mas"><p>${masTxt(S.cot, e.v)}</p><button type="button" class="btn claro" data-completa="1">Subir a ${mas.kg} kg${e.v > 1 ? ' por entrega' : ''}</button></div>` : ''}<a class="btn ${mas ? 'linea-c' : 'claro'}" data-cotiza="entrega">Poner mi dirección</a>`;
  } else {
    t = e.gratis ? 'Envío sin costo' : e.total === null ? 'Envío por confirmar' : `${mx(e.total)} de envío al mes`;
    x = e.gratis ? '<p>Ya está así en tu cotización.</p>' : e.junta ? `<p>${S.kg >= min ? `La primera va sin costo y cada entrega extra cuesta ${mx(e.pu)}. En una sola, no pagas envío.` : `Son ${mx(e.pu)} por entrega. En una sola, pagas ${mx(e.pu)} al mes.`}</p><button type="button" class="btn claro" data-frec="mes">Recibir todo en una entrega</button>` : `<p>Con ${min - S.kg} kg más al mes, en una sola entrega, no pagas envío.</p>`;
  }
  $('#enRes').innerHTML = `<p class="en-d">${e.d}</p><p class="en-t">${t}</p>${x}`;
}
$('.en-tabs').addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; S.zona = S.zona === 'cdmx' ? 'resto' : 'cdmx'; elige(); $(`[data-zona=${S.zona}]`).focus(); });
if (S.cot) $('#enCp').value = S.cot.cp;
// las entregas extra están guardadas: se abren si ya eligió otra frecuencia o si viene a cambiarlas desde su cotización
$('#enMas').open = S.frec !== 'mes';
$('#calc').addEventListener('click', e => { if (e.target.closest('a[href="#envios"]')) $('#enMas').open = true; });
$('#enCp').addEventListener('input', () => { const i = $('#enCp'); i.value = i.value.replace(/\D/g, ''); i.removeAttribute('aria-invalid'); $('#enMsj').textContent = estadoDe(i.value); });
const cotizable = () => { const e = estadoDe($('#enCp').value); return e && e !== 'Ciudad de México'; };
$('#panResto').addEventListener('submit', ev => {
  ev.preventDefault(); const cp = $('#enCp').value, est = estadoDe(cp);
  if (!est) { $('#enMsj').textContent = 'Escribe un código postal de 5 dígitos.'; $('#enCp').setAttribute('aria-invalid', 'true'); $('#enCp').focus(); return; }
  if (!cotizable()) { S.zona = 'cdmx'; elige(); $('#tabCdmx').focus(); return; } // ahí entregamos nosotros
  cotiza();
});
let turno = 0; // si cambia de caja mientras se cotiza, solo cuenta lo último
async function cotiza() {
  const cp = $('#enCp').value, m = $('#enMsj'), b = $('#enBtn'), est = estadoDe(cp), kg = envioMes(S.kg, S.frec, 'resto').caja, yo = ++turno;
  b.disabled = true; b.textContent = 'Cotizando'; m.textContent = `Buscando la mejor tarifa a ${est}.`;
  try { const c = await cotizaEnvio(cp, kg); if (yo !== turno) return; S.cot = c; m.textContent = est; elige(); sugiere(); }
  catch (_) { if (yo !== turno) return; m.innerHTML = `No pudimos cotizar en línea a ${est}. <a href="${waEnvio(cp, kg)}" target="_blank" rel="noopener">Pide tu precio por WhatsApp</a>`; }
  b.disabled = false; b.textContent = 'Cotizar mi envío';
}
async function sugiere() { const c = S.cot, m = await cotizaMas(c); if (m && S.cot === c) { c.mas = m; elige(); } }
const elige = () => { tocado = true; try { sessionStorage.lote = JSON.stringify(S); } catch (_) {} pinta(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pres) S.pres = d.pres; else if (d.tos) S.tos = d.tos; else if (d.rango) S.kg = +d.rango; else if (d.zona) S.zona = d.zona; else if (d.frec) S.frec = d.frec;
  else if (d.caja) { S.kg = d.caja * FRECS[S.frec].v; elige(); if (cotizable()) cotiza(); return; }
  else if (d.completa) { const { mas } = S.cot; S.kg = mas.kg * FRECS[S.frec].v; S.cot = mas; elige(); sugiere(); return; }
  else return;
  elige();
});
$$('[data-kilos]').forEach(r => r.addEventListener('input', () => { S.kg = +r.value; elige(); }));
pinta();

/* un solo botón de cotizar a la vista: el de arriba se guarda mientras se ve el de la portada o el del PDF */
(() => {
  const ve = new Set(), o = new IntersectionObserver(es => { es.forEach(e => ve[e.isIntersecting ? 'add' : 'delete'](e.target)); $('#miCot').classList.toggle('oculto', ve.size > 0); }, { rootMargin: '-68px 0px 0px' });
  o.observe($('.hero .btn.terra-b')); o.observe($('[data-cotiza]'));
})();

/* tazas a kilos: al escribir, se mueven la tabla y la cotización */
['#tz', '#dm'].forEach(q => $(q).addEventListener('input', () => {
  if (!(+$('#tz').value > 0 && +$('#dm').value > 0)) return; S.kg = tazasKg($('#tz').value, $('#dm').value);
  $('#tzTxt').innerHTML = `Necesitas cerca de <strong>${S.kg} kg al mes</strong>`; elige();
}));

/* el café de hoy: sello y ficha técnica */
$('#selloVivo').innerHTML = sello('024', 'CHIAPAS');
(() => {
  const f = $('#cafeFicha'), abre = () => { if (!$('#hcBolsa').firstChild) $('#hcBolsa').innerHTML = bolsa({ tipo: 'grano-medio' }); f.showModal(); f.scrollTop = $('.hc-info').scrollTop = 0; $('#hcT').focus({ preventScroll: true }); };
  $('#verCafe').onclick = abre; $('#hcX').onclick = $('#hcVa').onclick = () => f.close(); f.addEventListener('click', e => { if (e.target === f) f.close(); });
  if (location.hash === '#ficha') abre();
})();

/* igualamos tu café: compara lo que paga hoy y deja listo el mensaje */
(() => {
  const n = id => Math.max(0, +$(id).value || 0), tz = x => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="tp${x}" cx=".4" cy=".34"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#f3ebdd"/><stop offset="1" stop-color="#d9ccb3"/></radialGradient><radialGradient id="ti${x}" cx=".56" cy=".62"><stop offset=".55" stop-color="#f4ecdf"/><stop offset="1" stop-color="#bfae90"/></radialGradient><radialGradient id="tc${x}" cx=".45" cy=".42"><stop offset="0" stop-color="#4a2412"/><stop offset=".7" stop-color="#2c1308"/><stop offset=".9" stop-color="#5d3015"/><stop offset="1" stop-color="#9a6532"/></radialGradient></defs><circle cx="100" cy="100" r="92" fill="url(#tp${x})"/><circle cx="100" cy="100" r="80" fill="url(#ti${x})"/><g class="liq"><circle cx="100" cy="101" r="73" fill="url(#tc${x})"/><path d="M52 78q14-30 46-33" stroke="#fff" stroke-opacity=".28" stroke-width="6" stroke-linecap="round" fill="none"/></g></svg>`;
  $$('.taza').forEach((t, i) => t.innerHTML = tz(i));
  const pon = () => {
    const m = $('#igMarca').value.trim(), paga = n('#igPaga'), pk = precioKg('negocio', S.kg), dif = Math.round((paga - pk) * S.kg);
    $('#igTaza').classList.toggle('llena', !!(m || paga)); $('#igSuyo').textContent = paga ? `${mx(paga)} por kilo` : 'Por comparar'; $('#igLote').textContent = `${mx(pk)} por kilo`;
    $('#igRes').textContent = !paga ? 'Escribe cuánto pagas y compáralo aquí mismo.' : dif > 0 ? `Pagarías ${mx(dif)} menos al mes por ${S.kg} kg. Tu propuesta final sale de la cata.` : 'Ya tienes buen precio. Déjanos catarlo y te decimos si podemos mejorarlo.';
    $('#igWa').href = wa(['Hola Pablo, quiero que me igualen mi café.', '', m && 'Café que uso hoy: ' + m, paga && `Pago por kilo: ${mx(paga)}`, tocado ? `Consumo: ${S.kg} kg al mes` : '', '', '¿Cómo les hago llegar una muestra?'].filter(x => x !== 0 && x !== '' || x === '').filter((x, i, a) => x || a[i - 1]).join('\n'));
  };
  $('#igForm').addEventListener('submit', e => e.preventDefault());
  $('#igForm').addEventListener('input', pon);
  addEventListener('eleccion', pon); pon();
})();

/* el camión avanza con el scroll. En computadora va de lado a lado; en celular baja de frente por la línea,
   se traga la bolsa que espera en cada paso y se mete debajo de la siguiente sección.
   Se mueve solo cuando la persona desliza, así que también funciona con "Reducir movimiento" (sin la inercia). */
(() => {
  const ruta = $('#ruta'), camino = $('.camino'), camion = $('.camion'), pasos = $$('.pasos li'), cargas = $$('.carga');
  const esperan = pasos.map(() => { const d = document.createElement('i'); d.className = 'espera-b'; d.innerHTML = '<svg viewBox="0 0 27 58"><rect x="1" y="1" width="25" height="56" rx="3" fill="#cda871" stroke="#7a5526"/><path d="M1 11V4q0-3 3-3h19q3 0 3 3v7z" fill="#3b4a2f"/><circle cx="13.5" cy="23" r="6" fill="none" stroke="#3b4a2f" stroke-width="1.6"/><path d="M6 36h15" stroke="#b5532a" stroke-width="2.4"/></svg>'; camino.append(d); return d; });
  const tope = n => Math.max(0, Math.min(1, n));
  let y = null, raf = 0;
  const marca = (i, on, k) => { pasos[i].classList.toggle('on', on); esperan[i].classList.toggle('ya', on); cargas[k].classList.toggle('on', on); };
  function avanza() {
    raf = 0; const h = innerHeight;
    if (innerWidth > 760) { y = null; const p = tope((h * .8 - ruta.getBoundingClientRect().top) / (h * .55)); ruta.style.setProperty('--r', p); pasos.forEach((l, i) => marca(i, p >= i * .29 + .03, i)); return; }
    const L = camino.offsetHeight, largo = camion.clientWidth, p = tope((h * .35 - camino.getBoundingClientRect().top) / Math.max(L * .4, L - h * .35)), meta = L * p * (.7 + .3 * p);
    y = y === null || QUIETO || Math.abs(meta - y) < .4 ? meta : y + (meta - y) * .2;
    ruta.style.setProperty('--y', y.toFixed(1) + 'px');
    pasos.forEach((l, i) => { const b = l.offsetTop + 50; esperan[i].style.top = b + 'px'; marca(i, y + largo >= b + 14, 3 - i); });
    if (y !== meta) agenda();
  }
  const agenda = () => { if (!raf) raf = requestAnimationFrame(avanza); };
  addEventListener('scroll', agenda, { passive: true }); addEventListener('resize', agenda); avanza();
})();

/* las bolsas que comparten barra con las máquinas */
$('#bolsasF').innerHTML = ['grano-intenso', 'grano-medio', 'molido-medio'].map(tipo => bolsa({ tipo })).join('');
$$('[data-p]').forEach(s => s.textContent = mx(precioKg('negocio', s.dataset.p === 'alto' ? 1 : ESCALA.tope)));

/* contacto: los campos escriben el mensaje de WhatsApp a la vista */
(() => {
  const v = id => $(id).value.trim(), suyo = new Set(); // lo que ya cambió aquí a mano no se le mueve
  const trae = () => {
    if (!tocado) return; const s = $('#mKg'), k = String(S.kg);
    if (!suyo.has('mKg')) { $$('[data-x]', s).forEach(o => o.remove()); if (![...s.options].some(o => o.value === k)) { const o = new Option(k + ' kg', k); o.dataset.x = 1; s.add(o, [...s.options].find(x => +x.value > S.kg) || null); } s.value = k; }
    if (!suyo.has('mTos')) $('#mTos').value = S.tos === 'medio' ? 'Medio' : 'Intenso';
    pon();
  };
  const pon = () => {
    const q = v('#mQue'), cafe = q !== 'maquina', mas = $('#mMas').open, sabe = cafe && (tocado || mas), // solo escribe lo que la persona eligió
      k = +v('#mKg'), kq = $('#mKg').selectedOptions[0].text;
    $('#mKgs').hidden = $('#mTosC').hidden = !cafe;
    const msj = ['Hola Pablo, quiero ' + { cafe: 'café', ambos: 'café y una máquina', maquina: 'una máquina' }[q] + ' para mi negocio.', '',
      v('#mEmp') && 'Empresa: ' + v('#mEmp'), 'Giro: ' + v('#mGiro'), mas && 'Tipo: ' + v('#mTipo'), mas && 'Entorno: ' + v('#mEnt'),
      sabe && 'Cantidad: ' + kq + ' al mes', sabe && 'Tostado: ' + v('#mTos'), v('#mNota') && 'Notas: ' + v('#mNota')].filter((l, i) => l || i === 1).join('\n');
    $('#mTexto').textContent = msj; $('#mWa').href = wa(msj);
    $('#mPrecio').textContent = cafe && !sabe ? '' : cafe ? (k > 100 ? `Con más de 100 kg al mes, tu kilo queda en ${mx(precioKg('negocio', 100))}.` : `Con ${k} kg al mes, tu kilo queda en ${mx(precioKg('negocio', k))}.`) : 'Tenemos renta, comodato y venta. Te decimos cuál te conviene.';
  };
  $('#mMas').addEventListener('toggle', pon); $('#mForm').addEventListener('input', e => { suyo.add(e.target.id); pon(); }); addEventListener('eleccion', trae); $('#mForm').addEventListener('submit', e => e.preventDefault()); pon(); trae();
})();
