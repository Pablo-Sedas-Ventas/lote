/* Un solo estado para toda la página: lo que eliges en una sección se refleja en las demás */
const S = { region: 'Chiapas', linea: 'negocio', pres: 'grano', tos: 'medio', kg: 20 };
const VALE = { region: REGIONES, linea: Object.keys(LINEAS), pres: ['grano', 'molido'], tos: ['medio', 'intenso'] };
let tocado = false; // ya eligió algo: su cotización lo acompaña arriba y en las otras páginas
try { const g = JSON.parse(sessionStorage.lote || 'null'); if (g && g.kg >= 1 && g.kg <= 150 && Object.keys(VALE).every(k => VALE[k].includes(g[k]))) { Object.assign(S, g); tocado = true; } } catch (_) {}
const TXT = {
  negocio: ['Oficinas, hoteles de volumen y servicio diario', 'Blend mexicano consistente, gran rendimiento y el mejor precio.'],
  servicio: ['Restaurantes, cafeterías y hoteles boutique', 'Café de altura con perfil balanceado y calidad notoria en taza.'],
  origen: ['Especialidad y menús premium', 'Microlotes por región, trazables y tostados a perfil.']
};
const granito = lleno => `<svg viewBox="0 0 24 30" aria-hidden="true"><ellipse cx="12" cy="15" rx="9.5" ry="13" fill="${lleno ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"/>${lleno ? '<path d="M13 3q-6 12 0 24" stroke="rgba(30,27,23,.7)" stroke-width="2.4" fill="none"/>' : ''}</svg>`;

$$('[data-regiones]').forEach(d => d.innerHTML = REGIONES.map(r => `<button type="button" class="chip" data-region="${r}">${r}</button>`).join(''));
$('[data-lineas-g]').innerHTML = Object.entries(LINEAS).map(([k, l]) => `<button type="button" data-linea="${k}">${l.n}</button>`).join('');
$('#tres').innerHTML = Object.entries(LINEAS).map(([k, l]) => `<button type="button" class="lin" data-linea="${k}" data-l="${k}"><b>${l.n}</b><span class="nivel">${[1, 2, 3].map(i => granito(i <= l.nivel)).join('')}</span><strong>${TXT[k][0]}</strong><span>${TXT[k][1]}</span></button>`).join('');
$('#esc').innerHTML = ESCALONES.map((k, i) => `<button type="button" data-rango="${k}" style="--h:${100 - i * 10}%"><b></b><span>${k}${k === ESCALA.tope ? '+' : ''} kg</span></button>`).join('');
$('#cargas').innerHTML = [10, 38, 66, 94].map(x => `<g class="carga"><rect x="${x}" y="22" width="25" height="56" rx="3" fill="#cda871" stroke="#7a5526"/><path d="M${x} 32v-7q0-3 3-3h19q3 0 3 3v7z" fill="#3b4a2f"/><circle cx="${x + 12.5}" cy="44" r="6" fill="none" stroke="#3b4a2f" stroke-width="1.6"/><path d="M${x + 5} 57h15" stroke="#b5532a" stroke-width="2.4"/></g>`).join('');

const PRES = { 'grano-medio': 'Grano, tueste medio', 'grano-intenso': 'Grano, tueste intenso', 'molido-medio': 'Molido, tueste medio', 'molido-intenso': 'Molido, tueste intenso' };
let previo = {};
function pinta() {
  const tipo = `${S.pres}-${S.tos}`, L = LINEAS[S.linea], pk = precioKg(S.linea, S.kg), marca = (sel, ok) => $$(sel).forEach(b => b.setAttribute('aria-pressed', ok(b)));
  marca('[data-region]', b => b.dataset.region === S.region); marca('[data-linea]', b => b.dataset.linea === S.linea);
  marca('[data-rango]', b => escalon(+b.dataset.rango) === escalon(S.kg));
  $$('[data-rango]').forEach(b => { const p = precioKg(S.linea, +b.dataset.rango); b.firstChild.textContent = p ? mx(p) : ''; });
  $$('[data-kg]').forEach(o => o.textContent = S.kg);
  $$('[data-kilos]').forEach(r => { r.value = S.kg; r.style.setProperty('--p', (S.kg - 1) / 149 * 100 + '%'); r.setAttribute('aria-valuetext', S.kg + ' kilos al mes'); });
  if (previo.region !== S.region || previo.tipo !== tipo || previo.linea !== S.linea) $('#bolsaViva').innerHTML = bolsa({ tipo, region: S.region, linea: S.linea });
  if (previo.region !== S.region) $('#repisa').innerHTML = Object.keys(TIPOS).map(t => `<button type="button" data-tipo="${t}" aria-label="${TIPOS[t].t.toLowerCase()}">${bolsa({ tipo: t, region: S.region })}<span>${PRES[t]}</span></button>`).join('');
  $$('#repisa button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === tipo));
  previo = { region: S.region, tipo, linea: S.linea };
  $('#tira1').textContent = `${L.n}, ${S.region}`; $('#tira2').textContent = PRES[tipo]; $('#bolsaTxt').textContent = `${L.n}, ${S.region}. ${PRES[tipo]}`;
  $('#miTot').hidden = !tocado; $('#miTot').textContent = pk ? mx(pk * S.kg) : `${S.kg} kg`;
  $('#calc').innerHTML = `<div class="fila"><span>Tu café</span><b>${S.region}. ${PRES[tipo]}</b></div><div class="fila"><span>Volumen</span><b>${S.kg} kg al mes</b></div><div class="fila"><span>Precio por kilo</span><b>${pk ? mx(pk) : 'A la medida'}</b></div>
    <div class="tot">${pk ? `<span>Total estimado al mes</span><b>${mx(pk * S.kg)}</b>` : `<b class="txt">Te damos tu precio por WhatsApp</b>`}</div><p class="nota">${pk ? 'En pesos mexicanos, IVA por separado. Confirmamos tu total al cotizar.' : `La línea ${L.n} se cotiza según región y perfil. Arma tu solicitud y te respondemos con el precio.`}</p>`;
  const q = new URLSearchParams({ linea: S.linea, region: S.region, pres: S.pres, tostado: S.tos, kg: S.kg });
  $$('[data-cotiza]').forEach(a => a.href = 'cotizar.html?' + q);
  dispatchEvent(new Event('eleccion'));
}
const elige = () => { tocado = true; try { sessionStorage.lote = JSON.stringify(S); } catch (_) {} pinta(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.region) S.region = d.region; else if (d.linea) S.linea = d.linea; else if (d.rango) S.kg = +d.rango; else if (d.tipo) [S.pres, S.tos] = d.tipo.split('-'); else return;
  elige();
});
$$('[data-kilos]').forEach(r => r.addEventListener('input', () => { S.kg = +r.value; elige(); }));
pinta();

