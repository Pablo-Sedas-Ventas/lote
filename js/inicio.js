/* Un solo estado para toda la página: lo que eliges en una sección se refleja en las demás */
const S = { region: 'Chiapas', linea: 'negocio', pres: 'grano', tos: 'medio', kg: 20 };
const TXT = {
  negocio: ['Oficinas, hoteles de volumen y servicio diario', 'Blend mexicano consistente, gran rendimiento y el mejor precio.'],
  servicio: ['Restaurantes, cafeterías y hoteles boutique', 'Café de altura con perfil balanceado y calidad notoria en taza.'],
  origen: ['Especialidad y menús premium', 'Microlotes por región, trazables y tostados a perfil.']
};
const granito = lleno => `<svg viewBox="0 0 24 30" aria-hidden="true"><ellipse cx="12" cy="15" rx="9.5" ry="13" fill="${lleno ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"/>${lleno ? '<path d="M13 3q-6 12 0 24" stroke="rgba(30,27,23,.7)" stroke-width="2.4" fill="none"/>' : ''}</svg>`;

$$('[data-regiones]').forEach(d => d.innerHTML = REGIONES.map(r => `<button type="button" class="chip" data-region="${r}">${r}</button>`).join(''));
$('[data-lineas]').innerHTML = Object.entries(LINEAS).map(([k, l]) => `<button type="button" class="chip" data-linea="${k}">${l.n}</button>`).join('');
$('[data-lineas-g]').innerHTML = Object.entries(LINEAS).map(([k, l]) => `<button type="button" data-linea="${k}">${l.n}</button>`).join('');
$('#tres').innerHTML = Object.entries(LINEAS).map(([k, l]) => `<article class="lin terra" data-l="${k}"><h3>${l.n}</h3><div class="nivel">${[1, 2, 3].map(i => granito(i <= l.nivel)).join('')}<span>nivel de especialidad</span></div><p>${TXT[k][0]}</p><p>${TXT[k][1]}</p><button type="button" class="btn claro" data-linea="${k}">Elegir ${l.n}</button></article>`).join('');
$('#esc').innerHTML = ESCALONES.map((k, i) => `<button type="button" data-rango="${k}" style="--h:${100 - i * 10}%"><b></b><span>${k}${k === ESCALA.tope ? '+' : ''} kg</span></button>`).join('');
$('#cargas').innerHTML = [10, 38, 66, 94].map(x => `<g class="carga"><rect x="${x}" y="22" width="25" height="56" rx="3" fill="#cda871" stroke="#7a5526"/><path d="M${x} 32v-7q0-3 3-3h19q3 0 3 3v7z" fill="#3b4a2f"/><circle cx="${x + 12.5}" cy="44" r="6" fill="none" stroke="#3b4a2f" stroke-width="1.6"/><path d="M${x + 5} 57h15" stroke="#b5532a" stroke-width="2.4"/></g>`).join('');

