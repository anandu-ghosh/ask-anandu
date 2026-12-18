const R = 6;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1530);
scene.fog = new THREE.FogExp2(0x0a1530, 0.016);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 300);

// lights
const amb = new THREE.AmbientLight(0x4a6aa8, 0.9);
scene.add(amb);
const moon = new THREE.DirectionalLight(0xc4d6ff, 1.1);
moon.position.set(-8, 14, -10);
scene.add(moon);
// full moon
const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(4.5, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff4d6, fog: false }),
);
moonMesh.position.set(-40, 13, -55);
scene.add(moonMesh);
const gc = document.createElement('canvas');
gc.width = gc.height = 128;
const gx = gc.getContext('2d'),
  gr = gx.createRadialGradient(64, 64, 10, 64, 64, 64);
gr.addColorStop(0, 'rgba(255,244,214,0.55)');
gr.addColorStop(1, 'rgba(255,244,214,0)');
gx.fillStyle = gr;
gx.fillRect(0, 0, 128, 128);
const halo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(gc),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  }),
);
halo.scale.set(34, 34, 1);
halo.position.copy(moonMesh.position);
scene.add(halo);
// sun
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(4, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false }),
);
scene.add(sunMesh);
const sunHalo = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: halo.material.map,
    color: 0xffd27a,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
    transparent: true,
  }),
);
sunHalo.scale.set(52, 52, 1);
scene.add(sunHalo);
const sunLight = new THREE.DirectionalLight(0xfff0d0, 0);
scene.add(sunLight);

// ground
const ground = new THREE.Mesh(
  new THREE.RingGeometry(R - 0.02, 260, 64, 1).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x16261c, roughness: 1 }),
);
ground.position.y = -0.1;
scene.add(ground);

// rocks
for (let i = 0; i < 46; i++) {
  const a = (i / 46) * Math.PI * 2 + Math.random() * 0.1,
    r = R + 0.2 + Math.random() * 0.9,
    s = 0.3 + Math.random() * 0.5;
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(s, 1),
    new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: 0.95, flatShading: true }),
  );
  m.position.set(Math.cos(a) * r, s * 0.2 - 0.05, Math.sin(a) * r);
  m.scale.y = 0.6 + Math.random() * 0.3;
  m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  scene.add(m);
}
// reeds
const reedMat = new THREE.MeshStandardMaterial({ color: 0x4a8a52, roughness: 1 });
const reeds = []; // pivot at the base so they can bend in the wind
for (let i = 0; i < 130; i++) {
  const a = Math.random() * Math.PI * 2,
    r = R + 0.8 + Math.random() * 3,
    h = 0.8 + Math.random() * 1.6;
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.03, h, 5).translate(0, h / 2, 0),
    reedMat,
  );
  m.position.set(Math.cos(a) * r, -0.1, Math.sin(a) * r);
  const rx = (Math.random() - 0.5) * 0.2,
    rz = (Math.random() - 0.5) * 0.2;
  m.rotation.set(rx, 0, rz);
  reeds.push({ m, rx, rz, w: Math.random() * 6.283, k: 0.6 + Math.random() * 0.8 });
  scene.add(m);
}
// grass tufts and lily pads
const grassMat = new THREE.MeshStandardMaterial({ color: 0x5a9a5a, roughness: 1 });
for (let i = 0; i < 220; i++) {
  const a = Math.random() * Math.PI * 2,
    r = R + 0.5 + Math.random() * 5,
    h = 0.4 + Math.random() * 0.7;
  const m = new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 4), grassMat);
  m.position.set(Math.cos(a) * r, h / 2 - 0.1, Math.sin(a) * r);
  m.rotation.z = (Math.random() - 0.5) * 0.4;
  scene.add(m);
}
const padMat = new THREE.MeshStandardMaterial({
  color: 0x3d8a4a,
  roughness: 0.8,
  side: THREE.DoubleSide,
});
for (let i = 0; i < 9; i++) {
  const a = Math.random() * Math.PI * 2,
    r = 3.8 + Math.random() * 1.7;
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(0.3 + Math.random() * 0.25, 18).rotateX(-Math.PI / 2),
    padMat,
  );
  m.position.set(Math.cos(a) * r, 0.07, Math.sin(a) * r);
  scene.add(m);
}
// forest (instanced pine trees) around the pond
const treeN = 1200;
const trunkM = new THREE.InstancedMesh(
  new THREE.CylinderGeometry(0.14, 0.2, 1.2, 6),
  new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1 }),
  treeN,
);
const coneGeo = new THREE.ConeGeometry(1.1, 3, 7);
const leafMat = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true });
const leafM = new THREE.InstancedMesh(coneGeo, leafMat, treeN),
  leafM2 = new THREE.InstancedMesh(coneGeo, leafMat, treeN);
{
  const dm = new THREE.Object3D(),
    tc = new THREE.Color();
  for (let i = 0; i < treeN; i++) {
    const a = Math.random() * 6.283,
      r = 13 + Math.pow(Math.random(), 0.8) * 105,
      s = 0.8 + Math.random() * 1.1,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r;
    dm.rotation.set(0, Math.random() * 6, 0);
    dm.position.set(x, 0.6 * s - 0.1, z);
    dm.scale.set(s, s, s);
    dm.updateMatrix();
    trunkM.setMatrixAt(i, dm.matrix);
    dm.position.set(x, 2.5 * s - 0.1, z);
    dm.updateMatrix();
    leafM.setMatrixAt(i, dm.matrix);
    dm.position.set(x, 4.1 * s - 0.1, z);
    dm.scale.set(s * 0.7, s * 0.75, s * 0.7);
    dm.updateMatrix();
    leafM2.setMatrixAt(i, dm.matrix);
    tc.setHSL(0.27 + Math.random() * 0.07, 0.45, 0.2 + Math.random() * 0.12);
    leafM.setColorAt(i, tc);
    leafM2.setColorAt(i, tc);
  }
  leafM.instanceColor.needsUpdate = true;
  leafM2.instanceColor.needsUpdate = true;
}
scene.add(trunkM, leafM, leafM2);
// stars
const sp = [];
for (let i = 0; i < 500; i++) {
  const u = Math.random() * Math.PI * 2,
    v = Math.random() * 1.3,
    r = 90;
  sp.push(Math.cos(u) * Math.sin(v) * r, Math.cos(v) * r + 5, Math.sin(u) * Math.sin(v) * r);
}
const sg = new THREE.BufferGeometry();
sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(
  sg,
  new THREE.PointsMaterial({ color: 0xcfe4ff, size: 0.6, fog: false, transparent: true }),
);
scene.add(stars);
// fireflies
const fp = [];
for (let i = 0; i < 40; i++)
  fp.push((Math.random() - 0.5) * 20, 0.5 + Math.random() * 2.5, (Math.random() - 0.5) * 20);
const fg = new THREE.BufferGeometry();
fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
const flies = new THREE.Points(
  fg,
  new THREE.PointsMaterial({ color: 0xbaffd0, size: 0.09, transparent: true, opacity: 0.8 }),
);
scene.add(flies);

// water
// pond bottom + koi fish (visible through clear daytime water)
// moving light-ripple (caustic) pattern on the pond floor
const cTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'),
    im = x.createImageData(128, 128);
  for (let j = 0; j < 128; j++)
    for (let i = 0; i < 128; i++) {
      const u = (i / 128) * 6.2832,
        v = (j / 128) * 6.2832,
        a = Math.sin(u * 2 + Math.sin(v * 3) * 1.3) + Math.sin(v * 2 + Math.sin(u * 3) * 1.3);
      const w = Math.pow(1 - Math.min(1, Math.abs(a) * 0.9), 5),
        val = Math.floor(185 + 70 * w),
        k = (j * 128 + i) * 4;
      im.data[k] = im.data[k + 1] = im.data[k + 2] = val;
      im.data[k + 3] = 255;
    }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
})();
const bottom = new THREE.Mesh(
  new THREE.CircleGeometry(R, 48).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0xb09c70, roughness: 1, map: cTex }),
);
bottom.position.y = -0.9;
scene.add(bottom);
const pondWall = new THREE.Mesh(
  new THREE.CylinderGeometry(R, R, 0.85, 48, 1, true),
  new THREE.MeshStandardMaterial({ color: 0x6a5a40, roughness: 1, side: THREE.BackSide }),
);
pondWall.position.y = -0.52;
scene.add(pondWall);
for (let i = 0; i < 40; i++) {
  const a = Math.random() * 6.28,
    r = Math.random() * (R - 0.4),
    s = 0.08 + Math.random() * 0.15;
  const p = new THREE.Mesh(
    new THREE.IcosahedronGeometry(s, 0),
    new THREE.MeshStandardMaterial({ color: 0x6b6558, roughness: 1 }),
  );
  p.position.set(Math.cos(a) * r, -0.9 + s * 0.4, Math.sin(a) * r);
  scene.add(p);
}
// more stones on the pond floor
const stoneCols = [0x6b6558, 0x7a7468, 0x8a8578, 0x57534a, 0xa59d88];
for (let i = 0; i < 110; i++) {
  const a = Math.random() * 6.28,
    r = Math.sqrt(Math.random()) * (R - 0.3),
    s = 0.06 + Math.pow(Math.random(), 2) * 0.3;
  const m = new THREE.Mesh(
    new THREE.IcosahedronGeometry(s, 1),
    new THREE.MeshStandardMaterial({
      color: stoneCols[i % 5],
      roughness: 0.95,
      flatShading: true,
    }),
  );
  m.scale.y = 0.55 + Math.random() * 0.3;
  m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  m.position.set(Math.cos(a) * r, -0.9 + s * 0.3, Math.sin(a) * r);
  scene.add(m);
}
// lotus plants: roots and stems under the water, leaves and flowers on top
const stemM = new THREE.MeshStandardMaterial({ color: 0x4d8a4a, roughness: 0.8 }),
  rootM = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 1 });
const lotusLeafM = new THREE.MeshStandardMaterial({
  color: 0x2f8a46,
  roughness: 0.7,
  side: THREE.DoubleSide,
});
const lotusPetM = new THREE.MeshStandardMaterial({
  color: 0xff9ec4,
  roughness: 0.55,
  emissive: 0xff6a9a,
  emissiveIntensity: 0.12,
  side: THREE.DoubleSide,
});
const lotusPlants = [];
[
  [-2.2, 1.6],
  [1.9, -2.3],
  [2.8, 2.1],
  [-3.0, -1.9],
  [0.4, 3.3],
  [-0.9, -0.6],
  [3.4, -0.4],
].forEach(([x, z], i) => {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  scene.add(grp);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.0, 6), stemM);
  stem.position.y = -0.4;
  grp.add(stem);
  const pr = new THREE.Group();
  pr.rotation.y = Math.random() * 6.28;
  grp.add(pr);
  const rh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.9, 7), rootM);
  rh.rotation.z = Math.PI / 2;
  rh.position.y = -0.86;
  pr.add(rh);
  for (let k = 0; k < 10; k++) {
    const piv = new THREE.Group(),
      len = 0.3 + Math.random() * 0.35;
    piv.position.y = -0.72 - Math.random() * 0.1;
    piv.rotation.set(0, Math.random() * 6.28, Math.PI / 2 + 0.35 + Math.random() * 0.5);
    const sd = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, len, 4), rootM);
    sd.position.y = len / 2;
    piv.add(sd);
    grp.add(piv);
  }
  const leaf = new THREE.Mesh(
    new THREE.CircleGeometry(0.5 + Math.random() * 0.3, 24).rotateX(-Math.PI / 2),
    lotusLeafM,
  );
  leaf.position.y = 0.1;
  grp.add(leaf);
  const o = { leaf, w: Math.random() * 6, pets: null, fl: null };
  if (i % 2 === 0) {
    const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 1.3, 6), stemM);
    s2.position.set(0.5, -0.25, 0.25);
    grp.add(s2);
    const fl = new THREE.Group();
    fl.position.set(0.5, 0.42, 0.25);
    grp.add(fl);
    const pg = new THREE.SphereGeometry(0.1, 8, 6),
      pets = [];
    for (let k = 0; k < 12; k++) {
      const pv = new THREE.Group();
      pv.rotation.order = 'YXZ';
      pv.rotation.y = (k / 12) * 6.2832 + (k % 2 ? 0.26 : 0);
      const pm = new THREE.Mesh(pg, lotusPetM);
      pm.scale.set(0.5, k % 2 ? 1.2 : 1.5, 0.18);
      pm.position.y = k % 2 ? 0.1 : 0.13;
      pv.add(pm);
      fl.add(pv);
      pets.push([pv, k % 2 ? 0 : 0.18]);
    }
    fl.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xffc400, roughness: 0.6 }),
      ),
    );
    o.pets = pets;
    o.fl = fl;
  }
  lotusPlants.push(o);
});
function updateLotus(t, bloom) {
  for (const p of lotusPlants) {
    p.leaf.rotation.z = Math.sin(t * 0.8 + p.w) * 0.03;
    p.leaf.position.y = 0.1 + Math.sin(t * 1.1 + p.w) * 0.008;
    if (p.fl) {
      for (const [pv, off] of p.pets) pv.rotation.x = 0.12 + off * bloom + bloom * 0.95;
      p.fl.scale.setScalar(0.7 + 0.3 * bloom);
    }
  }
}
const fishes = [],
  fcols = [0xff6a1f, 0xffffff, 0xe8372c, 0xffb02e, 0xf2e6c8];
