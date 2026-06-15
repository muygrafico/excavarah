(() => {
  // ── TINT ─────────────────────────────────────────────────────────────────
  const TINT = 0.60;
  // ─────────────────────────────────────────────────────────────────────────

  const canvas = document.getElementById('blueprint-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, tick = 0;

  const C  = '#00c8ff';
  const CG = (a) => `rgba(0,200,255,${a * TINT})`;

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  // ── DRAW HELPERS ──────────────────────────────────────────────────────────
  function stroke(alpha, width, blur) {
    ctx.globalAlpha = alpha * TINT;
    ctx.strokeStyle = C;
    ctx.lineWidth   = width || 1;
    ctx.shadowColor = C;
    ctx.shadowBlur  = blur || 5;
  }
  function fill(alpha, blur) {
    ctx.globalAlpha = alpha * TINT;
    ctx.fillStyle   = C;
    ctx.shadowColor = C;
    ctx.shadowBlur  = blur || 5;
  }

  // Two-pass glow path (call after beginPath/moveTo/lineTo)
  function glowPath(path, alpha, width) {
    ctx.save();
    // Halo
    stroke(alpha * 0.28, (width||1) * 4, 18); path(); ctx.stroke();
    // Core
    stroke(alpha, width||1, 5);               path(); ctx.stroke();
    ctx.restore();
  }

  function line(x1, y1, x2, y2, alpha, width) {
    glowPath(() => { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); }, alpha, width);
  }

  function rect(x, y, w, h, alpha, width) {
    glowPath(() => { ctx.beginPath(); ctx.rect(x, y, w, h); }, alpha, width);
  }

  function circle(cx, cy, r, alpha, width) {
    glowPath(() => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); }, alpha, width);
  }

  function arc(cx, cy, r, a0, a1, alpha, width) {
    glowPath(() => { ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); }, alpha, width);
  }

  function text(str, x, y, size, alpha, bright) {
    ctx.save();
    ctx.font         = `${size||8}px 'JetBrains Mono',monospace`;
    ctx.fillStyle    = bright ? '#e8f8ff' : C;
    ctx.shadowColor  = C;
    ctx.shadowBlur   = bright ? 10 : 5;
    ctx.globalAlpha  = alpha * TINT;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // ── GRID ──────────────────────────────────────────────────────────────────
  const GRID = 44;
  function drawGrid() {
    ctx.save();
    ctx.strokeStyle = CG(0.07); ctx.lineWidth = 1; ctx.shadowBlur = 0;
    for (let x = 0; x < W; x += GRID) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += GRID) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    ctx.fillStyle = CG(0.16);
    for (let x = 0; x < W; x += GRID)
      for (let y = 0; y < H; y += GRID) {
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI*2); ctx.fill();
      }
    ctx.restore();
  }

  // ── SCAN LINE ─────────────────────────────────────────────────────────────
  let scanY = 0;
  function drawScan() {
    const g = ctx.createLinearGradient(0, scanY-70, 0, scanY+70);
    g.addColorStop(0,    'rgba(0,200,255,0)');
    g.addColorStop(0.45, CG(0.04));
    g.addColorStop(0.5,  CG(0.09));
    g.addColorStop(0.55, CG(0.04));
    g.addColorStop(1,    'rgba(0,200,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, scanY-70, W, 140);
  }

  // ── RETICLE ───────────────────────────────────────────────────────────────
  let reticleA = 0;
  function drawReticle(cx, cy, r, dir, alpha) {
    circle(cx, cy, r,      alpha * 0.9, 1);
    circle(cx, cy, r*0.58, alpha * 0.4, 0.7);
    ctx.save();
    fill(alpha, 8);
    ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI*2); ctx.fill();
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a   = reticleA*dir + (i/N)*Math.PI*2;
      const big = i % 4 === 0;
      const ri  = r * (big ? 0.70 : 0.84);
      stroke(alpha * (big ? 0.9 : 0.38), big ? 1.5 : 0.8, big ? 7 : 3);
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*ri, cy+Math.sin(a)*ri);
      ctx.lineTo(cx+Math.cos(a)*r,  cy+Math.sin(a)*r);
      ctx.stroke();
    }
    // cross gap
    stroke(alpha * 0.5, 0.8, 4);
    [0, Math.PI/2, Math.PI, Math.PI*1.5].forEach(a => {
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*r*0.22, cy+Math.sin(a)*r*0.22);
      ctx.lineTo(cx+Math.cos(a)*r*0.48, cy+Math.sin(a)*r*0.48);
      ctx.stroke();
    });
    ctx.restore();
  }

  // ── CALLOUT LINE (leader from annotation to scene centre) ─────────────────
  function callout(x1, y1, x2, y2, label, alpha) {
    ctx.save();
    // Dashed leader
    stroke(alpha * 0.55, 0.8, 5);
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    ctx.setLineDash([]);
    // End dot
    fill(alpha * 0.8, 6);
    ctx.beginPath(); ctx.arc(x2, y2, 2.5, 0, Math.PI*2); ctx.fill();
    // Origin diamond
    ctx.save();
    ctx.translate(x1, y1); ctx.rotate(Math.PI/4);
    rect(-3, -3, 6, 6, alpha * 0.7, 1);
    ctx.restore();
    if (label) text(label, x1+8, y1-6, 7.5, alpha * 0.85);
    ctx.restore();
  }

  // ── HUD PANEL ─────────────────────────────────────────────────────────────
  function panel(x, y, w, h, title, lines, alpha) {
    ctx.save();
    // Fill
    ctx.globalAlpha = alpha * TINT * 0.1;
    ctx.fillStyle   = '#003344';
    ctx.fillRect(x, y, w, h);
    // Header fill
    ctx.globalAlpha = alpha * TINT * 0.18;
    ctx.fillRect(x, y, w, 18);
    ctx.restore();
    rect(x, y, w, h, alpha * 0.55, 1);
    line(x, y+18, x+w, y+18, alpha * 0.4, 0.5);
    text(title, x+7, y+13, 7.5, alpha * 0.95, true);
    lines.forEach((l, i) => text(l, x+7, y+30+i*14, 7.5, alpha * 0.7));
  }

  // ── ORTHOGRAPHIC SIDE VIEW (excavator left profile) ───────────────────────
  // Drawn in bottom-left corner, scales to fit
  function sideView(ox, oy, sc, alpha) {
    ctx.save();
    // Undercarriage
    rect(ox,       oy+60*sc, 160*sc, 18*sc, alpha*0.7, 1);
    circle(ox+18*sc,  oy+70*sc, 14*sc, alpha*0.5, 0.8); // sprocket
    circle(ox+142*sc, oy+70*sc, 14*sc, alpha*0.5, 0.8);
    [40,65,90,115].forEach(x => circle(ox+x*sc, oy+74*sc, 8*sc, alpha*0.35, 0.6));

    // Body
    rect(ox+20*sc, oy+20*sc, 120*sc, 42*sc, alpha*0.8, 1);
    // Cab
    rect(ox+20*sc, oy+0,     55*sc,  22*sc, alpha*0.8, 1);
    // Counterweight
    rect(ox+125*sc,oy+25*sc, 20*sc,  32*sc, alpha*0.6, 0.8);
    // Exhaust
    line(ox+55*sc, oy+0, ox+55*sc, oy-22*sc, alpha*0.6, 1);

    // Boom (kinked)
    const bx=ox+55*sc, by=oy+18*sc;
    line(bx, by, bx+45*sc, by-55*sc, alpha*0.9, 1.5);  // lower
    line(bx+45*sc, by-55*sc, bx+80*sc, by-90*sc, alpha*0.9, 1.2); // upper
    // Stick
    line(bx+80*sc, by-90*sc, bx+90*sc, by-30*sc, alpha*0.85, 1.2);
    // Bucket arc
    arc(bx+90*sc, by-30*sc, 18*sc, 0.3, Math.PI*0.85, alpha*0.8, 1.2);

    text('VISTA LATERAL  1:50', ox, oy+90*sc, 7.5, alpha*0.7, true);
    ctx.restore();
  }

  // ── FRONT VIEW (simplified) ───────────────────────────────────────────────
  function frontView(ox, oy, sc, alpha) {
    ctx.save();
    // Tracks (two rectangles)
    rect(ox,         oy+50*sc, 22*sc, 30*sc, alpha*0.6, 0.8);
    rect(ox+78*sc,   oy+50*sc, 22*sc, 30*sc, alpha*0.6, 0.8);
    // Body
    rect(ox+15*sc,   oy+20*sc, 70*sc, 32*sc, alpha*0.75, 1);
    // Cab
    rect(ox+20*sc,   oy+2*sc,  40*sc, 20*sc, alpha*0.75, 1);
    // Centre line
    ctx.save();
    stroke(alpha*0.3, 0.6, 3);
    ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(ox+50*sc, oy); ctx.lineTo(ox+50*sc, oy+82*sc); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Sym arrows
    line(ox+25*sc, oy+88*sc, ox+50*sc, oy+88*sc, alpha*0.5, 0.8);
    line(ox+75*sc, oy+88*sc, ox+50*sc, oy+88*sc, alpha*0.5, 0.8);
    text('7.30m', ox+32*sc, oy+97*sc, 7, alpha*0.65);
    text('VISTA FRONTAL', ox, oy+105*sc, 7.5, alpha*0.7, true);
    ctx.restore();
  }

  // ── TOP VIEW (plan, simplified) ───────────────────────────────────────────
  function topView(ox, oy, sc, alpha) {
    ctx.save();
    // Track outlines
    rect(ox+0,      oy+10*sc, 120*sc, 22*sc, alpha*0.55, 0.8);
    rect(ox+0,      oy+68*sc, 120*sc, 22*sc, alpha*0.55, 0.8);
    // Rotating body (ellipse approx via rect)
    rect(ox+10*sc,  oy+25*sc, 100*sc, 50*sc, alpha*0.75, 1);
    // Cab bump
    rect(ox+10*sc,  oy+30*sc, 30*sc,  40*sc, alpha*0.65, 0.8);
    // Boom line (plan projection)
    line(ox+60*sc, oy+40*sc, ox+130*sc, oy+30*sc, alpha*0.85, 1.5);
    // Stick
    line(ox+130*sc, oy+30*sc, ox+150*sc, oy+50*sc, alpha*0.8, 1.2);
    text('PLANTA  1:50', ox, oy+100*sc, 7.5, alpha*0.7, true);
    ctx.restore();
  }

  // ── ROAD SECTION ─────────────────────────────────────────────────────────
  function roadSection(ox, oy, alpha) {
    const lyr = [
      { h:11, label:'CARPETA ASFALTICA 50mm',  bright:true  },
      { h:16, label:'BASE GRANULAR 150mm',      bright:false },
      { h:22, label:'SUBBASE 200mm',            bright:false },
      { h:26, label:'SUBRASANTE',               bright:false },
    ];
    const w = 190; let cy = oy;
    lyr.forEach(l => {
      rect(ox, cy, w, l.h, alpha*(l.bright?0.75:0.45), 1);
      text(l.label, ox+5, cy+l.h-3, 7, alpha*0.8, l.bright);
      cy += l.h;
    });
    // Crown
    ctx.save();
    stroke(alpha*0.55, 1, 5);
    ctx.beginPath(); ctx.moveTo(ox,0+oy); ctx.lineTo(ox+w/2, oy-9); ctx.lineTo(ox+w, oy); ctx.stroke();
    ctx.restore();
    text('SECCION TIPICA', ox, oy-14, 7.5, alpha*0.75, true);
  }

  // ── CIRCUIT TRACES ────────────────────────────────────────────────────────
  function trace(x1, y1, x2, y2, alpha) {
    const mx = x1 + (x2-x1)*0.55;
    ctx.save();
    stroke(alpha*0.4, 0.8, 5);
    ctx.beginPath();
    ctx.moveTo(x1,y1); ctx.lineTo(mx,y1); ctx.lineTo(mx,y2); ctx.lineTo(x2,y2);
    ctx.stroke();
    fill(alpha*0.7, 5);
    [[mx,y1],[mx,y2]].forEach(([px,py]) => { ctx.beginPath(); ctx.arc(px,py,2,0,Math.PI*2); ctx.fill(); });
    ctx.restore();
  }

  // ── DIM LINE ──────────────────────────────────────────────────────────────
  function dimLine(x1,y1,x2,y2,label,alpha) {
    ctx.save();
    stroke(alpha*0.45, 0.7, 4);
    ctx.setLineDash([5,5]);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    ctx.setLineDash([]);
    fill(alpha*0.6,4);
    [[x1,y1],[x2,y2]].forEach(([px,py])=>{ ctx.beginPath(); ctx.arc(px,py,2,0,Math.PI*2); ctx.fill(); });
    text(label,(x1+x2)/2+4,(y1+y2)/2-4,7.5,alpha*0.75);
    ctx.restore();
  }

  // ── MAIN LOOP ─────────────────────────────────────────────────────────────
  function loop() {
    ctx.clearRect(0,0,W,H);
    drawGrid();

    scanY = (scanY + 0.75) % H;
    drawScan();

    reticleA += 0.009;

    // ── Reticles (anchored to corners)
    drawReticle(54,      H-54,    40, 1,  0.52);
    drawReticle(W-54,    54,      30, -1, 0.42);
    drawReticle(W/2,     H-36,    18, 1,  0.25);

    // ── Circuit traces (edges of screen, leading inward)
    trace(22, H*0.30, 80,  H*0.48, 0.35);
    trace(22, H*0.62, 75,  H*0.75, 0.30);
    trace(W-22, H*0.28, W-80, H*0.45, 0.30);
    trace(W-22, H*0.68, W-75, H*0.80, 0.28);

    // ── Orthographic views — positioned in margins, callouts to scene centre
    const CX = W/2, CY = H/2; // rough 3D scene centre on screen

    // Side view — bottom left
    if (W > 700) {
      const svX = 28, svY = H - 220, svSc = 0.95;
      const svAlpha = 0.55 + 0.06*Math.sin(tick*0.017);
      sideView(svX, svY, svSc, svAlpha);
      rect(svX-8, svY-24, 175, 210, svAlpha*0.35, 0.6);
      callout(svX+75, svY-10, CX*0.55, CY*0.85, 'BOOM L=4.2m', svAlpha*0.55);
    }

    // Front view — top right
    if (W > 800) {
      const fvX = W-175, fvY = 85, fvSc = 0.9;
      const fvAlpha = 0.5 + 0.05*Math.sin(tick*0.02 + 1);
      frontView(fvX, fvY, fvSc, fvAlpha);
      rect(fvX-8, fvY-18, 118, 130, fvAlpha*0.3, 0.6);
      callout(fvX+55, fvY+115, CX*1.1, CY*0.7, 'PISTA 2.7m', fvAlpha*0.5);
    }

    // Top / plan view — bottom right
    if (W > 900) {
      const tvX = W-200, tvY = H-170, tvSc = 0.72;
      const tvAlpha = 0.45 + 0.05*Math.sin(tick*0.019 + 2);
      topView(tvX, tvY, tvSc, tvAlpha);
      rect(tvX-8, tvY-18, 135, 142, tvAlpha*0.3, 0.6);
      callout(tvX+50, tvY-4, CX*1.05, CY*1.1, 'RADIO GIRO 5.5m', tvAlpha*0.48);
    }

    // Road cross-section — top left
    const rsX = 28, rsY = 95;
    roadSection(rsX, rsY, 0.5 + 0.06*Math.sin(tick*0.016));
    dimLine(rsX-10, rsY, rsX-10, rsY+75, '75mm', 0.5);

    // ── Central HUD data panel
    panel(
      W/2 - 110, H - 80, 220, 60,
      'ESTADO OPERACION',
      ['CICLO: ' + String(Math.floor((tick % 714)/7.14)).padStart(3,'0') + '%   VEL: 12 km/h',
       'CARGA: 8.4 T    PROF: 3.20m'],
      0.55 + 0.08*Math.sin(tick*0.04)
    );

    // ── Top-left project spec panel (delayed entry)
    if (tick > 90) {
      const pAlpha = Math.min(0.6, (tick-90)/60 * 0.6);
      panel(28, H*0.25, 195, 116, 'DATOS DEL PROYECTO', [
        'NORMA: INVIAS 2022',
        'VEL DISENO: 60 km/h',
        'TRAFICO: NT-2',
        'VIDA UTIL: 20 anos',
        'CBR: 8.5%',
      ], pAlpha);
    }

    // ── Status top-right
    const blink = Math.sin(tick*0.06) > 0;
    text('SISTEMA ACTIVO', W-148, 30, 8, blink ? 0.85 : 0.55, blink);
    text('EXCAVAR INGENIERIA', W-165, 44, 7.5, 0.45);
    text(`T:${String(tick).padStart(6,'0')}`, W-100, 58, 7, 0.28);

    tick++;
    requestAnimationFrame(loop);
  }

  loop();
})();
