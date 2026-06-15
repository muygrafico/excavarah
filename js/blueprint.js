(() => {
  // ── TINT CONTROL ─────────────────────────────────────────────────────────
  // 0 = invisible, 1 = full. Balance with 3D layer.
  const TINT = 0.55;
  // ─────────────────────────────────────────────────────────────────────────

  const canvas = document.getElementById('blueprint-canvas');
  const ctx = canvas.getContext('2d');

  let W, H;
  const GRID = 48;
  const C   = '#00c8ff';          // primary cyan
  const CG  = 'rgba(0,200,255,';  // cyan with alpha
  const CDG = 'rgba(0,180,220,';  // dimmer cyan

  function t(a) { return a * TINT; }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // ── GLOW DRAW HELPERS ─────────────────────────────────────────────────────
  // Two-pass: outer halo first, then bright core. Mimics bloom.
  function glowLine(x1, y1, x2, y2, alpha, width) {
    const a = t(alpha);
    // Outer glow
    ctx.save();
    ctx.globalAlpha = a * 0.35;
    ctx.strokeStyle = C;
    ctx.lineWidth   = (width || 1) * 4;
    ctx.shadowColor = C;
    ctx.shadowBlur  = 18;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    // Core
    ctx.globalAlpha = a;
    ctx.lineWidth   = width || 1;
    ctx.shadowBlur  = 6;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function glowRect(x, y, w, h, alpha) {
    const a = t(alpha);
    ctx.save();
    ctx.globalAlpha = a * 0.3;
    ctx.strokeStyle = C; ctx.lineWidth = 4; ctx.shadowColor = C; ctx.shadowBlur = 16;
    ctx.strokeRect(x, y, w, h);
    ctx.globalAlpha = a;
    ctx.lineWidth = 1; ctx.shadowBlur = 5;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  function glowCircle(cx, cy, r, alpha, width) {
    const a = t(alpha);
    ctx.save();
    ctx.globalAlpha = a * 0.3;
    ctx.strokeStyle = C; ctx.lineWidth = (width||1)*4; ctx.shadowColor = C; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    ctx.globalAlpha = a;
    ctx.lineWidth = width||1; ctx.shadowBlur = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    ctx.restore();
  }

  function glowText(text, x, y, size, alpha, bright) {
    ctx.save();
    ctx.font = `${size||9}px 'JetBrains Mono',monospace`;
    ctx.fillStyle = bright ? '#ffffff' : C;
    ctx.shadowColor = C; ctx.shadowBlur = bright ? 10 : 5;
    ctx.globalAlpha = t(alpha || 0.7);
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // ── GRID ──────────────────────────────────────────────────────────────────
  function drawGrid() {
    // Major grid lines
    ctx.save();
    ctx.strokeStyle = CDG + t(0.07) + ')';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += GRID) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += GRID) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Intersection dots
    ctx.fillStyle = CG + t(0.14) + ')';
    for (let x = 0; x < W; x += GRID)
      for (let y = 0; y < H; y += GRID) {
        ctx.beginPath(); ctx.arc(x, y, 1.2, 0, Math.PI*2); ctx.fill();
      }
    ctx.restore();
  }

  // ── TARGETING RETICLE ─────────────────────────────────────────────────────
  function drawReticle(cx, cy, r, tickAngle, alpha) {
    const a = t(alpha);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = C; ctx.shadowColor = C; ctx.shadowBlur = 8;

    // Outer ring
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    // Inner ring
    ctx.globalAlpha = a * 0.5;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.6, 0, Math.PI*2); ctx.stroke();
    // Centre dot
    ctx.globalAlpha = a;
    ctx.fillStyle = C;
    ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, Math.PI*2); ctx.fill();

    // Rotating tick marks (16 ticks)
    const TICKS = 16;
    for (let i = 0; i < TICKS; i++) {
      const angle = tickAngle + (i / TICKS) * Math.PI * 2;
      const inner = i % 4 === 0 ? r * 0.72 : r * 0.84;
      ctx.globalAlpha = i % 4 === 0 ? a : a * 0.45;
      ctx.lineWidth   = i % 4 === 0 ? 1.5 : 0.8;
      ctx.shadowBlur  = i % 4 === 0 ? 8 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle)*inner, cy + Math.sin(angle)*inner);
      ctx.lineTo(cx + Math.cos(angle)*r,     cy + Math.sin(angle)*r);
      ctx.stroke();
    }

    // Cross hairs (short)
    ctx.globalAlpha = a * 0.6; ctx.lineWidth = 1; ctx.shadowBlur = 5;
    const gap = r * 0.25, reach = r * 0.5;
    [0, Math.PI/2, Math.PI, Math.PI*1.5].forEach(angle => {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle)*gap,   cy + Math.sin(angle)*gap);
      ctx.lineTo(cx + Math.cos(angle)*reach, cy + Math.sin(angle)*reach);
      ctx.stroke();
    });

    ctx.restore();
  }

  // ── CIRCUIT TRACE ─────────────────────────────────────────────────────────
  // L-shaped traces with corner dots — Iron Man HUD style
  function drawTrace(x1, y1, x2, y2, alpha) {
    const mid = x1 + (x2 - x1) * 0.6;
    ctx.save();
    ctx.globalAlpha = t(alpha);
    ctx.strokeStyle = C; ctx.shadowColor = C; ctx.shadowBlur = 6; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mid, y1);
    ctx.lineTo(mid, y2);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // Corner dots
    ctx.fillStyle = C;
    [{ x: mid, y: y1 }, { x: mid, y: y2 }].forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI*2); ctx.fill();
    });
    ctx.restore();
  }

  // ── DATA PANEL ────────────────────────────────────────────────────────────
  function drawPanel(x, y, w, h, title, lines, alpha) {
    glowRect(x, y, w, h, alpha * 0.6);
    // Header bar
    ctx.save();
    ctx.fillStyle = CG + t(alpha * 0.12) + ')';
    ctx.fillRect(x, y, w, 18);
    ctx.restore();
    glowText(title, x + 7, y + 13, 8, alpha * 0.9, true);
    lines.forEach((line, i) => {
      glowText(line, x + 7, y + 28 + i * 14, 8, alpha * 0.7);
    });
  }

  // ── ROAD CROSS-SECTION ────────────────────────────────────────────────────
  function drawRoadSection(ox, oy, alpha) {
    const layers = [
      { h: 12, label: 'CARPETA ASFALTICA  50mm',  bright: true },
      { h: 18, label: 'BASE GRANULAR  150mm',      bright: false },
      { h: 24, label: 'SUBBASE  250mm',            bright: false },
      { h: 28, label: 'SUBRASANTE',                bright: false },
    ];
    const w = 195;
    let cy = oy;
    layers.forEach(l => {
      glowRect(ox, cy, w, l.h, alpha * (l.bright ? 0.7 : 0.45));
      glowText(l.label, ox + 5, cy + l.h - 4, 7.5, alpha * 0.8, l.bright);
      cy += l.h;
    });
    // Crown angle
    ctx.save();
    ctx.globalAlpha = t(alpha * 0.5);
    ctx.strokeStyle = C; ctx.lineWidth = 1; ctx.shadowColor = C; ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(ox + w/2, oy - 9); ctx.lineTo(ox + w, oy);
    ctx.stroke();
    ctx.restore();
    // Angle label
    glowText('2%', ox + w/2 - 8, oy - 11, 7, alpha * 0.6);
  }

  // ── DIM LINE ──────────────────────────────────────────────────────────────
  function dimLine(x1, y1, x2, y2, label, alpha) {
    ctx.save();
    ctx.globalAlpha = t(alpha * 0.55);
    ctx.strokeStyle = C; ctx.lineWidth = 0.7; ctx.shadowColor = C; ctx.shadowBlur = 4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    // Arrow ends
    [[x1,y1],[x2,y2]].forEach(([ax,ay]) => {
      ctx.beginPath(); ctx.arc(ax, ay, 2, 0, Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha = t(alpha * 0.75);
    ctx.fillStyle = C;
    ctx.font = '8px monospace';
    ctx.shadowBlur = 6;
    ctx.fillText(label, (x1+x2)/2 + 4, (y1+y2)/2 - 4);
    ctx.restore();
  }

  // ── SCAN LINE ─────────────────────────────────────────────────────────────
  let scanY = 0;
  function drawScanLine() {
    const grad = ctx.createLinearGradient(0, scanY - 60, 0, scanY + 60);
    grad.addColorStop(0,   'rgba(0,200,255,0)');
    grad.addColorStop(0.45,'rgba(0,200,255,' + t(0.03) + ')');
    grad.addColorStop(0.5, 'rgba(0,200,255,' + t(0.07) + ')');
    grad.addColorStop(0.55,'rgba(0,200,255,' + t(0.03) + ')');
    grad.addColorStop(1,   'rgba(0,200,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, scanY - 60, W, 120);
  }

  // ── 2D MACHINE DRAWINGS ───────────────────────────────────────────────────
  const machines = [
    {
      label: 'COMPACTADORA VIBRATORIO', w: 320, h: 190,
      strokes: [
        [[20,100],[20,160],[100,160],[100,100],[20,100]],[[60,100],[60,80],[90,80],[90,100]],
        [[200,100],[200,160],[280,160],[280,100],[200,100]],
        [[100,130],[200,130]],[[100,110],[200,110]],
        [[120,80],[120,110],[180,110],[180,80],[120,80]],[[120,80],[130,60],[170,60],[180,80]],
        [[128,68],[128,80],[172,80],[172,68],[128,68]],[[140,75],[160,75]],
        [[175,62],[175,45],[180,45]],[[60,100],[60,160]],[[240,100],[240,160]],
      ]
    },
    {
      label: 'CAMION VOLQUETE 20T', w: 360, h: 200,
      strokes: [
        [[20,100],[20,160],[130,160],[130,100]],[[20,100],[20,80],[90,80],[130,100]],
        [[20,80],[30,65],[85,65],[90,80]],[[28,70],[28,82],[88,82],[88,70],[28,70]],
        [[130,90],[130,155],[320,155],[320,90]],[[130,90],[320,90]],
        [[130,150],[130,90]],[[225,150],[225,90]],[[180,155],[190,110],[200,110],[200,155]],
        [[45,160],[45,185],[90,185],[90,160]],[[67,160],[67,185]],[[45,172],[90,172]],
        [[190,160],[190,185],[240,185],[240,160]],[[260,160],[260,185],[310,185],[310,160]],
        [[80,65],[80,45],[85,45]],
        [[160,90],[160,155]],[[200,90],[200,155]],[[240,90],[240,155]],[[280,90],[280,155]],
        [[60,100],[60,155]],[[60,128],[20,128]],
      ]
    },
    {
      label: 'FINISHER DE ASFALTO', w: 380, h: 200,
      strokes: [
        [[40,100],[40,150],[300,150],[300,100],[40,100]],
        [[40,100],[10,80],[10,140],[40,140]],[[10,80],[40,100]],
        [[300,105],[350,105],[350,145],[300,145]],
        [[40,150],[40,170],[160,170],[160,150]],[[180,150],[180,170],[300,170],[300,150]],
        [[180,80],[180,100],[260,100],[260,80],[180,80]],[[180,80],[190,65],[250,65],[260,80]],
        [[40,125],[300,125]],[[305,110],[345,110]],[[305,120],[345,120]],
        [[255,67],[255,50],[260,50]],
      ]
    },
    {
      label: 'MOTONIVELADORA', w: 420, h: 170,
      strokes: [
        [[20,100],[20,140],[180,140],[180,100]],[[180,115],[360,115],[360,100],[180,100]],
        [[30,80],[30,100],[130,100],[130,80],[30,80]],[[30,80],[40,65],[120,65],[130,80]],
        [[38,70],[38,80],[122,80],[122,70],[38,70]],
        [[140,120],[280,130],[280,145],[140,135],[140,120]],
        [[340,100],[340,140],[380,140],[380,100]],[[360,100],[360,140]],
        [[20,140],[20,160],[70,160],[70,140]],[[90,140],[90,160],[140,160],[140,140]],
        [[100,100],[140,120]],[[160,100],[160,130]],[[118,65],[118,48],[123,48]],
      ]
    },
  ];

  const readouts = [
    'CBR: 8.5%  DENSIDAD: 2.1 t/m3',
    'PENDIENTE: 3.2%  RADIO: 85m',
    'COMPACTACION: 98% PROCTOR',
    'TEMP MEZCLA: 145C  ESPESOR: 5cm',
    'PROGRESIVA: 0+000 AL 0+500',
    'ANCHO VIA: 7.30m  BOMBEO: 2%',
  ];

  const SLOTS = 2;
  const slots = Array.from({ length: SLOTS }, () => newSlot());

  function newSlot() {
    const mIdx = Math.floor(Math.random() * machines.length);
    const m = machines[mIdx];
    const scale = 0.65 + Math.random() * 0.45;
    const margin = 80;
    return {
      mIdx, scale,
      x: margin + Math.random() * Math.max(60, W - m.w*scale - margin*2),
      y: 80  + Math.random() * Math.max(60, H - m.h*scale - 200),
      progress: 0, phase: 'draw', alpha: 0,
      readout: readouts[Math.floor(Math.random() * readouts.length)],
    };
  }

  function totalPts(m) { return m.strokes.reduce((s,st)=>s+st.length,0); }

  function drawMachine(slot) {
    const m = machines[slot.mIdx];
    const { x, y, scale, progress, alpha } = slot;
    const total = totalPts(m);
    const drawn = Math.floor(progress * total);
    const a = t(alpha);

    ctx.save();
    ctx.shadowColor = C; ctx.strokeStyle = C;

    let count = 0;
    for (const stroke of m.strokes) {
      if (count >= drawn) break;
      const pts = stroke.map(([px,py]) => [x + px*scale, y + py*scale]);
      const avail = Math.min(stroke.length, drawn - count);
      // Outer glow pass
      ctx.globalAlpha = a * 0.28; ctx.lineWidth = 3.5; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i=1;i<avail;i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      // Core pass
      ctx.globalAlpha = a; ctx.lineWidth = 1.2; ctx.shadowBlur = 5;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i=1;i<avail;i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      count += stroke.length;
    }

    if (progress > 0.65) {
      const la = Math.min(1, (progress - 0.65) / 0.2);
      ctx.shadowBlur = 8; ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = t(alpha * la * 0.95);
      ctx.font = 'bold 10px monospace';
      ctx.fillText(m.label, x, y - 10);
      ctx.fillStyle = C; ctx.font = '8px monospace';
      ctx.globalAlpha = t(alpha * la * 0.75);
      ctx.fillText(slot.readout, x, y - 22);
    }

    ctx.restore();
  }

  // ── STATE ─────────────────────────────────────────────────────────────────
  let tick = 0;
  let reticleAngle = 0;

  // Corner panel
  const PANEL_W = 220, PANEL_H = 105;
  const panelX = () => W - PANEL_W - 20;
  const panelY = () => H - PANEL_H - 100;

  // Circuit traces (static layout, recomputed on resize)
  let traces = [];
  function buildTraces() {
    traces = [
      { x1: 20,  y1: H*0.35, x2: 90,  y2: H*0.55 },
      { x1: 20,  y1: H*0.60, x2: 75,  y2: H*0.75 },
      { x1: W-20,y1: H*0.25, x2: W-85, y2: H*0.42 },
      { x1: W-20,y1: H*0.65, x2: W-80, y2: H*0.78 },
    ];
  }
  buildTraces();
  window.addEventListener('resize', buildTraces);

  // ── MAIN LOOP ─────────────────────────────────────────────────────────────
  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();

    // Scan line
    scanY = (scanY + 0.7) % H;
    drawScanLine();

    // Circuit traces
    traces.forEach(tr => drawTrace(tr.x1, tr.y1, tr.x2, tr.y2, 0.3));

    // Corner reticle
    reticleAngle += 0.008;
    drawReticle(52, H - 52, 38, reticleAngle, 0.5);
    drawReticle(W - 52, 52, 28, -reticleAngle * 1.3, 0.4);

    // 2D machines
    for (let i = 0; i < SLOTS; i++) {
      const s = slots[i];
      if (s.phase === 'draw') {
        s.alpha = Math.min(1, s.alpha + 0.018);
        s.progress = Math.min(1, s.progress + 0.0035);
        if (s.progress >= 1) { s.phase = 'hold'; s.holdTimer = 0; }
      } else if (s.phase === 'hold') {
        s.holdTimer++;
        if (s.holdTimer > 200) s.phase = 'fade';
      } else {
        s.alpha = Math.max(0, s.alpha - 0.012);
        if (s.alpha <= 0) slots[i] = newSlot();
      }
      drawMachine(s);
    }

    // Road cross-section panel
    const px = panelX(), py = panelY();
    drawRoadSection(px, py - 90, 0.5 + 0.08 * Math.sin(tick * 0.018));
    glowRect(px - 12, py - 108, PANEL_W + 14, 118, 0.25);
    glowText('SECCION TRANSVERSAL TIPICA', px - 6, py - 113, 7.5, 0.55, true);

    // Dim lines on cross section
    dimLine(px - 12, py - 108, px - 12, py + 10, '82mm', 0.6);

    // Floating spec panel top-left
    if (tick > 60) {
      drawPanel(20, 60, 185, 102, 'DATOS DE PROYECTO', [
        'NORMA: INVIAS 2022',
        'VELOCIDAD: 60 km/h',
        'TRAFICO: NT2',
        'VIDA UTIL: 20 anos',
        'CBR DISENHO: 8.5%',
      ], 0.5 + 0.06 * Math.sin(tick * 0.022));
    }

    // Small floating coords
    if (tick % 90 === 0) {
      const rx = 120 + Math.random() * (W - 300);
      const ry = 60  + Math.random() * (H - 160);
      glowText(`${(rx/10).toFixed(1)}, ${(ry/10).toFixed(1)}`, rx, ry, 8, 0.22);
    }

    // Top-right status
    glowText('SISTEMA ACTIVO', W - 140, 30, 8, 0.45 + 0.12*Math.sin(tick*0.05), true);
    glowText(`FRAME ${String(tick).padStart(5,'0')}`, W - 140, 44, 7, 0.3);

    tick++;
    requestAnimationFrame(loop);
  }

  loop();
})();