for (let i = 0; i < 8; i++) {
  const g = new THREE.Group(),
    mat = new THREE.MeshStandardMaterial({ color: fcols[i % fcols.length], roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), mat);
  body.scale.set(2.2, 0.7, 0.9);
  g.add(body);
  const tail = new THREE.Group();
  tail.position.x = -0.4;
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.38, 3).rotateZ(-Math.PI / 2), mat);
  fin.position.x = -0.15;
  fin.scale.z = 0.2;
  tail.add(fin);
  g.add(tail);
  g.scale.setScalar(0.9 + Math.random() * 0.6);
  scene.add(g);
  fishes.push({
    g,
    tail,
    r: 1 + Math.random() * 3.8,
    v: (0.5 + Math.random() * 0.5) * (Math.random() < 0.5 ? 1 : -1),
    a: Math.random() * 6.28,
    y: -0.25 - Math.random() * 0.45,
    w: Math.random() * 6,
    boost: 0,
  });
}
// betta fish: small, with an undulating segmented body, translucent ray fins and physics-based swimming
function finTex(cIn, cOut) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, cIn);
  g.addColorStop(0.42, cIn);
  g.addColorStop(1, cOut);
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,255,255,0.3)';
  x.lineWidth = 1.2;
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * 6.2832;
    x.beginPath();
    x.moveTo(128, 128);
    x.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128);
    x.stroke();
  }
  x.globalCompositeOperation = 'destination-in';
  const m = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(0.55, 'rgba(0,0,0,0.85)');
  m.addColorStop(0.96, 'rgba(0,0,0,0.5)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = m;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
function finGeo(rad, seg, start, len) {
  const g = new THREE.CircleGeometry(rad, seg, start, len),
    p = g.attributes.position;
  for (let i = 1; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      k = 1 + 0.045 * (i % 2 ? 1 : -1);
    p.setXY(i, x * k, y * k);
  }
  return g;
}
const bettaList = [];
function makeBetta(body, head, cIn, cOut, sc) {
  const fm = new THREE.MeshLambertMaterial({
    map: finTex(cIn, cOut),
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  const bm = new THREE.MeshStandardMaterial({ color: body, roughness: 0.45 }),
    hm = new THREE.MeshStandardMaterial({ color: head, roughness: 0.45 });
  const g = new THREE.Group();
  const front = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), bm);
  front.scale.set(1.05, 0.4, 0.32);
  front.position.x = 0.05;
  g.add(front);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), hm);
  hd.position.set(0.3, 0.015, 0);
  hd.scale.set(1.3, 0.85, 0.8);
  g.add(hd);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x050505 });
  for (const z of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), eyeM);
    e.position.set(0.4, 0.05, z * 0.095);
    g.add(e);
  }
  const mid = new THREE.Group();
  mid.position.x = -0.12;
  g.add(mid);
  const rear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.5, 10).rotateZ(Math.PI / 2), bm);
  rear.position.x = -0.22;
  rear.scale.set(1, 0.8, 0.7);
  mid.add(rear);
  const tailG = new THREE.Group();
  tailG.position.x = -0.42;
  mid.add(tailG);
  tailG.add(new THREE.Mesh(finGeo(0.75, 30, Math.PI / 2, Math.PI), fm));
  const dor = new THREE.Mesh(finGeo(0.38, 18, 0, Math.PI), fm);
  dor.position.set(-0.06, 0.09, 0);
  dor.scale.x = 1.6;
  mid.add(dor);
  const ven = new THREE.Mesh(finGeo(0.42, 18, Math.PI, Math.PI), fm);
  ven.position.set(-0.04, -0.09, 0);
  ven.scale.x = 1.4;
  mid.add(ven);
  const pecs = [];
  for (const z of [-1, 1]) {
    const pg = new THREE.Group();
    pg.position.set(0.17, -0.04, z * 0.1);
    const pf = new THREE.Mesh(finGeo(0.12, 10, 0, Math.PI * 2), fm);
    pf.position.x = -0.07;
    pg.add(pf);
    g.add(pg);
    pecs.push([pg, z]);
  }
  g.scale.setScalar(0.001);
  scene.add(g);
  const a = Math.random() * 6.283,
    r = Math.random() * (R - 1.6),
    h = Math.random() * 6.283,
    cr = 0.5 + Math.random() * 0.3;
  bettaList.push({
    g,
    mid,
    tailG,
    pecs,
    x: Math.cos(a) * r,
    z: Math.sin(a) * r,
    y: -0.3 - Math.random() * 0.35,
    h,
    vx: Math.cos(h) * cr,
    vz: Math.sin(h) * cr,
    wa: 0,
    flee: 0,
    cruise: cr,
    ph: Math.random() * 6,
    w: Math.random() * 6,
    base: sc,
  });
}
for (let i = 0; i < 4; i++)
  makeBetta(0xf2e3a0, 0xe8b830, '#ffd83a', '#6fb4ff', 0.4 + Math.random() * 0.1);
makeBetta(0xffb066, 0xff7a30, '#ff8a3a', '#ff4a7a', 0.45);
makeBetta(0xe9f6ff, 0xbfe3ff, '#f4fbff', '#35c8d8', 0.42);
// betta physics: wander steering, pond-wall avoidance, drag, burst away from a touch
function updateBettas(dt, t, S) {
  for (const b of bettaList) {
    b.g.visible = S > 0.01;
    if (!b.g.visible) continue;
    b.g.scale.setScalar(b.base * Math.max(0.001, S));
    b.wa += (Math.random() - 0.5) * dt * 5;
    b.wa *= 1 - Math.min(1, dt * 0.6);
    b.wa = Math.max(-1, Math.min(1, b.wa));
    if (b.flee > 0) {
      b.flee -= dt;
      const dr = Math.exp(-1.5 * dt);
      b.vx *= dr;
      b.vz *= dr;
    } else {
      const pulse = Math.min(1, Math.max(0, Math.sin(t * 0.3 + b.w * 2) + 0.5)),
        want = b.cruise * (0.12 + 0.88 * pulse),
        ang = b.h + b.wa,
        k = Math.min(1, dt * 1.5);
      b.vx += (Math.cos(ang) * want - b.vx) * k;
      b.vz += (Math.sin(ang) * want - b.vz) * k;
    }
    const d = Math.hypot(b.x, b.z),
      lim = R - 0.9;
    if (d > lim) {
      const k = (d - lim) * 12 * dt;
      b.vx -= (b.x / d) * k;
      b.vz -= (b.z / d) * k;
      const ai = Math.atan2(-b.z, -b.x);
      b.wa += Math.atan2(Math.sin(ai - b.h), Math.cos(ai - b.h)) * dt * 3;
    }
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    const d2 = Math.hypot(b.x, b.z);
    if (d2 > R - 0.45) {
      const s = (R - 0.45) / d2;
      b.x *= s;
      b.z *= s;
      const vr = (b.vx * b.x + b.vz * b.z) / (R - 0.45);
      if (vr > 0) {
        b.vx -= (1.6 * vr * b.x) / (R - 0.45);
        b.vz -= (1.6 * vr * b.z) / (R - 0.45);
      }
    }
    const sp = Math.hypot(b.vx, b.vz);
    if (sp > 0.06) {
      const df = Math.atan2(
        Math.sin(Math.atan2(b.vz, b.vx) - b.h),
        Math.cos(Math.atan2(b.vz, b.vx) - b.h),
      );
      b.h += df * Math.min(1, dt * (b.flee > 0 ? 14 : 5));
    }
    b.g.position.set(b.x, b.y + Math.sin(t * 0.9 + b.w) * 0.025, b.z);
    b.g.rotation.y = -b.h;
    const amp = Math.min(0.6, 0.14 + sp * 0.25);
    b.ph += dt * (2.5 + sp * 7);
    b.mid.rotation.y = Math.sin(b.ph) * amp * 0.55;
    b.tailG.rotation.y = Math.sin(b.ph - 1.0) * amp;
    b.tailG.scale.y = 1 + 0.05 * Math.sin(b.ph * 0.5);
    for (const [pg, z] of b.pecs) pg.rotation.y = z * (0.55 + 0.3 * Math.sin(t * 9 + b.w));
  }
}
const N = 24,
  ripples = [];
