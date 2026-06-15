(() => {
  // ── TINT ─────────────────────────────────────────────────────────────────
  // Controls opacity of the 2D overlay (grid dots + scanline + text)
  const TINT = 0.50;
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
  // Tune independently from TINT
  const GRID_TINT = 0.35;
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

  // ── TEXT ──────────────────────────────────────────────────────────────────
  function txt(str, x, y, size, alpha, bright) {
    ctx.save();
    ctx.font        = `${size||8}px 'JetBrains Mono',monospace`;
    ctx.fillStyle   = bright ? '#e8f8ff' : C;
    ctx.shadowColor = C; ctx.shadowBlur = bright ? 10 : 5;
    ctx.globalAlpha = alpha * TINT;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // ── PROJECT 3D WORLD POINT → SCREEN (uses Three.js camera from excavator3d)
  function project(wx, wy, wz) {
    const cam = window.__excCam;
    if (!cam || !window.THREE) return null;
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(cam);
    if (v.z > 1) return null; // behind camera
    return { x: (v.x+1)/2*W, y: (-v.y+1)/2*H };
  }

  // ── LABELS ANCHORED TO 3D WORLD POSITIONS ─────────────────────────────────
  const labels = [
    { wx:-7.8, wy: 1.4, wz:0,    str:'VISTA LATERAL  1:50',     bright:true },
    { wx: 5.5, wy: 1.2, wz:-7,   str:'VISTA FRONTAL  1:50',     bright:true },
    { wx: 5.5, wy: 5.1, wz: 1.5, str:'DATOS OPERACION',          bright:true },
    { wx: 3.5, wy: 4.2, wz: 0,   str:'BOOM 4.2m / STICK 2.7m',  bright:false },
    { wx:-1.4, wy:-1.1, wz: 0,   str:'2.7m',                     bright:false }, // track width
    { wx: 3.2, wy: 1.5, wz: 0,   str:'5.4m',                     bright:false }, // machine height
  ];

  // ── MAIN LOOP ─────────────────────────────────────────────────────────────
  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();

    scanY = (scanY + 0.75) % H;
    drawScan();

    // Projected 3D labels (appear after excavator3d loads camera)
    labels.forEach(l => {
      const s = project(l.wx, l.wy, l.wz);
      if (s) txt(l.str, s.x, s.y, 7.5, 0.72, l.bright);
    });

    // Status overlay (top-right, always screen-space)
    const blink = Math.sin(tick*0.07) > 0;
    txt('SISTEMA ACTIVO',    W-152, 30,  8, blink?0.9:0.5, blink);
    txt('EXCAVAR INGENIERIA', W-168, 44,  7.5, 0.45);
    txt(`T:${String(tick).padStart(6,'0')}`, W-108, 58, 7, 0.25);

    // Bottom centre HUD data
    const cycle = (tick * 0.0014 % 1);
    const phase =
      cycle < 0.28 ? 'ALCANCE' :
      cycle < 0.50 ? 'EXCAVACION' :
      cycle < 0.65 ? 'ELEVACION' :
      cycle < 0.78 ? 'GIRO' :
      cycle < 0.88 ? 'DESCARGA' : 'RETORNO';
    txt(`FASE: ${phase}`, W/2 - 55, H-24, 8, 0.65, true);
    txt('CARGA: 8.4T   PROF: 3.20m   VEL: 12 km/h', W/2 - 155, H-10, 7.5, 0.5);

    tick++;
    requestAnimationFrame(loop);
  }

  loop();
})();
