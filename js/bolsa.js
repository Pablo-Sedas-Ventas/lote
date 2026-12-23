/* La bolsa de LOTE dibujada en SVG: cambia de color, sello y ficha según lo que elige el cliente */
const TIPOS = {
  'grano-medio':    { n: '024', c: '#3c4a2e', t: 'GRANO MEDIO',    perfil: 'Tueste medio',   pres: 'Grano entero' },
  'grano-intenso':  { n: '048', c: '#262f1e', t: 'GRANO INTENSO',  perfil: 'Tueste intenso', pres: 'Grano entero' },
  'molido-medio':   { n: '072', c: '#b5522b', t: 'MOLIDO MEDIO',   perfil: 'Tueste medio',   pres: 'Molido' },
  'molido-intenso': { n: '096', c: '#7c3118', t: 'MOLIDO INTENSO', perfil: 'Tueste intenso', pres: 'Molido' }
};
let _bid = 0;
function bolsa({ tipo = 'grano-medio', region = 'Chiapas', linea = null } = {}) {
  const b = TIPOS[tipo], id = 'b' + (++_bid), verde = '#3c4a2e', terra = '#b5522b', tinta = '#1e1b17';
  const filas = [['Región', region], ['Altura', region === 'Chiapas' ? '1,300 m' : 'Café de altura'], ['Perfil', b.perfil], ['Presentación', b.pres], ['Contenido', '1 kg']];
  if (linea) filas.unshift(['Línea', LINEAS[linea].n]);
  const paso = linea ? 41 : 47, y0 = linea ? 798 : 802;
  const icono = tipo.startsWith('grano')
    ? '<ellipse cx="111" cy="619" rx="13" ry="19" fill="#f2eadd"/><path d="M113 602q-8 17 0 34" fill="none" stroke-width="3.5" stroke="' + b.c + '"/>'
    : [[100, 609], [113, 607], [124, 615], [104, 621], [115, 621], [98, 630], [110, 633], [122, 630]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#f2eadd"/>`).join('');
  return `<svg class="bolsa" viewBox="0 0 564 1190" role="img" aria-label="Bolsa de café LOTE de 1 kg, ${b.t.toLowerCase()}, ${region}" font-family="Arimo,Arial,sans-serif" font-weight="700">
<defs><linearGradient id="${id}"><stop offset="0" stop-color="#b48a50"/><stop offset=".12" stop-color="#c9a36a"/><stop offset=".3" stop-color="#d5b581"/><stop offset=".55" stop-color="#cba56c"/><stop offset=".85" stop-color="#b88f54"/><stop offset="1" stop-color="#9c733c"/></linearGradient>
<pattern id="${id}p" width="15" height="40" patternUnits="userSpaceOnUse"><path d="M7 0v40" stroke="#7a5526" stroke-opacity=".45" stroke-width="1.5"/></pattern></defs>
<ellipse cx="282" cy="1168" rx="246" ry="18" fill="#1e1b17" opacity=".16"/>
<rect x="14" y="8" width="536" height="60" rx="9" fill="#b58d52" stroke="#7a5526" stroke-width="1.5"/><rect x="14" y="12" width="536" height="30" fill="url(#${id}p)"/>
<rect x="6" y="37" width="552" height="1127" rx="32" fill="url(#${id})" stroke="#7a5526" stroke-width="1.5"/>
<path d="M6 97V69a32 32 0 0 1 32-32h488a32 32 0 0 1 32 32v28z" fill="${b.c}"/>
<text x="284" y="78" font-size="20" letter-spacing="5" fill="#f2eadd" text-anchor="middle">100% CAFÉ MEXICANO</text>
<path d="M38 110h488" stroke="#5d4a2a" stroke-width="2" stroke-dasharray="5 5"/>
<circle cx="282" cy="253" r="98" fill="none" stroke="${verde}" stroke-width="5"/><circle cx="282" cy="253" r="82" fill="none" stroke="${terra}" stroke-width="2.4"/>
<g text-anchor="middle"><text x="284" y="215" font-size="16" letter-spacing="3" fill="${verde}">LOTE Nº</text><text x="282" y="274" font-size="58" fill="${tinta}">${b.n}</text><text x="283" y="308" font-size="14.5" letter-spacing="2.4" fill="#94401f">${region.toUpperCase()}</text></g>
<text x="98" y="470" font-size="133" fill="${verde}" textLength="368" lengthAdjust="spacing">LOTE</text>
<path d="M130 496h304" stroke="${terra}" stroke-width="7" stroke-linecap="round"/>
<text x="285" y="538" font-size="20" letter-spacing="7" fill="${tinta}" text-anchor="middle">CAFÉ MEXICANO</text>
<rect x="62" y="580" width="440" height="78" rx="39" fill="${b.c}"/>${icono}<text x="312" y="630" font-size="30" letter-spacing=".5" fill="#fbf7ef" text-anchor="middle">${b.t}</text>
<rect x="59" y="708" width="446" height="328" rx="14" fill="none" stroke="#6b5230" stroke-width="2"/>
<text x="83" y="748" font-size="18" letter-spacing="2" fill="#94401f">FICHA DE LOTE Nº${b.n}</text><path d="M83 763h398" stroke="#6b5230" stroke-width="1.2"/>
<g font-size="20">${filas.map((f, i) => `<text x="83" y="${y0 + i * paso}" fill="#57442a">${f[0]}</text><text x="481" y="${y0 + i * paso}" text-anchor="end" fill="${tinta}">${f[1]}</text>`).join('')}</g>
<g fill="none" stroke="${b.c}" stroke-width="2"><circle cx="64" cy="1118" r="23"/><circle cx="151" cy="1118" r="23"/><circle cx="238" cy="1118" r="23"/></g>
<g font-size="9" fill="${b.c}" text-anchor="middle"><text x="64" y="1121">100% MX</text><text x="151" y="1121">A PERFIL</text><text x="238" y="1121">FRESCO</text></g>
<text x="505" y="1125" font-size="20" text-anchor="end" fill="${tinta}">Cont. Net. 1 kg</text></svg>`;
}
/* El sello redondo del logo */
const sello = (n, abajo) => `<svg class="sello" viewBox="0 0 200 200" aria-hidden="true" font-family="Arimo,Arial,sans-serif" text-anchor="middle"><circle class="s1" cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-width="4.5"/><circle class="s2" cx="100" cy="100" r="82" fill="none" stroke-width="2.4"/><text x="101" y="68" font-size="16" font-weight="700" letter-spacing="2.5" fill="currentColor">LOTE Nº</text><text class="num" x="100" y="121" font-size="56" font-weight="700" fill="currentColor">${n}</text><text class="reg" x="101" y="151" font-size="13" font-weight="700" letter-spacing="1.8">${abajo}</text></svg>`;