for (let i = 0; i < N; i++) ripples.push(new THREE.Vector3(0, 0, -100));
let rp = 0;
const water = new THREE.Mesh(
  new THREE.PlaneGeometry(R * 2, R * 2, 160, 160).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: {
      uT: { value: 0 },
      uR: { value: ripples },
      uD: { value: 0 },
      uC: { value: 1 },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunI: { value: 0 },
      uWarm: { value: 0 },
      uSky: { value: new THREE.Color(0x7ec8f0) },
      uWind: { value: 0.15 },
      uIce: { value: 0 },
      uCold: { value: 0 },
      uHot: { value: 0 },
    },
    vertexShader: `
   uniform float uT; uniform vec3 uR[${N}]; uniform float uIce; uniform float uWind;
   varying vec2 vP; varying float vH; varying vec3 vW;
   vec2 rip(vec2 p, vec3 r){
     float age=uT-r.z; if(age<0.||age>7.) return vec2(0.);
     float x=length(p-r.xy)-age*1.5;
     float side=step(0.,x);
     float prof=mix(exp(x*1.1), exp(-x*x*25.), side);
     float h=sin(x*9.)*prof*exp(-age*0.8)*0.1;
     float g=mix(exp(x*1.4), exp(-x*x*18.), side)*exp(-age*0.55);
     return vec2(h,g);
   }
   void main(){
     vec3 p=position; vP=p.xz; float h=0.;
     for(int i=0;i<${N};i++) h+=rip(vP,uR[i]).x;
     h*=1.-0.85*uIce;
     h+=(sin(vP.x*3.1+uT*(1.5+2.*uWind))+sin(vP.y*2.3-uT*(1.2+1.6*uWind)))*0.006*uWind*(1.-uIce);
     p.y+=h; vH=h; vW=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `
   uniform float uT; uniform vec3 uR[${N}];
   varying vec2 vP; varying float vH;
   uniform float uD; uniform float uC; uniform vec3 uSky; uniform vec3 uSunDir; uniform float uSunI; uniform float uWarm; varying vec3 vW;
   uniform float uWind; uniform float uIce; uniform float uCold; uniform float uHot;
   float hash(vec2 c){return fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);}
   vec2 rip(vec2 p, vec3 r){
     float age=uT-r.z; if(age<0.||age>7.) return vec2(0.);
     float x=length(p-r.xy)-age*1.5;
     float side=step(0.,x);
     float g=mix(exp(x*1.4), exp(-x*x*18.), side)*exp(-age*0.55);
     return vec2(0.,g);
   }
   void main(){
     float d=length(vP); if(d>${R}.0) discard;
     float glow=0.;
     for(int i=0;i<${N};i++) glow+=rip(vP,uR[i]).y;
     vec2 cell=floor(vP*26.); float hs=hash(cell);
     float spark=step(0.72,hs)*(0.4+0.6*sin(uT*5.+hs*60.));
     vec3 nbase=mix(vec3(0.01,0.05,0.08),vec3(0.02,0.09,0.12),smoothstep(0.,${R}.0,d));
     vec3 dbase=mix(mix(vec3(0.07,0.36,0.40),vec3(0.14,0.5,0.54),smoothstep(0.,${R}.0,d)),uSky,0.3);
     vec3 base=mix(nbase,dbase,uD);
     base=mix(base,base*vec3(0.78,0.92,1.12)+vec3(0.,0.015,0.04)*uD,uCold);
     base=mix(base,base*vec3(1.1,1.2,0.6)+vec3(0.06,0.09,0.)*uD,uHot);
     base+=vec3(0.05,0.1,0.18)*(vH*6.+0.1);
     vec3 col=base+(vec3(0.05,0.55,1.0)*glow*(0.55+spark*2.2)+vec3(0.3,0.9,1.0)*pow(glow,3.)*0.6)*(1.-uD)+vec3(1.)*glow*0.2*uD;
     col+=vec3(0.02,0.04,0.08)*smoothstep(${R}.0-0.8,${R}.0,d);
     vec3 V=normalize(cameraPosition-vW);
     float wa=(0.7+1.6*uWind)*(1.-0.85*uIce), ws=1.+uWind;
     vec3 nrm=normalize(vec3((sin(vP.x*2.3+uT*0.9*ws)*0.05+sin(vP.y*4.1-uT*1.3*ws)*0.03)*wa,1.,(sin(vP.y*2.1+uT*0.8*ws)*0.05+sin(vP.x*3.7+uT*1.1*ws)*0.03)*wa));
     vec3 Rf=reflect(-V,nrm);
     float fr=0.12+0.65*pow(1.-max(dot(V,nrm),0.),3.);
     vec3 skyRefl=uSky*1.1+0.08;
     float sd=max(dot(Rf,normalize(uSunDir)),0.);
     float sp=pow(sd,180.)*2.5+pow(sd,14.)*0.2;
     vec3 sunC=mix(vec3(1.,.95,.8),vec3(1.,.6,.3),uWarm);
     float glint=step(0.95,hash(floor(vP*34.+floor(uT*3.))))*0.25*uSunI;
     col=mix(col,skyRefl,fr*uD);
     col+=sunC*(sp*uSunI+glint);
     float alpha=min(1.,1.-0.45*uC+fr*uD*0.45+(sp*uSunI+glint)*1.5);
     // frozen pond: frosted ice with faint cracks; bioluminescence still glows beneath
     vec3 ice=mix(vec3(0.16,0.22,0.28),vec3(0.78,0.86,0.92),uD)+vec3(0.05)*hash(floor(vP*9.));
     ice-=vec3(0.12)*smoothstep(0.97,1.,abs(sin(vP.x*3.7+sin(vP.y*2.1)*2.)));
     ice+=vec3(0.2,0.55,1.)*glow*0.6*(1.-uD)+sunC*sp*uSunI*0.5;
     col=mix(col,ice,uIce*0.92);
     gl_FragColor=vec4(col,mix(alpha,0.97,uIce));
   }`,
  }),
);
water.material.transparent = true;
water.material.depthWrite = false;
water.position.y = 0.02;
scene.add(water);

// camera orbit
let th = 0.6,
  ph = 1.25,
  rad = 12,
  zoomOn = false,
  zoomP = 0,
  zoomE = 0,
  introShown = false,
  zLast = 0,
  userRad = false,
  radT = 12;
function placeCam() {
  const r = 58 + (rad - 58) * zoomE,
    p = 0.3 + (ph - 0.3) * zoomE;
  camera.position.set(
    r * Math.sin(p) * Math.cos(th),
    r * Math.cos(p),
    r * Math.sin(p) * Math.sin(th),
  );
  camera.lookAt(0, 0, 0);
}
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  if (!userRad) rad = innerWidth < innerHeight ? 16 : 12;
}
addEventListener('resize', resize);
resize();

// audio
let ac = null,
  waterSnd = null,
  jumpSnd = null, // the man's shout as he jumps in
  cicadaMaster = null,
  rainGain = null,
  windGain = null;
function initAudio() {
  if (ac) {
    if (ac.state === 'suspended') ac.resume();
    return;
  }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {
    return;
  }
  const len = ac.sampleRate * 2,
    b = ac.createBuffer(1, len, ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource();
  s.buffer = b;
  s.loop = true;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 260;
  const g = ac.createGain();
  g.gain.value = 0.04;
  s.connect(f).connect(g).connect(ac.destination);
  s.start();
  cicada();
  frogLoop();
  birdLoop();
  rainSound();
  windSound();
  loadDefaultSound();
}
// cicada (cheevidu) chorus: pulsing high buzz that swells and fades
function cicada() {
  const master = ac.createGain();
  master.gain.value = 0.014;
  cicadaMaster = master;
  const slow = ac.createOscillator();
  slow.frequency.value = 0.11;
  const sg = ac.createGain();
  sg.gain.value = 0.009;
  slow.connect(sg).connect(master.gain);
  slow.start();
  [4300, 4900, 5600].forEach((fr, i) => {
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = fr;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = fr;
    bp.Q.value = 4;
    const am = ac.createGain();
    am.gain.value = 0.5;
    const lfo = ac.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 24 + i * 7;
    const lg = ac.createGain();
    lg.gain.value = 0.5;
    lfo.connect(lg).connect(am.gain);
    o.connect(bp).connect(am).connect(master);
    o.start();
    lfo.start();
  });
  master.connect(ac.destination);
}
// frog croaks at random intervals
function ribbit() {
  if (!ac || ac.state !== 'running') return;
  const t0 = ac.currentTime,
    n = 2 + Math.floor(Math.random() * 4),
    base = 120 + Math.random() * 70;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * 0.12,
      o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(base * 1.3, t);
    o.frequency.exponentialRampToValueAtTime(base, t + 0.09);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 550 + Math.random() * 250;
    bp.Q.value = 3;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(bp).connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.12);
  }
}
function frogOut() {
  const p = ac.createStereoPanner();
  p.pan.value = Math.random() * 1.6 - 0.8;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2200 + Math.random() * 1500;
  const dl = ac.createDelay();
  dl.delayTime.value = 0.2;
  const fb = ac.createGain();
  fb.gain.value = 0.3;
  const dg = ac.createGain();
  dg.gain.value = 0.45;
  lp.connect(p);
  p.connect(ac.destination);
  lp.connect(dl);
  dl.connect(fb);
  fb.connect(dl);
  dl.connect(dg);
  dg.connect(p);
  return lp;
}
function trillFrog() {
  const t = ac.currentTime,
    out = frogOut(),
    dur = 0.5 + Math.random() * 0.5,
    f = 1400 + Math.random() * 700;
  const o = ac.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, t);
  o.frequency.linearRampToValueAtTime(f * 1.12, t + dur);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = f * 1.1;
  bp.Q.value = 5;
  const am = ac.createGain();
  am.gain.value = 0.5;
  const lfo = ac.createOscillator();
  lfo.type = 'square';
  lfo.frequency.value = 28 + Math.random() * 14;
  const lg = ac.createGain();
  lg.gain.value = 0.5;
  lfo.connect(lg).connect(am.gain);
  const e = ac.createGain();
  e.gain.setValueAtTime(0.0001, t);
  e.gain.exponentialRampToValueAtTime(0.11, t + 0.05);
  e.gain.setValueAtTime(0.11, t + dur - 0.1);
  e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(bp).connect(am).connect(e).connect(out);
  o.start(t);
  lfo.start(t);
  o.stop(t + dur + 0.05);
  lfo.stop(t + dur + 0.05);
}
function groanFrog() {
  const out = frogOut(),
    n = 1 + Math.floor(Math.random() * 3),
    base = 95 + Math.random() * 50;
  for (let i = 0; i < n; i++) {
    const t = ac.currentTime + i * 0.36,
      d = 0.28;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(base * 1.6, t);
    o.frequency.exponentialRampToValueAtTime(base, t + d);
    const g = ac.createGain();
    g.gain.value = 1;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 65;
    const lg = ac.createGain();
    lg.gain.value = 0.35;
    lfo.connect(lg).connect(g.gain);
    const e = ac.createGain();
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(0.22, t + 0.03);
    e.gain.exponentialRampToValueAtTime(0.0001, t + d);
    [450, 1200].forEach((fq) => {
      const b = ac.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = fq;
      b.Q.value = 4;
      o.connect(g);
      g.connect(b);
      b.connect(e);
    });
    e.connect(out);
    o.start(t);
    lfo.start(t);
    o.stop(t + d + 0.05);
    lfo.stop(t + d + 0.05);
  }
}
function frogLoop() {
  setTimeout(
    () => {
      if (ac && ac.state === 'running' && nightF > 0.5) {
        (Math.random() < 0.5 ? trillFrog : groanFrog)();
        if (Math.random() < 0.5)
          setTimeout(
            () => (Math.random() < 0.5 ? trillFrog : groanFrog)(),
            300 + Math.random() * 900,
          );
      }
      frogLoop();
    },
    2500 + Math.random() * 6000,
  );
}
let nbuf = null;
function noiseBuf() {
  if (!nbuf) {
    nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return nbuf;
}
// one air bubble / thump: sine whose pitch glides (bubbles rise in pitch as they ring)
function bubble(bus, t, f, amp, dec, up) {
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * up, t + dec);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(amp, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dec + 0.02);
}
// daytime birds
function chirp() {
  const out = ac.createStereoPanner();
  out.pan.value = Math.random() * 1.6 - 0.8;
  out.connect(ac.destination);
  const f = 2400 + Math.random() * 1800,
    n = 2 + Math.floor(Math.random() * 4),
    t0 = ac.currentTime;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * 0.14,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * (1.3 + Math.random() * 0.5), t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.1);
  }
}
function birdLoop() {
  setTimeout(
    () => {
      if (ac && ac.state === 'running' && birdF > 0.5 && rainF < 0.5) {
        chirp();
        if (Math.random() < 0.4) setTimeout(chirp, 400 + Math.random() * 500);
      }
      birdLoop();
    },
    1500 + Math.random() * 3500,
  );
}
// morning wind: soft noise that swells and fades like gusts
function windSound() {
  const s = ac.createBufferSource();
  s.buffer = noiseBuf();
  s.loop = true;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 480;
  bp.Q.value = 0.6;
  const l1 = ac.createOscillator();
  l1.frequency.value = 0.13;
  const g1 = ac.createGain();
  g1.gain.value = 220;
  l1.connect(g1).connect(bp.frequency);
  l1.start();
  const gust = ac.createGain();
  gust.gain.value = 0.6;
  const l2 = ac.createOscillator();
  l2.frequency.value = 0.21;
  const g2 = ac.createGain();
  g2.gain.value = 0.4;
  l2.connect(g2).connect(gust.gain);
  l2.start();
  windGain = ac.createGain();
  windGain.gain.value = 0;
  s.connect(bp).connect(gust).connect(windGain).connect(ac.destination);
  s.start();
}
// water-touch sound from the main site; falls back to the synthesized plop if it cannot load
function loadSound(url, done) {
  fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.arrayBuffer();
    })
    .then((b) => ac.decodeAudioData(b))
    .then(done)
    .catch(() => {});
}
function loadDefaultSound() {
  loadSound('../audio/water-splash.wav', (buf) => (waterSnd = buf));
  loadSound('../audio/jump.mp3', (buf) => (jumpSnd = buf));
}
// thunder: sharp crack, then a long rolling rumble (delay = seconds after the flash)
function thunder(delay, v) {
  if (!ac || ac.state !== 'running') return;
  const t = ac.currentTime + delay,
    vol = v / (1 + delay * 0.4);
  const out = ac.createStereoPanner();
  out.pan.value = Math.random() * 1.4 - 0.7;
  out.connect(ac.destination);
  const rum = ac.createBufferSource();
  rum.buffer = noiseBuf();
  rum.loop = true;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(1100, t);
  lp.frequency.exponentialRampToValueAtTime(110, t + 4.5);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.7 * vol, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.25 * vol, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.6 * vol, t + 0.7);
  g.gain.exponentialRampToValueAtTime(0.2 * vol, t + 1.4);
  g.gain.exponentialRampToValueAtTime(0.35 * vol, t + 2.0);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 5.0);
  rum.connect(lp).connect(g).connect(out);
  rum.start(t, Math.random() * 0.5);
  rum.stop(t + 5.2);
  const o = ac.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(70, t);
  o.frequency.exponentialRampToValueAtTime(34, t + 3.5);
  const og = ac.createGain();
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.1);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 4);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + 4.1);
  if (delay < 1.2) {
    const c = ac.createBufferSource();
    c.buffer = noiseBuf();
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 0.5;
    const cg = ac.createGain();
    cg.gain.setValueAtTime(0.0001, t);
    cg.gain.exponentialRampToValueAtTime(0.6 * vol, t + 0.005);
    cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    c.connect(bp).connect(cg).connect(out);
    c.start(t, Math.random() * 0.5, 0.3);
  }
}
// rain hiss (volume follows rainF)
function rainSound() {
  const s = ac.createBufferSource();
  s.buffer = noiseBuf();
  s.loop = true;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1200;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 7000;
  rainGain = ac.createGain();
  rainGain.gain.value = 0;
  s.connect(hp).connect(lp).connect(rainGain).connect(ac.destination);
  s.start();
}
function plop(v) {
  if (!ac) return;
  const t = ac.currentTime;
  if (waterSnd) {
    const s = ac.createBufferSource();
    s.buffer = waterSnd;
    s.playbackRate.value = 0.9 + Math.random() * 0.25;
    const g = ac.createGain();
    g.gain.value = Math.min(1, v);
    s.connect(g).connect(ac.destination);
    s.start(t, 0, 2.5);
    return;
  }
  const bus = ac.createGain();
  bus.connect(ac.destination);
  const dl = ac.createDelay();
  dl.delayTime.value = 0.09;
  const fb = ac.createGain();
  fb.gain.value = 0.25;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1800;
  bus.connect(dl);
  dl.connect(lp);
  lp.connect(fb);
  fb.connect(dl);
  lp.connect(ac.destination);
  // 1. low thump of the finger hitting water
  bubble(bus, t, 130, 0.22 * v, 0.09, 0.5);
  // 2. splash: noise whose brightness sweeps downward
  const ns = ac.createBufferSource();
  ns.buffer = noiseBuf();
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 0.9;
  bp.frequency.setValueAtTime(3500, t);
  bp.frequency.exponentialRampToValueAtTime(700, t + 0.25);
  const ng = ac.createGain();
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.linearRampToValueAtTime(0.22 * v, t + 0.006);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  ns.connect(bp).connect(ng).connect(bus);
  ns.start(t, Math.random() * 0.5, 0.3);
  // 3. main bloop (trapped air bubble)
  bubble(bus, t + 0.01, 450 + Math.random() * 500, 0.22 * v, 0.16, 1.7);
  // 4. tiny droplets falling back
  const n = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++)
    bubble(
      bus,
      t + 0.06 + Math.random() * 0.5,
      1400 + Math.random() * 2200,
      (0.05 + Math.random() * 0.04) * v,
      0.05 + Math.random() * 0.04,
      1.5,
    );
}
function plopOld(v) {
  if (!ac) return;
  const t = ac.currentTime;
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = 'sine';
  const f = 280 + Math.random() * 320;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 3, t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.45);
  const nb = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++)
    nd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nd.length, 3);
  const ns = ac.createBufferSource();
  ns.buffer = nb;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1500 + Math.random() * 1500;
  bp.Q.value = 0.8;
  const ng = ac.createGain();
  ng.gain.value = 0.14 * v;
  ns.connect(bp).connect(ng).connect(ac.destination);
  ns.start(t);
}

// interaction
const ray = new THREE.Raycaster(),
  mouse = new THREE.Vector2();
let mode = null,
  lx = 0,
  ly = 0,
  lastT = 0;
function hit(e) {
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const h = ray.intersectObject(water)[0];
  return h && h.point.length() < R ? h.point : null;
}
function touch(p, v) {
  ripples[rp].set(p.x, p.z, clock.getElapsedTime());
  rp = (rp + 1) % N;
  plop(v);
  for (const f of fishes) {
    const dx = f.g.position.x - p.x,
      dz = f.g.position.z - p.z;
    if (dx * dx + dz * dz < 6) {
      if (f.boost < 0.5) f.v = -f.v;
      f.boost = 1;
    }
  }
  for (const b of bettaList) {
    const dx = b.x - p.x,
      dz = b.z - p.z,
      d = Math.hypot(dx, dz);
    if (d < 3.6) {
      const k = 1 - d / 3.6,
        sp = 2.2 + 2.4 * k,
        nx = d > 1e-3 ? dx / d : Math.cos(b.h),
        nz = d > 1e-3 ? dz / d : Math.sin(b.h);
      b.vx = nx * sp;
      b.vz = nz * sp;
      b.flee = 0.9 + 0.8 * k;
      b.wa = 0;
    }
  }
}
// The pond keeper: a man in a blue T-shirt and mundu fishes by the pond from 6 am until 6 pm.
// Click him and he cannonballs into the pond, wades back and climbs out.
// When the pond is frozen he slips on the ice instead.
// He casts, waits, strikes and drops his catch in a basket; opens an umbrella in the rain;
// in snow or freezing cold he puts the rod down, wraps a towel round his shoulders and shivers.
const MAN_A = 0.6 + Math.PI + 0.45; // far rim, facing the starting camera view
const MAN_RIM = R + 0.75; // where he stands
const MAN_LAND = R - 2.4; // where he lands in the pond
const MAN_GROUND = -0.1;
const MAN_FLOOR = -0.92; // standing on the pond floor, chest-deep
const MAN_ICE = 0.02;

function buildMan() {
  const mat = (color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  const skin = mat(0x8a5a3c),
    shirt = mat(0x5f8fd0),
    mundu = mat(0xf6f3ea),
    kasavu = mat(0xc9a227), // gold border of the mundu
    dark = mat(0x15110e),
    white = mat(0xf4efe6);
  const part = (geo, m, x, y, z, parent) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const root = new THREE.Group();
  const body = new THREE.Group(); // tilts as a whole when he falls on the ice
  root.add(body);

  // bare legs and sandals swing from the hips, under the mundu
  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.09, 0.62, 0);
    part(new THREE.CylinderGeometry(0.06, 0.05, 0.6, 7), skin, 0, -0.3, 0, hip);
    part(new THREE.BoxGeometry(0.1, 0.035, 0.2), dark, 0, -0.61, 0.04, hip);
    body.add(hip);
    return hip;
  });

  // mundu: a white wrap from the waist to the ankles, with a gold kasavu border
  const wrap = new THREE.Group();
  wrap.position.y = 0.63; // hangs from the waist
  body.add(wrap);
  part(new THREE.CylinderGeometry(0.19, 0.235, 0.56, 12), mundu, 0, -0.28, 0, wrap);
  part(new THREE.CylinderGeometry(0.198, 0.198, 0.05, 12), mundu, 0, -0.02, 0, wrap); // waist tuck
  part(new THREE.CylinderGeometry(0.237, 0.237, 0.035, 12), kasavu, 0, -0.535, 0, wrap); // hem
  const edge = part(new THREE.BoxGeometry(0.014, 0.52, 0.012), kasavu, 0.07, -0.29, 0.205, wrap);
  edge.rotation.x = -0.08; // the overlapping front edge, also bordered in gold
  part(new THREE.CylinderGeometry(0.2, 0.17, 0.52, 9), shirt, 0, 0.88, 0, body);
  part(new THREE.CylinderGeometry(0.055, 0.06, 0.08, 7), skin, 0, 1.16, 0, body);

  // arms swing from the shoulders
  const arms = [-1, 1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.25, 1.08, 0);
    part(new THREE.CylinderGeometry(0.068, 0.062, 0.22, 7), shirt, 0, -0.1, 0, shoulder);
    part(new THREE.CylinderGeometry(0.048, 0.042, 0.3, 7), skin, 0, -0.35, 0, shoulder);
    part(new THREE.SphereGeometry(0.05, 7, 6), skin, 0, -0.52, 0, shoulder);
    body.add(shoulder);
    return shoulder;
  });

  // head: round face, wide surprised eyes, raised brows and a thick moustache
  const head = new THREE.Group();
  head.position.set(0, 1.3, 0);
  body.add(head);
  part(new THREE.SphereGeometry(0.155, 12, 10), skin, 0, 0, 0, head).scale.set(0.95, 1.08, 1);
  const hair = part(
    new THREE.SphereGeometry(0.162, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.36),
    dark,
    0,
    0.03,
    -0.012,
    head,
  );
  hair.scale.set(1, 1, 1.04);
  const eyes = [];
  for (const side of [-1, 1]) {
    eyes.push(
      part(new THREE.SphereGeometry(0.036, 9, 8), white, side * 0.056, 0.035, 0.128, head),
      part(new THREE.SphereGeometry(0.017, 7, 6), dark, side * 0.056, 0.035, 0.162, head),
    );
    const brow = part(
      new THREE.BoxGeometry(0.075, 0.016, 0.02),
      dark,
      side * 0.058,
      0.088,
      0.152,
      head,
    );
    brow.rotation.z = side * -0.22; // arched high: the surprised look
    part(new THREE.SphereGeometry(0.035, 7, 6), skin, side * 0.152, 0.01, 0, head).scale.set(
      0.5,
      1,
      0.8,
    );
  }
  part(new THREE.ConeGeometry(0.026, 0.07, 6).rotateX(Math.PI / 2), skin, 0, -0.005, 0.17, head);
  part(new THREE.BoxGeometry(0.15, 0.034, 0.04), dark, 0, -0.058, 0.145, head);
  for (const side of [-1, 1]) {
    const tip = part(
      new THREE.BoxGeometry(0.04, 0.03, 0.035),
      dark,
      side * 0.082,
      -0.075,
      0.135,
      head,
    );
    tip.rotation.z = side * 0.6;
  }
  part(new THREE.BoxGeometry(0.06, 0.022, 0.02), white, 0, -0.092, 0.142, head);
  const lip = part(new THREE.BoxGeometry(0.07, 0.018, 0.02), mat(0x4a1c14), 0, -0.11, 0.138, head);

  // bamboo fishing rod, held in both hands; the line starts at its tip
  const rod = new THREE.Group();
  rod.position.set(0, 0.76, 0.37);
  body.add(rod);
  part(
    new THREE.CylinderGeometry(0.011, 0.026, 2.2, 6).translate(0, 0.85, 0),
    mat(0xb8a06a),
    0,
    0,
    0,
    rod,
  );
  part(
    new THREE.CylinderGeometry(0.04, 0.04, 0.03, 10).rotateZ(Math.PI / 2),
    dark,
    0.035,
    0.05,
    0,
    rod,
  ); // reel
  const rodTip = new THREE.Object3D();
  rodTip.position.y = 1.95;
  rod.add(rodTip);

  // thorthu: a cotton towel round his shoulders when it is cold
  const towel = new THREE.Group();
  const towelMat = mat(0xeadfc4);
  part(
    new THREE.TorusGeometry(0.19, 0.05, 6, 16).rotateX(Math.PI / 2),
    towelMat,
    0,
    1.13,
    0,
    towel,
  );
  for (const side of [-1, 1])
    part(new THREE.BoxGeometry(0.07, 0.32, 0.03), towelMat, side * 0.1, 0.97, 0.2, towel);
  body.add(towel);

  // black umbrella held in the left hand when it rains
  const umbrella = new THREE.Group();
  const hand = new THREE.Vector3(-0.25, 1.25, 0.49),
    top = new THREE.Vector3(-0.05, 2.05, 0.08),
    dir = top.clone().sub(hand),
    len = dir.length();
  umbrella.position.copy(hand);
  umbrella.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  part(
    new THREE.CylinderGeometry(0.012, 0.012, len + 0.15, 5).translate(0, len / 2 - 0.02, 0),
    dark,
    0,
    0,
    0,
    umbrella,
  );
  const canopyMat = mat(0x141414);
  canopyMat.side = THREE.DoubleSide;
  part(new THREE.ConeGeometry(0.7, 0.28, 10, 1, true), canopyMat, 0, len + 0.02, 0, umbrella);
  part(new THREE.TorusGeometry(0.04, 0.01, 4, 8, Math.PI), dark, 0.04, -0.1, 0, umbrella); // handle hook
  body.add(umbrella);

  root.traverse((o) => (o.userData.man = true));
  return {
    root,
    body,
    legs,
    arms,
    head,
    wrap,
    eyes,
    lip,
    rod,
    rodTip,
    towel,
    umbrella,
    shirt,
    mundu,
  };
}

const man = buildMan();
man.root.scale.setScalar(1.35);
man.root.visible = false;
scene.add(man.root);
const manFaceIn = Math.atan2(-Math.cos(MAN_A), -Math.sin(MAN_A));
let manPhase = null,
  manPhaseT = 0,
  manRippleT = 0;

// each phase moves him along his line to the pond centre: radius r, height y, plus an arc
const MAN_PHASES = {
  arrive: { dur: 3, r: [R + 7, MAN_RIM], y: [MAN_GROUND, MAN_GROUND], face: 0, walk: 1 },
  idle: { dur: Infinity, face: 0 },
  crouch: { dur: 0.3, face: 0 },
  jump: { dur: 0.9, r: [MAN_RIM, MAN_LAND], y: [MAN_GROUND, MAN_FLOOR], arc: 1.6, face: 0 },
  splash: { dur: 0.7, r: [MAN_LAND, MAN_LAND], y: [MAN_FLOOR, -2.2], face: 0 },
  rise: { dur: 0.7, r: [MAN_LAND, MAN_LAND], y: [-2.2, MAN_FLOOR], face: 0 },
  turnOut: { dur: 0.6, face: [0, 1] },
  wade: { dur: 2.8, r: [MAN_LAND, R - 0.35], y: [MAN_FLOOR, MAN_FLOOR], face: 1, walk: 0.6 },
  climb: { dur: 0.8, r: [R - 0.35, MAN_RIM], y: [MAN_FLOOR, MAN_GROUND], arc: 0.25, face: 1 },
  iceJump: { dur: 0.9, r: [MAN_RIM, MAN_LAND], y: [MAN_GROUND, MAN_ICE], arc: 1.6, face: 0 },
  slip: { dur: 1.2, r: [MAN_LAND, MAN_LAND - 1.2], y: [MAN_ICE, MAN_ICE], face: 0 },
  getUp: { dur: 0.8, face: 0 },
  iceWalk: { dur: 3, r: [MAN_LAND - 1.2, R - 0.35], y: [MAN_ICE, MAN_ICE], face: 1, walk: 1 },
  iceStep: { dur: 0.5, r: [R - 0.35, MAN_RIM], y: [MAN_ICE, MAN_GROUND], face: 1, walk: 1 },
  turnIn: { dur: 0.6, face: [1, 0] },
  leave: { dur: 3.5, r: [MAN_RIM, R + 8], y: [MAN_GROUND, MAN_GROUND], face: 1, walk: 1 },
};
const MAN_NEXT = {
  arrive: 'idle',
  crouch: () => (iceF > 0.5 ? 'iceJump' : 'jump'),
  jump: 'splash',
  splash: 'rise',
  rise: 'turnOut',
  turnOut: 'wade',
  wade: 'climb',
  climb: 'turnIn',
  iceJump: 'slip',
  slip: 'getUp',
  getUp: 'turnOut2',
  turnOut2: 'iceWalk',
  iceWalk: 'iceStep',
  iceStep: 'turnIn',
  turnIn: 'idle',
  faceAway: 'leave',
  leave: null,
};
MAN_PHASES.turnOut2 = MAN_PHASES.faceAway = MAN_PHASES.turnOut;
let manR = MAN_RIM,
  manY = MAN_GROUND;

function manRipple(x, z, strong) {
  ripples[rp].set(x, z, clock.getElapsedTime());
  rp = (rp + 1) % N;
  if (strong) plop(strong);
}

const JUMP_VOLUME = 0.35; // the shout is kept quieter than the splash
function manShout() {
  if (!ac || !jumpSnd) return;
  const src = ac.createBufferSource(),
    g = ac.createGain();
  src.buffer = jumpSnd;
  g.gain.value = JUMP_VOLUME;
  src.connect(g).connect(ac.destination);
  src.start();
}

function manThud() {
  if (!ac) return;
  const t = ac.currentTime,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.frequency.setValueAtTime(140, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.32);
}

function manGo(name) {
  const prev = manPhase;
  manPhase = name;
  manPhaseT = 0;
  man.root.visible = name !== null;
  const x = Math.cos(MAN_A),
    z = Math.sin(MAN_A);
  if (name !== 'idle') kickMe.hidden = true; // only while he can be clicked
  if (name === 'splash') manLife.wet = 1;
  if (prev === 'jump' && name === 'splash') {
    // cannonball: a ring of ripples and two splashes
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      manRipple(x * MAN_LAND + Math.cos(a) * 0.5, z * MAN_LAND + Math.sin(a) * 0.5);
    }
    manRipple(x * MAN_LAND, z * MAN_LAND, 1.6);
    setTimeout(() => plop(1), 160);
  }
  if (prev === 'iceJump' && name === 'slip') manThud();
  if (name === 'jump' || name === 'iceJump') manShout();
}

function hitsMan(e) {
  if (!man.root.visible || manPhase !== 'idle') return false;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  return ray.intersectObject(man.root, true).length > 0;
}

function updateMan(dt, t, hour) {
  const present = hour >= 6 && hour < 18;
  if (manPhase === null && present) manGo(t < 2 ? 'idle' : 'arrive');
  else if (manPhase === 'idle' && !present) manGo('faceAway'); // 6 pm: time to go home
  if (manPhase === null) {
    kickMe.hidden = true;
    return;
  }

  let phase = MAN_PHASES[manPhase];
  manPhaseT += dt;
  if (manPhaseT >= phase.dur) {
    let next = MAN_NEXT[manPhase];
    if (typeof next === 'function') next = next();
    manGo(next ?? null);
    if (manPhase === null) return;
    phase = MAN_PHASES[manPhase];
  }
  const k = Math.min(1, manPhaseT / phase.dur);
  const e = k * k * (3 - 2 * k);
  if (phase.r) manR = phase.r[0] + (phase.r[1] - phase.r[0]) * (phase.arc ? k : e);
  if (phase.y)
    manY =
      phase.y[0] +
      (phase.y[1] - phase.y[0]) * (phase.arc ? k : e) +
      (phase.arc || 0) * 4 * k * (1 - k);
  const x = Math.cos(MAN_A) * manR,
    z = Math.sin(MAN_A) * manR;
  man.root.position.set(x, manY, z);
  const face = Array.isArray(phase.face)
    ? phase.face[0] + (phase.face[1] - phase.face[0]) * e
    : phase.face;
  man.root.rotation.y = manFaceIn + face * Math.PI;

  // pose
  const walk = phase.walk ? Math.sin(t * 9 * phase.walk) * 0.55 : 0;
  let legX = walk,
    armX = -walk * 0.8,
    armZ = 0,
    bodyX = 0,
    bodyY = 0,
    headY = 0;
  switch (manPhase) {
    case 'idle':
      armX = Math.sin(t * 1.3) * 0.04;
      headY = Math.sin(t * 0.45) * 0.45; // looks around
      bodyY = Math.sin(t * 2) * 0.008; // breathing
      break;
    case 'crouch':
      bodyY = -0.12 * e;
      armX = 0.9 * e; // arms swing back
      legX = 0;
      break;
    case 'jump':
    case 'iceJump':
      armX = -2.8; // arms up
      armZ = 0.25;
      legX = -1.3 * Math.sin(Math.PI * Math.min(1, k * 1.3)); // knees tucked
      break;
    case 'splash':
      armX = -2.8 * (1 - e);
      break;
    case 'rise':
      headY = Math.sin(t * 22) * 0.35 * (1 - k); // shakes the water off
      break;
    case 'wade':
      armX = -walk * 0.5;
      armZ = 0.5; // arms out for balance
      if (t - manRippleT > 0.3) {
        manRippleT = t;
        manRipple(x, z);
      }
      break;
    case 'slip':
      bodyX = -1.45 * Math.min(1, k * 3); // flat on his back
      bodyY = 0.12 * Math.min(1, k * 3);
      armZ = 1.2;
      legX = -0.4;
      break;
    case 'getUp':
      bodyX = -1.45 * (1 - e);
      bodyY = 0.12 * (1 - e);
      armZ = 1.2 * (1 - e);
      break;
    case 'iceWalk':
      armZ = 0.7; // careful steps on the ice
      bodyX = Math.sin(t * 5) * 0.06;
      break;
  }
  man.body.rotation.x = bodyX;
  man.body.position.y = bodyY;
  man.head.rotation.y = headY;
  // limbs swing in opposition only while walking; otherwise both sides match
  const mirror = phase.walk ? -1 : 1;
  // the mundu sways while walking and flares out in the air
  man.wrap.rotation.z = walk * 0.06;
  const flare =
    manPhase === 'jump' || manPhase === 'iceJump' ? 1 + 0.35 * Math.sin(Math.PI * k) : 1;
  man.wrap.scale.set(flare, 1 / flare, flare);
  man.legs[0].rotation.x = legX;
  man.legs[1].rotation.x = legX * mirror;
  man.arms[0].rotation.set(armX, 0, -armZ);
  man.arms[1].rotation.set(armX * mirror, 0, armZ);
  updateManLife(dt, t);
  updateKickMe();
}

// ---- the man's day: fishing, rain, cold, blinking, wet clothes ----
const polar = (a, r, y) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
const propMat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...extra });

// a small silver fish, mouth at the top so it hangs from the hook
function buildFish(scale) {
  const g = new THREE.Group();
  const silver = propMat(0xaebcc2, { metalness: 0.35, roughness: 0.45 });
  const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 9, 7), silver);
  bodyMesh.scale.set(0.55, 2.2, 1);
  bodyMesh.position.y = -0.13;
  g.add(bodyMesh);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 4), silver);
  tail.position.y = -0.29;
  tail.scale.z = 0.3;
  g.add(tail);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 5, 4), propMat(0x111111));
    eye.position.set(side * 0.03, -0.05, 0.02);
    g.add(eye);
  }
  g.scale.setScalar(scale);
  return g;
}

// woven basket beside him; his catch shows on top
const basket = new THREE.Group();
const weave = propMat(0x8a6a3a, { side: THREE.DoubleSide });
basket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.28, 12, 1, true), weave));
const basketFloor = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12).rotateX(-Math.PI / 2), weave);
basketFloor.position.y = -0.13;
basket.add(basketFloor);
const basketRim = new THREE.Mesh(
  new THREE.TorusGeometry(0.26, 0.02, 4, 14).rotateX(Math.PI / 2),
  propMat(0x6e522c),
);
basketRim.position.y = 0.14;
basket.add(basketRim);
const basketFish = [0, 1, 2].map((i) => {
  const f = buildFish(0.85);
  f.rotation.set(Math.PI / 2, 0, i * 1.9);
  f.position.set((i - 1) * 0.08, 0.1, (i - 1) * 0.03);
  f.visible = false;
  basket.add(f);
  return f;
});
basket.position.copy(polar(MAN_A + 0.14, MAN_RIM + 0.15, 0.04));
basket.visible = false;
scene.add(basket);

// the rod rests on the ground while he is busy (jumping, shivering)
const groundRod = new THREE.Mesh(
  new THREE.CylinderGeometry(0.011 * 1.35, 0.026 * 1.35, 2.2 * 1.35, 6).rotateX(Math.PI / 2),
  propMat(0xb8a06a),
);
groundRod.position.copy(polar(MAN_A - 0.12, MAN_RIM - 0.1, -0.04));
groundRod.lookAt(polar(MAN_A - 0.35, MAN_RIM - 1.6, -0.04));
groundRod.visible = false;
scene.add(groundRod);

// fishing line (with a little sag) and a red-and-white float
const LINE_PTS = 12;
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINE_PTS * 3), 3));
const fishLine = new THREE.Line(
  lineGeo,
  new THREE.LineBasicMaterial({ color: 0xe8ecef, transparent: true, opacity: 0.75 }),
);
fishLine.frustumCulled = false;
fishLine.visible = false;
scene.add(fishLine);
const bobber = new THREE.Group();
bobber.add(
  new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    propMat(0xe8402a),
  ),
  new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    propMat(0xf4f1e8),
  ),
);
const bobberStick = new THREE.Mesh(
  new THREE.CylinderGeometry(0.006, 0.006, 0.1, 4),
  propMat(0xe8402a),
);
bobberStick.position.y = 0.08;
bobber.add(bobberStick);
bobber.visible = false;
scene.add(bobber);
const hookedFish = buildFish(1);
hookedFish.visible = false;
scene.add(hookedFish);

// breath puffs in the cold
const puffTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const puffs = [0, 1, 2, 3].map(() => {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }),
  );
  sprite.visible = false;
  sprite.userData.age = 99;
  scene.add(sprite);
  return sprite;
});

const FLOAT_R = MAN_RIM - 3.5; // where the float sits on the water
const fishing = { state: 'off', t: 0, wait: 0, hooked: false, caught: 0, pitch: 0.6, clickT: 0 };
const manLife = { cold: 0, wet: 0, blinkAt: 2, puffAt: 0 };
const SHIRT = new THREE.Color(0x5f8fd0),
  SHIRT_WET = new THREE.Color(0x2c4f80),
  MUNDU = new THREE.Color(0xf6f3ea),
  MUNDU_WET = new THREE.Color(0xb9b4a8);
const vTip = new THREE.Vector3(),
  vEnd = new THREE.Vector3(),
  vHang = new THREE.Vector3(),
  vRest = new THREE.Vector3(),
  vMouth = new THREE.Vector3();

function reelClick() {
  if (!ac) return;
  const t = ac.currentTime,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = 'square';
  o.frequency.value = 2600;
  g.gain.setValueAtTime(0.025, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 0.03);
}

function fishGo(state) {
  fishing.state = state;
  fishing.t = 0;
  if (state === 'wait') fishing.wait = 5 + Math.random() * 8;
  if (state === 'bite') {
    manRipple(vRest.x, vRest.z, 0.2);
    fishing.hooked = Math.random() < 0.65;
  }
}

// moves the float and line; returns the rod pitch for this frame
function updateFishing(dt, t) {
  const f = fishing;
  f.t += dt;
  vRest.copy(polar(MAN_A, FLOAT_R, 0.05 + Math.sin(t * 1.6) * 0.008));
  const lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
  const smooth = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  let pitch = 0.6,
    sag = 0.12,
    showFish = false;
  if (f.state === 'off') fishGo('cast');
  switch (f.state) {
    case 'cast': {
      // draw back, flick forward, the float flies out and lands
      const k = f.t / 1.2;
      pitch =
        k < 0.25
          ? lerp(0.6, 1.35, k / 0.25)
          : k < 0.5
            ? lerp(1.35, 0.45, (k - 0.25) / 0.25)
            : lerp(0.45, 0.6, (k - 0.5) / 0.5);
      sag = 0.02;
      if (k >= 1) {
        manRipple(vRest.x, vRest.z, 0.15);
        fishGo('wait');
      }
      break;
    }
    case 'wait':
      pitch = 0.6 + Math.sin(t * 0.8) * 0.02;
      if (f.t > f.wait - 2 && Math.sin(t * 31) > 0.7) vRest.y -= 0.025; // nibbles
      if (f.t > f.wait - 2 && t - f.clickT > 0.6) {
        f.clickT = t;
        manRipple(vRest.x, vRest.z);
      }
      if (f.t > f.wait) fishGo('bite');
      break;
    case 'bite':
      vRest.y -= 0.12; // the float is pulled under
      pitch = lerp(0.6, 1.25, f.t / 0.25); // he strikes
      sag = 0;
      if (f.t > 0.45) fishGo(f.hooked ? 'reel' : 'miss');
      break;
    case 'reel':
    case 'miss':
      pitch = 1.25;
      sag = 0;
      showFish = f.hooked;
      if (f.hooked && t - f.clickT > 0.06) {
        f.clickT = t;
        reelClick();
      }
      if (f.t > (f.hooked ? 1.5 : 1)) fishGo(f.hooked ? 'show' : 'cast');
      break;
    case 'show':
      pitch = 1.25;
      sag = 0;
      showFish = true;
      if (f.t > 1.6) fishGo('stow');
      break;
    case 'stow':
      pitch = lerp(1.25, 0.95, f.t / 0.9);
      sag = 0;
      showFish = true;
      if (f.t > 0.9) {
        f.hooked = false;
        f.caught++;
        basketFish.forEach((fish, i) => (fish.visible = i < f.caught));
        fishGo('cast');
      }
      break;
  }

  // set the rod, then find its tip in the world
  f.pitch = pitch;
  man.rod.rotation.x = Math.PI / 2 - pitch;
  man.root.updateMatrixWorld(true);
  man.rodTip.getWorldPosition(vTip);
  vHang.copy(vTip).y -= 0.8;

  const k = f.t;
  switch (f.state) {
    case 'cast': {
      const c = k / 1.2;
      if (c < 0.35) vEnd.copy(vTip).y -= 0.15;
      else {
        const s = (c - 0.35) / 0.65;
        vEnd.copy(vTip).lerp(vRest, s);
        vEnd.y += Math.sin(Math.PI * s) * 0.8;
      }
      break;
    }
    case 'reel':
    case 'miss':
      vEnd.copy(vRest).lerp(vHang, smooth(k / (f.hooked ? 1.5 : 1)));
      break;
    case 'show':
      vEnd.copy(vHang);
      vEnd.x += Math.sin(t * 3) * 0.06;
      break;
    case 'stow':
      vEnd.copy(vHang).lerp(basket.position.clone().setY(basket.position.y + 0.5), smooth(k / 0.9));
      break;
    default:
      vEnd.copy(vRest);
  }

  bobber.position.copy(vEnd);
  bobber.visible = true;
  hookedFish.visible = showFish;
  if (showFish) {
    hookedFish.position.copy(vEnd).y -= 0.08;
    hookedFish.rotation.set(0, t * 2, Math.sin(t * 18) * 0.45); // flapping
  }
  const pos = lineGeo.attributes.position.array;
  for (let i = 0; i < LINE_PTS; i++) {
    const s = i / (LINE_PTS - 1);
    pos[i * 3] = vTip.x + (vEnd.x - vTip.x) * s;
    pos[i * 3 + 1] = vTip.y + (vEnd.y - vTip.y) * s - sag * 4 * s * (1 - s);
    pos[i * 3 + 2] = vTip.z + (vEnd.z - vTip.z) * s;
  }
  lineGeo.attributes.position.needsUpdate = true;
  fishLine.visible = true;
  return pitch;
}

function stopFishing() {
  fishing.state = 'off';
  fishing.hooked = false;
  fishLine.visible = bobber.visible = hookedFish.visible = false;
}

// "Kick me!" bubble: follows the top of his head while he stands on the bank
const kickMe = document.getElementById('kickme');
const vHead = new THREE.Vector3();
kickMe.addEventListener('click', () => {
  if (manPhase === 'idle') manGo('crouch');
});
function updateKickMe() {
  const show = manPhase === 'idle' && zoomOn && zoomP >= 1;
  if (show) {
    man.head.localToWorld(vHead.set(0, 0.42, 0));
    vHead.project(camera);
    const inView = vHead.z < 1 && Math.abs(vHead.x) < 1.05 && Math.abs(vHead.y) < 1.05;
    if (inView) {
      kickMe.style.left = `${((vHead.x + 1) / 2) * innerWidth}px`;
      kickMe.style.top = `${((1 - vHead.y) / 2) * innerHeight}px`;
    }
    kickMe.hidden = !inView;
  } else kickMe.hidden = true;
}

function updateManLife(dt, t) {
  const L = manLife,
    onBank = manPhase !== null && !['arrive', 'leave', 'faceAway'].includes(manPhase);
  basket.visible = onBank;
  if (manPhase === null) {
    stopFishing();
    groundRod.visible = false;
    fishing.caught = 0; // he took his catch home
    basketFish.forEach((f) => (f.visible = false));
    return;
  }

  // weather the man feels
  const coldNow = snowF > 0.25 || iceF > 0.3 || coldF > 0.85;
  L.cold += ((coldNow ? 1 : 0) - L.cold) * Math.min(1, dt * 1.5);
  const raining = rainF > 0.35;
  L.wet = Math.max(0, L.wet - dt / 30); // clothes dry in about half a minute
  man.shirt.color.copy(SHIRT).lerp(SHIRT_WET, L.wet);
  man.mundu.color.copy(MUNDU).lerp(MUNDU_WET, L.wet);

  const idle = manPhase === 'idle';
  const fishingNow = idle && L.cold < 0.5 && iceF < 0.3;
  if (fishingNow) {
    man.rod.visible = true;
    groundRod.visible = false;
    const pitch = updateFishing(dt, t);
    const lift = (pitch - 0.6) * 0.5;
    man.arms[1].rotation.set(-0.85 - lift, 0, -0.35); // right hand on the rod
    if (raining)
      man.arms[0].rotation.set(-1.9, 0, 0); // left hand holds the umbrella
    else man.arms[0].rotation.set(-0.85 - lift, 0, 0.35);
    man.head.rotation.y = Math.sin(t * 0.3) * 0.12; // keeps an eye on the float
    man.head.rotation.x = 0.08;
  } else {
    stopFishing();
    man.rod.visible = false;
    groundRod.visible = onBank;
    man.head.rotation.x = 0;
    if (raining && (idle || MAN_PHASES[manPhase].walk)) man.arms[0].rotation.set(-1.9, 0, 0);
  }
  man.umbrella.visible = raining && (idle || !!MAN_PHASES[manPhase].walk || manPhase === 'turnIn');

  // cold: towel on, arms hugged tight, shivering, chattering teeth, breath in the air
  man.towel.visible = L.cold > 0.3;
  if (L.cold > 0.05) {
    const c = L.cold;
    man.body.rotation.z = Math.sin(t * 47) * 0.03 * c;
    man.body.position.x = Math.sin(t * 53) * 0.006 * c;
    man.lip.position.y = -0.11 + Math.sin(t * 38) * 0.007 * c;
    if (idle && c > 0.5) {
      man.arms[0].rotation.set(-1.25, 0, 1.0);
      man.arms[1].rotation.set(-1.15, 0, -1.0);
      man.head.rotation.x = 0.15;
      man.head.rotation.y = Math.sin(t * 0.4) * 0.15;
    }
    if (c > 0.5 && t > L.puffAt) {
      L.puffAt = t + 1.7;
      const p = puffs.find((s) => s.userData.age > 1.6);
      if (p) {
        man.head.localToWorld(vMouth.set(0, -0.1, 0.2));
        p.position.copy(vMouth);
        p.userData.age = 0;
        p.userData.dir = polar(MAN_A, -1, 0).normalize(); // towards the pond centre
        p.visible = true;
      }
    }
  } else {
    man.body.rotation.z = 0;
    man.body.position.x = 0;
    man.lip.position.y = -0.11;
  }
  for (const p of puffs) {
    if (!p.visible) continue;
    const a = (p.userData.age += dt);
    if (a > 1.6) {
      p.visible = false;
      continue;
    }
    p.position.addScaledVector(p.userData.dir, dt * 0.3).y += dt * 0.18;
    p.scale.setScalar(0.1 + a * 0.3);
    p.material.opacity = 0.5 * (1 - a / 1.6);
  }

  // blinking every few seconds
  const blinking = t > L.blinkAt && t < L.blinkAt + 0.13;
  if (t > L.blinkAt + 0.13) L.blinkAt = t + 2.5 + Math.random() * 3;
  for (const eye of man.eyes) eye.scale.y = blinking ? 0.12 : 1;
}

// Weather card and time panel: open and close from their top row; on phones they start closed.
for (const [boxId, toggleId] of [
  ['wxcard', 'wxtoggle'],
  ['panel', 'paneltoggle'],
]) {
  const box = document.getElementById(boxId),
    toggle = document.getElementById(toggleId);
  const setOpen = (open) => {
    box.classList.toggle('is-collapsed', !open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  setOpen(!matchMedia('(max-width: 600px)').matches);
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
}
const clock = new THREE.Clock();
const cv = renderer.domElement;
cv.addEventListener('pointerdown', (e) => {
  initAudio();
  cv.setPointerCapture(e.pointerId);
  if (!zoomOn) {
    zoomOn = true;
    mode = null;
    document.getElementById('hint').style.opacity = 0;
    return;
  }
  if (hitsMan(e)) {
    manGo('crouch');
    cv.style.cursor = '';
    mode = null;
    return;
  }
  const p = hit(e);
  lx = e.clientX;
  ly = e.clientY;
  if (p) {
    mode = 'touch';
    lastT = clock.getElapsedTime();
    touch(p, 1);
  } else mode = 'orbit';
  document.getElementById('hint').style.opacity = 0;
});
cv.addEventListener('pointermove', (e) => {
  if (!mode) {
    if (e.pointerType === 'mouse') cv.style.cursor = hitsMan(e) ? 'pointer' : '';
    return;
  }
  if (mode === 'orbit') {
    th -= (e.clientX - lx) * 0.006;
    ph = Math.min(1.45, Math.max(0.35, ph - (e.clientY - ly) * 0.006));
    lx = e.clientX;
    ly = e.clientY;
  } else {
    const t = clock.getElapsedTime(),
      p = hit(e);
    if (p && t - lastT > 0.09) {
      lastT = t;
      touch(p, 0.45);
    }
  }
});
['pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => (mode = null)));
// zoom closer / farther: mouse wheel, two-finger pinch, + / - buttons
function setZoom(f) {
  if (!zoomOn) return;
  if (!userRad) {
    radT = rad;
    userRad = true;
  }
  radT = Math.min(45, Math.max(3, radT * f));
}
cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    setZoom(Math.exp(e.deltaY * 0.0012));
  },
  { passive: false },
);
const ptrs = new Map();
let pinchD = 0;
cv.addEventListener(
  'pointerdown',
  (e) => {
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size >= 2) {
      mode = null;
      pinchD = 0;
      e.stopImmediatePropagation();
    }
  },
  true,
);
cv.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 2) {
    const v = [...ptrs.values()],
      d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]);
    if (pinchD > 0 && d > 0) setZoom(pinchD / d);
    pinchD = d;
  }
});
['pointerup', 'pointercancel'].forEach((n) =>
  cv.addEventListener(n, (e) => {
    ptrs.delete(e.pointerId);
    pinchD = 0;
  }),
);
document.getElementById('fs').onclick = () => {
  try {
    const d = document,
      el = d.documentElement;
    let pr;
    if (!(d.fullscreenElement || d.webkitFullscreenElement))
      pr = (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    else pr = (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
};
document.getElementById('zin').onclick = () => setZoom(0.7);
document.getElementById('zout').onclick = () => setZoom(1 / 0.7);

// flowers that bloom in the morning and close in the evening
const flowers = [],
  flowerGroup = new THREE.Group();
scene.add(flowerGroup);
const petalCols = [0xff5c9a, 0xffd23f, 0xffffff, 0xb06cff, 0xff7a3d, 0xff4040];
const stemMat = new THREE.MeshStandardMaterial({ color: 0x3f8a46, roughness: 1 });
const petalGeo = new THREE.SphereGeometry(0.09, 8, 6),
  heartGeo = new THREE.SphereGeometry(0.08, 8, 6);
const heartMat = new THREE.MeshStandardMaterial({ color: 0xffc400, roughness: 0.6 });
for (let i = 0; i < 80; i++) {
  const a = Math.random() * 6.283,
    r = R + 0.7 + Math.random() * 4.2,
    h = 0.35 + Math.random() * 0.35;
  const root = new THREE.Group();
  root.position.set(Math.cos(a) * r, -0.1, Math.sin(a) * r);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, h, 5), stemMat);
  stem.position.y = h / 2;
  root.add(stem);
  const head = new THREE.Group();
  head.position.y = h;
  root.add(head);
  const pm = new THREE.MeshStandardMaterial({
    color: petalCols[i % petalCols.length],
    roughness: 0.6,
    emissive: petalCols[i % petalCols.length],
    emissiveIntensity: 0.12,
  });
  for (let k = 0; k < 6; k++) {
    const p = new THREE.Mesh(petalGeo, pm);
    const aa = (k / 6) * 6.283;
    p.position.set(Math.cos(aa) * 0.12, 0, Math.sin(aa) * 0.12);
    p.scale.set(1.2, 0.5, 1.2);
    head.add(p);
  }
  head.add(new THREE.Mesh(heartGeo, heartMat));
  const sc = 0.8 + Math.random() * 0.8;
  root.scale.setScalar(0.001);
  flowerGroup.add(root);
  flowers.push({ root, sc, w: Math.random() * 6, d: Math.random() * 0.25 });
}
// butterflies
const butterflies = [],
  bflyGroup = new THREE.Group();
scene.add(bflyGroup);
const bwGeo = new THREE.PlaneGeometry(0.5, 0.42).translate(0.25, 0, 0).rotateX(-Math.PI / 2);
const bcols = [0xff9a1f, 0xffe14a, 0x4aa8ff, 0xffffff, 0xff6ab0];
for (let i = 0; i < 10; i++) {
  const m = new THREE.MeshBasicMaterial({
    color: bcols[i % bcols.length],
    side: THREE.DoubleSide,
    fog: false,
  });
  const g = new THREE.Group(),
    wr = new THREE.Group(),
    wl = new THREE.Group();
  wr.add(new THREE.Mesh(bwGeo, m));
  const lm = new THREE.Mesh(bwGeo, m);
  lm.scale.x = -1;
  wl.add(lm);
  g.add(wr, wl);
  g.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x222222, fog: false }),
    ),
  );
  g.scale.setScalar(0.7 + Math.random() * 0.5);
  bflyGroup.add(g);
  const ba = Math.random() * 6.283,
    br = R + 1 + Math.random() * 3;
  butterflies.push({
    g,
    wr,
    wl,
    cx: Math.cos(ba) * br * 0.8,
    cz: Math.sin(ba) * br * 0.8,
    w: Math.random() * 6,
    sp: 0.3 + Math.random() * 0.3,
    f: 18 + Math.random() * 8,
    h: 0.8 + Math.random() * 1.4,
  });
}
// flying birds (only in the daytime sky)
const birdMat = new THREE.MeshBasicMaterial({
  color: 0x14141c,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0,
  fog: false,
});
const wingGeo = new THREE.BufferGeometry();
wingGeo.setAttribute(
  'position',
  new THREE.Float32BufferAttribute([0, 0, 0.25, 1.5, 0.05, -0.15, 0.2, 0, -0.35], 3),
);
wingGeo.computeVertexNormals();
const birds = [],
  birdGroup = new THREE.Group();
scene.add(birdGroup);
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(),
    wr = new THREE.Group(),
    wl = new THREE.Group();
  wr.add(new THREE.Mesh(wingGeo, birdMat));
  const lm = new THREE.Mesh(wingGeo, birdMat);
  lm.scale.x = -1;
  wl.add(lm);
  g.add(wr, wl);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6).scale(1, 0.7, 2.2), birdMat));
  g.scale.setScalar(1.1 + Math.random() * 0.7);
  birdGroup.add(g);
  birds.push({
    g,
    wr,
    wl,
    r: 9 + Math.random() * 16,
    h: 5.5 + Math.random() * 3.5,
    a: Math.random() * 6.28,
    v: (0.1 + Math.random() * 0.08) * (i % 3 ? 1 : -1),
    f: 9 + Math.random() * 4,
    w: Math.random() * 6,
  });
}
// intro: aerial view of the forest, first click or tap zooms into the pond
function zoomUpdate(t) {
  const dt = Math.min(0.1, Math.max(0, t - zLast));
  zLast = t;
  if (userRad) rad += (radT - rad) * Math.min(1, dt * 6);
  if (!zoomOn) {
    if (!introShown) {
      introShown = true;
      hintEl.style.opacity = 0.95;
      hintEl.dataset.mood = 'intro';
      hintEl.innerHTML = '<b class="hint-title">🌲 Click or tap anywhere to zoom into the pond</b>';
    }
    return;
  }
  if (zoomP < 1) {
    zoomP = Math.min(1, zoomP + dt / 4);
    zoomE = zoomP < 0.5 ? 4 * zoomP * zoomP * zoomP : 1 - Math.pow(-2 * zoomP + 2, 3) / 2;
  }
}
// lightning bolt (jagged line from the clouds to the ground)
const boltGeo = new THREE.BufferGeometry();
boltGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(25 * 3), 3));
const boltMesh = new THREE.Line(
  boltGeo,
  new THREE.LineBasicMaterial({ color: 0xeaf2ff, transparent: true, opacity: 0, fog: false }),
);
boltMesh.frustumCulled = false;
boltMesh.visible = false;
scene.add(boltMesh);
function strike() {
  const ang = th + Math.PI + (Math.random() - 0.5) * 2.4,
    dist = 11 + Math.random() * 18;
  let px = Math.cos(ang) * dist,
    pz = Math.sin(ang) * dist;
  const arr = boltGeo.attributes.position.array;
  for (let i = 0; i <= 24; i++) {
    arr[i * 3] = px;
    arr[i * 3 + 1] = 18 * (1 - i / 24);
    arr[i * 3 + 2] = pz;
    px += (Math.random() - 0.5) * 1.8;
    pz += (Math.random() - 0.5) * 1.8;
  }
  boltGeo.attributes.position.needsUpdate = true;
}
const cFlash = new THREE.Color(0xdbe6ff);
// ===== time of day, weather, fish =====
let flash = 0,
  nextBolt = 6,
  cicadaF = 0,
  birdF = 0,
  nightF = 0,
  dayF = 1,
  rainF = 0,
  rainT = 0,
  rainEnd = 0,
  nextRain = 25 + Math.random() * 45,
  manual = false,
  playing = false,
  hourManual = 12,
  lastW = 0,
  lastAud = 0,
  lastPhase = '',
  lastRT = -1,
  rainAcc = 0,
  lastCardT = -9,
  fogT = 0,
  snowT = 0,
  windT = 0.15,
  iceT = 0,
  lastBtnKey = '';
const tmEl = document.getElementById('tm'),
  clockEl = document.getElementById('clock'),
  playBtn = document.getElementById('play'),
  rainBtn = document.getElementById('rainb'),
  hintEl = document.getElementById('hint');
const sstep = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const cNight = new THREE.Color(0x0a1530),
  cDay = new THREE.Color(0x7ec8f0),
  cWarm = new THREE.Color(0xff8a50),
  cGrey = new THREE.Color(0x6f7a86),
  cSky = new THREE.Color(),
  cTmp = new THREE.Color();
const gNight = new THREE.Color(0x16261c),
  gDay = new THREE.Color(0x3f6e38),
  aNight = new THREE.Color(0x4a6aa8),
  aDay = new THREE.Color(0xdfeeff);
const RN = 6000,
  rpos = new Float32Array(RN * 6),
  rdr = [];
for (let i = 0; i < RN; i++)
  rdr.push([Math.random() - 0.5, Math.random(), Math.random() - 0.5, 10 + Math.random() * 6]);
const rg = new THREE.BufferGeometry();
rg.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
const rainMesh = new THREE.LineSegments(
  rg,
  new THREE.LineBasicMaterial({ color: 0xb8cfe8, transparent: true, opacity: 0, fog: false }),
);
rainMesh.frustumCulled = false;
rainMesh.visible = false;
scene.add(rainMesh);

// ---- live weather: city from the visitor's IP address, current conditions from Open-Meteo ----
const wx = { on: true, ok: false, place: null, temp: 18, wind: 0, dir: 0, code: -1, vis: 1e5 };
// Panel buttons override the live weather (null = follow live weather) until a city is chosen,
// My location is pressed or live weather is toggled.
let userSnow = null,
  userWind = null,
  userFog = null,
  userIce = null;
let userRain = null, // the Rain button overrides live rain until live weather is toggled
  fogF = 0,
  snowF = 0,
  snowCover = 0,
  windK = 0.15,
  windDX = 1,
  windDZ = 0,
  iceF = 0,
  coldF = 0,
  hotF = 0;
const $ = (id) => document.getElementById(id);
const wxBtn = $('wxb'),
  wxTimeEl = $('wxtime');
// Static weather tables live in data/weather.json and are filled in when it loads.
let WMO = {},
  RAIN_I = {},
  SNOW_I = {},
  COUNTRY_ALIASES = {},
  PREVIEW_CODES = {};
const wxDataReady = fetch('data/weather.json?v=20261217')
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
  .then((d) => {
    WMO = d.weatherCodes;
    RAIN_I = d.rainIntensity;
    SNOW_I = d.snowIntensity;
    COUNTRY_ALIASES = d.countryAliases;
    PREVIEW_CODES = d.previewCodes;
  })
  .catch(() => {}); // without the tables the pond still works, with generic labels
const isFog = (c) => c === 45 || c === 48;
const isSnow = (c) => (c >= 71 && c <= 77) || c === 85 || c === 86;
const isRain = (c) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
const isStorm = (c) => c >= 95;
// how heavy the rain or snow is for each weather code (0 to 1)
// the chosen city's local time, as hours (0–24); null when unknown
function cityHour() {
  if (!liveWx() || !Number.isFinite(wx.offset)) return null;
  const sec = Date.now() / 1000 + wx.offset;
  return (((sec % 86400) + 86400) % 86400) / 3600;
}
const fmtHour = (h) =>
  `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const liveWx = () => wx.on && wx.ok;