let previo = {};
function pinta() {
  const tipo = `${S.pres}-${S.tos}`, L = LINEAS[S.linea], pk = precioKg(S.linea, S.kg), marca = (sel, ok) => $$(sel).forEach(b => b.setAttribute('aria-pressed', ok(b)));
  marca('[data-region]', b => b.dataset.region === S.region); marca('.chip[data-linea],.grupo [data-linea]', b => b.dataset.linea === S.linea);
  marca('[data-pres]', b => b.dataset.pres === S.pres); marca('[data-tos]', b => b.dataset.tos === S.tos);
  marca('[data-rango]', b => escalon(+b.dataset.rango) === escalon(S.kg));
  $$('.lin').forEach(a => { const on = a.dataset.l === S.linea, b = $('button', a); a.dataset.on = on; b.textContent = on ? `${LINEAS[a.dataset.l].n}, elegida` : `Elegir ${LINEAS[a.dataset.l].n}`; b.setAttribute('aria-pressed', on); });
  $$('[data-rango]').forEach(b => { const p = precioKg(S.linea, +b.dataset.rango); b.firstChild.textContent = p ? mx(p) : ''; });
  $$('[data-kg]').forEach(o => o.textContent = S.kg);
  $$('[data-kilos]').forEach(r => { r.value = S.kg; r.style.setProperty('--p', (S.kg - 1) / 149 * 100 + '%'); r.setAttribute('aria-valuetext', S.kg + ' kilos al mes'); });
  if (previo.region !== S.region || previo.tipo !== tipo) { const v = $('#selloVivo'); v.innerHTML = sello(TIPOS[tipo].n, S.region.toUpperCase()); v.classList.remove('giro'); void v.offsetWidth; v.classList.add('giro'); }
  if (previo.region !== S.region || previo.tipo !== tipo || previo.linea !== S.linea) $('#bolsaViva').innerHTML = bolsa({ tipo, region: S.region, linea: S.linea });
  if (previo.region !== S.region) $('#repisa').innerHTML = Object.keys(TIPOS).map(t => `<button type="button" data-tipo="${t}" aria-label="${TIPOS[t].t.toLowerCase()}">${bolsa({ tipo: t, region: S.region })}</button>`).join('');
  $$('#repisa button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === tipo));
  previo = { region: S.region, tipo, linea: S.linea };
  const bolsas = S.kg === 1 ? '1 bolsa al mes' : S.kg + ' bolsas al mes';
  $('#bolsaTxt').textContent = bolsas; $('#tira1').textContent = `${S.region}, ${L.n}`; $('#tira2').textContent = pk ? `${S.kg} kg, ${mx(pk * S.kg)}` : `${S.kg} kg al mes`;
  $('#precioVivo').innerHTML = pk ? `${mx(pk)} por kilo.<br>${mx(pk * S.kg)} al mes por ${S.kg} kg.` : `Línea ${L.n}: te cotizamos tus ${S.kg} kg a la medida.`;
  $('#calc').innerHTML = `<div class="fila"><span>Volumen</span><b>${S.kg} kg al mes</b></div><div class="fila"><span>Precio por kilo</span><b>${pk ? mx(pk) : 'A la medida'}</b></div>
    <div class="tot">${pk ? `<span>Total estimado al mes</span><b>${mx(pk * S.kg)}</b>` : `<b class="txt">Te damos tu precio por WhatsApp</b>`}</div><p class="nota">${pk ? 'En pesos mexicanos, IVA por separado. Confirmamos tu total al cotizar.' : `La línea ${L.n} se cotiza según región y perfil. Arma tu solicitud y te respondemos con el precio.`}</p>`;
  const q = new URLSearchParams({ linea: S.linea, region: S.region, pres: S.pres, tostado: S.tos, kg: S.kg });
  $$('[data-cotiza]').forEach(a => a.href = 'cotizar.html?' + q);
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.region) S.region = d.region; else if (d.linea) S.linea = d.linea; else if (d.pres) S.pres = d.pres; else if (d.tos) S.tos = d.tos;
  else if (d.rango) S.kg = +d.rango; else if (d.tipo) [S.pres, S.tos] = d.tipo.split('-'); else return;
  pinta();
  if (d.pres || d.tos || d.tipo) centra();
});
function centra() { const r = $('#repisa'), b = $('[aria-pressed=true]', r); if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2, behavior: QUIETO ? 'auto' : 'smooth' }); }
$$('[data-kilos]').forEach(r => r.addEventListener('input', () => { S.kg = +r.value; pinta(); }));
pinta();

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
  const v = id => $(id).value.trim();
  const pon = () => {
    const q = v('#mQue'), cafe = q !== 'maquina', maq = q !== 'cafe', k = +v('#mKg'), kq = $('#mKg').selectedOptions[0].text;
    $('#mKgs').hidden = $('#mTosC').hidden = !cafe;
    const msj = ['Hola Pablo, quiero ' + { cafe: 'café', ambos: 'café y una máquina', maquina: 'una máquina' }[q] + ' para mi negocio.', '',
      v('#mEmp') && 'Empresa: ' + v('#mEmp'), 'Tipo: ' + v('#mTipo'), 'Giro: ' + v('#mGiro'), 'Entorno: ' + v('#mEnt'),
      cafe && 'Cantidad: ' + kq + ' al mes', cafe && 'Tostado: ' + v('#mTos'), v('#mNota') && 'Notas: ' + v('#mNota')].filter((l, i) => l || i === 1).join('\n');
    $('#mTexto').textContent = msj; $('#mWa').href = wa(msj);
    $('#mPrecio').textContent = cafe ? (k > 100 ? `Con más de 100 kg al mes, tu kilo queda en ${mx(precioKg('negocio', 100))}.` : `Con ${k} kg al mes, tu kilo queda en ${mx(precioKg('negocio', k))}.`) : 'Tenemos renta, comodato y venta. Te decimos cuál te conviene.';
    const tos = { Medio: 'medio', Intenso: 'intenso' }[v('#mTos')];
    $('#mCot').href = 'cotizar.html?' + [cafe && `linea=negocio&kg=${Math.min(k, 100)}`, cafe && tos && `tostado=${tos}`, maq && 'maquina=1'].filter(Boolean).join('&');
  };
  $('#mForm').addEventListener('input', pon); $('#mForm').addEventListener('submit', e => e.preventDefault()); pon();
})();
