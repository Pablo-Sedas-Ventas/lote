const foto = (x, extra = '') => `<img src="assets/maquinas/${x.id}.webp" alt="${x.marca} ${x.n}" ${extra}>`, altoDe = x => x.m ? x.m[1] : x.alto;
const cm = v => `${v} cm`;

/* escena a escala: 1 cm real = var(--cm) */
const PISO = ['opera', 'briokey'], BARRA = ['kreatouch', 'anfim', 'geniale2v', 'magic', 'zero', 'pavoni14', 'cellini'];
const pieza = id => { const x = maquina(id); return `<button type="button" data-ver="${id}" style="--a:${altoDe(x)}">${foto(x)}<span>${x.marca} ${x.n}</span></button>`; };
$('#escena').innerHTML = `<div class="piso">${PISO.map(pieza).join('')}</div><div class="barra-k"><div class="encima">${BARRA.map(pieza).join('')}</div><div class="mueble"><b>90 cm</b></div></div>`;

/* lista por tipo, todas a escala dentro de su repisa */
$('#lista').innerHTML = Object.entries(TIPOS_M).map(([k, t]) => `<section class="sec k-sec" id="${k}" data-tipo="${k}"><div class="k-cab"><h2>${t.t}</h2><p class="lead">${t.d}</p></div>
  <ul class="rep">${MAQUINAS.filter(x => x.tipo === k).map(x => `<li data-id="${x.id}"><button type="button" data-ver="${x.id}"><span class="r-foto" style="--a:${altoDe(x)}">${foto(x, 'loading="lazy"')}</span><span class="r-marca">${x.marca}</span><strong>${x.n}</strong><span class="r-dato">${x.op ? x.op + '<br>' : ''}${x.dato}</span><span class="r-med">${x.m ? `Frente ${cm(x.m[0])}` : 'Medidas por modelo'}</span></button></li>`).join('')}</ul></section>`).join('');

/* filtros: tipo y frente disponible */
let tipo = '', tope = 90;
$('#tipos').innerHTML = [['', 'Todas'], ...Object.entries(TIPOS_M).map(([k, t]) => [k, t.n])].map(([k, n]) => `<button type="button" class="chip" data-t="${k}">${n}</button>`).join('');
function filtra() {
  $$('#tipos .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tipo)); let hay = 0;
  $$('.k-sec').forEach(s => { let n = 0; $$('li[data-id]', s).forEach(li => { const x = maquina(li.dataset.id), ve = tope >= 90 || (x.m && x.m[0] <= tope); li.hidden = !ve; n += ve; }); s.hidden = (tipo && s.dataset.tipo !== tipo) || !n; if (!s.hidden) hay += n; });
  $('#nada').hidden = hay > 0; const r = $('#frente'), t = tope >= 90 ? 'Sin límite' : `hasta ${cm(tope)}`; $('#frTxt').textContent = t; r.value = tope; r.style.setProperty('--p', (tope - 15) / 75 * 100 + '%'); r.setAttribute('aria-valuetext', t);
}
const alInicio = () => scrollTo({ top: $('#lista').getBoundingClientRect().top + scrollY - ($('#filtro').offsetHeight || $('#tipos').offsetHeight) - 66, behavior: QUIETO ? 'instant' : 'smooth' });
$('#tipos').onclick = e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.t; filtra(); alInicio(); };
$('#frente').oninput = e => { tope = +e.target.value; filtra(); };
$('#limpia').onclick = () => { tipo = ''; tope = 90; filtra(); };
filtra();

/* ficha de cada máquina; el enlace #id abre directo la suya */
const F = $('#ficha'); let modo = 'Renta';
function ficha(id) {
  const x = maquina(id); if (!x) return; const lista = MAQUINAS.filter(y => y.tipo === x.tipo), i = lista.indexOf(x), ant = lista[(i - 1 + lista.length) % lista.length], sig = lista[(i + 1) % lista.length];
  const dl = [['Frente', x.m && cm(x.m[0])], ['Alto', x.m && cm(x.m[1])], ['Fondo', x.m && cm(x.m[2])], ['Peso', x.kg && `${x.kg} kg`], ['Voltaje', x.v], ['Potencia', x.w], ['Corriente', x.a]].filter(d => d[1]);
  $('#fFoto').innerHTML = `<figure>${foto(x)}${x.m ? `<i class="cota al"><b>${cm(x.m[1])}</b></i><i class="cota an"><b>${cm(x.m[0])}</b></i>` : ''}</figure>`;
  $('#fInfo').innerHTML = `<p class="f-marca">${x.marca}</p><h2 id="fNom" tabindex="-1">${x.n}</h2><p class="f-dato">${x.op ? x.op + '. ' : ''}${x.dato}.</p>
    ${dl.length ? `<dl>${dl.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
    ${x.c.length ? `<h3>Características</h3><ul>${x.c.map(c => `<li>${c}</li>`).join('')}</ul>` : '<p class="f-pide">Las características dependen del modelo. Escríbenos y te mandamos la ficha completa.</p>'}
    ${x.b ? `<h3>Bebidas</h3><p class="f-beb">${x.b.join(', ')}.</p>` : ''}
    <div class="f-pie"><div class="grupo" role="group" aria-label="Cómo la quieres">${['Renta', 'Comodato', 'Compra'].map(m => `<button type="button" data-modo="${m}">${m}</button>`).join('')}</div>
    <a class="btn terra-b" id="fWa" target="_blank" rel="noopener">Cotizar por WhatsApp</a><a class="btn linea" id="fCot">Cotizar junto con café</a></div>
    <div class="f-nav"><button type="button" data-ir="${ant.id}">Anterior: ${ant.n}</button><button type="button" data-ir="${sig.id}">Siguiente: ${sig.n}</button></div>`;
  F.dataset.id = id; enlaces(); if (!F.open) F.showModal(); F.scrollTop = 0; $('#fInfo').scrollTop = 0; $('#fNom').focus({ preventScroll: true });
  if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
}
function enlaces() {
  const x = maquina(F.dataset.id); $$('[data-modo]', F).forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === modo));
  $('#fWa').href = wa(`Hola Pablo, vi el catálogo de Lote y quiero cotizar en ${modo.toLowerCase()}: ${x.marca} ${x.n}.`);
  $('#fCot').href = `cotizar.html?${new URLSearchParams({ maquina: 1, modelo: x.id, modo })}`;
}
F.addEventListener('click', e => { const b = e.target.closest('button'); if (e.target === F || (b && b.id === 'fCierra')) F.close(); else if (b && b.dataset.ir) ficha(b.dataset.ir); else if (b && b.dataset.modo) { modo = b.dataset.modo; enlaces(); } });
F.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
document.addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if (b) ficha(b.dataset.ver); });
const porHash = () => { const id = location.hash.slice(1); if (maquina(id)) ficha(id); }; addEventListener('hashchange', porHash); porHash();
