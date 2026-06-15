(() => {
  const canvas = document.getElementById('blueprint-canvas');
  const ctx = canvas.getContext('2d');

  let W, H, animFrame;
  const GRID = 40;
  const COLOR = 'rgba(0, 200, 255, ';
  const GLOW = '#00c8ff';

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // --- Blueprint grid ---
  function drawGrid() {
    ctx.strokeStyle = 'rgba(0, 180, 220, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += GRID) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += GRID) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    // Cross-hair dots at intersections
    ctx.fillStyle = 'rgba(0, 200, 255, 0.12)';
    for (let x = 0; x < W; x += GRID)
      for (let y = 0; y < H; y += GRID) {
        ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill();
      }
  }

  // --- Machine path definitions (normalized 0-1, scaled at draw time) ---
  // Each machine is an array of strokes; each stroke is array of [x,y] points
  const machines = [

    // EXCAVATOR
    {
      label: 'EXCAVADORA',
      w: 340, h: 220,
      strokes: [
        // body / cab
        [[60,140],[60,90],[120,90],[120,140]],
        [[60,90],[80,70],[120,70],[120,90]],
        // tracks
        [[20,140],[20,160],[160,160],[160,140]],
        [[20,140],[160,140]],
        [[40,160],[40,170],[140,170],[140,160]],
        // arm boom
        [[110,95],[180,60],[220,40]],
        // arm stick
        [[220,40],[260,80]],
        // bucket
        [[260,80],[280,100],[265,115],[245,105],[260,80]],
        // cabin window
        [[72,78],[72,92],[108,92],[108,78],[72,78]],
        // counterweight
        [[20,130],[10,130],[10,155],[20,155]],
        // engine cover details
        [[60,100],[60,140]],
        [[90,90],[90,140]],
      ]
    },

    // ROAD ROLLER
    {
      label: 'COMPACTADORA',
      w: 320, h: 190,
      strokes: [
        // front drum
        [[20,100],[20,160],[100,160],[100,100],[20,100]],
        [[60,100],[60,80],[90,80],[90,100]],
        // rear drum
        [[200,100],[200,160],[280,160],[280,100],[200,100]],
        // frame connecting
        [[100,130],[200,130]],
        [[100,110],[200,110]],
        // cab
        [[120,80],[120,110],[180,110],[180,80],[120,80]],
        [[120,80],[130,60],[170,60],[180,80]],
        // windows
        [[128,68],[128,80],[172,80],[172,68],[128,68]],
        // seat
        [[140,75],[160,75]],
        // exhaust
        [[175,62],[175,45],[180,45]],
        // steering
        [[150,78],[150,90],[155,90]],
        // drum axle details
        [[60,100],[60,160]],
        [[240,100],[240,160]],
      ]
    },

    // ASPHALT PAVER
    {
      label: 'FINISHER DE ASFALTO',
      w: 380, h: 200,
      strokes: [
        // main body
        [[40,100],[40,150],[300,150],[300,100],[40,100]],
        // hopper (front, angled)
        [[40,100],[10,80],[10,140],[40,140]],
        [[10,80],[40,100]],
        // screed (rear, wide)
        [[300,105],[350,105],[350,145],[300,145]],
        // tracks
        [[40,150],[40,170],[160,170],[160,150]],
        [[180,150],[180,170],[300,170],[300,150]],
        // operator platform
        [[180,80],[180,100],[260,100],[260,80],[180,80]],
        [[180,80],[190,65],[250,65],[260,80]],
        // operator controls
        [[210,75],[210,80],[230,80],[230,75]],
        // conveyor line
        [[40,125],[300,125]],
        // screed detail
        [[305,110],[345,110]],
        [[305,115],[345,115]],
        [[305,120],[345,120]],
        // exhaust stack
        [[255,67],[255,50],[260,50]],
      ]
    },

    // DUMP TRUCK
    {
      label: 'CAMIÓN VOLQUETE',
      w: 360, h: 200,
      strokes: [
        // cab
        [[20,100],[20,160],[130,160],[130,100]],
        [[20,100],[20,80],[90,80],[130,100]],
        [[20,80],[30,65],[85,65],[90,80]],
        // windshield
        [[28,70],[28,82],[88,82],[88,70],[28,70]],
        // bed (raised slightly)
        [[130,90],[130,155],[320,155],[320,90]],
        [[130,90],[320,90]],
        // bed hinge & lift
        [[130,150],[130,90]],
        [[225,150],[225,90]],
        // hydraulic cylinder
        [[180,155],[190,110],[200,110],[200,155]],
        // front wheel
        [[45,160],[45,185],[90,185],[90,160]],
        [[67,160],[67,185]],
        [[45,172],[90,172]],
        // rear wheels
        [[190,160],[190,185],[240,185],[240,160]],
        [[260,160],[260,185],[310,185],[310,160]],
        [[215,172],[215,185]],
        [[285,172],[285,185]],
        // exhaust
        [[80,65],[80,45],[85,45]],
        // bed ribs
        [[160,90],[160,155]],
        [[200,90],[200,155]],
        [[240,90],[240,155]],
        [[280,90],[280,155]],
        // door
        [[60,100],[60,155]],
        [[60,128],[20,128]],
      ]
    },

    // GRADER
    {
      label: 'MOTONIVELADORA',
      w: 420, h: 170,
      strokes: [
        // rear frame
        [[20,100],[20,140],[180,140],[180,100]],
        // front frame (articulated)
        [[180,115],[360,115],[360,100],[180,100]],
        // cab
        [[30,80],[30,100],[130,100],[130,80],[30,80]],
        [[30,80],[40,65],[120,65],[130,80]],
        [[38,70],[38,80],[122,80],[122,70],[38,70]],
        // blade (angled)
        [[140,120],[280,130],[280,145],[140,135],[140,120]],
        // front axle / wheels
        [[340,100],[340,140],[380,140],[380,100]],
        [[360,100],[360,140]],
        // rear wheels (tandem)
        [[20,140],[20,160],[70,160],[70,140]],
        [[90,140],[90,160],[140,160],[140,140]],
        // blade lift arm
        [[100,100],[140,120]],
        [[160,100],[160,130]],
        // ripper (rear)
        [[20,140],[10,155],[25,165],[20,140]],
        // exhaust
        [[118,65],[118,48],[123,48]],
        // engine hood detail
        [[130,85],[180,85],[180,100]],
      ]
    },
  ];

  // --- Dimension measurement lines (blueprint annotation) ---
  function drawDimLine(x1, y1, x2, y2, label, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = GLOW;
    ctx.font = '9px monospace';
    ctx.fillText(label, (x1 + x2) / 2 + 4, (y1 + y2) / 2 - 4);
    ctx.restore();
  }

  // --- Road cross-section (shown in corner) ---
  function drawRoadSection(ox, oy, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.5;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 1;
    const layers = [
      { y: 0, h: 12, label: 'CARPETA ASFÁLTICA  50mm' },
      { y: 12, h: 18, label: 'BASE GRANULAR  150mm' },
      { y: 30, h: 25, label: 'SUBBASE  250mm' },
      { y: 55, h: 30, label: 'SUBRASANTE' },
    ];
    const w = 200;
    layers.forEach(l => {
      ctx.strokeRect(ox, oy + l.y, w, l.h);
      ctx.font = '8px monospace';
      ctx.fillStyle = GLOW;
      ctx.fillText(l.label, ox + 4, oy + l.y + l.h - 3);
    });
    // crown angle
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(ox + w / 2, oy - 8); ctx.lineTo(ox + w, oy);
    ctx.stroke();
    ctx.restore();
  }

  // --- Floating data readouts ---
  const readouts = [
    'PENDIENTE: 3.2%',
    'ANCHO VÍA: 7.30m',
    'CBR: 8.5%',
    'ESPESOR: 0.50m',
    'COMPACTACIÓN: 98%',
    'TEMPERATURA: 145°C',
    'PROGRESIVA: 0+000',
  ];

  // --- Active machines state ---
  const SLOTS = 2;
  const slots = Array.from({ length: SLOTS }, () => newSlot());

  function newSlot() {
    const mIdx = Math.floor(Math.random() * machines.length);
    const m = machines[mIdx];
    const scale = 0.7 + Math.random() * 0.5;
    const mw = m.w * scale;
    const mh = m.h * scale;
    const margin = 80;
    return {
      mIdx,
      scale,
      x: margin + Math.random() * (W - mw - margin * 2),
      y: 80 + Math.random() * (H - mh - 160),
      progress: 0,
      phase: 'draw',   // draw | hold | fade
      alpha: 0,
      totalPoints: m.strokes.reduce((s, st) => s + st.length, 0),
      readout: readouts[Math.floor(Math.random() * readouts.length)],
      readoutTimer: 0,
    };
  }

  function totalPoints(m) {
    return m.strokes.reduce((s, st) => s + st.length, 0);
  }

  function drawMachine(slot, alpha) {
    const m = machines[slot.mIdx];
    const { x, y, scale, progress } = slot;
    const total = totalPoints(m);
    const drawn = Math.floor(progress * total);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = GLOW;
    ctx.shadowBlur = 6;

    let count = 0;
    for (const stroke of m.strokes) {
      if (count >= drawn) break;
      const pts = stroke.map(([px, py]) => [x + px * scale, y + py * scale]);
      const avail = Math.min(stroke.length, drawn - count);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < avail; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
      count += stroke.length;
    }

    // Label + readout when mostly drawn
    if (progress > 0.7) {
      const labelAlpha = Math.min(1, (progress - 0.7) / 0.15);
      ctx.globalAlpha = alpha * labelAlpha;
      ctx.shadowBlur = 4;
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = GLOW;
      ctx.fillText(m.label, x, y - 8);
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(0,220,255,0.8)';
      ctx.fillText(slot.readout, x, y - 20);
    }

    ctx.restore();
  }

  // Corner annotation panel
  function drawCornerPanel(t) {
    const ox = W - 250, oy = H - 130;
    drawRoadSection(ox, oy - 90, 0.4 + 0.1 * Math.sin(t * 0.5));

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = GLOW;
    ctx.lineWidth = 1;
    ctx.strokeRect(ox - 10, oy - 110, 235, 120);
    ctx.font = '8px monospace';
    ctx.fillStyle = GLOW;
    ctx.fillText('SECCIÓN TRANSVERSAL TÍPICA', ox - 5, oy - 115);
    ctx.restore();
  }

  // Scan-line pulse
  let scanY = 0;
  function drawScanLine() {
    const grad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
    grad.addColorStop(0, 'rgba(0,200,255,0)');
    grad.addColorStop(0.5, 'rgba(0,200,255,0.04)');
    grad.addColorStop(1, 'rgba(0,200,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, scanY - 40, W, 80);
  }

  let t = 0;
  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = '#060b18';
    ctx.fillRect(0, 0, W, H);

    drawGrid();

    // Scan line
    scanY = (scanY + 0.8) % H;
    drawScanLine();

    // Update & draw slots
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.phase === 'draw') {
        s.alpha = Math.min(1, s.alpha + 0.02);
        s.progress = Math.min(1, s.progress + 0.004);
        if (s.progress >= 1) { s.phase = 'hold'; s.holdTimer = 0; }
      } else if (s.phase === 'hold') {
        s.holdTimer++;
        if (s.holdTimer > 180) s.phase = 'fade';
      } else {
        s.alpha = Math.max(0, s.alpha - 0.015);
        if (s.alpha <= 0) slots[i] = newSlot();
      }
      drawMachine(s, s.alpha);
    }

    // Corner panel
    drawCornerPanel(t);

    // Occasional floating coordinates
    if (Math.floor(t) % 120 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.font = '8px monospace';
      ctx.fillStyle = GLOW;
      const rx = 20 + Math.random() * (W - 100);
      const ry = 20 + Math.random() * (H - 20);
      ctx.fillText(`(${(rx / 10).toFixed(1)}, ${(ry / 10).toFixed(1)})`, rx, ry);
      ctx.restore();
    }

    t++;
    animFrame = requestAnimationFrame(loop);
  }

  loop();
})();