// Approximate city from the visitor's IP address (no permission prompt); geojs.io is the fallback.
async function locate() {
  const sources = [
    [
      'https://ipwho.is/?fields=success,city,country,country_code,latitude,longitude',
      (j) =>
        j.success && {
          city: j.city || j.country,
          country: j.country,
          cc: j.country_code,
          lat: +j.latitude,
          lon: +j.longitude,
        },
    ],
    [
      'https://get.geojs.io/v1/ip/geo.json',
      (j) =>
        j.latitude && {
          city: j.city || j.region || j.country,
          country: j.country,
          cc: j.country_code,
          lat: +j.latitude,
          lon: +j.longitude,
        },
    ],
  ];
  for (const [url, pick] of sources) {
    try {
      const r = await fetch(url);
      if (!r.ok) continue;
      const place = pick(await r.json());
      if (place && Number.isFinite(place.lat) && Number.isFinite(place.lon)) return place;
    } catch (e) {}
  }
  return null;
}
async function fetchWeather({ lat, lon }) {
  const r = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
      '&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,visibility&timezone=auto',
  );
  if (!r.ok) throw new Error('weather');
  const j = await r.json(),
    c = j.current;
  if (!c || !Number.isFinite(c.temperature_2m)) throw new Error('weather');
  return {
    offset: Number.isFinite(j.utc_offset_seconds) ? j.utc_offset_seconds : null, // city's time zone
    temp: c.temperature_2m,
    wind: c.wind_speed_10m ?? 0,
    dir: c.wind_direction_10m ?? 0,
    code: c.weather_code ?? 0,
    vis: c.visibility ?? 1e5,
  };
}

