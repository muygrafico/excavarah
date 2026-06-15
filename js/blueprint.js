(() => {
  // ── TINT ─────────────────────────────────────────────────────────────────
  const TINT      = 0.50;
  const GRID_TINT = 0.35;
  // ─────────────────────────────────────────────────────────────────────────

  const canvas = document.getElementById('blueprint-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, tick = 0;

  const C  = '#00c8ff';
  const CG = (a) => `rgba(0,200,255,${a * TINT})`;

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  window.addEventListener('resize', resize);
  resize();

  // ── GRID ──────────────────────────────────────────────────────────────────
  const GRID = 44;
  function drawGrid() {
    ctx.save();
    ctx.strokeStyle = `rgba(0,200,255,${GRID_TINT * 0.07})`; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += GRID) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y = 0; y < H; y += GRID) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    ctx.fillStyle = `rgba(0,200,255,${GRID_TINT * 0.20})`;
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
    g.addColorStop(0.45, CG(0.035));
    g.addColorStop(0.5,  CG(0.075));
    g.addColorStop(0.55, CG(0.035));
    g.addColorStop(1,    'rgba(0,200,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, scanY-70, W, 140);
  }

  // ── TEXT HELPERS ──────────────────────────────────────────────────────────
  const GLITCH_CHARS = '!@#$%&?<>[]{}|\\^~';
  function glitch(str, intensity) {
    if (intensity <= 0) return str;
    return str.split('').map(c =>
      c !== ' ' && Math.random() < intensity
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : c
    ).join('');
  }

  function txt(str, x, y, size, alpha, bright) {
    ctx.save();
    ctx.font        = `${size||8}px 'JetBrains Mono',monospace`;
    ctx.fillStyle   = bright ? '#e8f8ff' : C;
    ctx.shadowColor = C;
    ctx.shadowBlur  = bright ? 10 : 5;
    ctx.globalAlpha = alpha * TINT;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // ── TYPEWRITER STATE ──────────────────────────────────────────────────────
  // Each label can be in 'typing' | 'hold' | 'erasing' phase
  class Typewriter {
    constructor(str, speed = 2, holdFrames = 240, eraseSpeed = 3) {
      this.full       = str;
      this.speed      = speed;      // chars per N frames
      this.holdFrames = holdFrames;
      this.eraseSpeed = eraseSpeed;
      this.pos        = 0;
      this.phase      = 'typing';
      this.timer      = 0;
      this.cursor     = true;
    }
    update() {
      this.timer++;
      if (this.phase === 'typing') {
        if (this.timer % this.speed === 0) this.pos = Math.min(this.pos + 1, this.full.length);
        if (this.pos >= this.full.length) { this.phase = 'hold'; this.timer = 0; }
      } else if (this.phase === 'hold') {
        if (this.timer >= this.holdFrames) { this.phase = 'erasing'; this.timer = 0; }
      } else {
        if (this.timer % this.eraseSpeed === 0) this.pos = Math.max(this.pos - 1, 0);
        if (this.pos <= 0) { this.phase = 'typing'; this.timer = 0; }
      }
      this.cursor = this.phase !== 'hold' || Math.sin(this.timer * 0.15) > 0;
    }
    get display() {
      const s = this.full.slice(0, this.pos);
      return s + (this.cursor && this.phase !== 'hold' ? '_' : '');
    }
  }

  // ── LIVE NUMBER STREAMS ───────────────────────────────────────────────────
  // Smoothly animated sensor readouts
  class LiveVal {
    constructor(base, range, decimals, unit, speed = 0.008) {
      this.base     = base;
      this.range    = range;
      this.decimals = decimals;
      this.unit     = unit;
      this.speed    = speed;
      this.t        = Math.random() * Math.PI * 2;
      this.t2       = Math.random() * Math.PI * 2;
    }
    update() { this.t += this.speed; this.t2 += this.speed * 0.37; }
    get val() {
      return (this.base + Math.sin(this.t) * this.range * 0.7 + Math.sin(this.t2) * this.range * 0.3)
        .toFixed(this.decimals);
    }
    get str() { return `${this.val}${this.unit}`; }
  }

  // ── PROJECT 3D → SCREEN ───────────────────────────────────────────────────
  function project(wx, wy, wz) {
    const cam = window.__excCam;
    if (!cam || !window.THREE) return null;
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(cam);
    if (v.z > 1) return null;
    return { x: (v.x+1)/2*W, y: (-v.y+1)/2*H };
  }

  // ── LABELS ────────────────────────────────────────────────────────────────
  const labelPositions = [
    { wx:-7.8, wy:1.4,  wz:0,   bright:true  },
    { wx: 5.5, wy:1.2,  wz:-7,  bright:true  },
    { wx: 5.5, wy:5.1,  wz:1.5, bright:true  },
    { wx: 3.5, wy:4.2,  wz:0,   bright:false },
    { wx:-1.4, wy:-1.1, wz:0,   bright:false },
    { wx: 3.2, wy:1.5,  wz:0,   bright:false },
  ];

  // Typewriters — rebuilt when lang changes
  let labelDefs = [];
  let lastLang  = null;

  function buildLabels(lang) {
    const strings = content[lang].bg.labels;
    labelDefs = labelPositions.map((pos, i) => ({
      ...pos,
      tw: Object.assign(new Typewriter(strings[i] || '', 3, 300), { timer: -i * 38 }),
    }));
  }

  // ── LIVE SENSOR VALUES ────────────────────────────────────────────────────
  const sensors = {
    load:  new LiveVal(8.4,  0.6,  1, 'T'),
    depth: new LiveVal(3.20, 0.15, 2, 'm'),
    vel:   new LiveVal(12.0, 1.5,  1, 'km/h'),
    cbr:   new LiveVal(8.5,  0.4,  1, '%'),
    comp:  new LiveVal(98.0, 0.8,  1, '%'),
    temp:  new LiveVal(145,  4,    0, 'C'),
  };

  // ── PHASE DISPLAY ─────────────────────────────────────────────────────────
  const PHASE_BREAKS = [0.28, 0.50, 0.65, 0.78, 0.88, 1.0];
  let currentPhase = '';
  let phaseGlitch  = 0;

  // ── MAIN LOOP ─────────────────────────────────────────────────────────────
  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    scanY = (scanY + 0.75) % H;
    drawScan();

    // Sync language
    const lang = window.__lang || LANG;
    if (lang !== lastLang) { buildLabels(lang); lastLang = lang; }
    const bg = content[lang].bg;

    // Update animated values
    Object.values(sensors).forEach(s => s.update());
    labelDefs.forEach(l => l.tw.update());

    // Phase detection
    const cyclePos = (tick * 0.0014 * (window.__excSpeed || 0.18)) % 1;
    const newPhase = bg.phases[PHASE_BREAKS.findIndex(b => cyclePos < b)];
    if (newPhase !== currentPhase) { currentPhase = newPhase; phaseGlitch = 18; }
    if (phaseGlitch > 0) phaseGlitch--;

    // Projected 3D labels
    labelDefs.forEach(l => {
      const s = project(l.wx, l.wy, l.wz);
      if (!s) return;
      const flicker = 0.65 + 0.25 * Math.sin(tick * 0.04 + l.wx);
      txt(l.tw.display, s.x, s.y, 7.5, flicker, l.bright);
    });

    // Status top-right
    const blink = Math.sin(tick * 0.07) > 0;
    txt(bg.status,  W-152, 30, 8,   blink ? 0.9 : 0.5, blink);
    txt(bg.company, W-168, 44, 7.5, 0.4 + 0.1*Math.sin(tick*0.03));
    txt(`T:${String(tick).padStart(6,'0')}`, W-108, 58, 7, 0.28);

    // Live sensor panel (bottom-left)
    const sx = 22, sy = H - 88;
    const sf = 0.55 + 0.15 * Math.sin(tick * 0.05);
    txt(bg.telemetry,                                          sx, sy,    7.5, sf,      true);
    txt(`${bg.load.padEnd(7)}: ${sensors.load.str.padStart(8)}`,  sx, sy+14, 7.5, sf*0.85);
    txt(`${bg.depth.padEnd(7)}: ${sensors.depth.str.padStart(8)}`, sx, sy+27, 7.5, sf*0.85);
    txt(`${bg.speed.padEnd(7)}: ${sensors.vel.str.padStart(8)}`,   sx, sy+40, 7.5, sf*0.80);
    txt(`CBR${' '.repeat(4)}: ${sensors.cbr.str.padStart(8)}`,    sx, sy+53, 7.5, sf*0.75);
    txt(`COMPACT: ${sensors.comp.str.padStart(8)}`,                sx, sy+66, 7.5, sf*0.75);

    // Phase (bottom centre)
    const phaseStr  = glitch(`${currentPhase || bg.phases[0]}`, phaseGlitch / 18 * 0.4);
    const phaseAlpha = 0.7 + 0.2 * Math.sin(tick * 0.08);
    txt(phaseStr, W/2 - 50, H - 22, 8.5, phaseAlpha, true);

    // Bottom strip
    const sa = 0.45 + 0.1*Math.sin(tick*0.06);
    txt(`${bg.load} ${sensors.load.str}   ${bg.depth} ${sensors.depth.str}   ${bg.temp} ${sensors.temp.str}`,
      W/2 - 120, H - 8, 7.5, sa);

    tick++;
    requestAnimationFrame(loop);
  }

  loop();
})();
