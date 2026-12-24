/* ============================================================
   LOTE: todo lo que se cambia seguido vive aquí.
   Un enlace vacío ('') no se muestra en la página.
   ============================================================ */
const LOTE = {
  whatsapp: '525564933104',
  telefono: '+52 55 6493 3104',
  correo: 'ventas@comer5h.com',
  sitio: 'https://www.comer5h.com',
  instagram: '',   // ej. 'https://www.instagram.com/tu.cuenta'
  facebook: '',
  tiktok: '',
  fridaCafe: '',   // página o Instagram de Frida Café

  /* Precio por kilo (MXN) según los kilos totales al mes.
     Empieza en `base` y baja `baja` pesos cada `cada` kilos: 1 a 19 kg $370, 20 a 39 kg $360, 40 a 59 kg $350...
     Desde `tope` kilos ya no baja más: 100 kg o más, $320.
     null = "te lo cotizamos" (no se inventa ningún número). */
  precios: {
    negocio:  { base: 370, baja: 10, cada: 20, tope: 100 }
  },

  /* Envíos. Local: nosotros entregamos. Desde `gratisDesde` kilos de compra al mes, la primera entrega no tiene costo;
     cada entrega extra, o cualquiera con menos kilos, cuesta `local` pesos. Resto del país: lo cotiza Skydropx (ver _worker.js). */
  envio: { gratisDesde: 5, local: 150, porCaja: 18, porInner: 9, // bolsas de 1 kg en la caja grande (master) y en la chica (inner); sus medidas están en _worker.js
     zonas: { cdmx: 'CDMX y área metropolitana', resto: 'Resto del país' } }
};

