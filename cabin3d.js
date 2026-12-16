/* SkyOps 3D: the aircraft seen from above with the roof cut away (every seat can be picked),
   and the live view out of the window from the chosen seat. Built with three.js (MIT licence). */
import * as THREE from './three.module.min.js';

const R = 2.05, CY = 0.9, CUT = 1.25;            // fuselage radius, centre height, roof cut height
const ECO = { w: 0.44, d: 0.46, pitch: 0.82, x: { A: -1.5, B: -1.03, C: -0.56, D: 0.56, E: 1.03, F: 1.5 } };
const BIZ = { w: 0.6, d: 0.62, pitch: 1.15, x: { A: -1.35, C: -0.68, D: 0.68, F: 1.35 } };

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rrect(s, x, y, w, h, r) { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function rbox(w, h, d, r) {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  const g = new THREE.ExtrudeGeometry(rrect(new THREE.Shape(), -w / 2 + r * .5, -h / 2 + r * .5, w - r, h - r, r * .6), { depth: d - r, bevelEnabled: true, bevelThickness: r * .5, bevelSize: r * .5, bevelSegments: 3, curveSegments: 5 });
  g.center(); g.computeVertexNormals(); return g;
}
function cloudTex(seed = 7) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < 22; i++) {
    const x = 128 + (r() - .5) * 150, y = 140 + (r() - .5) * 60 - (Math.abs(x - 128) < 50 ? 20 : 0), rr = 30 + r() * 45;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(.25, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function gradTex(stops) {
  const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s)); g.fillStyle = gr; g.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeRenderer(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement); return renderer;
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function wingGeo(pts, depth) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => s.lineTo(p[0], p[1])); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * .35, bevelSize: .06, bevelSegments: 2 });
  g.rotateX(Math.PI / 2); return g;   // shape (x, z) lies flat, thickness goes down
}
function loop(el, frame, active) {
  let raf = 0, visible = true, last = performance.now();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { visible = e[0].isIntersecting; }) : null; io && io.observe(el);
  const tick = now => { raf = requestAnimationFrame(tick); if (document.hidden || !(active ? active() : visible && el.isConnected)) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt, now / 1000); };
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); io && io.disconnect(); };
}