// A city the visitor typed is remembered for their next visit.
const STORE = 'pond-city';
const saveCity = (place) => {
  try {
    if (place) localStorage.setItem(STORE, JSON.stringify(place));
    else localStorage.removeItem(STORE);
  } catch (e) {}
};
try {
  const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
  if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) {
    wx.place = saved;
    wx.manual = true;
  }
} catch (e) {}

// Preview any weather with URL parameters, e.g. ?weather=snow&temp=-3&wind=30
// (weather: clear, cloudy, fog, drizzle, rain, snow, storm).
const preview = new URLSearchParams(location.search);
const isPreview = ['weather', 'temp', 'wind'].some((k) => preview.has(k));

let loading = false;
async function refreshWeather() {
  await wxDataReady;
  if (isPreview) {
    Object.assign(wx, {
      ok: true,
      place: { city: 'Preview' },
      code: PREVIEW_CODES[preview.get('weather')] ?? 0,
      temp: +(preview.get('temp') ?? 18),
      wind: +(preview.get('wind') ?? 8),
      dir: 250,
      vis: preview.get('weather') === 'fog' ? 300 : 1e5,
    });
    showWeather();
    return;
  }
  if (loading) return;
  loading = true;
  try {
    if (!wx.place) {
      wx.home = wx.home ?? (await locate());
      wx.place = wx.home;
    }
    if (!wx.place) throw new Error('location');
    Object.assign(wx, await fetchWeather(wx.place), { ok: true, error: '', updated: Date.now() });
  } catch (e) {
    // keep showing the last good reading if there is one
    wx.error = e.message === 'location' ? 'location' : 'network';
    if (!Number.isFinite(wx.updated)) wx.ok = false;
  } finally {
    loading = false;
  }
  showWeather();
}