const LINEAS = { negocio: { n: 'Café de Chiapas' } }; // un solo café por ahora
const REGIONES = ['Chiapas']; // por ahora un solo origen; al agregar otro, la cotización vuelve a preguntar la región
const ALTURA = { Chiapas: '1,800 m' };
const precioKg = (linea, kgMes) => { const p = LOTE.precios[linea]; return p ? p.base - p.baja * Math.floor(Math.min(kgMes, p.tope) / p.cada) : null; };
/* escalones de la calculadora: [1, 20, 40, 60, 80, 100] */
const ESCALA = LOTE.precios.negocio, ESCALONES = Array.from({ length: ESCALA.tope / ESCALA.cada + 1 }, (_, i) => i * ESCALA.cada || 1);
const escalon = kg => Math.floor(Math.min(kg, ESCALA.tope) / ESCALA.cada);
const tazasKg = (tazas, dias) => Math.max(1, Math.min(2000, Math.ceil((+tazas || 0) * (+dias || 0) / 100))); // 100 tazas por kilo
/* envío del mes: depende de los kilos de cada entrega. `cot` = lo último que cotizó Skydropx { cp, kg, precio, dias, paq } */
/* de menos a más entregas: siempre se propone la primera (una sola al mes) y el cliente la cambia si lo necesita */
const FRECS = { mes: { n: 'Una vez al mes', v: 1 }, quincena: { n: 'Cada quincena', v: 2 }, semana: { n: 'Cada semana', v: 4 }, dos: { n: '2 veces por semana', v: 8 } };
/* cajas de una entrega: grandes de 18 y, si sobran 9 bolsas o menos, una chica */
const cajasDe = kg => {
  const { porCaja: G, porInner: C } = LOTE.envio, r = kg % G, g = Math.floor(kg / G) + (r > C ? 1 : 0), c = r > 0 && r <= C ? 1 : 0;
  return { g, c, cupo: g * G + c * C, txt: [g && `${g} ${g > 1 ? 'cajas grandes' : 'caja grande'}`, c && (g ? '1 chica' : '1 caja chica')].filter(Boolean).join(' y ') };
};
const envioMes = (kg, frec, zona, cot) => {
  const L = LOTE.envio, v = Math.min(FRECS[frec].v, kg), porE = kg / v, caja = Math.ceil(porE), local = zona === 'cdmx', cobra = local && kg >= L.gratisDesde ? v - 1 : v, gratis = !cobra;
  const pu = gratis ? 0 : local ? L.local : cot && cot.kg === caja ? cot.precio : null;
  return { v, porE, caja, cajas: cajasDe(caja), local, gratis, pu, cobra, total: pu === null ? null : Math.round(pu * cobra * 100) / 100, junta: local && !gratis && v > 1, // junta: le conviene una sola entrega
    d: `${v} ${v === 1 ? 'entrega' : 'entregas'} de ${porE.toLocaleString('es-MX', { maximumFractionDigits: 2 })} kg`,
    nota: !pu ? '' : cobra < v ? `1 sin costo y ${cobra} extra × ${mx(pu)}` : v > 1 ? `${v} × ${mx(pu)}` : '' };
};
const envioTxt = e => e.gratis ? 'Sin costo' : e.total === null ? (e.local ? 'Por confirmar' : 'Por cotizar') : mx(e.total);
/* los dos primeros números del código postal dicen el estado */
const ESTADOS = [[1, 16, 'Ciudad de México'], [20, 20, 'Aguascalientes'], [21, 22, 'Baja California'], [23, 23, 'Baja California Sur'], [24, 24, 'Campeche'], [25, 27, 'Coahuila'], [28, 28, 'Colima'], [29, 30, 'Chiapas'], [31, 33, 'Chihuahua'], [34, 35, 'Durango'], [36, 38, 'Guanajuato'], [39, 41, 'Guerrero'], [42, 43, 'Hidalgo'], [44, 49, 'Jalisco'], [50, 57, 'Estado de México'], [58, 61, 'Michoacán'], [62, 62, 'Morelos'], [63, 63, 'Nayarit'], [64, 67, 'Nuevo León'], [68, 71, 'Oaxaca'], [72, 75, 'Puebla'], [76, 76, 'Querétaro'], [77, 77, 'Quintana Roo'], [78, 79, 'San Luis Potosí'], [80, 82, 'Sinaloa'], [83, 85, 'Sonora'], [86, 86, 'Tabasco'], [87, 89, 'Tamaulipas'], [90, 90, 'Tlaxcala'], [91, 96, 'Veracruz'], [97, 97, 'Yucatán'], [98, 99, 'Zacatecas']];
const estadoDe = cp => { const n = /^\d{5}$/.test(cp) ? +cp.slice(0, 2) : 0; return (ESTADOS.find(e => n >= e[0] && n <= e[1]) || [])[2] || ''; };
async function cotizaEnvio(cp, kg) {
  const r = await fetch(`api/envio?cp=${cp}&kg=${kg}&caja=${LOTE.envio.porCaja}-${LOTE.envio.porInner}`, { signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(r.status);
  const j = await r.json(); if (!(j.precio > 0)) throw new Error('sin precio');
  return { cp, kg, precio: +j.precio, dias: +j.dias || 0, paq: String(j.paqueteria || '').replace(/[^\wÁ-ú .-]/g, '').slice(0, 30) };
}
/* la siguiente caja llena, si con ella el envío por kilo sale más barato: { kg, precio, dias, paq } */
async function cotizaMas(cot) {
  const { cupo, c } = cajasDe(cot.kg), kg = cupo > cot.kg ? cupo : cupo + LOTE.envio.porInner; if (cupo === cot.kg && !c || kg > 200) return null; // ya va en puras cajas grandes llenas
  try { const m = await cotizaEnvio(cot.cp, kg); return m.precio / m.kg < cot.precio / cot.kg - .1 ? m : null; } catch (_) { return null; }
}
const masTxt = (cot, v) => {
  const m = cot.mas, pk = c => mx(Math.round(c.precio / c.kg * 100) / 100), por = v > 1 ? ' por entrega' : '';
  return `Con ${m.kg - cot.kg} kg más${por} ${cajasDe(cot.kg).cupo > cot.kg ? 'llenas tu caja' : `va en ${cajasDe(m.kg).txt}`} y el envío baja de ${pk(cot)} a ${pk(m)} por kilo.`;
};
const waEnvio = (cp, kg) => wa(`Hola Pablo, quiero cotizar un envío de café Lote.\n\nCódigo postal: ${cp} (${estadoDe(cp)})\nKilos por entrega: ${kg}`);
const mx = n => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const wa = texto => `https://wa.me/${LOTE.whatsapp}?text=${encodeURIComponent(texto)}`;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* enlaces de contacto y redes: <a data-red="instagram">, <a data-wa="mensaje"> */
document.addEventListener('DOMContentLoaded', () => {
  $$('[data-red]').forEach(a => { const u = LOTE[a.dataset.red]; if (u) a.href = u; else (a.closest('li') || a).hidden = true; });
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  const b = $('#menu'), n = $('#nav');
  if (b) {
    const pon = v => { n.classList.toggle('abierto', v); b.setAttribute('aria-expanded', v); };
    b.onclick = () => pon(!n.classList.contains('abierto'));
    $$('#nav ul a').forEach(a => a.addEventListener('click', () => pon(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('abierto')) { pon(false); b.focus(); } });
  }
});