/* ======================= the aircraft ======================= */
export function createCabin(o) {
  const el = document.createElement('div'); el.className = 'c3d';
  const renderer = makeRenderer(el);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true;
  const label = document.createElement('div'); label.className = 'c3-label'; el.appendChild(label);
  const hint = document.createElement('div'); hint.className = 'c3-hint'; hint.textContent = o.hint || ''; el.appendChild(hint);
  const tools = document.createElement('div'); tools.className = 'c3-tools';
  tools.innerHTML = '<button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="all" aria-label="Whole aircraft">✈</button>'; el.appendChild(tools);

  const scene = new THREE.Scene();
  const hr = o.hour ?? 12, night = hr < 5 || hr >= 22, warm = !night && (hr < 8 || hr >= 18);
  const PAL = night ? { bg: ['#040a1c', '#14244a', '#2a3d6b'], fog: 0x1b2a50, sun: 0x9fb2e0, si: .9, hemi: .55, cl: 0x55648a }
    : warm ? { bg: ['#2b4682', '#e4906c', '#f8cf98'], fog: 0xe9a985, sun: 0xffb76e, si: 2.2, hemi: 1.05, cl: 0xffd9bd }
    : { bg: ['#4f8fdc', '#86b9ee', '#c4def8'], fog: 0xa8cdf2, sun: 0xfff1dc, si: 2.4, hemi: 1.35, cl: 0xffffff };
  scene.background = gradTex(PAL.bg);
  scene.fog = new THREE.Fog(PAL.fog, 70, 260);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 800);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fbfe0, PAL.hemi));
  const sun = new THREE.DirectionalLight(PAL.sun, PAL.si); sun.position.set(warm ? 30 : 14, warm ? 12 : 34, hr < 8 ? -10 : 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 4; scene.add(sun); scene.add(sun.target);

  // ---------- layout ----------
  const br = o.bizRows, er = o.ecoRows;
  const Lc = br * BIZ.pitch + 1.6 + er * ECO.pitch, z0 = -Lc / 2;
  const rowZ = r => r <= br ? z0 + 0.7 + (r - 1) * BIZ.pitch : z0 + br * BIZ.pitch + 1.6 + (r - br - 1) * ECO.pitch + 0.3;
  const sun2 = Lc + 30; sun.shadow.camera.left = -sun2 / 2; sun.shadow.camera.right = sun2 / 2; sun.shadow.camera.top = sun2 / 2; sun.shadow.camera.bottom = -sun2 / 2; sun.shadow.camera.far = 120;
  const zw = rowZ(o.w1) - 0.9, zt = Lc / 2 + 1;

  // ---------- fuselage, cut open at the roof ----------
  const clip = [new THREE.Plane(new THREE.Vector3(0, -1, 0), CUT)];
  const shellM = new THREE.MeshStandardMaterial({ color: 0xf6f7f9, roughness: .42, metalness: .12, side: THREE.DoubleSide, clippingPlanes: clip, clipShadows: true });
  const plane = new THREE.Group(); scene.add(plane);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Lc + 2, 72, 1, true).rotateX(Math.PI / 2), shellM); body.position.y = CY;
  const noseG = new THREE.SphereGeometry(R, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2);
  const nose = new THREE.Mesh(noseG, shellM); nose.scale.set(1, 1, 2.3); nose.position.set(0, CY, z0 - 1);
  const tailG = new THREE.SphereGeometry(R, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2);
  const tail = new THREE.Mesh(tailG, shellM); tail.scale.set(1, .96, 3.6); tail.position.set(0, CY + .05, zt);
  [body, nose, tail].forEach(m => { m.castShadow = true; m.receiveShadow = true; plane.add(m); });
  const shellList = [body, nose, tail];
  // belly stripe and the thick cut edge, so the cut-away reads as a real wall
  const hwCut = Math.sqrt(R * R - (CUT - CY) ** 2);
  const rimM = new THREE.MeshStandardMaterial({ color: 0xe3e7ec, roughness: .6 });
  [-1, 1].forEach(s => { const rim = new THREE.Mesh(new THREE.BoxGeometry(.14, .06, Lc + 2), rimM); rim.position.set(s * (hwCut - .05), CUT - .02, 0); plane.add(rim); shellList.push(rim); });
  const stripe = new THREE.MeshStandardMaterial({ color: 0x1e5aa8, roughness: .5, clippingPlanes: clip });
  [-1, 1].forEach(s => { const st = new THREE.Mesh(new THREE.BoxGeometry(.03, .12, Lc + 1.6), stripe); st.position.set(s * (Math.sqrt(R * R - (.55 - CY) ** 2) + .005), .55, 0); plane.add(st); shellList.push(st); });

  // floor, aisle carpet, galleys, cockpit
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.72, .1, Lc + 2.4), new THREE.MeshStandardMaterial({ color: 0xd8ccb4, roughness: .95 })); floor.position.y = -.02; floor.receiveShadow = true; plane.add(floor);
  const aisle = new THREE.Mesh(new THREE.BoxGeometry(.66, .102, Lc), new THREE.MeshStandardMaterial({ color: 0x9c8460, roughness: 1 })); aisle.position.y = -.015; aisle.receiveShadow = true; plane.add(aisle);
  const galM = new THREE.MeshStandardMaterial({ color: 0xebe5d8, roughness: .7 });
  const box = (w, h, d, x, y, z, m = galM) => { const b = new THREE.Mesh(rbox(w, h, d, .06), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; plane.add(b); return b; };
  box(1.2, 1.05, .9, -1.15, .55, z0 - .2); box(1.2, 1.05, .9, 1.15, .55, z0 - .2);
  box(1.1, 1.0, .5, -1.25, .52, z0 + br * BIZ.pitch + .75); box(1.1, 1.0, .5, 1.25, .52, z0 + br * BIZ.pitch + .75);
  box(1.2, 1.05, 1.1, -1.15, .55, Lc / 2 + .7); box(1.2, 1.05, 1.1, 1.15, .55, Lc / 2 + .7);
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: .6 });
  box(.5, .8, .5, -.4, .45, z0 - 2.1, dark); box(.5, .8, .5, .4, .45, z0 - 2.1, dark);
  box(1.6, .35, .35, 0, .9, z0 - 2.8, new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: .4, metalness: .3 }));
  // exit-row markers
  const exitM = new THREE.MeshStandardMaterial({ color: 0x2fa36b, emissive: 0x1d7a4c, emissiveIntensity: .6 });
  [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .08), exitM); e.position.set(s * 1.6, .04, rowZ(o.w1) - .5); plane.add(e); });

  // wings, engines, tail planes
  const wingM = new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: .38, metalness: .25, side: THREE.DoubleSide });
  const wg = wingGeo([[1.96, zw - 1.3], [12.5, zw + 4.6], [12.5, zw + 5.9], [1.96, zw + 3.4]], .2);
  const flapM = new THREE.MeshStandardMaterial({ color: 0xc2cad4, roughness: .5, side: THREE.DoubleSide });
  const fg = wingGeo([[2.2, zw + 3.0], [11.5, zw + 5.4], [11.5, zw + 5.75], [2.2, zw + 3.45]], .05);
  const eg = new THREE.CylinderGeometry(.62, .55, 2.9, 32).rotateX(Math.PI / 2), ring = new THREE.TorusGeometry(.56, .07, 12, 32);
  const engM = new THREE.MeshStandardMaterial({ color: 0xdfe4ea, roughness: .3, metalness: .45 });
  [-1, 1].forEach(s => {
    const w = new THREE.Mesh(wg, wingM); w.scale.x = s; w.position.y = .3; w.castShadow = w.receiveShadow = true; plane.add(w);
    const f = new THREE.Mesh(fg, flapM); f.scale.x = s; f.position.y = .31; plane.add(f);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.1, 1.0), wingM); tip.position.set(s * 12.5, .8, zw + 5.2); tip.rotation.z = s * -.2; tip.castShadow = true; plane.add(tip);
    const e = new THREE.Mesh(eg, engM); e.position.set(s * 4.4, -.5, zw + .9); e.castShadow = true; plane.add(e);
    const r = new THREE.Mesh(ring, dark); r.position.set(s * 4.4, -.5, zw - .55); plane.add(r);
    const py = new THREE.Mesh(new THREE.BoxGeometry(.14, .5, 1.6), wingM); py.position.set(s * 4.4, .05, zw + 1.2); plane.add(py);
    const st = new THREE.Mesh(wingGeo([[.6, zt + 1.6], [4.9, zt + 3.6], [4.9, zt + 4.4], [.6, zt + 3.9]], .12), wingM); st.scale.x = s; st.position.y = 1.05; st.castShadow = true; plane.add(st);
  });

  // ---------- seats (instanced: thousands of parts stay fast on a phone) ----------
  const seats = o.seats.map(s => { const r = parseInt(s), l = s.slice(-1), biz = r <= br, L = biz ? BIZ : ECO; return { s, r, l, biz, x: L.x[l], z: rowZ(r), w: L.w, d: L.d }; });
  const idx = new Map(seats.map((p, i) => [p.s, i]));
  const mk = (geo, color, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .75 }), n); m.castShadow = m.receiveShadow = true; plane.add(m); return m; };
  const nE = seats.filter(p => !p.biz).length, nB = seats.length - nE;
  const part = biz => ({ cush: rbox(biz ? BIZ.w : ECO.w, .15, biz ? BIZ.d : ECO.d, .06), back: rbox(biz ? BIZ.w : ECO.w, biz ? 1.0 : .8, .14, .06) });
  const gE = part(false), gB = part(true);
  const M = { cushE: mk(gE.cush, 0xffffff, nE), backE: mk(gE.back, 0xffffff, nE), cushB: mk(gB.cush, 0xffffff, nB), backB: mk(gB.back, 0xffffff, nB),
    head: mk(rbox(.36, .16, .15, .04), 0xf7f7f4, nE), arm: mk(rbox(.06, .09, .44, .025), 0x3d434c, seats.length * 2), base: mk(new THREE.BoxGeometry(.3, .36, .3), 0x30353c, seats.length) };
  const where = []; let iE = 0, iB = 0, iA = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  const put = (mesh, i, x, y, z, rx = 0) => { q.setFromEuler(e.set(rx, 0, 0)); m4.compose(new THREE.Vector3(x, y, z), q, one); mesh.setMatrixAt(i, m4); };
  seats.forEach((p, k) => {
    const bh = p.biz ? 1.0 : .8;
    if (p.biz) { put(M.cushB, iB, p.x, .5, p.z); put(M.backB, iB, p.x, .57 + bh / 2, p.z + p.d / 2 - .02, .13); where.push(['B', iB++]); }
    else { put(M.cushE, iE, p.x, .48, p.z); put(M.backE, iE, p.x, .55 + bh / 2, p.z + p.d / 2 - .02, .13); put(M.head, iE, p.x, .55 + bh - .05, p.z + p.d / 2 + .06, .13); where.push(['E', iE++]); }
    put(M.arm, iA++, p.x - p.w / 2 - .02, .62, p.z); put(M.arm, iA++, p.x + p.w / 2 + .02, .62, p.z); put(M.base, k, p.x, .2, p.z);
  });
  Object.values(M).forEach(m => m.instanceMatrix.needsUpdate = true);
  // windows along both sides
  const winM = new THREE.InstancedMesh(rbox(.05, .3, .22, .04), new THREE.MeshStandardMaterial({ color: 0x24405f, roughness: .15, metalness: .6, clippingPlanes: clip }), (br + er) * 2);
  let wi = 0; const hwW = Math.sqrt(R * R - (1.02 - CY) ** 2) + .01;
  for (let r = 1; r <= br + er; r++) [-1, 1].forEach(s => put(winM, wi++, s * hwW, 1.02, rowZ(r) + (r <= br ? .1 : .05)));
  winM.instanceMatrix.needsUpdate = true; plane.add(winM); shellList.push(winM);

  // passengers sitting in taken seats
  const skins = [0xe0b48f, 0xc99470, 0xf0c9a5, 0xa8714f], hairs = [0x2a1f19, 0x3d2b1f, 0x111111, 0x6b4a2e];
  const headM = new THREE.InstancedMesh(new THREE.SphereGeometry(.105, 18, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }), seats.length);
  const hairM = new THREE.InstancedMesh(new THREE.SphereGeometry(.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * .55), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9 }), seats.length);
  const bodyM = new THREE.InstancedMesh(rbox(.34, .42, .22, .09), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), seats.length);
  [headM, hairM, bodyM].forEach(m => { m.castShadow = true; plane.add(m); });
  const shirts = [0x2f4d6e, 0x7a3b3b, 0x3d6b4f, 0x6d6d6d, 0xb08a4a, 0x2b2b38];
  function seatPeople() {
    const zero = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color();
    seats.forEach((p, k) => {
      if (!taken.has(p.s)) { headM.setMatrixAt(k, zero); hairM.setMatrixAt(k, zero); bodyM.setMatrixAt(k, zero); return; }
      const h = (p.r * 7 + p.l.charCodeAt(0)) % 4, y0 = p.biz ? .62 : .58;
      put(bodyM, k, p.x, y0 + .22, p.z + .06, .1); put(headM, k, p.x, y0 + .58, p.z + .04); put(hairM, k, p.x, y0 + .6, p.z + .07, -.35);
      headM.setColorAt(k, c.set(skins[h])); hairM.setColorAt(k, c.set(hairs[(h + p.r) % 4])); bodyM.setColorAt(k, c.set(shirts[(p.r + h) % 6]));
    });
    [headM, hairM, bodyM].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }

  // cabin interior, shown only in the view from the seat: side walls with real window openings, bins, ceiling
  const inside = new THREE.Group(); inside.visible = false; plane.add(inside);
  const z1 = z0 - 1.2, z2 = Lc / 2 + 1.4;
  const wallS = new THREE.Shape(); wallS.moveTo(z1, -.1); wallS.lineTo(z2, -.1); wallS.lineTo(z2, 2.4); wallS.lineTo(z1, 2.4); wallS.closePath();
  for (let r = 1; r <= br + er; r++) { const zc = rowZ(r) + (r <= br ? .1 : .05); wallS.holes.push(rrect(new THREE.Path(), zc - .13, .97, .26, .38, .11)); }
  const wallGeo = new THREE.ExtrudeGeometry(wallS, { depth: .09, bevelEnabled: false, curveSegments: 10 }).rotateY(-Math.PI / 2);
  const inM = new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: .8, emissive: 0x4a3f30, emissiveIntensity: .45, side: THREE.DoubleSide });
  [-1, 1].forEach(sd => {
    const w = new THREE.Mesh(wallGeo, inM); w.scale.x = sd; w.position.x = sd * 1.98; inside.add(w);
    const bin = new THREE.Mesh(rbox(.75, .42, Lc + 2, .08), new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: .6 })); bin.position.set(sd * 1.55, 2.0, 0); inside.add(bin);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, Lc + 2), new THREE.MeshBasicMaterial({ color: night ? 0x8fb8ff : 0xfff0d6 })); strip.position.set(sd * 1.17, 1.8, 0); inside.add(strip);
  });
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(4.1, .08, Lc + 3), inM); ceil.position.y = 2.42; inside.add(ceil);
  const eyeLamp = new THREE.PointLight(night ? 0xbfd2ff : 0xffe6c4, night ? 2.2 : 1.4, 4, 1.3); inside.add(eyeLamp);
  const shellParts = [];

  // the chosen seat: glowing ring and a warm light
  const selRing = new THREE.Mesh(new THREE.RingGeometry(.36, .5, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: .85, depthWrite: false }));
  selRing.position.y = .04; selRing.visible = false; plane.add(selRing);
  const selLight = new THREE.PointLight(0xff9a3c, 0, 3.5); plane.add(selLight);

  // ---------- sky: clouds below, shadow of the aircraft on them ----------
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .16 })); catcher.position.y = -7; catcher.receiveShadow = true; scene.add(catcher);
  const cTex = [cloudTex(3), cloudTex(11), cloudTex(23)], clouds = [], rr = rng(42);
  for (let i = 0; i < 170; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cTex[i % 3], color: PAL.cl, transparent: true, opacity: .75 + rr() * .25, depthWrite: false, fog: true }));
    const far = i >= 110, s = far ? 30 + rr() * 50 : 18 + rr() * 34; sp.scale.set(s, s * (far ? .35 : .55), 1);
    sp.position.set(far ? (rr() < .5 ? -1 : 1) * (60 + rr() * 120) : (rr() - .5) * 200, far ? -5 + rr() * 7 : -9 - rr() * 14, (rr() - .5) * 260); scene.add(sp); clouds.push(sp);
  }

  // ---------- camera: drag to turn, wheel or buttons to zoom ----------
  const cam = { t: new THREE.Vector3(0, .4, 0), th: .55, ph: .95, r: 12 };
  const fitR = () => { const fov = camera.fov * Math.PI / 180, a = Math.max(camera.aspect, .3); return Math.max((Lc + 12) / 2 / Math.tan(fov / 2), 14 / (Math.tan(fov / 2) * a)) * 1.02; };
  let fly = null;
  const flyTo = (dst, ms = 1400) => { fly = { from: { t: cam.t.clone(), th: cam.th, ph: cam.ph, r: cam.r }, to: dst, t0: performance.now(), ms }; };
  const overview = () => ({ t: new THREE.Vector3(0, 0, 1), th: 0, ph: .015, r: fitR() });
  const wide = () => 1 / Math.max(.55, Math.min(1.1, camera.aspect * 1.25));
  const cabinView = () => ({ t: new THREE.Vector3(0, .2, rowZ(Math.round(br + er * .3))), th: .7, ph: .82, r: 19 * wide() });
  const seatView = p => ({ t: new THREE.Vector3(p.x * .6, .5, p.z), th: cam.th, ph: Math.min(Math.max(cam.ph, .5), .9), r: 9 * wide() });
  const placeCam = () => {
    const sp = Math.sin(cam.ph); camera.position.set(cam.t.x + cam.r * sp * Math.sin(cam.th), cam.t.y + cam.r * Math.cos(cam.ph), cam.t.z + cam.r * sp * Math.cos(cam.th));
    camera.up.set(0, 1, 0); if (cam.ph < .05) camera.up.set(-Math.sin(cam.th), 0, -Math.cos(cam.th)); camera.lookAt(cam.t);
  };
  let down = null, moved = 0, hover = -1, sel = -1, taken = new Set(), started = false;
  const cv = renderer.domElement; cv.style.touchAction = 'pan-y';
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pickAt = (cx, cy) => {
    const b = cv.getBoundingClientRect(); ndc.set((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects([M.cushE, M.backE, M.cushB, M.backB, M.head], false)[0]; if (!hit) return -1;
    const kind = hit.object === M.cushB || hit.object === M.backB ? 'B' : 'E';
    return where.findIndex(w => w[0] === kind && w[1] === hit.instanceId);
  };
  cv.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY, th: cam.th, ph: cam.ph, touch: ev.pointerType !== 'mouse' }; moved = 0; fly = null; hint.classList.add('gone'); });
  window.addEventListener('pointermove', ev => {
    if (down) {
      const dx = ev.clientX - down.x, dy = ev.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      cam.th = down.th - dx * .006; if (!down.touch) cam.ph = Math.max(.015, Math.min(1.35, down.ph - dy * .005));
    } else if (ev.target === cv && ev.pointerType === 'mouse') { const k = pickAt(ev.clientX, ev.clientY); if (k !== hover) { hover = k; paint(); cv.style.cursor = k >= 0 && !taken.has(seats[k].s) ? 'pointer' : 'grab'; } }
  });
  window.addEventListener('pointerup', ev => {
    if (!down) return; const wasTap = moved < 8; down = null;
    if (wasTap && ev.target === cv) { const k = pickAt(ev.clientX, ev.clientY); if (k >= 0 && !taken.has(seats[k].s) && o.onPick) o.onPick(seats[k].s); }
  });
  cv.addEventListener('wheel', ev => { ev.preventDefault(); fly = null; cam.r = Math.max(3, Math.min(fitR() * 1.2, cam.r * (1 + ev.deltaY * .0012))); }, { passive: false });
  tools.onclick = ev => { const z = ev.target.dataset && ev.target.dataset.z; if (!z) return; hint.classList.add('gone');
    if (z === 'in') flyTo({ t: cam.t.clone(), th: cam.th, ph: cam.ph, r: Math.max(3, cam.r * .65) }, 450);
    if (z === 'out') flyTo({ t: cam.t.clone(), th: cam.th, ph: cam.ph, r: Math.min(fitR(), cam.r * 1.5) }, 450);
    if (z === 'all') flyTo(cam.r > fitR() * .7 ? (sel >= 0 ? seatView(seats[sel]) : cabinView()) : overview(), 1500); };

  // ---------- colours ----------
  const C = { eco: new THREE.Color(0xf1ebdf), biz: new THREE.Color(0xc58f52), tk: new THREE.Color(0x56606c), sel: new THREE.Color(0xff8a1f), hov: new THREE.Color(0xffc68a) };
  const tmp = new THREE.Color();
  function paint() {
    seats.forEach((p, k) => {
      const base = k === sel ? C.sel : taken.has(p.s) ? C.tk : k === hover ? C.hov : p.biz ? C.biz : C.eco;
      const [kind, i] = where[k];
      (kind === 'B' ? M.cushB : M.cushE).setColorAt(i, base);
      (kind === 'B' ? M.backB : M.backE).setColorAt(i, tmp.copy(base).multiplyScalar(k === sel ? 1 : .88));
    });
    [M.cushE, M.backE, M.cushB, M.backB].forEach(m => { if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    const lk = sel >= 0 ? sel : hover >= 0 && !taken.has(seats[hover].s) ? hover : -1;
    label.innerHTML = lk >= 0 && o.labelOf ? o.labelOf(seats[lk].s, lk === sel) : ''; label.dataset.k = lk;
  }

  // ---------- the view from the chosen seat (same aircraft, same sky) ----------
  const eyeEl = document.createElement('div'); eyeEl.className = 'w3d';
  const r2 = new THREE.WebGLRenderer({ antialias: true }); r2.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  r2.outputColorSpace = THREE.SRGBColorSpace; r2.toneMapping = THREE.ACESFilmicToneMapping; r2.toneMappingExposure = 1.05; r2.localClippingEnabled = true;
  eyeEl.appendChild(r2.domElement);
  const eyeCam = new THREE.PerspectiveCamera(66, 1, .03, 900), eyePos = new THREE.Vector3(), eyeLook = new THREE.Vector3();
  let eyeSeat = -1;
  function aimEye(k) {
    eyeSeat = k; if (k < 0) return; const p = seats[k], sd = p.x < 0 ? -1 : 1;
    const win = Math.abs(p.x) > (p.biz ? 1.2 : 1.3);
    eyePos.set(p.x - sd * .03, (p.biz ? .62 : .58) + (win ? .6 : .92), p.z + (win ? .12 : .3));
    if (win) eyeLook.set(sd * 6, .55, p.z - 1.5); else eyeLook.set(sd * 6, .55, p.z - 3.6);
  }
  const inView = e => { if (!e.isConnected) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.bottom > 0 && b.top < innerHeight; };
  const eyeVisible = () => inView(eyeEl);
  const resizeEye = () => { const w = eyeEl.clientWidth || 300, h = eyeEl.clientHeight || 260; r2.setSize(w, h, false); eyeCam.aspect = w / h; eyeCam.updateProjectionMatrix(); };
  const ro2 = 'ResizeObserver' in window ? new ResizeObserver(resizeEye) : null; ro2 && ro2.observe(eyeEl);

  // ---------- frame ----------
  const v3 = new THREE.Vector3();
  const resize = () => { const w = el.clientWidth || 300, h = el.clientHeight || 300; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null; ro && ro.observe(el);
  const stop = loop(el, (dt, time) => {
    if (fly) {
      const k = Math.min(1, (performance.now() - fly.t0) / fly.ms), s = ease(k), a = fly.from, b = fly.to;
      cam.t.lerpVectors(a.t, b.t, s); cam.th = a.th + (b.th - a.th) * s; cam.ph = a.ph + (b.ph - a.ph) * s; cam.r = a.r + (b.r - a.r) * s; if (k >= 1) fly = null;
    }
    placeCam();
    for (const c of clouds) { c.position.z += dt * 3.2; if (c.position.z > 130) c.position.z -= 260; }
    if (sel >= 0) { const pul = .5 + .5 * Math.sin(time * 4); selRing.scale.setScalar(1 + pul * .25); selRing.material.opacity = .55 + pul * .4; selLight.intensity = 1.2 + pul * 1.6; }
    const lk = +label.dataset.k;
    if (lk >= 0 && label.innerHTML) {
      const p = seats[lk]; v3.set(p.x, 1.45, p.z).project(camera);
      const x = (v3.x * .5 + .5) * el.clientWidth, y = (-v3.y * .5 + .5) * el.clientHeight;
      label.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; label.style.opacity = v3.z < 1 ? 1 : 0;
    }
    if (inView(el)) renderer.render(scene, camera);
    if (eyeSeat >= 0 && eyeVisible()) {
      shellList.forEach(m => m.visible = false); inside.visible = true; const rv = selRing.visible, li = selLight.intensity; selRing.visible = false; selLight.intensity = 0;
      eyeCam.position.copy(eyePos).add(v3.set(Math.sin(time * .6) * .006, Math.sin(time * .9) * .008, 0)); eyeCam.lookAt(eyeLook); eyeLamp.position.copy(eyePos).add(v3.set(0, .9, .2));
      r2.render(scene, eyeCam);
      shellList.forEach(m => m.visible = true); inside.visible = false; selRing.visible = rv; selLight.intensity = li;
    }
  }, () => inView(el) || eyeVisible());

  const api = {
    el, eyeEl,
    update({ taken: tk, selected }) {
      taken = tk; const k = selected ? idx.get(selected) ?? -1 : -1; const changed = k !== sel; sel = k;
      if (sel >= 0) { const p = seats[sel]; selRing.position.set(p.x, .04, p.z); selRing.visible = true; selLight.position.set(p.x, 1.6, p.z); } else { selRing.visible = false; selLight.intensity = 0; }
      paint(); seatPeople(); resize(); resizeEye();
      aimEye(sel >= 0 ? sel : idx.get(o.defaultSeat) ?? -1);
      if (!started) { started = true; Object.assign(cam, overview()); placeCam(); setTimeout(() => flyTo(sel >= 0 ? seatView(seats[sel]) : cabinView(), 2600), 500); }
      else if (changed && sel >= 0) flyTo(seatView(seats[sel]), 1100);
    },
    dispose() { stop(); ro && ro.disconnect(); ro2 && ro2.disconnect(); renderer.dispose(); r2.dispose(); el.remove(); eyeEl.remove(); }
  };
  return api;
}

/* ======================= the view out of the window ======================= */
export function createWindow() {
  const el = document.createElement('div'); el.className = 'w3d';
  const renderer = makeRenderer(el);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 4 / 3, .05, 2000);
  const world = new THREE.Group(); scene.add(world);       // mirrored for seats on the left side

  // sky dome with a soft sun
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h > 0. ? mix(hor, top, pow(clamp(h,0.,1.), .55)) : mix(hor, bot, pow(clamp(-h,0.,1.), .4));
        float s = max(dot(normalize(vP), normalize(sunDir)), 0.); c += sunCol * (pow(s, 600.) * 2.5 + pow(s, 12.) * .45);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  scene.add(sky);
  const sunLight = new THREE.DirectionalLight(0xffffff, 2); scene.add(sunLight); scene.add(sunLight.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8aa0b8, 1); scene.add(hemi);
  const cabinLight = new THREE.PointLight(0xffe6c4, 3, 7, 1.2); cabinLight.position.set(-.2, 2.3, .4); scene.add(cabinLight);
  const fill = new THREE.PointLight(0xfff1de, 2.2, 5, 1.2); fill.position.set(.1, 1.4, 1.2); scene.add(fill);

  // clouds: a deck far below and wisps at our height, drifting past as we fly
  const cTex = [cloudTex(5), cloudTex(17), cloudTex(29)], clouds = [], rr = rng(9);
  const cloudM = [];
  for (let i = 0; i < 170; i++) {
    const m = new THREE.SpriteMaterial({ map: cTex[i % 3], transparent: true, depthWrite: false, fog: false }); cloudM.push(m);
    const sp = new THREE.Sprite(m), low = i < 140, s = low ? 70 + rr() * 150 : 18 + rr() * 30;
    sp.scale.set(s, s * (low ? .42 : .3), 1); sp.position.set(25 + rr() * (low ? 700 : 200), low ? -90 - rr() * 70 : -8 + rr() * 30, (rr() - .5) * 1400);
    sp.userData.v = low ? 9 + rr() * 4 : 30 + rr() * 10; world.add(sp); clouds.push(sp);
  }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const a = rr() * Math.PI, b = rr() * .9 + .05; return i % 3 === 0 ? Math.cos(a) * 1200 * Math.cos(b) + 600 : i % 3 === 1 ? Math.sin(b) * 1200 : (rr() - .5) * 2400; }), 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false }));
  world.add(stars);

  // the wing, with flaps, winglet and engine
  const wingG = new THREE.Group(); world.add(wingG);
  const wm = new THREE.MeshStandardMaterial({ color: 0xf1f4f8, roughness: .35, metalness: .2, emissive: 0x2a3440, emissiveIntensity: .6, side: THREE.DoubleSide });
  const w = new THREE.Mesh(wingGeo([[1.8, -2.2], [17, 4.6], [17, 6.2], [1.8, 2.6]], .35), wm); wingG.add(w);
  const fl = new THREE.Mesh(wingGeo([[2.5, 2.1], [15.5, 5.6], [15.5, 6.0], [2.5, 2.55]], .06), new THREE.MeshStandardMaterial({ color: 0xbac4cf, roughness: .5, side: THREE.DoubleSide })); fl.position.y = .01; wingG.add(fl);
  const tipW = new THREE.Mesh(new THREE.BoxGeometry(.12, 2.2, 1.6), wm); tipW.position.set(17, 1, 5.3); tipW.rotation.z = -.25; wingG.add(tipW);
  const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.05, .95, 4.4, 36).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdde3ea, roughness: .25, metalness: .5 })); eng.position.set(6.2, -1.3, .4); wingG.add(eng);
  const inlet = new THREE.Mesh(new THREE.TorusGeometry(.97, .12, 12, 36), new THREE.MeshStandardMaterial({ color: 0x2a3038 })); inlet.position.set(6.2, -1.3, -1.8); wingG.add(inlet);
  wingG.position.set(0, -.9, 0);

  // cabin wall with a real window recess, shade, and the seat in front
  const wallShape = rrect(new THREE.Shape(), -4, -2, 8, 6.5, .01);
  wallShape.holes.push(rrect(new THREE.Path(), -.26, .86, .52, .78, .24));
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf3ede2, roughness: .8 });
  const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallShape, { depth: .16, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 24 }), wallM);
  wall.rotation.y = -Math.PI / 2; wall.position.x = 1.24; scene.add(wall);
  const linerS = rrect(new THREE.Shape(), -.36, .74, .72, 1.02, .33); linerS.holes.push(rrect(new THREE.Path(), -.26, .86, .52, .78, .24));
  const liner = new THREE.Mesh(new THREE.ExtrudeGeometry(linerS, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3, curveSegments: 24 }), new THREE.MeshStandardMaterial({ color: 0xfbf9f4, roughness: .6 }));
  liner.rotation.y = -Math.PI / 2; liner.position.x = 1.06; scene.add(liner);
  const shade = new THREE.Mesh(rbox(.03, .2, .52, .02), new THREE.MeshStandardMaterial({ color: 0xe2dbcf, roughness: .8 })); shade.rotation.y = 0; shade.position.set(1.16, 1.55, 0); scene.add(shade);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(.6, .9).rotateY(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .06, roughness: .05, metalness: 0 })); glass.position.set(1.42, 1.25, 0); scene.add(glass);
  const seatM = new THREE.MeshStandardMaterial({ color: 0x3a4450, roughness: .7 });
  const seatsAhead = [.62, .12, -.38].map(x => { const s = new THREE.Group(); const b = new THREE.Mesh(rbox(.46, .95, .16, .08), seatM); b.position.y = .95; s.add(b);
    const h = new THREE.Mesh(rbox(.34, .2, .17, .04), new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: .9 })); h.position.set(0, 1.32, -.01); s.add(h); s.position.set(x, 0, -.82); s.rotation.x = -.12; scene.add(s); return s; });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(.1, .5, 4), wallM); panel.position.set(1.15, .25, 0); scene.add(panel);

  let state = null;
  const sway = new THREE.Vector3();
  const resize = () => { const wdt = el.clientWidth || 300, h = el.clientHeight || 225; renderer.setSize(wdt, h, false); camera.aspect = wdt / h; camera.updateProjectionMatrix(); };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null; ro && ro.observe(el);
  const stop = loop(el, (dt, time) => {
    if (!state) return;
    for (const c of clouds) { c.position.z += dt * c.userData.v; if (c.position.z > 700) c.position.z -= 1400; }
    wingG.rotation.x = Math.sin(time * 1.7) * .004; tipW.position.y = 1 + Math.sin(time * 1.7) * .03;
    sway.set(Math.sin(time * .6) * .006, Math.sin(time * .9) * .008, Math.sin(time * .5) * .006);
    camera.position.copy(state.eye).add(sway); camera.lookAt(state.look);
    renderer.render(scene, camera);
  });

  return {
    el,
    set({ pos, left, wing, biz, hour }) {
      const night = hour < 5 || hour >= 22, warm = !night && (hour < 8 || hour >= 18);
      const P = night ? { top: 0x040a1c, hor: 0x1a2a52, bot: 0x0c1530, sun: 0x9fb2e0, cl: 0x4a5878, li: .35, ex: .8, sd: [.3, .35, -.6] }
        : warm ? { top: 0x27427e, hor: 0xf09868, bot: 0xf6c28c, sun: 0xffb469, cl: 0xffd8b8, li: 1.8, ex: 1.0, sd: hour < 8 ? [.8, .07, -.55] : [.8, .07, .55] }
        : { top: 0x1c5fc2, hor: 0x9fcdf5, bot: 0xe7f3fd, sun: 0xfff4de, cl: 0xffffff, li: 2.6, ex: 1.05, sd: [.55, .6, -.3] };
      skyU.top.value.set(P.top); skyU.hor.value.set(P.hor); skyU.bot.value.set(P.bot); skyU.sunCol.value.set(P.sun);
      skyU.sunDir.value.set(P.sd[0], P.sd[1], left ? -P.sd[2] : P.sd[2]).normalize();
      sunLight.color.set(P.sun); sunLight.intensity = P.li; sunLight.position.copy(skyU.sunDir.value).multiplyScalar(50);
      hemi.intensity = night ? .5 : 1.7; cabinLight.intensity = night ? 3.2 : 2.4; renderer.toneMappingExposure = P.ex;
      cloudM.forEach(m => m.color.set(P.cl)); stars.visible = night;
      world.scale.z = left ? -1 : 1; wingG.visible = !!wing;
      seatM.color.set(biz ? 0x7a5432 : 0x3a4450);
      const x = pos === 'window' ? .22 : pos === 'middle' ? -.15 : -.6;
      state = { eye: new THREE.Vector3(x, 1.2, .1), look: pos === 'window' ? new THREE.Vector3(1.3, .98, .02) : new THREE.Vector3(1.3, .9, -.38) };
      seatsAhead.forEach((s, i) => s.visible = pos === 'window' ? i === 0 : pos === 'middle' ? i <= 1 : true);
      resize();
    },
    dispose() { stop(); ro && ro.disconnect(); renderer.dispose(); el.remove(); }
  };
}
