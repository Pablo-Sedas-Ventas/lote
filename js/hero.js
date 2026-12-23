/* La canasta llena el lote: cada grano cae en su lugar dentro de las letras L-O-T-E.
   100 kg = lote completo. El cliente puede mover la canasta con el mouse o el dedo. */
(() => {
  const cv = $('#tolva'), ctx = cv.getContext('2d'), stage = cv.parentElement;
  const selloEl = $('#selloHero'), kgEl = $('#kg'), tierEl = $('#kgTier'), otra = $('#otroLote'), pista = $('#pista'), hero = $('#inicio');
  const FUENTE = 'Arimo, Arial, sans-serif', DURA = 8, NG = 23, foto = s => { const i = new Image(); i.src = s; return i; }, lista = i => i.complete || new Promise(r => { i.onload = i.onerror = r; }), fotoGranos = foto('assets/granos.webp'), fotoCanasta = foto('assets/canasta.webp');
  let W, H, dpr, fs, x0, base, anchoL, b, M, L, C, cols, cw, total, puestos = 0, vuelan = [], caen = [];
  let estado = 'llena', num = 24, bx, tx, by, tilt = 0, usuario = false, t0 = 0, antes = 0, visible = true, raf = 0, sucio = true, debe = 0;
  let granos = [], canasta, bw, bh, lineas = [], techo;
  const letras = (x, m) => lineas.forEach(l => x[m](l.t, l.x, l.y));
  const capa = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; };

  // granos y canasta son fotos reales recortadas: se preparan una vez al tamaño en que se ven
  function pintaGrano(n) {
    const s = b * 1.5, [c, x] = capa(s, s), w = b * 1.24, h = w * 100 / 132;
    x.imageSmoothingQuality = 'high'; x.drawImage(fotoGranos, n % 6 * 132, (n / 6 | 0) * 100, 132, 100, (s - w) / 2, (s - h) / 2, w, h); return c;
  }
  function pintaCanasta() {
    const w = bw * 1.033, h = w * fotoCanasta.naturalHeight / fotoCanasta.naturalWidth, [c, x] = capa(w, h);
    x.imageSmoothingQuality = 'high'; x.drawImage(fotoCanasta, 0, 0, w, h); return { c, w, h, cy: h * .655 };
  }
  function arma() {
    const frac = total ? (puestos + vuelan.length) / total : 0;
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    const cel = W < 700;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `700 100px ${FUENTE}`;
    const em = t => ctx.measureText(t).width / 100, aire = cel ? 104 : Math.min(190, H * .36);
    // en teléfono las letras van en dos renglones (LO / TE) si así salen más grandes
    const f1 = Math.min((W - (cel ? 40 : 160)) / em('LOTE'), (H - aire) / .73), f2 = Math.min((W - 56) / em('LO'), (H - aire) / 1.55), dos = W < 900 && f2 > f1 * 1.15;
    fs = dos ? f2 : f1; anchoL = fs * em(dos ? 'LO' : 'LOTE'); x0 = (W - anchoL) / 2; base = H - fs * .02;
    lineas = dos ? [{ t: 'LO', x: x0, y: base - fs * .8 }, { t: 'TE', x: x0 + (anchoL - fs * em('TE')) / 2, y: base }] : [{ t: 'LOTE', x: x0, y: base }];
    techo = lineas[0].y - fs * .73;
    b = Math.max(10, fs * .073); bw = Math.min(196, Math.max(112, fs * .46)); if (dos && cel) bw = 116; bh = bw * .56; by = Math.max(bw * .74, techo * .52);
    if (bx === undefined) bx = tx = x0 + fs * .1;
    hero.style.setProperty('--ancho', anchoL - fs * .125 + 'px');
    selloEl.style.left = Math.min(W - fs * .5 - 6, x0 + anchoL - fs * .27) + 'px'; selloEl.style.top = (techo - fs * .25 + (dos ? fs * .56 : 0)) + 'px'; selloEl.style.width = fs * .5 + 'px';

    let mx_, lx, cx; [M, mx_] = capa(W, H); mx_.font = `700 ${fs}px ${FUENTE}`; letras(mx_, 'fillText');
    [L, lx] = capa(W, H); L.x = lx; [C, cx] = capa(W, H); C.x = cx;
    granos = Array.from({ length: NG }, (_, n) => pintaGrano(n));
    canasta = pintaCanasta();
    const px = mx_.getImageData(0, 0, M.width, M.height).data, dentro = (x, y) => px[((Math.round(y * dpr) * M.width + Math.round(x * dpr)) * 4) + 3] > 100;
    const sx = b * .78, sy = b * .56; cw = sx; cols = []; total = 0; let r = 0;
    for (let y = base; y > techo - fs * .03; y -= sy, r++) for (let i = 0; i * sx < anchoL + sx; i++) {
      const x = x0 + i * sx + (r % 2 ? sx / 2 : 0) + (Math.random() - .5) * b * .16, yy = y + (Math.random() - .5) * b * .14, e = b * .38;
      if (dentro(x, yy) || dentro(x - e, yy) || dentro(x + e, yy) || dentro(x, yy - e) || dentro(x, yy + e)) { (cols[i] ||= { x: x0 + i * sx, s: [], p: 0 }).s.push({ x, y: yy, a: Math.random() * 6.28, g: Math.random() * NG | 0 }); total++; }
    }
    cols = cols.filter(Boolean); vuelan = []; caen = []; puestos = 0;
    // al cambiar de tamaño se conserva lo que ya estaba lleno
    const meta = Math.round(total * frac); while (puestos < meta) { const c = cols.filter(c => c.p < c.s.length).reduce((m, c) => c.s[c.p].y > m.s[m.p].y ? c : m); asienta(c.s[c.p++]); }
    sucio = true; marca();
  }
  function asienta(s) {
    const x = L.x, z = b * 1.5; x.save(); x.translate(s.x, s.y); x.fillStyle = 'rgba(32,16,6,.85)'; x.beginPath(); x.arc(0, 0, b * .5, 0, 7); x.fill();
    x.rotate(s.a); x.drawImage(granos[s.g], -z / 2, -z / 2, z, z); x.restore(); puestos++; sucio = true;
  }
  function marca() {
    const kg = Math.round(puestos / total * 100); kgEl.textContent = kg; hero.style.setProperty('--lleno', puestos / total);
    const pk = precioKg('negocio', Math.max(1, kg));
    tierEl.textContent = kg < 1 || !pk ? 'Se está llenando tu lote' : `${kg >= 100 ? 'Lote completo' : 'Tu precio baja'}: ${mx(pk)} por kilo`;
  }
  function suelta(lx, ly) {
    let mejor = null;
    for (let i = 0; i < 6; i++) { const c = cols[Math.round((lx + (Math.random() + Math.random() - 1) * fs * .3 - x0) / cw)]; if (c && c.p < c.s.length && (!mejor || c.s[c.p].y > mejor.s[mejor.p].y)) mejor = c; }
    if (!mejor) for (const c of cols) if (c.p < c.s.length && (!mejor || Math.abs(c.x - lx) < Math.abs(mejor.x - lx))) mejor = c;
    if (!mejor) return false;
    const s = mejor.s[mejor.p++], g = fs * 5.5, T = Math.sqrt(2 * Math.max(20, s.y - ly) / g);
    vuelan.push({ s, x: lx, y: ly, vx: (s.x - lx) / T, g, T, t: 0, a: Math.random() * 6, va: (Math.random() - .5) * 14 }); return true;
  }
  function cuadro(t) {
    raf = 0; const dt = Math.min(.04, (t - antes) / 1000 || .016); antes = t; t0 += dt;
    const llenando = estado === 'llena', faltan = llenando && cols.some(c => c.p < c.s.length);
    if (llenando && !usuario) { const p = Math.min(1, t0 / DURA), v = Math.abs(((p * 3 + 0) % 2) - 1); tx = x0 + anchoL * (.03 + .8 * (1 - v)); }
    if (!llenando) tx = usuario ? tx : W < 700 ? bw * .62 : x0 + bw * .45;
    bx += (tx - bx) * Math.min(1, dt * 7);
    tilt += ((faltan ? 1.12 : 0) - tilt) * Math.min(1, dt * 6);
    const lx = bx + Math.cos(tilt) * bw * .46 + Math.sin(tilt) * bh * .5, ly = by + Math.sin(tilt) * bw * .46 - Math.cos(tilt) * bh * .5;
    if (faltan && tilt > .75) { debe += total / DURA * 1.12 * dt; while (debe > 1) { debe--; if (!suelta(lx + (Math.random() - .5) * b, ly + (Math.random() - .5) * b)) break; } }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = `700 ${fs}px ${FUENTE}`; ctx.fillStyle = 'rgba(251,247,239,.42)'; letras(ctx, 'fillText');
    vuelan = vuelan.filter(f => { f.t += dt; if (f.t >= f.T) { asienta(f.s); return false; } return true; });
    if (sucio) { const x = C.x; x.clearRect(0, 0, W, H); x.drawImage(L, 0, 0, W, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(M, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; sucio = false; marca(); }
    ctx.drawImage(C, 0, 0, W, H);
    ctx.lineWidth = Math.max(1.5, fs * .008); ctx.strokeStyle = '#3c4a2e'; letras(ctx, 'strokeText');
    const z = b * 1.5;
    for (const f of vuelan) { ctx.save(); ctx.translate(f.x + f.vx * f.t, f.y + f.g * f.t * f.t / 2); ctx.rotate(f.a + f.va * f.t); ctx.drawImage(granos[f.s.g], -z / 2, -z / 2, z, z); ctx.restore(); }
    caen = caen.filter(f => { f.t += dt; const e = Math.max(0, f.t - f.d); f.yy = f.y + fs * 3 * e * e; if (f.yy > H + b) return false; ctx.save(); ctx.translate(f.x + f.vx * e, f.yy); ctx.rotate(f.a + e * f.va); ctx.drawImage(granos[f.g], -z / 2, -z / 2, z, z); ctx.restore(); return true; });
    ctx.save(); ctx.translate(bx, by + (llenando ? Math.sin(t0 * 5) * 2 : 0)); ctx.rotate(tilt); ctx.drawImage(canasta.c, -canasta.w / 2, -canasta.cy, canasta.w, canasta.h); ctx.restore();
    if (llenando && !faltan && !vuelan.length) { estado = 'lleno'; usuario = false; hero.classList.add('completo'); otra.hidden = false; pista.classList.add('fuera'); }
    if (estado === 'vacia' && !caen.length) { estado = 'llena'; t0 = 0; usuario = false; }
    const quieto = estado === 'lleno' && Math.abs(tx - bx) < .4 && Math.abs(tilt) < .004;
    if (visible && !quieto) sigue();
  }
  const sigue = () => { if (!raf) { raf = requestAnimationFrame(cuadro); } };
  function vacia() {
    if (estado !== 'lleno') return;
    caen = []; cols.forEach(c => { c.p = 0; c.s.forEach(s => caen.push({ x: s.x, y: s.y, a: s.a, g: s.g, t: 0, d: (base - s.y) / (base - techo) * .28 + Math.random() * .1, vx: (Math.random() - .5) * 60, va: (Math.random() - .5) * 8 })); });
    L.x.clearRect(0, 0, W, H); puestos = 0; sucio = true; estado = 'vacia'; hero.classList.remove('completo'); otra.hidden = true; pista.classList.remove('fuera');
    num++; $('.num', selloEl).textContent = String(num).padStart(3, '0'); antes = performance.now(); sigue();
  }
  const mueve = e => { if (estado !== 'llena') return; usuario = true; const r = cv.getBoundingClientRect(); tx = Math.max(bw * .3, Math.min(W - bw * .6, e.clientX - r.left - bw * .3)); sigue(); };
  stage.addEventListener('pointermove', mueve); stage.addEventListener('pointerdown', mueve);
  stage.addEventListener('pointerleave', () => { if (estado === 'llena') { usuario = false; } });
  otra.onclick = vacia;

  selloEl.innerHTML = sello('024', 'CHIAPAS');
  Promise.allSettled([document.fonts.load(`700 100px Arimo`), lista(fotoGranos), lista(fotoCanasta)]).then(() => {
    arma();
    if (QUIETO) { cols.forEach(c => { while (c.p < c.s.length) asienta(c.s[c.p++]); }); }
    let aW = innerWidth, aH = innerHeight, tm;
    addEventListener('resize', () => { if (innerWidth === aW && Math.abs(innerHeight - aH) < 130) return; clearTimeout(tm); tm = setTimeout(() => { aW = innerWidth; aH = innerHeight; arma(); sigue(); }, 120); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { antes = performance.now(); sigue(); } }).observe(stage);
  });
})();