function placeLabel(p) {
  if (!p) return 'Your area';
  return [p.city, p.manual ? p.country : ''].filter(Boolean).join(', ');
}
function showWeather() {
  const cityEl = $('wxcity'),
    tempEl = $('wxtemp'),
    descEl = $('wxdesc'),
    metaEl = $('wxmeta');
  if (!wx.ok) {
    cityEl.textContent =
      wx.error === 'location' ? '📍 Couldn’t find your location' : '📍 Live weather unavailable';
    tempEl.textContent = '';
    descEl.textContent = '';
    metaEl.textContent = 'Type a city below, or enjoy the pond’s own weather.';
    return;
  }
  const { icon, label } = WMO[wx.code] ?? { icon: '🌡', label: 'Weather' };
  const water =
    wx.temp <= 0
      ? '🧊 Pond frozen'
      : wx.wind >= 30
        ? '🌊 Choppy water'
        : wx.temp < 10
          ? '💧 Cold water'
          : wx.temp >= 30
            ? '♨️ Warm water'
            : '💧 Calm water';
  cityEl.textContent = `📍 ${placeLabel(wx.place)}${isPreview ? '' : wx.manual ? '' : ' (your location)'}`;
  tempEl.textContent = `${Math.round(wx.temp)}°C`;
  descEl.textContent = `${icon} ${label}`;
  metaEl.textContent =
    `💨 ${Math.round(wx.wind)} km/h · ${water}` +
    (wx.on ? '' : ' · paused') +
    (wx.error === 'network' ? ' · couldn’t refresh' : '');
}