/* un solo botón de cotizar a la vista: el de arriba se guarda mientras se ve el de la portada o el del PDF */
(() => {
  const ve = new Set(), o = new IntersectionObserver(es => { es.forEach(e => ve[e.isIntersecting ? 'add' : 'delete'](e.target)); $('#miCot').classList.toggle('oculto', ve.size > 0); }, { rootMargin: '-68px 0px 0px' });
  o.observe($('.hero .btn.terra-b')); o.observe($('[data-cotiza]'));
})();

/* el sello pasa una vez por las cuatro regiones cuando llegas a él */
(() => {
  const v = $('#selloVivo'), pon = r => { v.innerHTML = sello('024', r.toUpperCase()); v.classList.remove('giro'); void v.offsetWidth; v.classList.add('giro'); };
  pon(REGIONES[0]); if (QUIETO) return;
  const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); [...REGIONES.slice(1), REGIONES[0]].forEach((r, i) => setTimeout(pon, 1100 * (i + 1), r)); }, { threshold: .8 }); o.observe(v);
})();

/* el camión avanza con el scroll y carga una bolsa en cada paso */
const ruta = $('#ruta'), pasos = $$('.pasos li'), cargas = $$('.carga');
function avanza() {
  const r = ruta.getBoundingClientRect(), h = innerHeight, cel = innerWidth <= 760;
  const p = QUIETO ? 1 : Math.max(0, Math.min(1, cel ? (h * .55 - r.top) / r.height : (h * .8 - r.top) / (h * .55)));
  ruta.style.setProperty('--r', p); pasos.forEach((l, i) => { const on = p >= i * .29 + .03; l.classList.toggle('on', on); cargas[i].classList.toggle('on', on); });
}
let pide = 0; const agenda = () => { if (!pide) pide = requestAnimationFrame(() => { pide = 0; avanza(); }); };
addEventListener('scroll', agenda, { passive: true }); addEventListener('resize', agenda); avanza();

/* las bolsas que comparten barra con las máquinas */
$('#bolsasF').innerHTML = [['grano-intenso', 'Oaxaca'], ['grano-medio', 'Chiapas'], ['molido-medio', 'Puebla']].map(([tipo, region]) => bolsa({ tipo, region })).join('');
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
    const q = v('#mQue'), cafe = q !== 'maquina', k = +v('#mKg'), kq = $('#mKg').selectedOptions[0].text;
    $('#mKgs').hidden = $('#mTosC').hidden = !cafe;
    const msj = ['Hola Pablo, quiero ' + { cafe: 'café', ambos: 'café y una máquina', maquina: 'una máquina' }[q] + ' para mi negocio.', '',
      v('#mEmp') && 'Empresa: ' + v('#mEmp'), 'Tipo: ' + v('#mTipo'), 'Giro: ' + v('#mGiro'), 'Entorno: ' + v('#mEnt'),
      cafe && 'Cantidad: ' + kq + ' al mes', cafe && 'Tostado: ' + v('#mTos'), v('#mNota') && 'Notas: ' + v('#mNota')].filter((l, i) => l || i === 1).join('\n');
    $('#mTexto').textContent = msj; $('#mWa').href = wa(msj);
    $('#mPrecio').textContent = cafe ? (k > 100 ? `Con más de 100 kg al mes, tu kilo queda en ${mx(precioKg('negocio', 100))}.` : `Con ${k} kg al mes, tu kilo queda en ${mx(precioKg('negocio', k))}.`) : 'Tenemos renta, comodato y venta. Te decimos cuál te conviene.';
  };
  $('#mForm').addEventListener('input', e => { suyo.add(e.target.id); pon(); }); addEventListener('eleccion', trae); $('#mForm').addEventListener('submit', e => e.preventDefault()); pon(); trae();
})();
