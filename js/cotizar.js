const P = new URLSearchParams(location.search), ok = (v, l, d) => l.includes(v) ? v : d;
// lo que ya eligió en la portada, aunque llegue por el catálogo
let guardado = null; try { guardado = JSON.parse(sessionStorage.lote || 'null'); } catch (_) {}
if (guardado && !P.has('kg')) for (const [a, b] of [['linea', 'linea'], ['region', 'region'], ['pres', 'pres'], ['tostado', 'tos'], ['kg', 'kg'], ['frec', 'frec'], ['zona', 'zona']]) P.set(a, guardado[b]);
const yaElegido = P.has('kg');
const TIPOS_N = ['Cafetería', 'Restaurante', 'Hotel', 'Oficina', 'Panadería', 'Otro'], METODOS = ['Espresso', 'Máquina automática', 'Goteo o filtro', 'Prensa francesa', 'Otro'];
const nuevo = (o = {}) => ({ linea: 'negocio', region: 'Chiapas', pres: 'grano', tostado: 'medio', kg: 10, ...o });
let cafes = [nuevo({ linea: ok(P.get('linea'), Object.keys(LINEAS), 'negocio'), region: ok(P.get('region'), REGIONES, 'Chiapas'), pres: ok(P.get('pres'), ['grano', 'molido'], 'grano'), tostado: ok(P.get('tostado'), ['medio', 'intenso'], 'medio'), kg: Math.min(2000, Math.max(1, parseInt(P.get('kg')) || 20)) })];
let tipoN = '', metodo = '';
$('#frec').innerHTML = Object.entries(FRECS).map(([k, f]) => `<option value="${k}">${f.n}</option>`).join(''); $('#frec').value = ok(P.get('frec'), Object.keys(FRECS), 'mes');
$('#zona').innerHTML = Object.entries(LOTE.envio.zonas).map(([k, z]) => `<option value="${k}">${z}</option>`).join(''); $('#zona').value = ok(P.get('zona'), Object.keys(LOTE.envio.zonas), 'cdmx');
['#frec', '#zona'].forEach(s => $(s).addEventListener('change', () => pinta()));
let cot = guardado && guardado.cot || null; if (cot && $('#zona').value === 'resto') $('#cp').value = cot.cp;
// el código postal decide la zona, para no prometer entrega local a otro estado (el Estado de México puede ser cualquiera de las dos)
$('#cp').addEventListener('input', () => { const c = $('#cp'), e = estadoDe(c.value = c.value.replace(/\D/g, '')); if (e && e !== 'Estado de México') $('#zona').value = e === 'Ciudad de México' ? 'cdmx' : 'resto'; pinta(); });
const dirTxt = () => [val('calle'), `Col. ${val('colonia').replace(/^col(onia|\.)?\s+/i, '')}`, val('ciudad'), estadoDe(val('cp')) !== val('ciudad') && estadoDe(val('cp')), `CP ${val('cp')}`].filter(Boolean).join(', ');
document.addEventListener('click', async e => {
  if (e.target.id !== 'cotEnv') return; const cp = $('#cp').value.trim(), kg = cuenta().env.caja, av = $('#aviso'); av.textContent = '';
  if (!estadoDe(cp)) { av.textContent = 'Escribe tu código postal en el paso 3 para cotizar el envío.'; $('#cp').focus(); return; }
  e.target.disabled = true; e.target.textContent = 'Cotizando';
  try { cot = await cotizaEnvio(cp, kg); const c = cot; cotizaMas(c).then(m => { if (m && cot === c) { c.mas = m; pinta(); } }); } catch (_) { av.innerHTML = `No pudimos cotizar el envío en línea. <a href="${waEnvio(cp, kg)}" target="_blank" rel="noopener">Pídelo por WhatsApp</a>`; }
  pinta();
});
const zonaTxt = () => $('#zona').value === 'resto' && estadoDe($('#cp').value.trim()) || LOTE.envio.zonas[$('#zona').value], frecTxt = () => FRECS[$('#frec').value].n.toLowerCase();
const hoy = new Date(), dd = n => String(n).padStart(2, '0'), vence = new Date(hoy.getTime() + 30 * 864e5);
const fecha = d => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
const folio = `LOTE-${String(hoy.getFullYear()).slice(2)}${dd(hoy.getMonth() + 1)}${dd(hoy.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')}`;
$('#hFolio').textContent = folio; $('#hFecha').textContent = fecha(hoy); $('#maquina').checked = P.get('maquina') === '1';
const eq = maquina(P.get('modelo')), modoM = ok(P.get('modo'), ['Renta', 'Comodato', 'Compra'], 'Renta').toLowerCase(), eqTxt = eq ? `Máquina ${eq.marca} ${eq.n} en ${modoM}` : 'Máquina en renta, comodato o compra';
if (eq) $('#maqTxt').textContent = `También quiero cotizar: ${eqTxt}`;

