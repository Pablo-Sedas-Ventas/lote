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

  /* Precio estimado por kilo (MXN) según el volumen mensual:
     [menos de 20 kg, 20 a 49 kg, 50 a 99 kg, 100 kg o más]
     null = "te lo cotizamos" (no se inventa ningún número). */
  precios: {
    negocio:  [350, 340, 330, 320],
    servicio: null,
    origen:   null
  }
};

const LINEAS = {
  negocio:  { n: 'Negocio',  nivel: 1 },
  servicio: { n: 'Servicio', nivel: 2 },
  origen:   { n: 'Origen',   nivel: 3 }
};
const REGIONES = ['Chiapas', 'Veracruz', 'Oaxaca', 'Puebla', 'Guerrero', 'Nayarit'];
const RANGOS = ['1 a 20 kg', '20 a 50 kg', '50 a 100 kg', '100 kg o más'];
const rango = kg => kg < 20 ? 0 : kg < 50 ? 1 : kg < 100 ? 2 : 3;
const precioKg = (linea, kgMes) => LOTE.precios[linea] ? LOTE.precios[linea][rango(kgMes)] : null;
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