// picking a city jumps the pond to that city's current time
function clearOverrides() {
  userRain = userSnow = userWind = userFog = userIce = null;
}
function followLiveClock() {
  clearOverrides();
  manual = false;
  playing = false;
  playBtn.textContent = '⏩ Time-lapse';
}

// ---- city search with input checks and friendly errors ----
const cityForm = $('cityf'),
  cityInput = $('city'),
  cityErr = $('cityerr'),
  cityGo = $('citygo');
const CITY_OK = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’,()-]*$/u;
function cityError(msg) {
  cityErr.textContent = msg;
  cityInput.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (msg) cityInput.focus();
}
cityInput.addEventListener('input', () => cityError(''));
// Pick the best match: honour "City, Country/State", else prefer the visitor's own country.
function bestMatch(results, hint) {
  const h = hint.toLowerCase().replace(/\.$/, '');
  if (h) {
    const cc = COUNTRY_ALIASES[h] ?? (h.length === 2 ? h : '');
    const hit = results.find(
      (r) =>
        (cc && r.country_code?.toLowerCase() === cc) ||
        [r.country, r.admin1].some((v) => v && v.toLowerCase().startsWith(h)),
    );
    return hit ?? null;
  }
  const homeCC = wx.home?.cc;
  return (homeCC && results.find((r) => r.country_code === homeCC)) || results[0];
}
async function searchCity(raw) {
  await wxDataReady;
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!text) return cityError('Please enter a city name.');
  if (!CITY_OK.test(text))
    return cityError('Use letters only, for example “Kochi” or “New York, USA”.');
  const [name, ...rest] = text.split(',').map((x) => x.trim());
  const hint = rest.join(' ').trim();
  if (name.replace(/[^\p{L}]/gu, '').length < 2)
    return cityError('That name is too short. Please enter the full city name.');
  cityError('');
  cityGo.disabled = true;
  cityGo.textContent = '…';
  try {
    let results;
    try {
      const r = await fetch(
        'https://geocoding-api.open-meteo.com/v1/search?count=10&language=en&format=json&name=' +
          encodeURIComponent(name),
      );
      if (!r.ok) throw new Error();
      results = (await r.json()).results ?? [];
    } catch (e) {
      return cityError('Couldn’t reach the city search. Check your connection and try again.');
    }
    if (!results.length)
      return cityError(`Couldn’t find “${name}”. Check the spelling or try a nearby larger city.`);
    const m = bestMatch(results, hint);
    if (!m)
      return cityError(
        `Couldn’t find “${name}” in “${hint}”. Did you mean “${results[0].name}, ${results[0].country}”?`,
      );
    const place = {
      city: m.name,
      country: m.country,
      cc: m.country_code,
      lat: m.latitude,
      lon: m.longitude,
      manual: true,
    };
    let data;
    try {
      data = await fetchWeather(place);
    } catch (e) {
      return cityError(`Found ${m.name}, but its weather didn’t load. Please try again.`);
    }
    Object.assign(wx, data, { ok: true, error: '', place, manual: true, updated: Date.now() });
    saveCity(place);
    followLiveClock();
    cityInput.value = '';
    cityInput.blur();
    showWeather();
  } finally {
    cityGo.disabled = false;
    cityGo.textContent = 'Go';
  }
}
cityForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!cityGo.disabled) searchCity(cityInput.value);
});
$('wxauto').onclick = () => {
  cityError('');
  saveCity(null);
  wx.manual = false;
  wx.place = wx.home ?? null;
  followLiveClock();
  refreshWeather();
};
wxBtn.onclick = () => {
  wx.on = !wx.on;
  clearOverrides();
  wxBtn.textContent = wx.on ? 'Live weather: on' : 'Live weather: off';
  wxBtn.setAttribute('aria-pressed', String(wx.on));
  showWeather();
};
refreshWeather();
setInterval(refreshWeather, 15 * 60 * 1000);

// snowfall: soft round flakes that drift with the wind
const SN = 3000,
  spos = new Float32Array(SN * 3),
  sdr = [];
for (let i = 0; i < SN; i++)
  sdr.push([
    Math.random() - 0.5,
    Math.random(),
    Math.random() - 0.5,
    0.7 + Math.random() * 0.6,
    Math.random() * 6.283,
  ]);
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
const flakeTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
})();
const snowMesh = new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({
    size: 0.12,
    map: flakeTex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
    fog: false,
  }),
);
snowMesh.frustumCulled = false;
snowMesh.visible = false;
scene.add(snowMesh);
tmEl.addEventListener('input', () => {
  manual = true;
  playing = false;
  hourManual = +tmEl.value;
  playBtn.textContent = '⏩ Time-lapse';
});
document.getElementById('live').onclick = () => {
  manual = false;
  playing = false;
  playBtn.textContent = '⏩ Time-lapse';
};
playBtn.onclick = () => {
  playing = !playing;
  manual = true;
  if (playing) hourManual = +tmEl.value;
  playBtn.textContent = playing ? '⏸ Stop' : '⏩ Time-lapse';
};
rainBtn.onclick = () => {
  const tt = clock.getElapsedTime();
  if (liveWx()) {
    userRain = !(rainT > 0);
    computeTargets();
    updateButtons();
    return;
  }
  if (rainT) {
    rainT = 0;
    rainEnd = 0;
    nextRain = tt + 80 + Math.random() * 80;
  } else {
    rainT = 1;
    rainEnd = 0;
  }
  updateButtons();
};
const snowBtn = document.getElementById('snowb'),
  windBtn = document.getElementById('windb'),
  fogBtn = document.getElementById('fogb'),
  iceBtn = document.getElementById('iceb');
