/* Corre en Cloudflare, no en el navegador: aquí se usa la clave de Skydropx sin que nadie la vea.
   /api/envio?cp=44100&kg=3 → { precio, dias, paqueteria } con la tarifa más barata. Solo cotiza: no crea guías ni gasta saldo.
   Se configura en Cloudflare > lotecafe > Settings > Variables and Secrets:
     SKYDROPX_ID, SKYDROPX_SECRET (secretos), ORIGEN_CP, ORIGEN_ESTADO, ORIGEN_CIUDAD, ORIGEN_COLONIA (desde dónde sale el café). */
const API = 'https://api-pro.skydropx.com/api/v1';
const ESTADOS = [[20, 20, 'Aguascalientes'], [21, 22, 'Baja California'], [23, 23, 'Baja California Sur'], [24, 24, 'Campeche'], [25, 27, 'Coahuila'], [28, 28, 'Colima'], [29, 30, 'Chiapas'], [31, 33, 'Chihuahua'], [34, 35, 'Durango'], [36, 38, 'Guanajuato'], [39, 41, 'Guerrero'], [42, 43, 'Hidalgo'], [44, 49, 'Jalisco'], [50, 57, 'Estado de México'], [58, 61, 'Michoacán'], [62, 62, 'Morelos'], [63, 63, 'Nayarit'], [64, 67, 'Nuevo León'], [68, 71, 'Oaxaca'], [72, 75, 'Puebla'], [76, 76, 'Querétaro'], [77, 77, 'Quintana Roo'], [78, 79, 'San Luis Potosí'], [80, 82, 'Sinaloa'], [83, 85, 'Sonora'], [86, 86, 'Tabasco'], [87, 89, 'Tamaulipas'], [90, 90, 'Tlaxcala'], [91, 96, 'Veracruz'], [97, 97, 'Yucatán'], [98, 99, 'Zacatecas']];
const json = (o, status = 200, cache = 'no-store') => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': cache } });
const espera = ms => new Promise(r => setTimeout(r, ms));

let token = '', vence = 0; // dura 2 horas; se reutiliza
async function entra(env) {
  if (token && Date.now() < vence) return token;
  const r = await fetch(API + '/oauth/token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grant_type: 'client_credentials', client_id: env.SKYDROPX_ID, client_secret: env.SKYDROPX_SECRET }) });
  if (!r.ok) throw new Error('token ' + r.status);
  const j = await r.json(); token = j.access_token; vence = Date.now() + ((j.expires_in || 7200) - 300) * 1000; return token;
}

/* las dos cajas de envío, en cm. Master: 18 bolsas de 1 kg, 18.5 kg ya empacada. Inner: 9 bolsas; en una master caben dos.
   Se llenan las master; si sobran 9 bolsas o menos van en una inner, y si sobran más, en otra master. El peso sube al kilo entero. */
const MASTER = { length: 60, width: 27, height: 36 }, INNER = { length: 30, width: 35, height: 26 };
const cajas = kg => { const l = []; for (let q = kg; q > 0; q -= 18) { const b = Math.min(18, q); l.push({ ...(b > 9 ? MASTER : INNER), weight: Math.ceil(b + .5) }); } return l; };

async function cotiza(env, cp, estado, kg) {
  const h = { authorization: 'Bearer ' + await entra(env), 'content-type': 'application/json' };
  const r = await fetch(API + '/quotations', { method: 'POST', headers: h, body: JSON.stringify({ quotation: {
    address_from: { country_code: 'MX', postal_code: env.ORIGEN_CP, area_level1: env.ORIGEN_ESTADO, area_level2: env.ORIGEN_CIUDAD, area_level3: env.ORIGEN_COLONIA },
    address_to: { country_code: 'MX', postal_code: cp, area_level1: estado, area_level2: estado, area_level3: 'Centro' }, parcels: cajas(kg) } }) });
  if (r.status === 401) token = '';
  if (!r.ok) throw new Error('cotización ' + r.status);
  let q = await r.json();
  for (let i = 0; i < 14 && !q.is_completed; i++) { await espera(1000); const g = await fetch(`${API}/quotations/${encodeURIComponent(q.id)}`, { headers: h }); if (g.ok) q = await g.json(); }
  const buenas = (q.rates || []).filter(x => x.success && +x.total > 0 && (!x.currency_code || x.currency_code === 'MXN')).sort((a, b) => a.total - b.total);
  if (!buenas.length) throw new Error('sin tarifas');
  return { precio: +(+buenas[0].total).toFixed(2), dias: buenas[0].days || 0, paqueteria: buenas[0].provider_display_name || buenas[0].provider_name || '' };
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname !== '/api/envio') return env.ASSETS.fetch(req);
    if (req.method !== 'GET') return json({ error: 'metodo' }, 405);
    const sitio = req.headers.get('sec-fetch-site'); if (sitio && sitio !== 'same-origin') return json({ error: 'origen' }, 403);
    const cp = u.searchParams.get('cp') || '', kg = +u.searchParams.get('kg'), n = /^\d{5}$/.test(cp) ? +cp.slice(0, 2) : 0, e = ESTADOS.find(x => n >= x[0] && n <= x[1]);
    if (!e || !Number.isInteger(kg) || kg < 1 || kg > 200) return json({ error: 'datos' }, 400);
    if (!['SKYDROPX_ID', 'SKYDROPX_SECRET', 'ORIGEN_CP', 'ORIGEN_ESTADO', 'ORIGEN_CIUDAD', 'ORIGEN_COLONIA'].every(k => env[k])) return json({ error: 'sin configurar' }, 503);
    const cache = caches.default, llave = `${u.origin}/api/envio?cp=${cp}&kg=${kg}&caja=18-9`, ya = cache && await cache.match(llave); if (ya) return ya;
    try { const res = json(await cotiza(env, cp, e[2], kg), 200, 'public, max-age=21600'); if (cache) ctx.waitUntil(cache.put(llave, res.clone())); return res; }
    catch (x) { console.error(x.message); return json({ error: 'sin cotizar' }, 502); }
  }
};
