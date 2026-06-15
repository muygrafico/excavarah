(() => {
  // ── CONTROLS ──────────────────────────────────────────────────────────────
  const TINT  = 0.2;   // 0 = invisible,  1 = full intensity
  const SPEED = 0.18;  // 0 = stopped,    1 = full speed
  // ──────────────────────────────────────────────────────────────────────────

  const THREE = window.THREE;
  if (!THREE) { console.warn('Three.js not loaded'); return; }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.id = 'excavator-canvas';
  renderer.domElement.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;';
  const blueprintCanvas = document.getElementById('blueprint-canvas');
  document.body.insertBefore(renderer.domElement, blueprintCanvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 500);

  function setSize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', setSize);
  setSize();

  // ── MATERIALS ─────────────────────────────────────────────────────────────
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00c8ff, transparent: true, opacity: TINT,
  });
  const lineDimMat = new THREE.LineBasicMaterial({
    color: 0x00c8ff, transparent: true, opacity: TINT * 0.35,
  });

  function E(geo, mat) {
    return new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat || lineMat);
  }

  // Helper: tapered box (like an H-beam flange) — two side plates
  function twoPlates(length, w, h, segments, zSep) {
    const g = new THREE.Group();
    // Use cylinder for taper: radiusTop, radiusBottom, height, radialSegs, heightSegs
    // But for a structural plate look, use BoxGeometry with many height segments
    const geo = new THREE.BoxGeometry(w, length, h, 1, segments, 1);
    [-zSep / 2, zSep / 2].forEach(z => {
      const m = E(geo);
      m.rotation.x = Math.PI / 2;
      m.position.z = z;
      g.add(m);
    });
    // Web plates top/bottom
    const web = E(new THREE.BoxGeometry(w * 0.5, length, zSep * 0.6), lineDimMat);
    web.rotation.x = Math.PI / 2;
    g.add(web);
    return g;
  }

  // ── ROOT ──────────────────────────────────────────────────────────────────
  const root = new THREE.Group();
  root.position.y = -1.2;
  scene.add(root);

  // ── UNDERCARRIAGE ─────────────────────────────────────────────────────────
  const undercarriage = new THREE.Group();
  root.add(undercarriage);

  // Center X-frame
  const xFrame = E(new THREE.BoxGeometry(1.1, 0.4, 2.6));
  xFrame.position.y = 0.2;
  undercarriage.add(xFrame);
  // Cross braces
  [[1.4, 0], [-1.4, 0]].forEach(([x]) => {
    const brace = E(new THREE.BoxGeometry(0.22, 0.35, 2.6));
    brace.position.set(x, 0.2, 0);
    undercarriage.add(brace);
  });

  function makeTrack(zOff) {
    const g = new THREE.Group();
    g.position.z = zOff;

    // Main frame rail
    const rail = E(new THREE.BoxGeometry(4.8, 0.28, 0.22));
    rail.position.y = 0.14;
    g.add(rail);

    // Sprocket (rear) — 16-sided cylinder with inner ring
    function sprocket(x) {
      const sg = new THREE.Group();
      const outer = E(new THREE.CylinderGeometry(0.48, 0.48, 0.28, 16));
      const inner = E(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 12));
      const hub   = E(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 8));
      // spokes
      for (let i = 0; i < 8; i++) {
        const spoke = E(new THREE.BoxGeometry(0.06, 0.34, 0.05));
        spoke.rotation.z = (i / 8) * Math.PI * 2;
        spoke.position.set(0.22 * Math.cos((i/8)*Math.PI*2), 0.22 * Math.sin((i/8)*Math.PI*2), 0);
        sg.add(spoke);
      }
      sg.add(outer); sg.add(inner); sg.add(hub);
      sg.rotation.x = Math.PI / 2;
      sg.position.set(x, 0, 0);
      return sg;
    }
    g.add(sprocket(-2.05));
    g.add(sprocket(2.05));

    // Top rollers (2)
    [-0.7, 0.7].forEach(x => {
      const r = E(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 10));
      r.rotation.x = Math.PI / 2;
      r.position.set(x, 0.34, 0);
      g.add(r);
    });

    // Bottom rollers (4)
    [-1.4, -0.45, 0.45, 1.4].forEach(x => {
      const r = E(new THREE.CylinderGeometry(0.19, 0.19, 0.28, 12));
      r.rotation.x = Math.PI / 2;
      r.position.set(x, -0.2, 0);
      g.add(r);
    });

    // Track pads — 22 pads around perimeter
    const PADS = 22;
    const PAD_W = 0.58, PAD_H = 0.14, PAD_D = 0.85;
    const rx = 2.05, ry = 0.46; // ellipse approx
    for (let i = 0; i < PADS; i++) {
      const a = (i / PADS) * Math.PI * 2;
      // Parametric: bottom straight, top straight, ends curved
      let px, py, rot;
      if (a > 0.35 && a < Math.PI - 0.35) {
        // bottom straight
        px = rx * Math.cos(a);
        py = -ry + 0.02;
        rot = 0;
      } else if (a > Math.PI + 0.35 && a < Math.PI * 2 - 0.35) {
        // top straight
        px = rx * Math.cos(a);
        py = ry - 0.02;
        rot = 0;
      } else {
        px = Math.cos(a) * rx;
        py = Math.sin(a) * ry * 0.95;
        rot = a + Math.PI / 2;
      }
      const pad = E(new THREE.BoxGeometry(PAD_W, PAD_H, PAD_D), lineDimMat);
      pad.position.set(px, py, 0);
      pad.rotation.z = rot;
      g.add(pad);
    }

    // Grouser fins on bottom pads
    for (let i = 5; i <= 17; i++) {
      const a = (i / PADS) * Math.PI * 2;
      const gx = rx * Math.cos(a);
      const gy = -ry + 0.02;
      const fin = E(new THREE.BoxGeometry(0.04, 0.09, 0.82), lineDimMat);
      fin.position.set(gx, gy - 0.11, 0);
      g.add(fin);
    }

    return g;
  }

  undercarriage.add(makeTrack(-1.35));
  undercarriage.add(makeTrack(1.35));

  // ── SWING BODY ────────────────────────────────────────────────────────────
  const swingBody = new THREE.Group();
  swingBody.position.y = 0.62;
  root.add(swingBody);

  // Swing bearing ring
  const bearing = E(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 24));
  bearing.position.y = -0.06;
  swingBody.add(bearing);

  // Main platform (low slab)
  const platform = E(new THREE.BoxGeometry(3.2, 0.22, 2.4));
  platform.position.set(-0.1, 0.11, 0);
  swingBody.add(platform);

  // Left side panel
  const lPanel = E(new THREE.BoxGeometry(3.0, 0.9, 0.12));
  lPanel.position.set(-0.1, 0.56, -1.1);
  swingBody.add(lPanel);

  // Right side panel
  const rPanel = E(new THREE.BoxGeometry(3.0, 0.9, 0.12));
  rPanel.position.set(-0.1, 0.56, 1.1);
  swingBody.add(rPanel);

  // Engine compartment top — stepped
  const engTop = E(new THREE.BoxGeometry(1.6, 0.5, 2.0));
  engTop.position.set(-0.85, 0.78, 0.05);
  swingBody.add(engTop);
  const engTop2 = E(new THREE.BoxGeometry(1.1, 0.2, 1.9));
  engTop2.position.set(-0.85, 1.13, 0.05);
  swingBody.add(engTop2);

  // Louvers on engine cover (detail lines)
  for (let i = 0; i < 5; i++) {
    const louver = E(new THREE.BoxGeometry(1.0, 0.03, 0.06), lineDimMat);
    louver.position.set(-0.88, 0.85 + i * 0.065, -0.7);
    swingBody.add(louver);
  }

  // Exhaust stack
  const exStack = E(new THREE.CylinderGeometry(0.07, 0.09, 1.0, 10));
  exStack.position.set(-0.55, 1.75, -0.6);
  swingBody.add(exStack);
  // Stack cap
  const exCap = E(new THREE.CylinderGeometry(0.14, 0.08, 0.08, 10));
  exCap.position.set(-0.55, 2.3, -0.6);
  swingBody.add(exCap);

  // Counterweight — thick curved slab
  const cw1 = E(new THREE.BoxGeometry(2.9, 0.85, 0.55));
  cw1.position.set(-0.7, 0.58, 1.35);
  swingBody.add(cw1);
  const cw2 = E(new THREE.CylinderGeometry(1.45, 1.45, 0.85, 16, 1, false, Math.PI, Math.PI));
  const cw2m = E(new THREE.BoxGeometry(0.01,0.01,0.01), lineDimMat); // placeholder
  // Arc top of counterweight
  const cwArc = E(new THREE.CylinderGeometry(1.42, 1.42, 0.2, 12, 1, false, Math.PI * 0.05, Math.PI * 0.9));
  cwArc.rotation.z = Math.PI / 2;
  cwArc.position.set(-0.7, 1.05, 1.25);
  swingBody.add(cwArc);

  // Fuel/hydraulic tank (right side)
  const tank = E(new THREE.BoxGeometry(1.2, 0.85, 0.42));
  tank.position.set(-0.55, 0.6, -1.1);
  swingBody.add(tank);
  const tankTop = E(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 8));
  tankTop.position.set(-0.3, 1.08, -1.1);
  swingBody.add(tankTop);

  // ── CAB ───────────────────────────────────────────────────────────────────
  const cab = new THREE.Group();
  cab.position.set(0.55, 0.22, -0.72);
  swingBody.add(cab);

  // Floor
  const cabFloor = E(new THREE.BoxGeometry(1.25, 0.1, 1.2));
  cabFloor.position.y = 0;
  cab.add(cabFloor);

  // Rear wall
  const cabRear = E(new THREE.BoxGeometry(1.25, 1.55, 0.08));
  cabRear.position.set(0, 0.77, 0.56);
  cab.add(cabRear);

  // Side walls
  [-0.58, 0.58].forEach(z => {
    const wall = E(new THREE.BoxGeometry(0.08, 1.5, 1.1));
    wall.position.set(0, 0.75, z);
    cab.add(wall);
  });

  // Front windshield frame (angled)
  const windFrame = E(new THREE.BoxGeometry(1.18, 0.08, 0.9));
  windFrame.rotation.x = -0.38;
  windFrame.position.set(0, 1.4, -0.48);
  cab.add(windFrame);

  // Front lower panel
  const frontLow = E(new THREE.BoxGeometry(1.18, 0.6, 0.08));
  frontLow.position.set(0, 0.3, -0.56);
  cab.add(frontLow);

  // Roof
  const roof = E(new THREE.BoxGeometry(1.28, 0.08, 1.15));
  roof.position.set(0, 1.6, 0);
  cab.add(roof);

  // Roof overhang (sun visor)
  const visor = E(new THREE.BoxGeometry(1.26, 0.05, 0.22));
  visor.position.set(0, 1.63, -0.68);
  cab.add(visor);

  // Windshield pane (inner, dimmer)
  const windPane = E(new THREE.BoxGeometry(1.0, 0.75, 0.04), lineDimMat);
  windPane.rotation.x = -0.38;
  windPane.position.set(0, 1.12, -0.52);
  cab.add(windPane);

  // Door handle
  const handle = E(new THREE.BoxGeometry(0.04, 0.2, 0.06), lineDimMat);
  handle.position.set(-0.52, 0.65, -0.3);
  cab.add(handle);

  // Wiper hint
  const wiper = E(new THREE.BoxGeometry(0.7, 0.03, 0.03), lineDimMat);
  wiper.rotation.x = -0.38;
  wiper.position.set(-0.2, 1.18, -0.56);
  cab.add(wiper);

  // ── BOOM PIVOT MOUNT ──────────────────────────────────────────────────────
  const boomMount = new THREE.Group();
  boomMount.position.set(1.3, 0.82, 0.0);
  swingBody.add(boomMount);
  [-0.24, 0.24].forEach(z => {
    const mp = E(new THREE.BoxGeometry(0.18, 0.65, 0.14));
    mp.position.set(0, 0, z);
    boomMount.add(mp);
  });
  const mountPin = E(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 10));
  mountPin.rotation.x = Math.PI / 2;
  boomMount.add(mountPin);

  // ── BOOM (kinked — "banana" shape like real excavators) ───────────────────
  // boomPivot.rotation.z: positive = UP, negative = DOWN
  const boomPivot = new THREE.Group();
  boomPivot.position.set(1.3, 0.82, 0);
  swingBody.add(boomPivot);

  // Lower boom segment (base → knee, 45% of total)
  const BOOM_LOWER = 1.9;
  const BOOM_UPPER = 2.5;
  const BOOM_KINK  = 0.28; // fixed upward kink angle at knee (radians)

  const lowerBoom = new THREE.Group();
  boomPivot.add(lowerBoom);

  function boomSegment(len, rBase, rTip, zSep) {
    const g = new THREE.Group();
    [-zSep, zSep].forEach(z => {
      const plate = E(new THREE.CylinderGeometry(rTip, rBase, len, 1, 5));
      plate.rotation.z = Math.PI / 2;
      plate.position.set(len / 2, 0, z);
      g.add(plate);
    });
    [0.12, -0.12].forEach(y => {
      const web = E(new THREE.BoxGeometry(len, 0.04, zSep * 1.8), lineDimMat);
      web.position.set(len / 2, y, 0);
      g.add(web);
    });
    return g;
  }

  lowerBoom.add(boomSegment(BOOM_LOWER, 0.17, 0.13, 0.2));

  // Gusset at base
  const gusset = E(new THREE.BoxGeometry(0.48, 0.42, 0.45));
  gusset.position.set(0.24, 0.08, 0);
  lowerBoom.add(gusset);

  // Boom foot pin
  const boomPin = E(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 10));
  boomPin.rotation.x = Math.PI / 2;
  lowerBoom.add(boomPin);

  // Boom hydraulic cylinder on lower segment
  const boomCylGrp = new THREE.Group();
  boomCylGrp.position.set(0.35, 0.2, 0);
  lowerBoom.add(boomCylGrp);
  const boomBarrel = E(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 12));
  boomBarrel.rotation.z = Math.PI / 2;
  boomBarrel.position.x = 0.9;
  boomCylGrp.add(boomBarrel);
  const boomRod = E(new THREE.CylinderGeometry(0.055, 0.055, 1.2, 10));
  boomRod.rotation.z = Math.PI / 2;
  boomRod.position.x = 2.1;
  boomCylGrp.add(boomRod);

  // Knee group (fixed kink upward)
  const boomKnee = new THREE.Group();
  boomKnee.position.x = BOOM_LOWER;
  boomKnee.rotation.z = BOOM_KINK;
  lowerBoom.add(boomKnee);

  // Knee pin
  const kneePin = E(new THREE.CylinderGeometry(0.07, 0.07, 0.48, 10));
  kneePin.rotation.x = Math.PI / 2;
  boomKnee.add(kneePin);

  // Upper boom segment
  const upperBoom = new THREE.Group();
  boomKnee.add(upperBoom);
  upperBoom.add(boomSegment(BOOM_UPPER, 0.13, 0.08, 0.17));

  // Tip pin
  const boomTipPin = E(new THREE.CylinderGeometry(0.07, 0.07, 0.46, 10));
  boomTipPin.rotation.x = Math.PI / 2;
  boomTipPin.position.x = BOOM_UPPER;
  upperBoom.add(boomTipPin);

  // ── STICK PIVOT ───────────────────────────────────────────────────────────
  // stickPivot.rotation.z: negative = arm swings forward (unfolds), positive = curls back
  const stickPivot = new THREE.Group();
  stickPivot.position.x = BOOM_UPPER;
  upperBoom.add(stickPivot);

  const STICK_LEN = 2.7;

  const stickSeg = boomSegment(STICK_LEN, 0.115, 0.07, 0.16);
  stickPivot.add(stickSeg);

  // Stick pins
  const stickBasePin = E(new THREE.CylinderGeometry(0.065, 0.065, 0.44, 10));
  stickBasePin.rotation.x = Math.PI / 2;
  stickPivot.add(stickBasePin);
  const stickTipPin = E(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 10));
  stickTipPin.rotation.x = Math.PI / 2;
  stickTipPin.position.x = STICK_LEN;
  stickPivot.add(stickTipPin);

  // Stick hydraulic cylinder
  const stickCylGrp = new THREE.Group();
  stickCylGrp.position.set(0.28, 0.16, 0);
  stickPivot.add(stickCylGrp);
  const stickBarrel = E(new THREE.CylinderGeometry(0.085, 0.085, 1.45, 12));
  stickBarrel.rotation.z = Math.PI / 2;
  stickBarrel.position.x = 0.72;
  stickCylGrp.add(stickBarrel);
  const stickRod = E(new THREE.CylinderGeometry(0.048, 0.048, 1.0, 10));
  stickRod.rotation.z = Math.PI / 2;
  stickRod.position.x = 1.85;
  stickCylGrp.add(stickRod);

  // ── BUCKET PIVOT ──────────────────────────────────────────────────────────
  // bucketPivot.rotation.z: negative = curl (dig), positive = open (dump)
  const bucketPivot = new THREE.Group();
  bucketPivot.position.x = STICK_LEN;
  stickPivot.add(bucketPivot);

  // Bucket shell — curved using CylinderGeometry arc
  const BUCKET_W = 1.05;
  const bucketShell = E(new THREE.CylinderGeometry(0.62, 0.55, BUCKET_W, 14, 1, false, -0.1, Math.PI * 0.72));
  bucketShell.rotation.z = -Math.PI * 0.05;
  bucketShell.rotation.x = Math.PI / 2;
  bucketShell.position.set(0.18, -0.05, 0);
  bucketPivot.add(bucketShell);

  // Side plates
  [-BUCKET_W / 2, BUCKET_W / 2].forEach(z => {
    const sp = E(new THREE.CircleGeometry(0.6, 12, -0.1, Math.PI * 0.75));
    sp.rotation.x = Math.PI / 2;
    sp.position.set(0.18, -0.05, z);
    bucketPivot.add(sp);
  });

  // Cutting edge (straight bottom)
  const edge = E(new THREE.BoxGeometry(0.06, 0.08, BUCKET_W + 0.04));
  edge.position.set(0.58, -0.58, 0);
  bucketPivot.add(edge);

  // Teeth (6)
  for (let i = 0; i < 6; i++) {
    const t = new THREE.Group();
    const shank = E(new THREE.BoxGeometry(0.07, 0.18, 0.08));
    shank.position.y = -0.09;
    const tip = E(new THREE.CylinderGeometry(0.02, 0.035, 0.14, 6));
    tip.position.y = -0.25;
    t.add(shank); t.add(tip);
    t.position.set(0.58, -0.58, -0.44 + i * 0.175);
    t.rotation.z = 0.2;
    bucketPivot.add(t);
  }

  // Bucket cylinder
  const bucketCylGrp = new THREE.Group();
  bucketCylGrp.position.set(-0.1, 0.1, 0);
  bucketPivot.add(bucketCylGrp);
  const bucketBarrel = E(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 10));
  bucketBarrel.rotation.z = Math.PI / 2;
  bucketBarrel.position.x = 0.35;
  bucketCylGrp.add(bucketBarrel);
  const bucketRod = E(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8));
  bucketRod.rotation.z = Math.PI / 2;
  bucketRod.position.x = 0.85;
  bucketCylGrp.add(bucketRod);

  // ── GROUND GRID ───────────────────────────────────────────────────────────
  const groundMat = new THREE.LineBasicMaterial({ color: 0x00c8ff, transparent: true, opacity: TINT * 0.12 });
  const ground = new THREE.GridHelper(28, 28, 0x00c8ff, 0x00c8ff);
  ground.material = groundMat;
  ground.position.y = -1.22;
  scene.add(ground);

  // ── DECORATIVE 3D ELEMENTS (same renderer, same perspective) ──────────────
  const decMat  = new THREE.LineBasicMaterial({ color: 0x00c8ff, transparent: true, opacity: TINT * 0.75 });
  const dimMat3 = new THREE.LineBasicMaterial({ color: 0x00c8ff, transparent: true, opacity: TINT * 0.30 });

  function L(pts, m) {
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p[0],p[1],p[2]||0)));
    return new THREE.Line(geo, m || decMat);
  }
  function LL(pts, m) {
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p[0],p[1],p[2]||0)));
    return new THREE.LineLoop(geo, m || decMat);
  }
  function ringXY(r, segs, m) {
    const pts = Array.from({length:segs}, (_,i) => {
      const a = (i/segs)*Math.PI*2;
      return new THREE.Vector3(Math.cos(a)*r, Math.sin(a)*r, 0);
    });
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), m || decMat);
  }
  function wRect(x,y,w,h,m) { return LL([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], m); }

  // ── RETICLE RINGS (children of animated groups — follow the machine) ───────
  // Cab reticle
  const cabRing = new THREE.Group();
  cabRing.add(ringXY(1.35, 32, decMat));
  cabRing.add(ringXY(0.85, 20, dimMat3));
  for (let i = 0; i < 12; i++) {
    const a = (i/12)*Math.PI*2, big = i%3===0;
    const ri = big ? 1.1 : 1.2;
    cabRing.add(L([[Math.cos(a)*ri,Math.sin(a)*ri],[Math.cos(a)*1.38,Math.sin(a)*1.38]], big?decMat:dimMat3));
  }
  cabRing.position.set(0, 0.9, 0);
  cabRing.rotation.x = Math.PI/2;
  cab.add(cabRing);

  // Boom tip reticle (follows arm)
  const tipRing = new THREE.Group();
  tipRing.add(ringXY(0.55, 20, decMat));
  tipRing.add(ringXY(0.3,  14, dimMat3));
  for (let i = 0; i < 8; i++) {
    const a = (i/8)*Math.PI*2;
    tipRing.add(L([[Math.cos(a)*0.5,Math.sin(a)*0.5],[Math.cos(a)*0.6,Math.sin(a)*0.6]], dimMat3));
  }
  tipRing.position.x = BOOM_UPPER;
  upperBoom.add(tipRing);

  // Bucket reticle (follows bucket)
  const bucketRing = new THREE.Group();
  bucketRing.add(ringXY(0.75, 20, decMat));
  bucketRing.add(ringXY(0.42, 14, dimMat3));
  bucketRing.position.set(0.2, -0.2, 0);
  bucketPivot.add(bucketRing);

  // ── DIMENSION LINES IN WORLD SPACE ────────────────────────────────────────
  // Track width (horizontal)
  const twDim = new THREE.Group();
  twDim.add(L([[-1.35,-1.05,0],[1.35,-1.05,0]], dimMat3));
  [[-1.35,0],[1.35,0]].forEach(([z]) => twDim.add(L([[z,-0.88,0],[z,-1.22,0]], dimMat3)));
  twDim.rotation.y = Math.PI/2;
  root.add(twDim);

  // Machine height (vertical right side)
  const htDim = new THREE.Group();
  htDim.add(L([[0,-1.2,0],[0,4.2,0]], dimMat3));
  [[-1.2,0],[4.2,0]].forEach(([y]) => htDim.add(L([[-0.14,y,0],[0.14,y,0]], dimMat3)));
  htDim.position.set(3.2, 0, 0);
  scene.add(htDim);

  // ── FLOATING ANNOTATION PANELS (world-space LineSegments) ─────────────────
  const S = 0.033; // px → world units

  // Side profile panel — left of machine
  const sidePanel = new THREE.Group();
  sidePanel.position.set(-7.8, -0.5, 0);
  sidePanel.rotation.y = 0.22;
  scene.add(sidePanel);
  sidePanel.add(wRect(-0.2,-0.2, S*168+0.4, S*98+0.4, dimMat3));
  sidePanel.add(L([[-0.2,S*92],[S*168+0.2,S*92]], dimMat3));
  sidePanel.add(LL([[0,0],[S*160,0],[S*160,S*18],[0,S*18]], dimMat3));
  sidePanel.add(LL([[S*20,S*18],[S*140,S*18],[S*140,S*60],[S*20,S*60]], decMat));
  sidePanel.add(LL([[S*20,S*60],[S*75,S*60],[S*75,S*82],[S*20,S*82]], decMat));
  sidePanel.add(LL([[S*125,S*20],[S*145,S*20],[S*145,S*55],[S*125,S*55]], dimMat3));
  sidePanel.add(L([[S*55,S*62],[S*100,S*108]], decMat));
  sidePanel.add(L([[S*100,S*108],[S*135,S*138]], decMat));
  sidePanel.add(L([[S*135,S*138],[S*148,S*95]], decMat));
  sidePanel.add(L([[S*55,S*62],[S*55,S*86]], dimMat3));
  [[18,9],[142,9]].forEach(([cx,cy]) => {
    const r=S*9;
    sidePanel.add(LL([[S*cx,S*cy-r],[S*cx+r,S*cy],[S*cx,S*cy+r],[S*cx-r,S*cy]], dimMat3));
  });
  // Corner L-brackets
  [[0,0,1,1],[S*168,0,-1,1],[0,S*92,1,-1],[S*168,S*92,-1,-1]].forEach(([x,y,sx,sy])=>{
    const d=0.2; sidePanel.add(L([[x,y],[x+sx*d,y]], decMat)); sidePanel.add(L([[x,y],[x,y+sy*d]], decMat));
  });

  // Front view panel — behind/right of machine
  const frontPanel = new THREE.Group();
  frontPanel.position.set(5.5, -0.5, -7);
  frontPanel.rotation.y = -0.42;
  scene.add(frontPanel);
  const F = 0.040;
  frontPanel.add(wRect(-0.2,-0.2, F*108+0.4, F*102+0.4, dimMat3));
  frontPanel.add(L([[-0.2,F*96],[F*108+0.2,F*96]], dimMat3));
  frontPanel.add(LL([[0,F*10],[F*22,F*10],[F*22,F*40],[0,F*40]], dimMat3));
  frontPanel.add(LL([[F*78,F*10],[F*100,F*10],[F*100,F*40],[F*78,F*40]], dimMat3));
  frontPanel.add(LL([[F*15,F*40],[F*85,F*40],[F*85,F*72],[F*15,F*72]], decMat));
  frontPanel.add(LL([[F*20,F*72],[F*60,F*72],[F*60,F*92],[F*20,F*92]], decMat));
  for (let i = 0; i < 9; i++) {
    const y0=F*(4+i*11), y1=F*(4+i*11+6);
    if (y1<F*95) frontPanel.add(L([[F*50,y0],[F*50,y1]], dimMat3));
  }
  [[0,0,1,1],[F*108,0,-1,1],[0,F*96,1,-1],[F*108,F*96,-1,-1]].forEach(([x,y,sx,sy])=>{
    const d=0.2; frontPanel.add(L([[x,y],[x+sx*d,y]], decMat)); frontPanel.add(L([[x,y],[x,y+sy*d]], decMat));
  });

  // Data readout box — floating upper right
  const dataBox = new THREE.Group();
  dataBox.position.set(5.5, 4.2, 1.5);
  dataBox.rotation.y = -0.32;
  scene.add(dataBox);
  const DW=3.3, DH=2.2;
  dataBox.add(wRect(0,0,DW,DH, decMat));
  dataBox.add(L([[0,DH*0.8],[DW,DH*0.8]], dimMat3));
  for (let i=1;i<=4;i++) dataBox.add(L([[0.12,i*0.34],[DW*0.88,i*0.34]], dimMat3));
  [[0,0,1,1],[DW,0,-1,1],[0,DH,1,-1],[DW,DH,-1,-1]].forEach(([x,y,sx,sy])=>{
    const d=0.2; dataBox.add(L([[x,y],[x+sx*d,y]], decMat)); dataBox.add(L([[x,y],[x,y+sy*d]], decMat));
  });
  // Inner circuit traces
  dataBox.add(L([[0.3,DH*0.4],[1.2,DH*0.4],[1.2,DH*0.6],[2.0,DH*0.6]], dimMat3));
  dataBox.add(L([[2.0,DH*0.3],[2.8,DH*0.3],[2.8,DH*0.55]], dimMat3));

  // ── GROUND SWEEP ARCS (rotating) ──────────────────────────────────────────
  function makeArc(r, span, segs, m) {
    const pts = Array.from({length:segs}, (_,i) => {
      const a = (i/(segs-1))*span;
      return new THREE.Vector3(Math.cos(a)*r, 0, Math.sin(a)*r);
    });
    const obj = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m || dimMat3);
    obj.position.y = -1.2;
    return obj;
  }
  const sweepA = makeArc(7.8, Math.PI*0.9, 60, dimMat3);
  const sweepB = makeArc(6.5, Math.PI*0.7, 48, dimMat3);
  scene.add(sweepA);
  scene.add(sweepB);

  // Tick marks on outer arc
  for (let i = 0; i < 12; i++) {
    const a = (i/11)*Math.PI*0.9;
    const r1=7.6, r2=i%3===0?7.2:7.4;
    const mk = L([[Math.cos(a)*r1,0,Math.sin(a)*r1],[Math.cos(a)*r2,0,Math.sin(a)*r2]], i%3===0?decMat:dimMat3);
    mk.position.y = -1.2;
    sweepA.add(mk);
  }

  // ── CONNECTOR LINES (circuit traces in 3D) ────────────────────────────────
  // dataBox to machine top
  scene.add(L([[5.5,4.2,1.5],[3.5,3.5,0.5],[2.0,3.0,0.2]], dimMat3));
  // sidePanel to machine
  scene.add(L([[-7.8+2.6,1.8,0],[-4.5,1.8,0],[-1.5,1.8,0]], dimMat3));
  // frontPanel to machine
  scene.add(L([[5.5,-0.5+1.5,-7+3],[3.0,1.2,-3.5],[1.5,1.0,-1.0]], dimMat3));
  // Cross markers at endpoints
  [[2.0,3.0,0.2],[-1.5,1.8,0],[1.5,1.0,-1.0]].forEach(([x,y,z]) => {
    const d=0.1;
    scene.add(L([[x-d,y,z],[x+d,y,z]], decMat));
    scene.add(L([[x,y-d,z],[x,y+d,z]], decMat));
    scene.add(L([[x,y,z-d],[x,y,z+d]], decMat));
  });

  // Expose camera for 2D text projection
  window.__excCam = camera;

  // ── ANIMATION ─────────────────────────────────────────────────────────────
  let cycleT = 0;
  const CYCLE_SPEED = 0.0014 * SPEED;

  function eio(t) { return t < 0.5 ? 2*t*t : -1+(4-2*t)*t; }
  function lerp(a, b, t) { return a + (b-a)*t; }
  function phase(t, s, e) { return Math.max(0, Math.min(1, (t-s)/(e-s))); }

  function animateCycle(p) {
    // Phases:
    // 0.00–0.28  reach: lower boom, extend stick, open bucket
    // 0.28–0.50  dig:   curl bucket, pull stick in
    // 0.50–0.65  lift:  raise boom
    // 0.65–0.78  swing to dump side
    // 0.78–0.88  dump:  open bucket
    // 0.88–1.00  return swing + reset arm

    // Boom: positive = UP.  Rest ~0.62 (35°), reach lowers to 0.15, lift to 0.85
    boomPivot.rotation.z =
      p < 0.28 ? lerp(0.62, 0.15, eio(phase(p, 0, 0.28))) :
      p < 0.50 ? 0.15 :
      p < 0.65 ? lerp(0.15, 0.85, eio(phase(p, 0.50, 0.65))) :
      p < 0.88 ? 0.85 :
                 lerp(0.85, 0.62, eio(phase(p, 0.88, 1.0)));

    // Stick: negative = unfold/extend forward, positive = curl back
    // Rest -1.0 (hanging naturally), extend to -0.35, pull back to -0.9
    stickPivot.rotation.z =
      p < 0.28 ? lerp(-1.0, -0.35, eio(phase(p, 0, 0.28))) :
      p < 0.50 ? lerp(-0.35, -1.05, eio(phase(p, 0.28, 0.50))) :
      p < 0.65 ? lerp(-1.05, -0.78, eio(phase(p, 0.50, 0.65))) :
      p < 0.88 ? -0.78 :
                 lerp(-0.78, -1.0, eio(phase(p, 0.88, 1.0)));

    // Bucket: negative = curl (dig), positive = open (dump)
    // Rest -0.55, open to 0.25 while reaching, dig curl to -1.35, lift -1.0, dump 0.45
    bucketPivot.rotation.z =
      p < 0.14 ? lerp(-0.55, 0.25, eio(phase(p, 0, 0.14))) :
      p < 0.28 ? 0.25 :
      p < 0.50 ? lerp(0.25, -1.35, eio(phase(p, 0.28, 0.50))) :
      p < 0.65 ? lerp(-1.35, -1.0, eio(phase(p, 0.50, 0.65))) :
      p < 0.78 ? -1.0 :
      p < 0.88 ? lerp(-1.0, 0.45, eio(phase(p, 0.78, 0.88))) :
                 lerp(0.45, -0.55, eio(phase(p, 0.88, 1.0)));

    // Swing body
    swingBody.rotation.y =
      p < 0.55 ? 0 :
      p < 0.68 ? lerp(0, -1.2, eio(phase(p, 0.55, 0.68))) :
      p < 0.85 ? -1.2 :
                 lerp(-1.2, 0, eio(phase(p, 0.85, 1.0)));
  }

  // ── CINEMATIC CAMERA ──────────────────────────────────────────────────────
  // Each keyframe: position, lookAt target, transition frames, hold frames
  const CAM_KF = [
    { p: [11, 5.5, 11],  t: [0, 1.8, 0],  move: 260, hold: 180 }, // wide diagonal
    { p: [0,  3.5, 15],  t: [0, 2.2, 0],  move: 220, hold: 140 }, // straight front
    { p: [15, 3.5, 1],   t: [0, 1.5, 0],  move: 240, hold: 160 }, // side view — shows dig
    { p: [5,  10,  5],   t: [0, 0.5, 0],  move: 200, hold: 120 }, // top-down
    { p: [4.5, 2.8, 7],  t: [1, 3.5, 0],  move: 180, hold: 130 }, // close — arm focus
    { p: [-10, 4,  8],   t: [0, 1.5, 0],  move: 220, hold: 140 }, // opposite diagonal
  ].map(kf => ({ ...kf, move: Math.round(kf.move / SPEED), hold: Math.round(kf.hold / SPEED) }));

  let kfIdx   = 0;
  let kfTimer = 0;
  let kfPhase = 'move'; // 'move' | 'hold'

  const camCur = { p: [...CAM_KF[0].p], t: [...CAM_KF[0].t] };

  function eio3(t) { return t < 0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }

  function updateCamera() {
    const kf   = CAM_KF[kfIdx];
    const next = CAM_KF[(kfIdx + 1) % CAM_KF.length];

    if (kfPhase === 'move') {
      const pct = eio3(Math.min(1, kfTimer / kf.move));
      for (let i = 0; i < 3; i++) {
        camCur.p[i] = kf.p[i] + (next.p[i] - kf.p[i]) * pct;
        camCur.t[i] = kf.t[i] + (next.t[i] - kf.t[i]) * pct;
      }
      if (kfTimer >= kf.move) { kfPhase = 'hold'; kfTimer = 0; }
    } else {
      // Subtle breathing while holding
      const breathe = Math.sin(kfTimer * 0.018) * 0.12;
      for (let i = 0; i < 3; i++) camCur.p[i] = next.p[i];
      camCur.p[1] = next.p[1] + breathe;
      if (kfTimer >= kf.hold) {
        kfIdx = (kfIdx + 1) % CAM_KF.length;
        kfPhase = 'move';
        kfTimer = 0;
      }
    }

    kfTimer++;
    camera.position.set(...camCur.p);
    camera.lookAt(...camCur.t);
  }

  function animate() {
    requestAnimationFrame(animate);
    cycleT = (cycleT + CYCLE_SPEED) % 1;
    animateCycle(cycleT);
    updateCamera();

    // Spin decorative elements
    cabRing.rotation.z    += 0.006;
    tipRing.rotation.z    -= 0.011;
    bucketRing.rotation.z += 0.015;
    sweepA.rotation.y     += 0.004;
    sweepB.rotation.y     -= 0.003;
    dataBox.rotation.y    += 0.0018;
    sidePanel.rotation.y  += 0.0004;
    frontPanel.rotation.y -= 0.0004;

    renderer.render(scene, camera);
  }

  animate();
})();
