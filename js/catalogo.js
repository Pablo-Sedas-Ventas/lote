const foto = (x, extra = '') => `<img src="assets/maquinas/${x.id}.webp" alt="${x.marca} ${x.n}" ${extra}>`, altoDe = x => x.m ? x.m[1] : x.alto;
const cm = v => `${v} cm`;

/* escena a escala: 1 cm real = var(--cm). Primero la barra (espresso, molinos, superautomáticas), al final las vending */
const PISO = ['briokey', 'opera'], BARRA = ['geniale2v', 'anfim', 'zero', 'pavoni14', 'cellini', 'kreatouch', 'magic'];
const pieza = id => { const x = maquina(id); return `<button type="button" data-ver="${id}" style="--a:${altoDe(x)}">${foto(x)}<span>${x.marca} ${x.n}</span></button>`; };
$('#escena').innerHTML = `<div class="barra-k"><div class="encima">${BARRA.map(pieza).join('')}</div><div class="mueble"></div></div><div class="piso">${PISO.map(pieza).join('')}</div>`;
const porHora = x => x.tipo === 'molino' || x.tipo === 'cobro' ? x.dato : x.th ? `${x.thT || x.th} tazas por hora` : x.tipo === 'vending' ? x.dato : 'Tazas por hora: pregúntanos';
const extra = x => x.tipo === 'espresso' ? x.op : x.th || x.dato.startsWith('Pide') || porHora(x) === x.dato ? '' : x.dato;

/* lista por tipo, todas a escala dentro de su repisa */
$('#lista').innerHTML = Object.entries(TIPOS_M).map(([k, t]) => `<section class="sec k-sec" id="${k}" data-tipo="${k}"><div class="k-cab"><h2>${t.t}</h2><div><p class="lead">${t.d}</p>${k === 'vending' ? '<p class="k-aparte" hidden>No entran en tu cálculo de tazas por hora: rinden por carga.</p>' : ''}</div></div>
  <ul class="rep">${MAQUINAS.filter(x => x.tipo === k).map(x => `<li data-id="${x.id}"><button type="button" data-ver="${x.id}"><span class="r-foto" style="--a:${altoDe(x)}">${foto(x, 'loading="lazy"')}</span><span class="r-marca">${x.marca}</span><strong>${x.n}</strong><span class="r-med">${porHora(x)}</span>${extra(x) ? `<span class="r-dato">${extra(x)}</span>` : ''}</button></li>`).join('')}</ul></section>`).join('');

/* filtros: tipo y tazas por hora. El rango sale de los equipos: la que menos hace y la que más */
const TH = MAQUINAS.filter(x => x.th).map(x => x.th), MIN = Math.min(...TH), MAX = Math.max(...TH);
// vending y cobro no entran en el cálculo de tazas por hora: siempre se ven
const APARTE = ['vending', 'cobro'];
let tipo = '', tazas = MIN, activo = false; const R = $('#tazas'); R.min = MIN; R.max = MAX;
$('#tipos').innerHTML = [['', 'Todas'], ...Object.entries(TIPOS_M).map(([k, t]) => [k, t.n])].map(([k, n]) => `<button type="button" class="chip" data-t="${k}">${n}</button>`).join('');
function filtra() {
  const conTh = MAQUINAS.filter(x => x.th >= tazas && (!tipo || x.tipo === tipo)), justo = conTh[0], empate = justo ? conTh.filter(x => x.th === justo.th) : [];
  $$('#tipos .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tipo));
  // con tazas elegidas se quedan las que alcanzan; los molinos muelen para cualquiera de ellas
  $$('.k-sec').forEach(s => { let n = 0; $$('li[data-id]', s).forEach(li => { const x = maquina(li.dataset.id), ve = !activo || APARTE.includes(x.tipo) || x.th >= tazas || x.tipo === 'molino' || (!!tipo && !justo && !x.th); li.hidden = !ve; li.classList.toggle('justa', activo && empate.includes(x)); n += ve; }); s.hidden = (tipo && s.dataset.tipo !== tipo) || !n; });
  const aparte = APARTE.includes(tipo), E = $('#elige'); E.hidden = !activo || aparte; $('.frente').classList.toggle('sin', aparte); $$('.k-aparte').forEach(p => { p.hidden = !activo || !!tipo; });
  if (!E.hidden) E.innerHTML = `<p>${empate.length ? `<strong>Para ${tazas} tazas por hora te ${empate.length > 1 ? 'quedan' : 'queda'}:</strong>` : tipo === 'molino' ? '<strong>Todos nuestros molinos alcanzan para ese ritmo.</strong>' : `<strong>${`Con dato por hora, nuestras superautomáticas llegan a ${Math.max(...MAQUINAS.filter(x => x.tipo === tipo && x.th).map(x => x.th))} tazas. Estas otras te las confirmamos.`}</strong> <a href="${wa(`Hola Pablo, necesito una máquina para ${tazas} tazas por hora.`)}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a>`}</p>
    <div>${empate.map(x => `<button type="button" data-ver="${x.id}">${foto(x)}<span><b>${x.n}</b>${x.thT || x.th} por hora</span></button>`).join('')}</div><button type="button" class="k-todas">Ver todas</button>`;
  $('#frTxt').textContent = activo ? tazas : `${MIN} a ${MAX}`; R.value = tazas; R.style.setProperty('--p', (tazas - MIN) / (MAX - MIN) * 100 + '%'); R.setAttribute('aria-valuetext', `${tazas} tazas por hora`);
}
const alInicio = () => scrollTo({ top: $('#lista').getBoundingClientRect().top + scrollY - ($('#filtro').offsetHeight || $('#tipos').offsetHeight) - 66 - ($('#elige').hidden ? 0 : $('#elige').offsetHeight), behavior: 'instant' });
$('#tipos').onclick = e => { const b = e.target.closest('button'); if (!b) return; tipo = b.dataset.t; filtra(); alInicio(); };
R.oninput = () => { tazas = +R.value; activo = true; filtra(); };
$('#elige').addEventListener('click', e => { if (e.target.closest('.k-todas')) { tipo = ''; tazas = MIN; activo = false; filtra(); } });
filtra();

/* ficha de cada máquina; el enlace #id abre directo la suya */
const F = $('#ficha'); let modo = 'Renta';
function ficha(id) {
  const x = maquina(id); if (!x) return; const lista = MAQUINAS.filter(y => y.tipo === x.tipo), i = lista.indexOf(x), ant = lista[(i - 1 + lista.length) % lista.length], sig = lista[(i + 1) % lista.length];
  const dl = [['Tazas por hora', x.thT || x.th], ['Frente', x.m && cm(x.m[0])], ['Alto', x.m && cm(x.m[1])], ['Fondo', x.m && cm(x.m[2])], ['Peso', x.kg && `${x.kg} kg`], ['Voltaje', x.v], ['Potencia', x.w], ['Corriente', x.a]].filter(d => d[1]);
  $('#fFoto').innerHTML = `<figure>${foto(x)}${x.m ? `<i class="cota al"><b>${cm(x.m[1])}</b></i><i class="cota an"><b>${cm(x.m[0])}</b></i>` : ''}</figure>`;
  $('#fInfo').innerHTML = `<p class="f-marca">${x.marca}</p><h2 id="fNom" tabindex="-1">${x.n}</h2><p class="f-dato">${x.op ? x.op + (x.dato.startsWith('Pide') ? '' : '. ') : ''}${x.op && x.dato.startsWith('Pide') ? '' : x.dato}.</p>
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
