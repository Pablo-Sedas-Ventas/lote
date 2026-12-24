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
    negocio:  { base: 370, baja: 10, cada: 20, tope: 100 },
    servicio: null,
    origen:   null
  }
};

const LINEAS = {
  negocio:  { n: 'Negocio',  nivel: 1 },
  servicio: { n: 'Servicio', nivel: 2 },
  origen:   { n: 'Origen',   nivel: 3 }
};
const REGIONES = ['Chiapas']; // por ahora un solo origen; al agregar otro, la cotización vuelve a preguntar la región
const ALTURA = { Chiapas: '1,800 m' };
const precioKg = (linea, kgMes) => { const p = LOTE.precios[linea]; return p ? p.base - p.baja * Math.floor(Math.min(kgMes, p.tope) / p.cada) : null; };
/* escalones de la calculadora: [1, 20, 40, 60, 80, 100] */
const ESCALA = LOTE.precios.negocio, ESCALONES = Array.from({ length: ESCALA.tope / ESCALA.cada + 1 }, (_, i) => i * ESCALA.cada || 1);
const escalon = kg => Math.floor(Math.min(kg, ESCALA.tope) / ESCALA.cada);
const tazasKg = (tazas, dias) => Math.max(1, Math.min(2000, Math.ceil((+tazas || 0) * (+dias || 0) / 100))); // 100 tazas por kilo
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
