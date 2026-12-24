/* El costal vacía café y se forma una montaña detrás de las letras L-O-T-E: crece, se derrama a los lados y las llena todas a la vez.
   100 kg = lote completo. El cliente puede mover el costal con el mouse o el dedo. */
(() => {
  const cv = $('#tolva'), ctx = cv.getContext('2d'), stage = cv.parentElement;
  const selloEl = $('#selloHero'), otra = $('#otroLote'), pista = $('#pista'), hero = $('#inicio');
  const FUENTE = 'Arimo, Arial, sans-serif', DURA = 9, NG = 12, foto = s => { const i = new Image(); i.src = s; return i; }, 
    // si una foto falla por mala señal, la vuelve a pedir
    lista = async i => { for (let n = 0; n < 5; n++) { try { await i.decode(); return; } catch { await new Promise(r => setTimeout(r, 400 * (n + 1))); i.src = i.src.replace(/&r=.*|$/, '&r=' + n); } } },
    fotoGranos = foto('assets/granos.webp?v=24'), fotoCostal = foto('assets/costal.webp?v=24'), fotoCama = foto('assets/cama.webp?v=24');
  // FONDO: true muestra también la montaña detrás de las letras (versión anterior). Se puede ver sin cambiar nada con ?fondo=1
  const FONDO = new URLSearchParams(location.search).get('fondo') === '1', ico = $('.ico', otra);
  let W, H, dpr, fs, x0, base, anchoL, b, M, P, C, h = [], dx, sy, tope, sitios, total, frac = 0, vuelan = [], ruedan = [], caen = [];
  let estado = 'llena', num = 24, bx, tx, by, tilt = 0, usuario = false, t0 = 0, antes = 0, visible = true, raf = 0, sucio = true, debe = 0;
  let granos = [], costal, T, I, fundido = 0, bw, bh, lineas = [], techo, V, aire, boca = [], cerca = [], escondido = false, vuelo = null, entra = 1;
  const letras = (x, m) => lineas.forEach(l => x[m](l.t, l.x, l.y));
  const capa = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; };

  // granos (foto) y costal se preparan una vez al tamaño en que se ven
  function pintaGrano(n) {
    const s = b * 1.5, [c, x] = capa(s, s), w = b * 1.04, h = w * 124 / 168;
    x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(20,9,2,.55)'; x.shadowBlur = b * .16 * dpr; x.shadowOffsetY = b * .05 * dpr; x.drawImage(fotoGranos, n % 4 * 168, (n / 4 | 0) * 124, 168, 124, (s - w) / 2, (s - h) / 2, w, h); return c;
  }
  function pintaCostal() {
    const w = bw, a = w * fotoCostal.naturalHeight / fotoCostal.naturalWidth, [c, x] = capa(w, a);
    x.imageSmoothingQuality = 'high'; x.drawImage(fotoCostal, 0, 0, w, a); return { c, w, h: a };
  }
  // T: la foto del café; I: sombra interior, para que las letras se vean como una charola
  function pintaCama() {
    let x; [T, x] = capa(W, H); x.imageSmoothingQuality = 'high'; const k = b / 150, FW = 1920, FH = 975;
    // la foto se repite en espejo; la unión cae entre dos letras para que no se note
    const tw = FW * k, th = FH * k, ux = lineas[0].x + fs * (lineas.length > 1 ? .611 : 1.389);
    for (let i = Math.floor(-ux / tw); ux + i * tw < W; i++) for (let j = 0; j * th < H; j++) { x.save(); x.translate(ux + i * tw + (i & 1 ? tw : 0), H - j * th - (j & 1 ? 0 : th)); x.scale(i & 1 ? -1 : 1, j & 1 ? -1 : 1); x.drawImage(fotoCama, -.5, -.5, tw + 1, th + 1); x.restore(); }
    const [inv, ix] = capa(W, H); ix.fillRect(0, 0, W, H); ix.globalCompositeOperation = 'destination-out'; ix.font = `700 ${fs}px ${FUENTE}`; letras(ix, 'fillText');
    let sx; [I, sx] = capa(W, H); sx.shadowColor = 'rgba(28,14,4,.7)'; sx.shadowBlur = fs * .04 * dpr; sx.shadowOffsetY = fs * .014 * dpr; sx.drawImage(inv, 0, 0, W, H); sx.shadowColor = 'transparent'; sx.globalCompositeOperation = 'destination-in'; sx.drawImage(M, 0, 0, W, H);
  }

  function arma() {
    const habia = estado === 'lleno' ? 1 : frac;
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, W < 700 ? 3 : 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const cel = W < 700;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `700 100px ${FUENTE}`;
    const em = t => ctx.measureText(t).width / 100, libre = cel ? 104 : Math.min(190, H * .36);
    // en teléfono las letras van en dos renglones (LO / TE) si así salen más grandes
    const f1 = Math.min((W - (cel ? 40 : 160)) / em('LOTE'), (H - libre) / .73), f2 = Math.min((W - 56) / em('LO'), (H - libre) / 1.55), dos = W < 900 && f2 > f1 * 1.15;
    fs = dos ? f2 : f1; anchoL = fs * em(dos ? 'LO' : 'LOTE'); x0 = (W - anchoL) / 2; base = H - fs * .02;
    lineas = dos ? [{ t: 'LO', x: x0, y: base - fs * .8 }, { t: 'TE', x: x0 + (anchoL - fs * em('TE')) / 2, y: base }] : [{ t: 'LOTE', x: x0, y: base }];
    techo = lineas[0].y - fs * .73;
    b = Math.max(20, fs * .118); bw = Math.min(92, Math.max(56, fs * .245)); bh = bw * 1.34; by = Math.max(bh * .52, techo * .5);
    if (bx === undefined) bx = tx = x0 + fs * .1;
    hero.style.setProperty('--ancho', anchoL - fs * .125 + 'px');
    // en teléfono el sello va más grande: en la unión de los dos renglones o, si hay uno solo, sobre la esquina de la E
    const cel2 = innerWidth <= 760, gr = dos && cel2, ts = cel2 ? Math.max(W * .23, fs * .49) : fs * .35;
    selloEl.style.left = Math.min(W - ts - 8, x0 + anchoL - ts * .57) + 'px'; selloEl.style.top = (gr ? lineas[0].y + fs * .035 - ts / 2 : cel2 ? Math.max(6, techo - ts * .74) : techo - fs * .19 + (dos ? fs * .6 : 0)) + 'px'; selloEl.style.width = ts + 'px';

    let mx_, cx, px_; [M, mx_] = capa(W, H); mx_.font = `700 ${fs}px ${FUENTE}`; letras(mx_, 'fillText');
    [P, px_] = capa(W, H); P.x = px_; [C, cx] = capa(W, H); C.x = cx;
    granos = Array.from({ length: NG }, (_, n) => pintaGrano(n)); costal = pintaCostal(); pintaCama();
    // la montaña es una fila de columnas con su altura; `sitios` son los puntos dentro de las letras, para saber cuánto va lleno
    const px = mx_.getImageData(0, 0, M.width, M.height).data, dentro = (x, y) => px[((Math.round(y * dpr) * M.width + Math.round(x * dpr)) * 4) + 3] > 100;
    dx = b * .5; sy = b * .36; tope = base - techo + b * .7; const n = Math.ceil(W / dx) + 1; h = new Array(n).fill(tope * habia); sitios = Array.from({ length: n }, () => []); total = 0;
    for (let i = 0; i < n; i++) for (let a = 3; a < base - techo; a += sy / 2) if (dentro(i * dx, base - a)) { sitios[i].push(a); total++; }
    // boca[x]: dónde empieza la letra en esa columna; por arriba de ahí el café que cae se ve completo, y de ahí hacia abajo solo dentro de la letra
    let vx_, ax; [V, vx_] = capa(W, H); V.x = vx_; [aire, ax] = capa(W, H); const fin = lineas[0].y; boca = []; cerca = [];
    for (let x = 0; x <= Math.ceil(W); x++) { let y = Math.floor(techo) - 2; while (y < fin && !dentro(Math.min(x, W - 1), y)) y++; boca[x] = y < fin ? y : 0; }
    for (let x = 0; x < boca.length; x++) { let k = 0; while (k < W && !boca[x - k] && !boca[x + k]) k++; cerca[x] = boca[x - k] ? x - k : x + k; let y = techo; for (let q = Math.max(0, Math.round(x - b * .75)); q <= x + b * .75; q++) y = Math.max(y, boca[q] || 0); ax.fillRect(x, 0, 1.2, y + 1); }
    ax.drawImage(M, 0, 0, W, H);
    vuelan = []; ruedan = []; caen = []; sucio = true; mide();
  }
  const surf = x => { const p = Math.max(0, Math.min(h.length - 1.001, x / dx)), i = p | 0; return base - (h[i] + (h[i + 1] - h[i]) * (p - i)); };
  function mide() { let c = 0; for (let i = 0; i < h.length; i++) for (const a of sitios[i]) { if (a > h[i]) break; c++; } frac = c / total; }
  // cada grano suma altura donde cae; si la pendiente pasa la del café suelto, se derrama a los lados
  function suma(x, m) { const i = Math.max(1, Math.min(h.length - 2, Math.round(x / dx))); h[i] += m * .5; h[i - 1] += m * .25; h[i + 1] += m * .25; sucio = true; }
  function acomoda() {
    const lim = dx * Math.min(.38, Math.max(.24, tope / anchoL * .95)), n = h.length;
    for (let k = 0; k < 14; k++) for (let q = 0; q < n - 1; q++) { const i = k % 2 ? n - 2 - q : q, d = h[i] - h[i + 1]; if (d > lim) { const m = (d - lim) / 2; h[i] -= m; h[i + 1] += m; } else if (d < -lim) { const m = (-d - lim) / 2; h[i] += m; h[i + 1] -= m; } }
    for (let i = 0; i < n; i++) if (h[i] > tope) {
      let e = h[i] - tope, l = i, r = i; h[i] = tope;
      while (e > .01 && (l > 0 || r < n - 1)) { l--; r++; for (const c of [l, r]) if (c >= 0 && c < n && h[c] < tope) { const m = Math.min(e, tope - h[c]); h[c] += m; e -= m; } }
    }
  }
  const azar = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  function compon() {
    const p = P.x, x = C.x; p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, W, H); x.clearRect(0, 0, W, H);
    if (fundido < 1) {
      p.beginPath(); p.moveTo(0, H); h.forEach((a, i) => p.lineTo(i * dx, a < sy ? H + b : base - a + b * .5)); p.lineTo(W + dx, H); p.fill();
      p.globalCompositeOperation = 'source-in'; p.drawImage(T, 0, 0, W, H); p.globalCompositeOperation = 'source-over';
      const z = b * 1.5;
      for (let s = 2; s >= 0; s--) for (let i = 0; i < h.length; i++) { const k = (h[i] / sy | 0) - s; if (k < 1) continue; const q = azar(i, k); if (q < .3) continue;
        p.save(); p.translate(i * dx + (azar(k, i) - .5) * dx, base - k * sy + b * .16); p.rotate(q * 40); p.drawImage(granos[azar(i + 9, k) * NG | 0], -z / 2, -z / 2, z, z); p.restore(); }
      x.drawImage(P, 0, 0, W, H);
      const o = Math.max(12, x0 * .85) / W, g = p.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'transparent'); g.addColorStop(o, '#000'); g.addColorStop(1 - o, '#000'); g.addColorStop(1, 'transparent');
      p.globalCompositeOperation = 'destination-in'; p.fillStyle = g; p.fillRect(0, 0, W, H); p.fillStyle = '#000';
    }
    if (fundido > 0) { x.globalAlpha = fundido; x.drawImage(T, 0, 0, W, H); x.globalAlpha = 1; }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(M, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; sucio = false;
  }
  function suelta(lx, ly) {
    vuelan.push({ x: lx, y: ly, y0: ly, vx: fs * (.1 + (Math.random() + Math.random() - 1) * .3), vy: fs * .15, g: Math.random() * NG | 0, a: Math.random() * 6, va: (Math.random() - .5) * 9, r: Math.random() * 6, vr: 5 + Math.random() * 7 });
  }
  const dibuja = (c, g, x, y, a, sx, sy_) => { const z = b * 1.5; c.save(); c.translate(x, y); c.rotate(a); c.scale(sx, sy_); c.drawImage(granos[g], -z / 2, -z / 2, z, z); c.restore(); };
  // dibuja granos recortados con una máscara
  function dentroDe(mascara, pinta) {
    if (FONDO) return pinta(ctx);
    const c = V.x; c.clearRect(0, 0, W, H); pinta(c); c.globalCompositeOperation = 'destination-in'; c.drawImage(mascara, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; ctx.drawImage(V, 0, 0, W, H);
  }
  /* al terminar, el costal se encoge y se guarda en el botón "Llenar otro lote"; al picarle, sale de ahí */
  function vuela(sale, fin) {
    const H0 = hero.getBoundingClientRect(), c = cv.getBoundingClientRect(), i = ico.getBoundingClientRect(), el = new Image(), k = i.width / bw;
    const A = [c.left - H0.left + bx, c.top - H0.top + by], B = [i.left - H0.left + i.width / 2, i.top - H0.top + i.height / 2];
    el.src = fotoCostal.src; el.alt = ''; el.className = 'costal-v'; el.style.width = bw + 'px'; el.style.marginLeft = -bw / 2 + 'px'; el.style.marginTop = -costal.h / 2 + 'px'; hero.append(el);
    const N = 24, pasos = Array.from({ length: N + 1 }, (_, n) => { const p = n / N, alto = Math.min(60, A[1] * .5) * 4 * p * (1 - p), e = p * p; return { transform: `translate(${A[0] + (B[0] - A[0]) * p}px,${A[1] + (B[1] - A[1]) * e - alto * (1 - p)}px) rotate(${Math.sin(p * Math.PI) * 16}deg) scale(${1 + (k - 1) * p})` }; });
    if (sale) pasos.reverse();
    vuelo = el.animate(pasos, { duration: sale ? 620 : 820, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
    vuelo.onfinish = () => { el.remove(); vuelo = null; fin(); };
  }
  function guarda() {
    escondido = true; otra.classList.add('espera'); otra.hidden = false; pista.classList.add('fuera');
    // el sello cae dos cuadros después de guardar el costal, para que nada más compita con el golpe
    const fin = () => { requestAnimationFrame(() => requestAnimationFrame(() => { if (estado === 'lleno') hero.classList.add('estampa'); })); otra.classList.remove('espera'); if (!QUIETO) ico.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-7deg)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' }); };
    QUIETO ? fin() : vuela(false, fin);
  }
  function cuadro(t) {
    raf = 0; const dt = Math.min(.04, (t - antes) / 1000 || .016); antes = t; t0 += dt;
    const llenando = estado === 'llena', faltan = llenando && frac <= .994, POR_S = 64, masa = h.length * tope * 1.04 / (POR_S * DURA);
    // solo: primero hace la montaña al centro y luego la reparte
    if (llenando && !usuario) tx = x0 + anchoL * (.5 + .4 * Math.sin(Math.max(0, t0 - 1.6) * .95) * Math.min(1, t0 / 5)) - bh * .45;
    if (!llenando) tx = bx;
    entra += (0 - entra) * Math.min(1, dt * 4);
    bx += (tx - bx) * Math.min(1, dt * 5);
    tilt += ((faltan ? 1.88 : 0) - tilt) * Math.min(1, dt * 5);
    const lx = bx + Math.sin(tilt) * bh * .47, ly = by - Math.cos(tilt) * bh * .4;
    if (faltan && tilt > 1.45) { debe += POR_S * dt; while (debe > 1) { debe--; suelta(lx + (Math.random() - .5) * b * .5, ly + (Math.random() - .5) * bw * .5); } }
    vuelan = vuelan.filter(f => {
      f.vy += fs * 5.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; f.r += f.vr * dt;
      if (f.x < 0 || f.x > W) { f.x = Math.max(0, Math.min(W, f.x)); f.vx = 0; }
      const X = Math.round(f.x);
      if (!FONDO && !boca[X] && f.y > techo - fs * .3) f.x += (cerca[X] - f.x) * Math.min(1, dt * 10);
      if (f.y < (FONDO ? surf(f.x) - b * .2 : Math.max(surf(f.x) - b * .2, (boca[X] || techo) + b * .45))) return true;
      const d = surf(f.x + dx * 1.5) - surf(f.x - dx * 1.5);
      if (Math.random() < .5 && ruedan.length < 40) ruedan.push({ x: f.x, g: f.g, a: f.a, v: (Math.abs(d) < 2 ? Math.random() - .5 : Math.sign(d)) * b * (4 + Math.random() * 5), t: .25 + Math.random() * .45 }); else suma(f.x, masa);
      return false;
    });
    ruedan = ruedan.filter(f => { f.t -= dt; f.v *= 1 - dt * 1.6; f.x = Math.max(0, Math.min(W, f.x + f.v * dt)); f.a += f.v / b * 2 * dt; if (f.t > 0) return true; suma(f.x, masa); return false; });
    if (sucio && fundido === 0 && llenando) { acomoda(); mide(); }
    if (estado === 'lleno' && fundido < 1) { fundido = Math.min(1, fundido + dt * 1.6); sucio = true; }
    if (sucio) compon();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = `700 ${fs}px ${FUENTE}`; ctx.fillStyle = 'rgba(255,253,248,.8)'; letras(ctx, 'fillText');
    if (FONDO && fundido < 1) { ctx.globalAlpha = .17 * (1 - fundido); ctx.drawImage(P, 0, 0, W, H); ctx.globalAlpha = 1; }
    ctx.drawImage(C, 0, 0, W, H); ctx.drawImage(I, 0, 0, W, H);
    if (ruedan.length) dentroDe(M, c => { for (const f of ruedan) dibuja(c, f.g, f.x, surf(f.x) - b * .16, f.a, 1, 1); });
    if (vuelan.length) dentroDe(aire, c => { for (const f of vuelan) { const q = Math.min(1, (f.y - f.y0) / (fs * .5)), e = .5 + .5 * q; dibuja(c, f.g, f.x, f.y, f.a, e, e * (1 - .45 * Math.abs(Math.sin(f.r)))); } });
    if (caen.length) dentroDe(M, c => { caen = caen.filter(f => { f.t += dt; const e = Math.max(0, f.t - f.d), y = f.y + fs * 3 * e * e; if (y > H + b) return false; dibuja(c, f.g, f.x + f.vx * e, y, f.a + e * f.va, 1, 1); return true; }); });
    // la línea va encima de los granos para que la letra quede limpia
    ctx.lineWidth = Math.max(1, fs * .004); ctx.strokeStyle = 'rgba(59,74,47,.6)'; letras(ctx, 'strokeText');
    if (estado === 'lleno' && !escondido && fundido === 1 && Math.abs(tilt) < .03) guarda();
    if (!escondido) { ctx.save(); ctx.translate(bx, by - entra * bh * 1.6 + (faltan ? Math.sin(t0 * 7) * 1.5 : 0)); ctx.rotate(tilt); ctx.shadowColor = 'rgba(50,30,10,.28)'; ctx.shadowBlur = 14 * dpr; ctx.shadowOffsetY = 8 * dpr; ctx.drawImage(costal.c, -costal.w / 2, -costal.h / 2, costal.w, costal.h); ctx.restore(); }
    if (llenando && !faltan && !vuelan.length && !ruedan.length) { estado = 'lleno'; usuario = false; hero.classList.add('completo'); }
    if (estado === 'vacia' && !caen.length && !vuelo) { estado = 'llena'; t0 = 0; usuario = false; }
    const quieto = estado === 'lleno' && fundido === 1 && escondido;
    if (visible && !quieto) sigue();
  }
  const sigue = () => { if (P && !raf) { raf = requestAnimationFrame(cuadro); } };
  function vacia() {
    if (estado !== 'lleno' || vuelo || !escondido) return;
    tilt = 0; entra = 0; bx = tx = x0 + anchoL * .5 - bh * .45;
    if (QUIETO) escondido = false; else vuela(true, () => { escondido = false; });
    caen = []; sitios.forEach((c, i) => c.forEach((a, k) => { if ((k + i) % 3 === 0) caen.push({ x: i * dx, y: base - a, a: Math.random() * 6, g: Math.random() * NG | 0, t: 0, d: a / tope * .28 + Math.random() * .1, vx: (Math.random() - .5) * 60, va: (Math.random() - .5) * 8 }); }));
    h.fill(0); frac = 0; fundido = 0; sucio = true; estado = 'vacia'; hero.classList.remove('completo', 'estampa'); otra.hidden = true; pista.classList.remove('fuera');
    num++; $('.num', selloEl).textContent = String(num).padStart(3, '0'); antes = performance.now(); sigue();
  }
  const mueve = e => { if (estado !== 'llena') return; usuario = true; const r = cv.getBoundingClientRect(); tx = Math.max(-bh * .3, Math.min(W - bh * .6, e.clientX - r.left - bh * .47)); sigue(); };
  stage.addEventListener('pointermove', mueve); stage.addEventListener('pointerdown', mueve);
  stage.addEventListener('pointerleave', () => { if (estado === 'llena') { usuario = false; } });
  otra.onclick = vacia;

  selloEl.innerHTML = sello('024', 'CHIAPAS');
  Promise.allSettled([document.fonts.load(`700 100px Arimo`), lista(fotoGranos), lista(fotoCostal), lista(fotoCama)]).then(() => {
    if (![fotoGranos, fotoCostal, fotoCama].every(i => i.naturalWidth)) return;
    arma();
    if (QUIETO) { h.fill(tope); mide(); }
    let aW = innerWidth, aH = innerHeight, tm;
    addEventListener('resize', () => { if (innerWidth === aW && Math.abs(innerHeight - aH) < 130) return; clearTimeout(tm); tm = setTimeout(() => { aW = innerWidth; aH = innerHeight; arma(); sigue(); }, 120); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { antes = performance.now(); sigue(); } }).observe(stage);
  });
})();
