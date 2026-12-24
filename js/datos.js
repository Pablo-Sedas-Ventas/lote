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

  /* Envíos: precio (MXN) por cada entrega de menos de `gratisDesde` kilos. Desde ahí no se cobra.
     null = "por cotizar". `ejemplo: true` avisa en la página que los precios aún no son los reales:
     cambiarlo a false al poner la lista definitiva. */
  envio: {
    gratisDesde: 5, ejemplo: true,
    zonas: { cdmx: { n: 'CDMX y área metropolitana', precio: 90 }, resto: { n: 'Resto del país', precio: 180 } }
  }
};

const LINEAS = { negocio: { n: 'Café de Chiapas' } }; // un solo café por ahora
const REGIONES = ['Chiapas']; // por ahora un solo origen; al agregar otro, la cotización vuelve a preguntar la región
const ALTURA = { Chiapas: '1,800 m' };
const precioKg = (linea, kgMes) => { const p = LOTE.precios[linea]; return p ? p.base - p.baja * Math.floor(Math.min(kgMes, p.tope) / p.cada) : null; };
/* escalones de la calculadora: [1, 20, 40, 60, 80, 100] */
const ESCALA = LOTE.precios.negocio, ESCALONES = Array.from({ length: ESCALA.tope / ESCALA.cada + 1 }, (_, i) => i * ESCALA.cada || 1);
const escalon = kg => Math.floor(Math.min(kg, ESCALA.tope) / ESCALA.cada);
const tazasKg = (tazas, dias) => Math.max(1, Math.min(2000, Math.ceil((+tazas || 0) * (+dias || 0) / 100))); // 100 tazas por kilo
/* envío del mes: depende de los kilos que van en cada entrega */
const FRECS = { semana: { n: 'Cada semana', v: 4 }, quincena: { n: 'Cada quincena', v: 2 }, mes: { n: 'Cada mes', v: 1 } };
const envioMes = (kg, frec, zona) => {
  const min = LOTE.envio.gratisDesde, v = Math.min(FRECS[frec].v, kg), porE = kg / v, gratis = porE >= min, pu = gratis ? 0 : LOTE.envio.zonas[zona].precio;
  return { v, porE, gratis, pu, total: pu === null ? null : pu * v, mejor: gratis ? null : Object.keys(FRECS).find(f => kg / FRECS[f].v >= min) || null,
    d: `${v} ${v === 1 ? 'entrega' : 'entregas'} de ${porE.toLocaleString('es-MX', { maximumFractionDigits: 2 })} kg` };
};
const envioTxt = e => e.gratis ? 'Sin costo' : e.total === null ? 'Por cotizar' : mx(e.total);
const mx = n => '$' + n.toLocaleString('es-MX');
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