const grupo = (id, lista, pon) => { $(id).innerHTML = lista.map(t => `<button type="button" class="chip" aria-pressed="false">${t}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', $(id)).forEach(x => x.setAttribute('aria-pressed', x === b)); pon(b.textContent); }; };
grupo('#gTipo', TIPOS_N, v => tipoN = v); grupo('#gMet', METODOS, v => metodo = v);

const op = (l, v) => l.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('');
function dibuja() {
  $('#cafes').innerHTML = cafes.map((c, i) => `<div class="cafe" data-i="${i}"><div class="cafe-t"><strong>Café ${cafes.length > 1 ? i + 1 : 'de tu lote'}</strong>${cafes.length > 1 ? `<button type="button" class="quita" aria-label="Quitar café ${i + 1}">Quitar</button>` : ''}</div>
  <div class="campos">${REGIONES.length > 1 ? `<label class="campo">Región<select data-c="region">${op(REGIONES.map(r => [r, r]), c.region)}</select></label>` : ''}<label class="campo">Presentación<select data-c="pres">${op([['grano', 'Grano'], ['molido', 'Molido']], c.pres)}</select></label><label class="campo">Tostado<select data-c="tostado">${op([['medio', 'Medio'], ['intenso', 'Intenso']], c.tostado)}</select></label></div>
  <div class="kg-f"><input type="range" min="1" max="150" value="${c.kg}" aria-label="Kilos al mes, café ${i + 1}"><div class="cant"><button type="button" data-d="-1" aria-label="Quitar un kilo">−</button><input type="number" inputmode="numeric" min="1" max="2000" value="${c.kg}" aria-label="Escribe los kilos al mes, café ${i + 1}"><span>kg</span><button type="button" data-d="1" aria-label="Agregar un kilo">+</button></div></div></div>`).join('');
  $('#mas').hidden = cafes.length >= 6; pinta();
}
function ponKg(i, v, origen) {
  cafes[i].kg = Math.min(2000, Math.max(1, Math.floor(+v) || 1)); const el = $(`.cafe[data-i="${i}"]`), r = $('[type=range]', el), n = $('[type=number]', el);
  if (origen !== r) r.value = cafes[i].kg; if (origen !== n) n.value = cafes[i].kg; pinta();
}
$('#cafes').addEventListener('input', e => { const i = +e.target.closest('.cafe').dataset.i, k = e.target.dataset.c; if (k) { cafes[i][k] = e.target.value; pinta(); } else if (e.target.value) ponKg(i, e.target.value, e.target); });
$('#cafes').addEventListener('change', e => { if (e.target.type === 'number') ponKg(+e.target.closest('.cafe').dataset.i, e.target.value); });
$('#cafes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.closest('.cafe').dataset.i; if (b.dataset.d) ponKg(i, cafes[i].kg + +b.dataset.d); else { cafes.splice(i, 1); dibuja(); $('#mas').focus(); } });
$('#mas').onclick = () => { abre(true); cafes.push(nuevo()); dibuja(); $(`.cafe[data-i="${cafes.length - 1}"] select`).focus(); };

/* si el café ya viene elegido, no se vuelve a preguntar */
const abre = v => { $('#elegido').hidden = v; $('#cafes').hidden = !v; };
if (yaElegido) { abre(false); $('#cTit').textContent = 'Tu cotización, casi lista'; $('#cLead').textContent = 'Tu café ya está elegido. Solo faltan tus datos para ponerlos en el PDF.'; $('#cambia').closest('.paso').querySelector('legend').lastChild.textContent = 'Tu café'; }
$('#cambia').onclick = () => { abre(true); $('#cafes select').focus(); };

/* tazas → kilos (100 tazas por kilo) */
const kgTazas = () => tazasKg($('#tz').value, $('#dm').value);
const pintaTz = () => $('#tzKg').textContent = kgTazas() + ' kg'; ['#tz', '#dm'].forEach(s => $(s).addEventListener('input', pintaTz)); pintaTz();
$('#usaKg').onclick = () => { abre(true); ponKg(0, kgTazas()); $('#cafes').scrollIntoView({ behavior: QUIETO ? 'auto' : 'smooth', block: 'center' }); };

/* el precio por kilo depende de todos los kilos del mes */
function cuenta() {
  const kg = cafes.reduce((s, c) => s + c.kg, 0), l = cafes.map(c => { const pu = precioKg(c.linea, kg); return { ...c, pu, sub: pu && pu * c.kg, n: LINEAS[c.linea].n, d: `${c.pres === 'grano' ? 'Grano' : 'Molido'}, tueste ${c.tostado}` }; });
  const env = envioMes(kg, $('#frec').value, $('#zona').value, cot && cot.cp === $('#cp').value.trim() ? cot : null);
  return { kg, l, env, total: l.reduce((s, x) => s + (x.sub || 0), 0) + (env.total || 0), faltan: l.filter(x => !x.pu).length + (env.total === null ? 1 : 0) };
}
function pinta() {
  const c = cuenta(), f = cafes[0], prox = (Math.floor(c.kg / ESCALA.cada) + 1) * ESCALA.cada;
  $$('.kg-f [type=range]').forEach(r => r.style.setProperty('--p', (r.value - 1) / 149 * 100 + '%'));
  $('#hSello').innerHTML = sello(TIPOS[`${f.pres}-${f.tostado}`].n, f.region.toUpperCase());
  $('#hLineas').innerHTML = c.l.map(x => `<div class="l-item"><span>${x.n}<small>${x.d}</small><small>${x.kg} kg${x.pu ? ' × ' + mx(x.pu) : ''}</small></span><b>${x.pu ? mx(x.sub) : 'Por cotizar'}</b></div>`).join('') +
    `<div class="l-item"><span>Envío<small>${zonaTxt()}</small><small>${c.env.d}${!c.env.local ? `, en ${c.env.cajas.txt}` : ''}</small>${c.env.nota ? `<small>${c.env.nota}</small>` : ''}${c.env.pu && cot && !c.env.local && cot.paq ? `<small>Por ${cot.paq}</small>` : ''}</span><b>${envioTxt(c.env)}</b></div>` +
    (!c.env.local && c.env.pu === null ? '<button type="button" class="btn linea" id="cotEnv">Cotizar mi envío</button>' : '') +
    (!c.env.local && c.env.pu !== null && cot.mas ? `<p class="ahorro">${masTxt(cot, c.env.v)}</p>` : '') +
    (c.env.junta ? `<p class="ahorro">En una sola entrega al mes${c.kg >= LOTE.envio.gratisDesde ? ' no pagas envío' : `, el envío baja a ${mx(c.env.pu)}`}.</p>` : '') +
    `<div class="h-tot"><span>${c.faltan && c.total ? 'Subtotal' : 'Total estimado'}<br>${c.kg} kg al mes</span>${c.total ? `<b>${mx(c.total)}</b>` : '<b class="txt">Te lo cotizamos<br>a la medida</b>'}</div>` +
    (c.total && !c.faltan && prox <= ESCALA.tope && prox - c.kg <= 10 ? `<p class="ahorro">Con ${prox - c.kg} kg más, tu kilo baja a ${mx(precioKg('negocio', prox))}.</p>` : '');

  $('#elegidoTxt').textContent = `${LINEAS[f.linea].n}. ${f.pres === 'grano' ? 'Grano' : 'Molido'}, tueste ${f.tostado}. ${f.kg} kg al mes.`;
  $('#bKg').textContent = `${c.kg} kg al mes`; $('#bTot').textContent = c.total ? mx(c.total) + (c.faltan ? ' +' : '') : 'Ver cotización';
}
new IntersectionObserver(([e]) => $('#barra').classList.toggle('fuera', e.isIntersecting || e.boundingClientRect.top < 0)).observe($('#hoja'));
const val = id => $('#' + id).value.trim(), tel10 = () => val('tel').replace(/\D/g, '').replace(/^521?(?=\d{10}$)/, '');
function valida() {
  $$('.mal').forEach(x => { x.classList.remove('mal'); x.removeAttribute('aria-invalid'); }); let msg = '', foco; const falla = (id, m) => { const e = $('#' + id); e.classList.add('mal'); e.setAttribute('aria-invalid', 'true'); if (!foco) { foco = e; msg = m; } };
  if (!val('nombre')) falla('nombre', 'Escribe tu nombre en el paso 3.');
  if (tel10().length !== 10) falla('tel', 'Escribe un teléfono de 10 dígitos en el paso 3.');
  if (!val('negocio')) falla('negocio', 'Escribe el nombre de tu negocio en el paso 3.');
  if (val('correo') && !/^\S+@\S+\.\S+$/.test(val('correo'))) falla('correo', 'Revisa el correo: le falta algo.');
  if (!val('calle')) falla('calle', 'Escribe tu calle y número para la entrega.');
  if (!estadoDe(val('cp'))) falla('cp', 'Revisa el código postal: lleva 5 dígitos.');
  if (!val('colonia')) falla('colonia', 'Escribe tu colonia para la entrega.');
  if (!val('ciudad')) falla('ciudad', 'Escribe tu ciudad o alcaldía.');
  if (!val('refs')) falla('refs', 'Escribe una referencia para que la paquetería te encuentre.');
  $('#aviso').textContent = msg; if (foco) foco.focus(); return !msg;
}
$('#form').addEventListener('input', e => { if (e.target.classList.contains('mal')) { e.target.classList.remove('mal'); e.target.removeAttribute('aria-invalid'); $('#aviso').textContent = ''; } });
const totalTxt = c => c.total ? `${mx(c.total)} MXN${c.faltan ? ' + líneas por cotizar' : ''}` : 'por cotizar';
function mensaje() {
  const c = cuenta(); return [`Hola Pablo, armé esta cotización en la página de Lote (${folio}):`, '', ...c.l.map(x => `• ${x.n}, ${x.d}: ${x.kg} kg${x.pu ? ` × ${mx(x.pu)} = ${mx(x.sub)}` : ' (por cotizar)'}`), `• Envío a ${zonaTxt()}, ${c.env.d}${c.env.nota ? ` (${c.env.nota})` : ''}: ${envioTxt(c.env).toLowerCase()}`, `Total estimado al mes, IVA del café por separado: ${totalTxt(c)}`, '',
    `Negocio: ${val('negocio')}${tipoN ? ` (${tipoN})` : ''}`, !!metodo && `Preparación: ${metodo}`, `Entrega: ${frecTxt()}`, `Contacto: ${val('nombre')}, ${tel10()}`, !!val('correo') && `Correo: ${val('correo')}`, `Dirección: ${dirTxt()}`, `Referencias: ${val('refs')}`, $('#maquina').checked && `También quiero cotizar: ${eqTxt}.`, !!val('notas') && `Notas: ${val('notas')}`].filter(x => x !== false && x !== undefined && (x !== '' || true)).filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}
$('#form').addEventListener('submit', e => { e.preventDefault(); if (valida()) window.open(wa(mensaje()), '_blank', 'noopener'); });

const imagen = src => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src; });
async function hazPDF() {
  const { jsPDF } = window.jspdf, d = new jsPDF({ unit: 'mm', format: 'letter' }), c = cuenta(), W = 215.9, m = 18, R = W - m;
  const V = [59, 74, 47], T = [181, 83, 42], K = [30, 27, 23], C = [242, 234, 221], G = [90, 80, 65];
  const t = (s, x, y, { f = 'helvetica', b = 0, z = 10, c = K, a = 'left', w } = {}) => { d.setFont(f, b ? 'bold' : 'normal').setFontSize(z).setTextColor(...c); const l = w ? d.splitTextToSize(String(s), w) : [String(s)]; d.text(l, x, y, { align: a }); return l.length * z * .43; };
  const et = (s, x, y) => t(s, x, y, { f: 'courier', b: 1, z: 10, c: [148, 64, 31] });
  const pie = () => { d.setFillColor(...V).rect(0, 262, W, 17.4, 'F'); t('Lote, una marca de Frida Café', m, 270, { b: 1, z: 10, c: C }); t(`Pablo Sedas, Ventas    ${LOTE.telefono}    ${LOTE.correo}`, R, 270, { z: 9, c: C, a: 'right' }); };
  d.setProperties({ title: `Cotización ${folio}`, author: 'Lote, una marca de Frida Café' });
  // banda de la bolsa, sello y logo
  d.setFillColor(...V).rect(0, 0, W, 11, 'F'); t('100%  CAFÉ  MEXICANO', W / 2, 7.2, { b: 1, z: 9, c: C, a: 'center' });
  d.setDrawColor(...G).setLineWidth(.3).setLineDashPattern([1, 1], 0).line(0, 13, W, 13).setLineDashPattern([], 0);
  const s = TIPOS[`${cafes[0].pres}-${cafes[0].tostado}`].n; d.setDrawColor(...V).setLineWidth(.8).circle(m + 14, 36, 14); d.setDrawColor(...T).setLineWidth(.35).circle(m + 14, 36, 12);
  t('LOTE Nº', m + 14, 31.5, { b: 1, z: 6.5, c: V, a: 'center' }); t(s, m + 14, 39.2, { b: 1, z: 20, a: 'center' }); t(cafes[0].region.toUpperCase(), m + 14, 43.6, { b: 1, z: 5.5, c: [148, 64, 31], a: 'center' });
  t('LOTE', m + 34, 40, { b: 1, z: 42, c: V }); d.setFillColor(...T).rect(m + 34.5, 43, 38, 1.1, 'F'); t('CAFÉ MEXICANO · POR LOTE', m + 34.5, 48.6, { f: 'courier', b: 1, z: 7.4 });
  t('Cotización', R, 32, { b: 1, z: 24, a: 'right' }); t(folio, R, 39, { f: 'courier', b: 1, z: 11, a: 'right' }); t(`Fecha: ${fecha(hoy)}`, R, 44.5, { z: 9.5, a: 'right' }); t(`Vigencia: ${fecha(vence)}`, R, 49, { z: 9.5, a: 'right' });
  // datos
  let y = 64; const x2 = 112; et('Cliente', m, y); et('Operación', x2, y); let a = y + 6, b = y + 6;
  a += t(val('negocio'), m, a, { b: 1, z: 12, w: 84 }) + 1; for (const v of [val('nombre'), `Tel. ${tel10()}`, val('correo'), dirTxt(), `Referencias: ${val('refs')}`]) if (v) a += t(v, m, a, { w: 84 }) + .8;
  for (const v of [tipoN && `Negocio: ${tipoN}`, metodo && `Preparación: ${metodo}`, `Volumen: ${c.kg} kg al mes`, `Entrega: ${frecTxt()}`, $('#maquina').checked && `También solicita: ${eqTxt}`]) if (v) b += t(v, x2, b, { w: R - x2 }) + .8;
  // tabla
  y = Math.max(a, b) + 7; d.setFillColor(...V).rect(m, y, R - m, 9, 'F'); const cx = [m + 3, 132, 162, R - 3], th = { b: 1, z: 9.5, c: C };
  t('Café', cx[0], y + 6, th); t('Kilos al mes', cx[1], y + 6, { ...th, a: 'right' }); t('Precio por kilo', cx[2], y + 6, { ...th, a: 'right' }); t('Importe', cx[3], y + 6, { ...th, a: 'right' }); y += 9;
  for (const l of c.l) { t(l.n, cx[0], y + 6, { b: 1, z: 11 }); t(`${l.d}, bolsa de 1 kg`, cx[0], y + 11, { z: 9, c: G }); t(`${l.kg}`, cx[1], y + 8, { a: 'right', z: 11 }); t(l.pu ? mx(l.pu) : 'Por cotizar', cx[2], y + 8, { a: 'right', z: 11 }); t(l.pu ? mx(l.sub) : 'Por cotizar', cx[3], y + 8, { a: 'right', b: 1, z: 11 }); y += 14.5; d.setDrawColor(200, 180, 140).setLineWidth(.25).line(m, y, R, y); }
  t('Envío', cx[0], y + 6, { b: 1, z: 11 }); t(`${zonaTxt()}, ${c.env.d}${c.env.nota ? ". " + c.env.nota : ""}`, cx[0], y + 11, { z: 9, c: G }); if (c.env.pu) t(mx(c.env.pu), cx[2], y + 8, { a: 'right', z: 11 }); t(envioTxt(c.env), cx[3], y + 8, { a: 'right', b: 1, z: 11 }); y += 14.5; d.line(m, y, R, y);
  y += 5; d.setFillColor(...C).rect(m, y, R - m, 18, 'F'); t(c.faltan && c.total ? 'Subtotal estimado al mes' : 'Total estimado al mes', m + 5, y + 8, { b: 1, z: 12 }); t(c.faltan ? 'Las líneas por cotizar se confirman contigo' : 'MXN, IVA del café por separado', m + 5, y + 13.3, { z: 9, c: G }); t(c.total ? mx(c.total) : 'A la medida', R - 5, y + 12, { b: 1, z: 24, c: V, a: 'right' }); y += 28;
  if (val('notas')) { const ls = d.setFontSize(10).splitTextToSize(val('notas'), R - m).slice(0, 8); if (y + ls.length * 4.5 > 205) { pie(); d.addPage(); y = 24; } et('Notas', m, y); d.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...K).text(ls, m, y + 6); y += 12 + ls.length * 4.5; }
  if (y > 208) { pie(); d.addPage(); y = 24; }
  et('Condiciones', m, y); y += 6; for (const v of ['Precio estimado según el volumen mensual. Tu asesor confirma el precio final.', 'Precios en pesos mexicanos. El IVA se desglosa por separado.', `En CDMX y área metropolitana, una entrega al mes sin costo desde ${LOTE.envio.gratisDesde} kg. Cada entrega extra, ${mx(LOTE.envio.local)}.`, 'Al resto del país el envío se cobra por entrega, según la tarifa de paquetería del día.', 'Café tostado bajo pedido. Vigencia de 30 días naturales.']) { d.setFillColor(...T).circle(m + 1.2, y - 1.2, .8, 'F'); y += t(v, m + 5, y, { z: 9.5, w: 135 }) + 1.6; }
  try { const i = await imagen('assets/frida-cafe.png'); d.addImage(i, 'PNG', R - 27, y - 24, 27, 22.4); } catch (_) {}
  pie(); return d;
}
$('#pdf').onclick = async () => {
  if (!valida()) return; const b = $('#pdf'), av = $('#aviso');
  if (!window.jspdf) { av.textContent = 'No cargó el generador de PDF. Revisa tu internet y recarga, o envíala por WhatsApp.'; return; }
  b.disabled = true; try { (await hazPDF()).save(`Cotizacion-${folio}.pdf`); b.textContent = 'PDF descargado'; setTimeout(() => b.textContent = 'Descargar cotización en PDF', 2500); } catch (e) { console.error(e); av.textContent = 'No se pudo crear el PDF. Envíala por WhatsApp y te la mandamos.'; } b.disabled = false;
};
dibuja();
// viene de cotizar su envío: directo a la dirección, cuando ya cargó todo
if (location.hash === '#entrega') { const va = () => setTimeout(() => $('#entrega').scrollIntoView({ behavior: 'instant' }), 60); document.readyState === 'complete' ? va() : addEventListener('load', va); }