// Effect targets: a panel button override wins, otherwise the live weather decides.
function computeTargets() {
  const live = liveWx(),
    temp = live ? wx.temp : 18;
  if (live)
    rainT =
      userRain !== null
        ? +userRain
        : isRain(wx.code) && !isSnow(wx.code)
          ? (RAIN_I[wx.code] ?? 0.7)
          : 0;
  fogT =
    userFog !== null
      ? +userFog
      : live
        ? isFog(wx.code)
          ? 1
          : wx.vis < 1000
            ? 0.9
            : wx.vis < 4000
              ? 0.4
              : 0
        : 0;
  snowT = userSnow !== null ? +userSnow : live && isSnow(wx.code) ? (SNOW_I[wx.code] ?? 0.7) : 0;
  windT = userWind !== null ? (userWind ? 0.85 : 0.05) : live ? Math.min(1, wx.wind / 45) : 0.15;
  iceT = userIce !== null ? +userIce : temp <= 0 ? 1 : 0;
  if (snowT > 0.3 && userRain !== true) rainT = 0; // snow replaces rain
}
function updateButtons() {
  const key = [rainT > 0, snowT > 0.3, windT > 0.5, fogT > 0.3, iceT > 0.5].join();
  if (key === lastBtnKey) return;
  lastBtnKey = key;
  const setBtn = (el, on, onText, offText) => {
    el.textContent = on ? onText : offText;
    el.setAttribute('aria-pressed', String(on));
  };
  setBtn(rainBtn, rainT > 0, '🌧 Stop rain', '🌧 Rain');
  setBtn(snowBtn, snowT > 0.3, '❄️ Stop snow', '❄️ Snow');
  setBtn(windBtn, windT > 0.5, '💨 Calm wind', '💨 Wind');
  setBtn(fogBtn, fogT > 0.3, '🌫 Clear fog', '🌫 Fog');
  setBtn(iceBtn, iceT > 0.5, '🧊 Thaw', '🧊 Freeze');
}
// each click updates the effect and its button right away
const toggle = (apply) => () => {
  apply();
  computeTargets();
  updateButtons();
};
snowBtn.onclick = toggle(() => (userSnow = !(snowT > 0.3)));
windBtn.onclick = toggle(() => (userWind = !(windT > 0.5)));
fogBtn.onclick = toggle(() => (userFog = !(fogT > 0.3)));
iceBtn.onclick = toggle(() => (userIce = !(iceT > 0.5)));
function getHour(dt) {
  if (playing) {
    hourManual = (hourManual + dt * 0.35) % 24;
    return hourManual;
  }
  if (manual) return hourManual;
  const ch = cityHour(); // live weather on: follow the chosen city's clock
  if (ch !== null) return ch;
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
function updateWorld(t) {
  const dt = Math.min(0.1, Math.max(0, t - lastW));
  lastW = t;
  const live = liveWx();
  if (live) {
    rainEnd = 0;
  } else if (rainEnd === 0 && rainT === 0 && t > nextRain) {
    rainT = 1;
    rainEnd = t + 30 + Math.random() * 40;
  } else if (rainEnd > 0 && t > rainEnd) {
    rainT = 0;
    rainEnd = 0;
    nextRain = t + 70 + Math.random() * 90;
  }
  const temp = live ? wx.temp : 18,
    ease = Math.min(1, dt * 0.5);
  computeTargets();
  fogF += (fogT - fogF) * ease;
  snowF += (snowT - snowF) * ease;
  windK += (windT - windK) * ease;
  iceF += (iceT - iceF) * Math.min(1, dt * 0.25);
  coldF += ((temp <= 0 ? 0 : sstep(12, 3, temp)) - coldF) * ease;
  hotF += (sstep(28, 36, temp) - hotF) * ease;
  // snow settles slowly while it snows and melts once it is above freezing
  const coverT = snowF > 0.3 ? 1 : temp <= 1 ? snowCover : 0;
  snowCover += (coverT - snowCover) * Math.min(1, dt * 0.15);
  const wd = ((live ? wx.dir : 250) * Math.PI) / 180 + Math.PI; // direction the wind blows towards
  windDX = Math.sin(wd);
  windDZ = -Math.cos(wd);
  rainF += (rainT - rainF) * Math.min(1, dt * 0.7);
  flash *= Math.exp(-dt * 7);
  const boltsOK = !live || isStorm(wx.code) || userRain === true;
  if (boltsOK && rainF > 0.6 && t > nextBolt) {
    nextBolt = t + 7 + Math.random() * 14;
    strike();
    flash = 1;
    setTimeout(() => {
      flash = Math.max(flash, 0.85);
    }, 140);
    thunder(0.4 + Math.random() * 2.4, 0.6 + Math.random() * 0.4);
  }
  boltMesh.visible = flash > 0.04;
  boltMesh.material.opacity = Math.min(1, flash * 1.4);
  updateButtons();
  const h = getHour(dt);
  updateMan(dt, t, h);
  if (!manual || playing) tmEl.value = h;
  const s = Math.sin((Math.PI * (h - 6)) / 12);
  dayF = sstep(-0.12, 0.25, s);
  nightF = 1 - dayF;
  const warm = Math.exp(-Math.pow(s / 0.28, 2));
  cSky
    .copy(cNight)
    .lerp(cDay, dayF)
    .lerp(cWarm, warm * 0.55 * (1 - 0.6 * rainF));
  cTmp.copy(cGrey).multiplyScalar(0.3 + 0.7 * dayF);
  cSky.lerp(cTmp, 0.6 * rainF);
  cTmp.setHex(0xc9d1d6).multiplyScalar(0.22 + 0.78 * dayF);
  cSky.lerp(cTmp, 0.75 * fogF + 0.45 * snowF);
  cSky.lerp(cFlash, Math.min(1, flash * 0.75));
  scene.background.copy(cSky);
  scene.fog.color.copy(cSky);
  scene.fog.density =
    (0.016 + 0.012 * rainF + 0.02 * snowF) * (0.3 + 0.7 * zoomE) +
    0.075 * fogF * (0.35 + 0.65 * zoomE);
  water.material.uniforms.uD.value = dayF;
  water.material.uniforms.uC.value = sstep(0.02, 0.187, s) * (1 - 0.5 * rainF);
  water.material.uniforms.uSky.value.copy(cSky);
  water.material.uniforms.uWind.value = windK;
  water.material.uniforms.uIce.value = iceF;
  water.material.uniforms.uCold.value = coldF;
  water.material.uniforms.uHot.value = hotF;
  amb.color.copy(aNight).lerp(aDay, dayF);
  amb.intensity = 0.9 * (0.6 + 0.4 * dayF) * (1 - 0.25 * rainF) + 2.2 * flash;
  sunLight.intensity = 1.25 * dayF * (1 - 0.7 * rainF);
  sunLight.color.setHex(0xfff0d0).lerp(cWarm, warm * 0.6);
  moon.intensity = 1.1 * nightF * (1 - 0.6 * rainF);
  const as = (Math.PI * (h - 6)) / 12,
    am = as - Math.PI;
  sunMesh.position.set(-Math.cos(as) * 70, s * 34, -55);
  sunHalo.position.copy(sunMesh.position);
  sunLight.position.copy(sunMesh.position).normalize().multiplyScalar(20);
  water.material.uniforms.uSunDir.value.copy(sunMesh.position).normalize();
  water.material.uniforms.uSunI.value = dayF * (1 - 0.7 * rainF);
  water.material.uniforms.uWarm.value = warm * (1 - rainF);
  sunMesh.material.color.setHex(0xfff2b0).lerp(cWarm, warm * 0.7);
  sunMesh.visible = sunHalo.visible = s > -0.2 && rainF < 0.7 && fogF < 0.8 && snowF < 0.8;
  sunHalo.material.opacity = dayF * (1 - rainF) * (1 - fogF);
  moonMesh.position.set(-Math.cos(am) * 70, -s * 34, -55);
  halo.position.copy(moonMesh.position);
  moon.position.copy(moonMesh.position).normalize().multiplyScalar(20);
  moonMesh.visible = halo.visible = nightF > 0.05;
  halo.material.opacity = nightF * (1 - 0.8 * rainF);
  stars.material.opacity = nightF * (1 - rainF) * (1 - fogF) * (1 - snowF);
  flies.material.opacity = 0.8 * nightF * (1 - 0.5 * rainF);
  ground.material.color.copy(gNight).lerp(gDay, dayF);
  // settled snow whitens the ground, grass, reeds and treetops
  cTmp.setHex(0xeef3f6).multiplyScalar(0.4 + 0.6 * dayF);
  ground.material.color.lerp(cTmp, 0.85 * snowCover);
  grassMat.color.setHex(0x5a9a5a).lerp(cTmp, 0.7 * snowCover);
  reedMat.color.setHex(0x4a8a52).lerp(cTmp, 0.35 * snowCover);
  leafMat.emissive.setHex(0x9aa4aa).multiplyScalar(0.55 * snowCover * (0.3 + 0.7 * dayF));
  for (const r of reeds) {
    const sway = Math.sin(t * (1.1 + 2.2 * windK) + r.w) * (0.03 + 0.12 * windK) * r.k;
    r.m.rotation.z = r.rz - windDX * windK * 0.28 * r.k + sway;
    r.m.rotation.x = r.rx + windDZ * windK * 0.28 * r.k + sway * 0.5;
  }
  const bettaS = sstep(6, 6.4, h) * (1 - sstep(17.6, 18, h));
  updateBettas(dt, t, bettaS);
  updateLotus(t, sstep(0.05, 0.4, s));
  bottom.material.map.offset.set(t * 0.012, t * 0.008);
  const sunK = sstep(0.02, 0.187, s) * (1 - 0.5 * rainF);
  bottom.material.color.setHex(0xb09c70).multiplyScalar(0.35 + 0.65 * sunK);
  birdF = sstep(0.3, 0.42, s) * (1 - 0.9 * rainF) * (1 - snowF) * (1 - 0.7 * fogF);
  birdMat.opacity = birdF;
  birdGroup.visible = birdF > 0.02;
  if (birdGroup.visible)
    for (const b of birds) {
      b.a += b.v * dt;
      const sg = b.v > 0 ? 1 : -1,
        rr = b.r + Math.sin(t * 0.2 + b.w) * 1.5;
      b.g.position.set(Math.cos(b.a) * rr, b.h + Math.sin(t * 0.6 + b.w) * 0.4, Math.sin(b.a) * rr);
      b.g.rotation.y = Math.atan2(-sg * Math.cos(b.a), sg * Math.sin(b.a)) + (Math.PI / 2) * 0;
      const fl = Math.sin(t * b.f + b.w) * 0.7;
      b.wr.rotation.z = fl;
      b.wl.rotation.z = -fl;
    }
  // flowers open in the morning, close in the evening
  const bloomF = sstep(0.05, 0.35, s) * (1 - 0.4 * rainF) * (1 - 0.8 * Math.max(snowF, iceF));
  for (const f of flowers) {
    const k = Math.min(1, Math.max(0, (bloomF - f.d) / (1 - f.d)));
    f.root.scale.setScalar(Math.max(0.001, f.sc * k));
    f.root.rotation.z = Math.sin(t * (1.2 + windK) + f.w) * 0.07 * (0.4 + dayF) * (1 + 2.5 * windK);
    f.root.rotation.x = Math.cos(t * (0.9 + windK) + f.w) * 0.05 * (0.4 + dayF) * (1 + 2.5 * windK);
  }
  const butF = sstep(0.2, 0.4, s) * (1 - rainF) * (1 - snowF) * (1 - iceF);
  bflyGroup.visible = butF > 0.3;
  if (bflyGroup.visible)
    for (const b of butterflies) {
      const x = b.cx + Math.sin(t * b.sp + b.w) * 3.2 + Math.sin(t * b.sp * 2.3) * 0.8,
        z = b.cz + Math.cos(t * b.sp * 0.8 + b.w) * 3.2;
      const y = b.h + Math.sin(t * 1.7 + b.w) * 0.35;
      const dx = x - b.g.position.x,
        dz = z - b.g.position.z;
      if (dx * dx + dz * dz > 1e-6) b.g.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
      b.g.position.set(x, y, z);
      const fl = 0.15 + Math.abs(Math.sin(t * b.f + b.w)) * 1.1;
      b.wr.rotation.z = fl;
      b.wl.rotation.z = -fl;
    }
  // cicadas: start at 6 pm, last through the night, silent in the morning
  cicadaF = h >= 18 ? sstep(18, 18.6, h) : h < 5 ? 1 - sstep(4.5, 5, h) : 0;
  for (const f of fishes) {
    f.boost = Math.max(0, f.boost - dt * 0.6);
    const sgn = f.v > 0 ? 1 : -1,
      rr = f.r + Math.sin(t * 0.3 + f.w) * 0.5;
    f.a += (f.v * (1 + 3 * f.boost) * dt) / Math.max(0.8, rr);
    f.g.position.set(Math.cos(f.a) * rr, f.y + Math.sin(t * 0.8 + f.w) * 0.05, Math.sin(f.a) * rr);
    f.g.rotation.y = Math.atan2(-sgn * Math.cos(f.a), -sgn * Math.sin(f.a));
    f.tail.rotation.y = Math.sin(t * (7 + 4 * f.boost) + f.w) * 0.5;
  }
  if (rainF > 0.01) {
    rainMesh.visible = true;
    rainMesh.material.opacity = 0.55 * rainF;
    // the rain volume grows with the camera distance, so zooming out still shows rain over the whole view
    const cd = camera.position.length(),
      W = Math.max(30, cd * 2.2),
      HH = 30,
      L = 0.6 + cd * 0.04;
    const cnt = Math.min(RN, Math.floor(1800 + W * W * 0.25));
    rg.setDrawRange(0, cnt * 2);
    for (let i = 0; i < cnt; i++) {
      const d = rdr[i];
      d[1] -= (d[3] * dt) / HH;
      if (d[1] < 0) {
        d[1] += 1;
        d[0] = Math.random() - 0.5;
        d[2] = Math.random() - 0.5;
      }
      const x = d[0] * W,
        y = d[1] * HH,
        z = d[2] * W,
        j = i * 6;
      rpos[j] = x;
      rpos[j + 1] = y;
      rpos[j + 2] = z;
      rpos[j + 3] = x + (0.03 - windDX * windK * 0.6) * L;
      rpos[j + 4] = y + L;
      rpos[j + 5] = z - windDZ * windK * 0.6 * L;
    }
    rg.attributes.position.needsUpdate = true;
    rainAcc += dt * 7 * rainF;
    while (rainAcc >= 1) {
      rainAcc -= 1;
      const a = Math.random() * 6.283,
        r = Math.sqrt(Math.random()) * (R - 0.3);
      ripples[rp].set(Math.cos(a) * r, Math.sin(a) * r, t);
      rp = (rp + 1) % N;
    }
  } else rainMesh.visible = false;
  if (snowF > 0.01) {
    snowMesh.visible = true;
    snowMesh.material.opacity = snowF;
    const cd = camera.position.length(),
      W = Math.max(30, cd * 2.2),
      HH = 24;
    snowMesh.material.size = 0.2 + cd * 0.007;
    const cnt = Math.min(SN, Math.floor(900 + W * W * 0.15));
    snowGeo.setDrawRange(0, cnt);
    for (let i = 0; i < cnt; i++) {
      const d = sdr[i];
      d[1] -= (d[3] * 1.4 * dt) / HH;
      d[0] += ((windDX * windK * 2.5 + Math.sin(t * 0.8 + d[4]) * 0.3) * dt) / W;
      d[2] += ((windDZ * windK * 2.5 + Math.cos(t * 0.7 + d[4]) * 0.3) * dt) / W;
      if (d[0] > 0.5) d[0] -= 1;
      else if (d[0] < -0.5) d[0] += 1;
      if (d[2] > 0.5) d[2] -= 1;
      else if (d[2] < -0.5) d[2] += 1;
      if (d[1] < 0) {
        d[1] += 1;
        d[0] = Math.random() - 0.5;
        d[2] = Math.random() - 0.5;
      }
      spos[i * 3] = d[0] * W;
      spos[i * 3 + 1] = d[1] * HH;
      spos[i * 3 + 2] = d[2] * W;
    }
    snowGeo.attributes.position.needsUpdate = true;
  } else snowMesh.visible = false;
  if (ac && t - lastAud > 0.3) {
    lastAud = t;
    const now = ac.currentTime;
    if (cicadaMaster)
      cicadaMaster.gain.setTargetAtTime(0.014 * cicadaF * (1 - 0.7 * rainF), now, 0.5);
    if (rainGain) rainGain.gain.setTargetAtTime(0.1 * rainF, now, 0.5);
    if (windGain) windGain.gain.setTargetAtTime(0.05 * windK * windK, now, 1);
  }
  // the hint follows day/night and the live weather (frozen pond, snow, fog)
  const wxKey = iceT > 0.5 ? 'i' : snowT > 0.3 ? 's' : fogT > 0.3 ? 'f' : '',
    phase = (nightF > 0.5 ? 'n' : 'd') + wxKey;
  if (zoomOn && zoomP >= 1 && phase !== lastPhase) {
    lastPhase = phase;
    const tail = '<br>🔊 Sound on · drag outside the pond to look around';
    const night = phase[0] === 'n';
    const lines = {
      i: ['🧊 The pond is frozen · touch the ice to see a faint glow beneath', 'ice'],
      s: ['❄️ Snow is falling · touch the water to make it glow', 'snow'],
      f: ['🌫 Fog has rolled in · touch the water to light it up', 'fog'],
    };
    const [text, mood] =
      lines[wxKey] ??
      (night
        ? ['Touch the water to experience the bioluminescence ✨', 'night']
        : ['☀️ Clear water, koi swimming · slide time to night for bioluminescence 🌙', 'day']);
    hintEl.style.opacity = 0.8;
    hintEl.dataset.mood = mood;
    hintEl.innerHTML = `<b class="hint-title">${text}</b>${tail}`;
  }
  const hh = Math.floor(h),
    mm = Math.floor((h - hh) * 60);
  const nm =
    h < 5
      ? 'Night'
      : h < 7
        ? 'Dawn'
        : h < 12
          ? 'Morning'
          : h < 16
            ? 'Afternoon'
            : h < 18.5
              ? 'Evening'
              : h < 20
                ? 'Dusk'
                : 'Night';
  clockEl.textContent =
    (h < 6 || h >= 19 ? '🌙 ' : '☀️ ') +
    String(hh).padStart(2, '0') +
    ':' +
    String(mm).padStart(2, '0') +
    ' · ' +
    nm +
    (rainF > 0.3 ? ' · 🌧 Rain' : '') +
    (snowF > 0.3 ? ' · ❄️ Snow' : '') +
    (fogF > 0.3 ? ' · 🌫 Fog' : '') +
    (manual ? '' : cityHour() !== null ? ` · ${wx.place?.city ?? 'local'} time` : ' · live');
  // keep the card's local-time line ticking
  const ch = cityHour();
  if (ch !== null && t - lastCardT > 1) {
    lastCardT = t;
    wxTimeEl.textContent = `🕒 ${fmtHour(ch)} local time in ${wx.place?.city ?? 'this city'}`;
  } else if (ch === null && wxTimeEl.textContent) wxTimeEl.textContent = '';
}
(function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  water.material.uniforms.uT.value = t;
  if (!mode) th += 0.0005;
  flies.position.y = Math.sin(t * 0.7) * 0.15;
  flies.rotation.y = t * 0.03;
  zoomUpdate(t);
  updateWorld(t);
  placeCam();
  renderer.render(scene, camera);
})();
