// ===== ВАШИ ТЕКСТЫ =====
const TXT = {
  intro: [
    "С новым годом.",
    "Пусть новый год будет очень хорошим и не будем много проблем",
  ],
  notes: [
    [
      "Ты очень крутая.",
      "Не слушай других, и знай что ты вообще ангел",
    ],
    [
      "Надеюсь сможем нормально погулять и наконец-то что-то посмотреть",
    ],
    ["Я ниразу не пожалел что тогда в тот день к тебе подошёл и познакомился)))", "Это одна из лучших решений в этом году"],
  ],
  all: [ "Сандан зоры йок.", "Так что ходи вообще смело", ],
  final: [
    "Спасибо тебе!",
    "Ты одна из самых лучших людей с которыми я познакомился",
  ],
};
const T = THREE,
  R = Math.random,
  { sin, cos, abs, min, max, PI, hypot } = Math,
  $ = (s) => document.querySelector(s);
const ren = new T.WebGLRenderer({
  canvas: $("#c"),
  antialias: true,
  alpha: true,
});
ren.setPixelRatio(min(devicePixelRatio || 1, 2));
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(40, 1, 0.1, 200);
scene.fog = new T.Fog(0xa77bb0, 20, 58);

const cache = {};
function mat(c, o) {
  const k = c + JSON.stringify(o || 0);
  return (
    cache[k] ||
    (cache[k] = new T.MeshStandardMaterial(
      Object.assign({ color: c, roughness: 0.85 }, o),
    ))
  );
}
function M(g, c, p, x = 0, y = 0, z = 0, o) {
  const m = new T.Mesh(g, mat(c, o));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
function G(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
const geo = {},
  S = (r) =>
    geo[r] ||
    (geo[r] = new T.SphereGeometry(
      r,
      r < 0.1 ? 14 : r < 0.3 ? 28 : 40,
      r < 0.1 ? 10 : r < 0.3 ? 20 : 28,
    )),
  Cy = (a, b, h, n = 32) => new T.CylinderGeometry(a, b, h, max(n, 12)),
  Co = (r, h, n = 32) => new T.ConeGeometry(r, h, max(n, 16)),
  To = (r, t, a) => new T.TorusGeometry(r, t, 12, 48, a),
  V = (x, y, z) => new T.Vector3(x, y, z),
  L = (p) =>
    new T.LatheGeometry(
      p.map((a) => new T.Vector2(...a)),
      48,
    ),
  B = (w, h, d) => RB(w, h, d, min(w, h, d) * 0.18);
function RB(w, h, d, r) {
  const g = new T.BoxGeometry(w, h, d, 10, 10, 10),
    p = g.attributes.position,
    n = g.attributes.normal,
    v = V(),
    c = V(),
    a = w / 2 - r,
    b = h / 2 - r,
    e = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(max(-a, min(a, v.x)), max(-b, min(b, v.y)), max(-e, min(e, v.z)));
    v.sub(c).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    v.multiplyScalar(r).add(c);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
function ext(pts, d, bv) {
  const sh = new T.Shape();
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const g = new T.ExtrudeGeometry(sh, {
    depth: d,
    bevelSize: bv,
    bevelThickness: bv,
    bevelSegments: 4,
  });
  g.translate(0, 0, -d / 2);
  return g;
}
function strand(p, c, pts, r) {
  const cv = new T.CatmullRomCurve3(pts.map((a) => V(...a))),
    g = new T.TubeGeometry(cv, 20, r, 10),
    q = g.attributes.position,
    v = V();
  for (let i = 0; i < q.count; i++) {
    const k = ((i / 11) | 0) / 20,
      m = cv.getPointAt(k);
    v.fromBufferAttribute(q, i)
      .sub(m)
      .multiplyScalar(max(0.08, 1 - k * k))
      .add(m);
    q.setXYZ(i, v.x, v.y, v.z);
  }
  return M(g, c, p);
}
const TG = (() => {
  const g = new T.ConeGeometry(1, 1, 88, 12, true),
    p = g.attributes.position;
  g.rotateY(PI);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 0.5 - y;
    if (k > 0.001) {
      const a = Math.atan2(z, x),
        w = (Math.pow(k, 0.78) / k) * (1 + k * k * 0.11 * sin(a * 11));
      p.setXYZ(i, x * w, y - k * k * k * (0.09 + 0.07 * cos(a * 11)), z * w);
    }
  }
  g.computeVertexNormals();
  return g;
})();
const glowTex = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d"),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.3, "#fff9");
  g.addColorStop(1, "#fff0");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
})();
function glow(p, c, s, x, y, z, op = 0.8, fog = true) {
  const sp = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTex,
      color: c,
      transparent: true,
      opacity: op,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog,
    }),
  );
  sp.scale.set(s, s, 1);
  sp.position.set(x, y, z);
  p.add(sp);
  return sp;
}

// свет
const hemi = new T.HemisphereLight(0xb9c2ff, 0xffc4a0, 0.5),
  sun = new T.DirectionalLight(0xc9d4ff, 0.3),
  magic = new T.PointLight(0xffc880, 0, 6);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048);
Object.assign(sun.shadow.camera, {
  left: -10,
  right: 10,
  top: 10,
  bottom: -10,
});
sun.shadow.bias = -0.002;
scene.add(hemi, sun, sun.target, magic);
const rim = new T.DirectionalLight(0xff9ec4, 0.28);
rim.position.set(-6, 5, -8);
scene.add(rim);
const spark = glow(scene, 0xffd9a0, 0.8, 0, 0, 0, 0);

// земля и тропинка
const gg = new T.PlaneGeometry(130, 70, 220, 110);
gg.rotateX(-PI / 2);
const gp = gg.attributes.position;
for (let i = 0; i < gp.count; i++) {
  const x = gp.getX(i),
    z = gp.getZ(i);
  if (abs(z) > 1.6) gp.setY(i, max(0, (sin(x * 0.9) + cos(z * 0.8)) * 0.2));
}
gg.computeVertexNormals();
M(gg, 0xe6e9ff, scene, 12).castShadow = false;
for (let x = -6; x < 34; x += 0.75)
  M(
    Cy(0.3, 0.33, 0.05, 9),
    0xcbb3c9,
    scene,
    x,
    0.01,
    (R() - 0.5) * 0.45,
  ).rotation.y = R() * 3;

// горы, луна, звёзды
const MG = (() => {
  const g = new T.ConeGeometry(1, 1, 72, 16),
    p = g.attributes.position;
  g.rotateY(PI);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = Math.atan2(z, x),
      w =
        1 +
        (0.5 - y) * (0.14 * sin(a * 5 + y * 7) + 0.07 * sin(a * 11 - y * 13));
    p.setXYZ(i, x * w, y, z * w);
  }
  g.computeVertexNormals();
  return g;
})();
for (let i = 0; i < 15; i++) {
  const h = 6 + R() * 7,
    x = -25 + i * 5.5,
    z = -30 - R() * 7;
  [
    [0x7670b4, 0.8, 1, h / 2 - 1],
    [0xfbf3ff, 0.31, 0.36, h * 0.825 - 1],
  ].forEach(([c, w, k, y]) => {
    const m = M(MG, c, scene, x, y, z);
    m.scale.set(h * w, h * k, h * w);
    m.castShadow = false;
  });
}
M(S(1.3), 0xfff2c8, scene, 19, 12, -38, { emissive: 0xffe9a8, fog: false });
glow(scene, 0xfff0c0, 9, 19, 12, -37, 0.6, false);
function points(n, size, color, op, fill, extra) {
  const g = new T.BufferGeometry(),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(fill(i), i * 3);
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  const p = new T.Points(
    g,
    new T.PointsMaterial(
      Object.assign(
        {
          size,
          color,
          map: glowTex,
          transparent: true,
          opacity: op,
          depthWrite: false,
        },
        extra,
      ),
    ),
  );
  p.frustumCulled = false;
  scene.add(p);
  return p;
}
const stars = points(
  450,
  0.3,
  0xffffff,
  0.9,
  () => [-35 + R() * 100, 7 + R() * 24, -42],
  { fog: false },
);
const snow = points(1400, 0.09, 0xffffff, 0.95, () => [
  -14 + R() * 28,
  R() * 9,
  -9 + R() * 16,
]);
const flies = points(
  70,
  0.17,
  0xffd36b,
  0.9,
  () => [-4 + R() * 36, 0.4 + R() * 2.5, -4 + R() * 6],
  { blending: T.AdditiveBlending },
);

// деревья, домики, фонари, гирлянды
const sway = [],
  smoke = [],
  bulbs = [],
  COL = [0xff4d6d, 0xffd23f, 0x4fd1ff, 0x6dff8f, 0xff8fd0];
function tree(x, z, s) {
  const g = G(scene, x, 0, z);
  g.scale.setScalar(s);
  M(Cy(0.12, 0.21, 0.75), 0x7a4a32, g, 0, 0.37);
  const t = G(g, 0, 0.5);
  [
    [1.05, 1.15, 0],
    [0.86, 1.05, 0.5],
    [0.66, 0.95, 1],
    [0.45, 0.85, 1.5],
  ].forEach(([r, h, y], i) => {
    M(TG, [0x2c6a54, 0x357860, 0x3f856a, 0x4b9272][i], t, 0, y + h / 2, 0, {
      side: 2,
    }).scale.set(r, h, r);
    M(TG, 0xf6f8ff, t, 0, y + h * 0.77, 0, { side: 2 }).scale.set(
      r * 0.56,
      h * 0.5,
      r * 0.56,
    );
  });
  M(S(0.07), 0xffffff, t, 0, 2.38);
  sway.push(t);
}
for (let i = 0; i < 30; i++)
  tree(-9 + i * 1.45 + R(), -5.5 - R() * 5, 0.8 + R() * 0.8);
[
  [-2, -1.6, 0.6],
  [10, -3, 0.9],
  [17, -2.2, 0.75],
  [21, -3.4, 1],
  [33, -1, 0.9],
].forEach((a) => tree(...a));
function house(x, z, s, wall) {
  const g = G(scene, x, 0, z);
  g.scale.setScalar(s);
  const W1 = 0x6a3a22,
    SN = 0xf8f8ff,
    lit = { emissive: 0xffa630, emissiveIntensity: 0.85 };
  M(RB(2.2, 1.45, 1.8, 0.1), wall, g, 0, 0.72);
  M(
    ext(
      [
        [-1.1, 0],
        [1.1, 0],
        [0, 0.9],
      ],
      1.7,
      0.05,
    ),
    wall,
    g,
    0,
    1.45,
  );
  M(
    ext(
      [
        [-1.45, -0.08],
        [0, 1.1],
        [1.45, -0.08],
        [1.36, -0.2],
        [0, 0.9],
        [-1.36, -0.2],
      ],
      2,
      0.05,
    ),
    0x8c3342,
    g,
    0,
    1.48,
  );
  M(
    ext(
      [
        [-1.42, 0.04],
        [0, 1.2],
        [1.42, 0.04],
        [1.38, -0.04],
        [0, 1.08],
        [-1.38, -0.04],
      ],
      2.04,
      0.07,
    ),
    SN,
    g,
    0,
    1.53,
  );
  for (let i = -6; i <= 6; i++)
    if (i) {
      const xx = i * 0.21;
      M(
        Co(0.03, 0.11 + 0.09 * (i & 1), 12),
        0xe4f1ff,
        g,
        xx,
        1.22 + 1.1 * (1 - abs(xx) / 1.36),
        1.05,
      ).rotation.x = PI;
    }
  for (let i = 0; i < 12; i++) {
    const xx = -1.05 + i * 0.19;
    if (abs(xx) > 0.3)
      M(S(0.12), 0x9d8fa8, g, xx, 0.07, 0.91).scale.set(1.1, 0.7, 0.6);
  }
  M(RB(0.5, 0.72, 0.08, 0.03), 0x4f2c1e, g, 0, 0.36, 0.91);
  M(new T.CircleGeometry(0.25, 32, 0, PI), 0x4f2c1e, g, 0, 0.72, 0.955);
  M(S(0.045), 0xffd36b, g, 0.15, 0.4, 0.97, { metalness: 0.6, roughness: 0.3 });
  M(To(0.13, 0.05), 0x2f7058, g, 0, 0.68, 0.99);
  [
    [0, 0.13],
    [0.13, 0],
    [-0.13, 0],
    [0, -0.13],
  ].forEach(([a, b]) => M(S(0.028), 0xd9404f, g, a, 0.68 + b, 1.04));
  M(new T.CircleGeometry(0.17, 32), 0xffd98a, g, 0, 1.82, 0.92, lit);
  M(To(0.18, 0.035), W1, g, 0, 1.82, 0.93);
  M(B(0.03, 0.34, 0.03), W1, g, 0, 1.82, 0.94);
  M(B(0.34, 0.03, 0.03), W1, g, 0, 1.82, 0.94);
  [-0.68, 0.68].forEach((w) => {
    M(RB(0.6, 0.6, 0.08, 0.03), W1, g, w, 0.84, 0.9);
    M(B(0.46, 0.46, 0.04), 0xffd98a, g, w, 0.84, 0.94, lit);
    M(B(0.035, 0.46, 0.03), W1, g, w, 0.84, 0.97);
    M(B(0.46, 0.035, 0.03), W1, g, w, 0.84, 0.97);
    [-1, 1].forEach((d) => {
      M(RB(0.13, 0.58, 0.06, 0.025), 0x2f7058, g, w + d * 0.38, 0.84, 0.92);
      [0.7, 0.98].forEach((y) =>
        M(B(0.11, 0.025, 0.02), 0x4a9273, g, w + d * 0.38, y, 0.955),
      );
    });
    M(RB(0.72, 0.08, 0.18, 0.03), 0x8a5a36, g, w, 0.5, 0.96);
    M(S(0.1), SN, g, w, 0.56, 0.98).scale.set(3.2, 0.45, 0.9);
    glow(g, 0xffb450, 1.5, w, 0.84, 1.15, 0.4);
  });
  M(RB(0.3, 0.8, 0.3, 0.04), 0x9a5444, g, 0.62, 2.1, -0.2);
  M(RB(0.38, 0.1, 0.38, 0.05), SN, g, 0.62, 2.52, -0.2);
  for (let i = 0; i < 5; i++)
    smoke.push([
      M(S(0.17), 0xfff4f0, g, 0.62, 2.6, -0.2, {
        transparent: true,
        opacity: 0.55,
      }),
      i / 5,
    ]);
}
house(-3.2, -3.4, 0.95, 0xc07352);
house(6, -4, 1.05, 0xa46b90);
house(18.8, -4.2, 1, 0x6f8bb0);
house(30.6, -2.8, 1.15, 0xc07352);
function bulb(p, x, y, z, i) {
  const m = M(S(0.07), COL[i % 5], p, x, y, z, { emissive: COL[i % 5] });
  m.castShadow = false;
  return m;
}
const lamps = [2.6, 8.4, 14.2, 20];
lamps.forEach((x, i) => {
  const P = 0x4b3550;
  M(
    L([
      [0, 0],
      [0.18, 0],
      [0.16, 0.08],
      [0.07, 0.16],
      [0.055, 0.3],
      [0.04, 1.95],
      [0.09, 2.03],
      [0, 2.05],
    ]),
    P,
    scene,
    x,
    0,
    -1.8,
  );
  [0.4, 1.7].forEach(
    (y) =>
      (M(To(0.058, 0.022), 0x8a6a90, scene, x, y, -1.8).rotation.x = PI / 2),
  );
  M(S(0.15), 0xffe3a0, scene, x, 2.22, -1.8, { emissive: 0xffb347 }).scale.y =
    1.2;
  for (let k = 0; k < 4; k++)
    M(
      Cy(0.01, 0.01, 0.38, 8),
      P,
      scene,
      x + cos((k * PI) / 2 + 0.7) * 0.16,
      2.22,
      -1.8 + sin((k * PI) / 2 + 0.7) * 0.16,
    );
  M(
    L([
      [0, 0],
      [0.23, 0],
      [0.2, 0.05],
      [0.07, 0.13],
      [0.03, 0.2],
      [0, 0.21],
    ]),
    P,
    scene,
    x,
    2.4,
    -1.8,
  );
  M(S(0.04), 0xffd36b, scene, x, 2.63, -1.8);
  glow(scene, 0xffb860, 1.7, x, 2.2, -1.6, 0.6);
  if (i < 3)
    for (let k = 1; k < 14; k++)
      bulbs.push(
        bulb(
          scene,
          x + (k / 14) * 5.8,
          2.15 - sin((PI * k) / 14) * 0.55,
          -1.8,
          k,
        ),
      );
});
function snowman(x, z) {
  const g = G(scene, x, 0, z),
    W0 = 0xffffff,
    K = 0x221a2e;
  M(S(0.5), W0, g, 0, 0.42);
  M(S(0.35), W0, g, 0, 1.07);
  M(S(0.25), W0, g, 0, 1.53);
  M(Co(0.055, 0.3), 0xff8a2a, g, 0, 1.52, 0.38).rotation.x = PI / 2;
  [-0.09, 0.09].forEach((e) => M(S(0.032), K, g, e, 1.61, 0.23));
  for (let i = -2; i <= 2; i++)
    M(S(0.018), K, g, i * 0.045, 1.42 + i * i * 0.012, 0.235);
  [
    [1.17, 0.34],
    [1.04, 0.355],
    [0.91, 0.31],
  ].forEach(([y, z]) => M(S(0.036), K, g, 0, y, z));
  M(To(0.21, 0.075), 0xd9404f, g, 0, 1.33).rotation.x = PI / 2;
  M(To(0.22, 0.018), 0xffd36b, g, 0, 1.37).rotation.x = PI / 2;
  M(RB(0.14, 0.42, 0.07, 0.035), 0xd9404f, g, 0.17, 1.13, 0.33).rotation.z =
    0.2;
  M(Cy(0.27, 0.27, 0.035), 0x3b2c4f, g, 0, 1.74);
  M(Cy(0.16, 0.17, 0.28), 0x3b2c4f, g, 0, 1.89);
  M(To(0.168, 0.025), 0xd9404f, g, 0, 1.8).rotation.x = PI / 2;
  [-1, 1].forEach((d) => {
    strand(
      g,
      0x6b4028,
      [
        [d * 0.3, 1.12, 0],
        [d * 0.55, 1.25, 0.05],
        [d * 0.85, 1.52, 0.08],
      ],
      0.038,
    );
    strand(
      g,
      0x6b4028,
      [
        [d * 0.57, 1.26, 0.05],
        [d * 0.72, 1.25, 0.1],
        [d * 0.86, 1.3, 0.14],
      ],
      0.025,
    );
  });
  return g;
}
const snowmen = [snowman(6.6, -1.6), snowman(21.6, -1.4)];
[
  [1.8, 1.3],
  [2.2, 1.5],
  [9.6, -1.2],
  [16.8, 1.5],
  [26, 1.6],
].forEach(([x, z], i) => {
  const g = G(scene, x, 0, z);
  g.scale.setScalar(i % 2 ? 0.7 : 1);
  M(Cy(0.08, 0.11, 0.3), 0xfff0dc, g, 0, 0.15);
  M(new T.SphereGeometry(0.24, 40, 20, 0, 7, 0, 1.6), 0xd9404f, g, 0, 0.27);
  [
    [0, 0.51, 0],
    [0.13, 0.43, 0.13],
    [-0.15, 0.42, 0.08],
    [0.03, 0.39, 0.2],
  ].forEach((d) => M(S(0.035), 0xffffff, g, ...d));
});
for (let i = 0; i < 34; i++) {
  const m = M(
    S(0.5 + R() * 0.5),
    0xf1f3ff,
    scene,
    -6 + i * 1.2,
    -0.1,
    i % 2 ? 2.8 + R() * 2 : -2.8 - R(),
  );
  m.scale.set(1.5, 0.4, 1);
}
// костёр, зайчик, заборчики
const fire = G(scene, 13.2, 0, -2);
[0, 1, 2].forEach((i) => {
  const l = G(fire, 0, 0.1);
  l.rotation.y = (i * PI) / 3;
  M(Cy(0.085, 0.09, 0.9), 0x6b4028, l).rotation.z = PI / 2;
  [-0.451, 0.451].forEach(
    (d) => (M(Cy(0.065, 0.065, 0.02), 0xd9a86c, l, d).rotation.z = PI / 2),
  );
});
for (let i = 0; i < 10; i++)
  M(
    S(0.12),
    i % 2 ? 0x8d86a3 : 0xa59cb8,
    fire,
    cos(i * 0.628) * 0.55,
    0.06,
    sin(i * 0.628) * 0.55,
  ).scale.set(1.1, 0.75, 0.95);
const flames = [
  [0.22, 0.65, 0xff7a1a],
  [0.14, 0.48, 0xffc22e],
  [0.07, 0.3, 0xfff0a0],
].map(([r, h, c], i) =>
  M(
    L([
      [0, 0],
      [r * 0.8, h * 0.08],
      [r, h * 0.25],
      [r * 0.7, h * 0.5],
      [r * 0.25, h * 0.8],
      [0, h],
    ]),
    c,
    fire,
    0,
    0.12,
    i * 0.06,
    { emissive: c, transparent: true, opacity: 0.9 },
  ),
);
const fl = new T.PointLight(0xff8a30, 1.3, 6);
fl.position.set(0, 0.8, 0.2);
fire.add(fl);
glow(fire, 0xff9a40, 2, 0, 0.45, 0.1, 0.55);
const rab = G(scene, 15.9, 0, 1.3),
  Wr = 0xffffff;
M(S(0.24), Wr, rab, 0, 0.25).scale.set(1.2, 0.95, 0.9);
M(S(0.165), Wr, rab, -0.24, 0.49);
M(S(0.09), Wr, rab, 0.32, 0.28);
M(S(0.022), 0xff8fa3, rab, -0.405, 0.47);
[-0.07, 0.07].forEach((d) => {
  const e = M(S(0.055), Wr, rab, -0.2, 0.76, d);
  e.scale.set(0.9, 3.5, 0.7);
  e.rotation.x = d * 2.5;
  M(S(0.03), 0xffb3c0, rab, -0.235, 0.76, d * 1.05).scale.set(0.6, 4.2, 0.8);
  M(S(0.024), 0x221a2e, rab, -0.37, 0.53, d);
  M(S(0.07), Wr, rab, -0.2, 0.06, d * 2).scale.set(1.4, 0.7, 1);
  M(S(0.1), Wr, rab, 0.14, 0.09, d * 2.6).scale.set(1.6, 0.75, 0.9);
});
[
  [-1.6, 1.2],
  [8.6, 10.6],
  [20.3, 23.4],
].forEach(([a, b]) => {
  for (let x = a; x <= b; x += 0.32) {
    M(RB(0.1, 0.55, 0.07, 0.035), 0x9a6a48, scene, x, 0.27, -2.5);
    M(S(0.06), 0xffffff, scene, x, 0.56, -2.5).scale.y = 0.6;
  }
  [0.2, 0.4].forEach((y) =>
    M(RB(b - a, 0.06, 0.04, 0.018), 0x8a5a36, scene, (a + b) / 2, y, -2.54),
  );
});

// ===== ГНОМ =====
const RED = 0xcf3f4b,
  DRED = 0xa92c3b,
  SKIN = 0xf8c9a4,
  WHITE = 0xfff9f0,
  CREAM = 0xeee4d6,
  METAL = 0x4a4652,
  GOLD = { metalness: 0.55, roughness: 0.3 };
const stripe = (() => {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 64;
  const x = c.getContext("2d");
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? "#8d8a68" : "#e6dcc0";
    x.fillRect(0, i * 8, 8, 8);
  }
  return new T.CanvasTexture(c);
})();
const gn = G(scene),
  rig = G(gn),
  body = G(rig);
gn.scale.setScalar(1.15);
const legs = [-0.2, 0.2].map((x) => {
  const l = G(rig, x, 0.62);
  M(Cy(0.13, 0.12, 0.42), 0xffffff, l, 0, -0.22, 0, { map: stripe });
  M(Cy(0.128, 0.135, 0.16), RED, l, 0, -0.42);
  M(To(0.128, 0.038), DRED, l, 0, -0.35).rotation.x = PI / 2;
  M(S(0.17), RED, l, 0, -0.47, 0.09).scale.set(1, 0.8, 1.6);
  M(S(0.17), 0x5a2a22, l, 0, -0.565, 0.09).scale.set(1.04, 0.3, 1.65);
  return l;
});
M(
  L([
    [0, 0.5],
    [0.5, 0.5],
    [0.585, 0.55],
    [0.57, 0.64],
    [0.5, 0.8],
    [0.45, 0.96],
    [0.4, 1.12],
    [0.34, 1.28],
    [0.27, 1.42],
    [0.16, 1.51],
    [0, 1.53],
  ]),
  RED,
  body,
);
M(To(0.565, 0.038), DRED, body, 0, 0.57).rotation.x = PI / 2;
M(To(0.24, 0.07), DRED, body, 0, 1.43).rotation.x = PI / 2;
M(Cy(0.47, 0.5, 0.13), 0x8a5a36, body, 0, 0.86);
[
  [0.8, 0.498],
  [0.92, 0.474],
].forEach(
  ([y, r]) => (M(To(r, 0.008), 0xd9a86c, body, 0, y).rotation.x = PI / 2),
);
M(
  new T.TorusGeometry(0.105, 0.025, 10, 4),
  0xffd060,
  body,
  0,
  0.86,
  0.505,
  GOLD,
).rotation.z = PI / 4;
M(B(0.14, 0.025, 0.025), 0xffd060, body, 0.02, 0.86, 0.52, GOLD);
[
  [1.2, 0.375],
  [1.04, 0.435],
  [0.7, 0.545],
].forEach(([y, z]) => M(S(0.035), 0xffd060, body, 0, y, z, GOLD));
strand(
  body,
  DRED,
  [
    [0.03, 1.36, 0.32],
    [0.06, 1.1, 0.42],
    [0.04, 0.95, 0.47],
  ],
  0.012,
);
M(RB(0.2, 0.15, 0.05, 0.02), DRED, body, 0.3, 0.7, 0.46).rotation.y = 0.55;
const head = G(body, 0, 1.7);
M(S(0.38), SKIN, head);
M(S(0.135), 0xf09080, head, 0, -0.02, 0.41);
M(S(0.026), 0xffd9d0, head, -0.04, 0.04, 0.53);
M(To(0.06, 0.013, PI * 0.8), 0x8a3a30, head, 0, -0.21, 0.39).rotation.z =
  PI * 1.1;
const eyes = [-0.14, 0.14].map((x) => {
  const d = Math.sign(x),
    e = G(head, x, 0.09, 0.35);
  M(S(0.052), 0x241820, e).scale.set(0.95, 1.2, 0.75);
  M(S(0.017), 0xffffff, e, 0.016, 0.024, 0.04);
  M(S(0.008), 0xffffff, e, -0.018, -0.022, 0.042);
  strand(
    head,
    0xc9b79a,
    [
      [d * 0.06, 0.19, 0.355],
      [d * 0.15, 0.238, 0.35],
      [d * 0.26, 0.19, 0.29],
    ],
    0.028,
  );
  const b = M(new T.CircleGeometry(0.1, 32), 0xf2606e, head, 0, 0, 0, {
      map: glowTex,
      transparent: true,
      depthWrite: false,
    }),
    n = V(d * 0.62, -0.17, 0.76).normalize();
  b.position.copy(n).multiplyScalar(0.388);
  b.quaternion.setFromUnitVectors(V(0, 0, 1), n);
  b.castShadow = false;
  M(S(0.12), SKIN, head, d * 0.39).scale.set(0.6, 1.05, 0.85);
  M(S(0.065), 0xe89c80, head, d * 0.45, 0, 0.04).scale.set(0.45, 1, 0.8);
  strand(
    head,
    WHITE,
    [
      [d * 0.02, -0.11, 0.45],
      [d * 0.15, -0.18, 0.43],
      [d * 0.27, -0.17, 0.37],
      [d * 0.35, -0.08, 0.3],
    ],
    0.075,
  );
  strand(
    head,
    CREAM,
    [
      [d * 0.03, -0.14, 0.43],
      [d * 0.13, -0.23, 0.39],
      [d * 0.27, -0.25, 0.31],
    ],
    0.05,
  );
  for (let i = 0; i < 7; i++)
    strand(
      head,
      i % 2 ? CREAM : WHITE,
      [
        [d * 0.28, 0.14 - i * 0.045, -0.04 - i * 0.035],
        [d * (0.44 + i * 0.01), -0.04 - i * 0.042, -0.03 - i * 0.035],
        [d * (0.38 + i * 0.018), -0.23 - i * 0.048, 0.01 - i * 0.035],
      ],
      0.064,
    );
  return e;
});
M(S(0.31), WHITE, head, 0, -0.08, -0.14);
const beard = G(head, 0, -0.2, 0.2);
M(
  L([
    [0, -0.7],
    [0.08, -0.66],
    [0.2, -0.54],
    [0.31, -0.37],
    [0.34, -0.2],
    [0.29, -0.11],
    [0.16, -0.08],
    [0, -0.07],
  ]),
  CREAM,
  beard,
  0,
  0,
  0.1,
).scale.z = 0.55;
for (let i = -8; i <= 8; i++) {
  const k = i / 8,
    x = i * 0.042,
    y = -0.11 + 0.18 * k * k,
    z = 0.2 - 0.13 * k * k;
  strand(
    beard,
    i & 1 ? WHITE : CREAM,
    [
      [x, y, z],
      [x * 1.2 + 0.02 * sin(i * 2), y - 0.2, z + 0.14],
      [x * 0.85, -0.45 + 0.17 * k * k, z + 0.11],
      [x * 0.5, -0.69 + 0.3 * k * k, z + 0.17],
    ],
    0.056,
  );
}
const hat = G(head, 0, 0.24, -0.02),
  HH = 1.2,
  bend = (y) => {
    const k = max(0, y / HH);
    return [-0.2 * k * k, -0.1 * k * k * k, -0.38 * k * k];
  };
const hg = new T.CylinderGeometry(0.01, 0.4, HH, 48, 28, true),
  hp = hg.attributes.position;
hg.rotateY(PI);
for (let i = 0; i < hp.count; i++) {
  const y = hp.getY(i) + HH / 2,
    f = 1 + 0.14 * sin((PI * y) / HH),
    b = bend(y);
  hp.setXYZ(i, hp.getX(i) * f + b[0], y + b[1], hp.getZ(i) * f + b[2]);
}
hg.computeVertexNormals();
M(hg, RED, hat);
for (let i = 0; i < 34; i++) {
  const a = i * 2.4,
    k = 0.14 + 0.74 * ((i * 0.618) % 1),
    r = (0.4 * (1 - k) + 0.01 * k) * (1 + 0.14 * sin(PI * k)) + 0.007,
    b = bend(k * HH),
    d = M(
      new T.CircleGeometry(0.022 + (i % 3) * 0.006, 20),
      0xffffff,
      hat,
      cos(a) * r + b[0],
      k * HH + b[1],
      sin(a) * r + b[2],
    );
  d.quaternion.setFromUnitVectors(
    V(0, 0, 1),
    V(cos(a), 0.33, sin(a)).normalize(),
  );
  d.castShadow = false;
}
M(To(0.39, 0.08), DRED, hat).rotation.x = PI / 2;
M(To(0.377, 0.016), 0xffd060, hat, 0, 0.09, 0, GOLD).rotation.x = PI / 2;
[-1, 1].forEach((d) =>
  M(S(0.05), 0x2f7058, hat, -0.36 + d * 0.06, 0.1, 0.24).scale.set(
    1.5,
    0.45,
    0.8,
  ),
);
[
  [0, 0.03],
  [0.045, -0.02],
  [-0.04, -0.02],
].forEach(([x, y]) => M(S(0.03), 0xe23b4b, hat, -0.37 + x, 0.11 + y, 0.28));
const arms = [-1, 1].map((d) => {
  const a = G(body, d * 0.34, 1.34);
  M(
    L([
      [0, -0.5],
      [0.15, -0.5],
      [0.135, -0.4],
      [0.112, -0.2],
      [0.105, -0.04],
      [0.07, 0.06],
      [0, 0.09],
    ]),
    RED,
    a,
  );
  M(To(0.135, 0.038), DRED, a, 0, -0.49).rotation.x = PI / 2;
  M(To(0.143, 0.01), 0xffd060, a, 0, -0.43, 0, GOLD).rotation.x = PI / 2;
  a.hand = M(S(0.1), SKIN, a, 0, -0.57);
  M(S(0.042), SKIN, a, -d * 0.075, -0.55, 0.05);
  for (let i = -1; i < 2; i++) M(S(0.036), SKIN, a, i * 0.045, -0.65, 0.02);
  return a;
});
const basket = G(arms[1], 0, -0.83);
M(
  L([
    [0, -0.12],
    [0.12, -0.11],
    [0.18, -0.03],
    [0.19, 0.05],
    [0.17, 0.1],
  ]),
  0x9a6438,
  basket,
  0,
  0,
  0,
  { side: 2 },
);
[
  [-0.07, 0.163],
  [-0.02, 0.188],
  [0.04, 0.192],
  [0.1, 0.172],
].forEach(
  ([y, r]) => (M(To(r, 0.016), 0x6b4226, basket, 0, y).rotation.x = PI / 2),
);
M(To(0.17, 0.018, PI), 0x6b4226, basket, 0, 0.1);
[
  [-0.07, 0.04],
  [0.07, -0.03],
].forEach(([x, z]) => {
  M(S(0.07), 0xd9303f, basket, x, 0.11, z);
  M(Cy(0.006, 0.006, 0.05, 8), 0x5a3a20, basket, x, 0.19, z);
});
M(RB(0.09, 0.09, 0.09, 0.012), 0x4f8fe0, basket, 0, 0.12, 0.08).rotation.y =
  0.6;
M(Co(0.04, 0.14), 0x2f7058, basket, -0.02, 0.14, -0.09).rotation.z = 0.6;
const lan = G(scene);
M(To(0.13, 0.016, PI), METAL, lan, 0, -0.13);
[-0.13, 0.13].forEach((x) =>
  M(Cy(0.016, 0.016, 0.18, 8), METAL, lan, x, -0.22),
);
M(
  L([
    [0, -0.07],
    [0.21, -0.07],
    [0.2, -0.05],
    [0.09, 0.02],
    [0.05, 0.03],
    [0.05, 0.07],
    [0, 0.08],
  ]),
  METAL,
  lan,
  0,
  -0.3,
  0,
  { metalness: 0.5, roughness: 0.4 },
);
M(To(0.135, 0.022), METAL, lan, 0, -0.38).rotation.x = PI / 2;
const glass = M(
  L([
    [0, -0.15],
    [0.115, -0.15],
    [0.16, -0.04],
    [0.155, 0.04],
    [0.11, 0.13],
    [0, 0.15],
  ]),
  0xffe29a,
  lan,
  0,
  -0.53,
  0,
  { emissive: 0xffb030, transparent: true, opacity: 0.75 },
);
const flame = M(S(0.045), 0xfffbe0, lan, 0, -0.54, 0, { emissive: 0xfff0b0 });
for (let i = 0; i < 4; i++) {
  const a = (i * PI) / 2 + 0.6;
  M(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        [
          [0.13, -0.38],
          [0.195, -0.53],
          [0.15, -0.69],
        ].map(([r, y]) => V(cos(a) * r, y, sin(a) * r)),
      ),
      16,
      0.012,
      8,
    ),
    METAL,
    lan,
  );
}
M(
  L([
    [0, -0.09],
    [0.2, -0.09],
    [0.22, -0.05],
    [0.16, -0.02],
    [0.15, 0.02],
    [0, 0.02],
  ]),
  METAL,
  lan,
  0,
  -0.7,
);
const lamp = new T.PointLight(0xffb450, 0, 8);
lamp.position.y = -0.53;
lan.add(lamp);
const halo = glow(lan, 0xffc060, 2, 0, -0.53, 0, 0);

// ===== ФИНАЛЬНАЯ ЁЛКА =====
const big = G(scene, 26.8, 0, -1.2),
  tiers = [
    [1.9, 1.7, 0.5],
    [1.55, 1.55, 1.5],
    [1.15, 1.4, 2.45],
    [0.75, 1.15, 3.3],
  ];
M(Cy(0.22, 0.3, 0.7), 0x7a4a32, big, 0, 0.35);
tiers.forEach(([r, h, y], i) => {
  M(TG, [0x26604c, 0x2c6a54, 0x357860, 0x3f856a][i], big, 0, y + h / 2, 0, {
    side: 2,
  }).scale.set(r, h, r);
  M(TG, 0xf6f8ff, big, 0, y + h * 0.8, 0, { side: 2 }).scale.set(
    r * 0.46,
    h * 0.42,
    r * 0.46,
  );
});
const rAt = (y) =>
  max(
    ...tiers.map(([r, h, b]) =>
      y < b || y > b + h ? 0 : r * Math.pow(1 - (y - b) / h, 0.78),
    ),
  );
for (let i = 0; i < 34; i++) {
  const y = 0.75 + (i / 34) * 3.2,
    a = i * 2.4,
    r = rAt(y) + 0.07,
    c = [0xe23b4b, 0xffc83d, 0x4f8fe0, 0xc06adf][i % 4];
  M(S(0.11), c, big, cos(a) * r, y, sin(a) * r, {
    metalness: 0.55,
    roughness: 0.22,
  });
  M(
    Cy(0.035, 0.035, 0.05, 12),
    0xffd060,
    big,
    cos(a) * r,
    y + 0.12,
    sin(a) * r,
    GOLD,
  );
}
M(
  new T.TubeGeometry(
    new T.CatmullRomCurve3(
      Array.from({ length: 90 }, (_, i) => {
        const k = i / 89,
          y = 0.7 + k * 3.4,
          a = k * PI * 8 + 1.5,
          r = rAt(y) + 0.09;
        return V(cos(a) * r, y, sin(a) * r);
      }),
    ),
    400,
    0.028,
    8,
  ),
  0xffd060,
  big,
  0,
  0,
  0,
  GOLD,
);
const fin = [];
for (let i = 0; i < 80; i++) {
  const k = i / 80,
    y = 0.65 + k * 3.6,
    r = rAt(y) + 0.11,
    a = k * PI * 11;
  const m = bulb(big, cos(a) * r, y, sin(a) * r, i);
  m.scale.setScalar(0.001);
  fin.push(m);
}
const star = M(
    ext(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * PI) / 5 + PI / 2,
          r = i % 2 ? 0.16 : 0.38;
        return [cos(a) * r, sin(a) * r];
      }),
      0.08,
      0.035,
    ),
    0xffd23f,
    big,
    0,
    4.65,
    0,
    { emissive: 0x332200 },
  ),
  starGlow = glow(big, 0xffd860, 2.6, 0, 4.65, 0.1, 0);
[
  [-1.4, 1.1, 0.55, 0xd9404f],
  [-0.7, 1.6, 0.4, 0x4f8fe0],
  [0.9, 1.5, 0.5, 0x8d5fd3],
  [1.6, 0.9, 0.38, 0x3fae6a],
].forEach(([x, z, s, c]) => {
  const g = G(big, x, s / 2, z);
  g.rotation.y = x;
  M(RB(s, s, s, s * 0.08), c, g);
  M(RB(s * 1.04, s * 1.04, s * 0.18, s * 0.06), 0xffd23f, g);
  M(RB(s * 0.18, s * 1.04, s * 1.04, s * 0.06), 0xffd23f, g);
  [-1, 1].forEach(
    (d) =>
      (M(
        To(s * 0.14, s * 0.045),
        0xffd23f,
        g,
        d * s * 0.13,
        s * 0.6,
      ).rotation.y = d * 0.5),
  );
});
const CN = 500,
  conf = points(CN, 0.14, 0xffffff, 1, () => [0, -9, 0], {
    vertexColors: true,
    map: null,
  }),
  cv = Array.from({ length: CN }, () => [0, 0, 0]),
  cc = new Float32Array(CN * 3),
  col = new T.Color();
for (let i = 0; i < CN; i++) {
  col.set(COL[i % 5]).toArray(cc, i * 3);
}
conf.geometry.setAttribute("color", new T.BufferAttribute(cc, 3));
conf.visible = false;
function burst() {
  conf.visible = true;
  const a = conf.geometry.attributes.position;
  for (let i = 0; i < CN; i++) {
    a.setXYZ(i, 26.4, 3.8, 0);
    const u = R() * 7,
      s = 0.02 + R() * 0.07;
    cv[i] = [cos(u) * s, 0.03 + R() * 0.1, sin(u) * s * 0.6];
  }
}

// ===== ПИСЬМА =====
const envs = [
  [11.3, 3.6, -0.5],
  [14.2, 0.8, 1],
  [15.2, 2.6, -1.2],
].map((p, i) => {
  const g = G(scene, ...p);
  M(RB(0.78, 0.52, 0.07, 0.03), 0xfff0cc, g, 0, 0, 0, { emissive: 0x5a4020 });
  M(
    ext(
      [
        [-0.36, 0.23],
        [0.36, 0.23],
        [0, -0.04],
      ],
      0.01,
      0.012,
    ),
    0xf6dca8,
    g,
    0,
    0,
    0.045,
    { emissive: 0x4a3018 },
  );
  [-1, 1].forEach(
    (d) =>
      (M(B(0.4, 0.014, 0.012), 0xc9975a, g, d * 0.2, -0.12, 0.04).rotation.z =
        -d * 0.5),
  );
  M(Cy(0.1, 0.1, 0.04), 0xc93a45, g, 0, -0.03, 0.07).rotation.x = PI / 2;
  M(To(0.074, 0.012), 0xe86470, g, 0, -0.03, 0.092);
  [-1, 1].forEach((d) => M(S(0.022), 0xffd9dc, g, d * 0.017, -0.018, 0.094));
  M(Co(0.034, 0.045), 0xffd9dc, g, 0, -0.048, 0.094).rotation.x = PI;
  return {
    g,
    i,
    y: p[1],
    k: 0,
    got: false,
    h: glow(g, 0xffd27a, 2, 0, 0, -0.15, 0.2),
  };
});

// ===== ЛОГИКА =====
let W,
  H,
  state = 0,
  lit = false,
  found = 0,
  move = null,
  energy = 0,
  last = null,
  px,
  py,
  nx = 0,
  ny = 0,
  party = 0,
  side = 1,
  tx = 0,
  ly = 2.15,
  dist = 17,
  off = 0,
  prev = 0;
function size() {
  W = innerWidth;
  H = innerHeight;
  ren.setSize(W, H, false);
  cam.aspect = W / H;
  cam.fov = W < H ? 54 : 40;
  cam.updateProjectionMatrix();
}
size();
addEventListener("resize", size);
px = W / 2;
py = H * 0.55;
const hint = (t) => ($("#hint").textContent = t),
  msg = $("#msg"),
  modal = $("#modal");
hint("Коснись или поводи пальцем, чтобы зажечь фонарь");
function say([h, p], b, fn) {
  msg.innerHTML = `<h2>${h}</h2><p>${p}</p><button class="btn">${b}</button>`;
  msg.classList.add("show");
  msg.querySelector("button").onclick = () => {
    msg.classList.remove("show");
    fn();
  };
}
function ignite() {
  if (lit) return;
  lit = true;
  hint("");
  setTimeout(() => say(TXT.intro, "В путь", () => walk(12)), 1100);
}
function walk(to) {
  move = { from: gn.position.x, to, t: performance.now() };
}
const v = new T.Vector3(),
  ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 0, 1), -0.9),
  hit = new T.Vector3();
function onScreen(o) {
  o.getWorldPosition(v).project(cam);
  return [((v.x + 1) * W) / 2, ((1 - v.y) * H) / 2];
}
function point(e) {
  px = e.clientX;
  py = e.clientY;
  nx = (px / W) * 2 - 1;
  ny = (py / H) * 2 - 1;
  document.body.style.setProperty("--x", px + "px");
  document.body.style.setProperty("--y", py + "px");
}
addEventListener("pointermove", (e) => {
  point(e);
  if (!lit && last) {
    energy += hypot(px - last[0], py - last[1]);
    if (energy > 700) ignite();
  }
  last = [px, py];
});
$("#c").addEventListener("pointerdown", (e) => {
  point(e);
  last = null;
  if (!lit) return ignite();
  if (state === 2) return burst();
  if (state !== 1 || move) return;
  const q = envs.find((q) => {
    const [x, y] = onScreen(q.g);
    return !q.got && hypot(px - x, py - y) < min(W, H) * 0.14;
  });
  if (q) {
    q.got = true;
    found++;
    hint(`Письма ✉ ${found} из 3`);
    [
      modal.querySelector("h2").textContent,
      modal.querySelector("p").textContent,
    ] = TXT.notes[q.i];
    modal.classList.add("show");
  }
});
modal.querySelector("button").onclick = () => {
  modal.classList.remove("show");
  if (found === 3) {
    hint("");
    say(TXT.all, "К ёлке", () => walk(24));
  }
};

const warmFog = new T.Color(0xffc9a0),
  warmSun = new T.Color(0xfff0d0);
function loop(now) {
  const dt = min(now - prev, 50) / 16.7,
    t = now / 1000;
  prev = now;
  const ease = (a, b, k = 0.03) => a + (b - a) * min(1, k * dt);
  // движение гнома
  let walking = !!move;
  if (move) {
    const k = max(0, min(1, (now - move.t) / 6000));
    gn.position.x = move.from + (move.to - move.from) * (0.5 - cos(PI * k) / 2);
    if (k === 1) {
      move = null;
      if (gn.position.x < 20) {
        state = 1;
        hint("Посвети вокруг и найди 3 письма");
      } else {
        state = 2;
        party = now;
        document.body.classList.add("party");
        burst();
        setTimeout(
          () => say(TXT.final, "Пройти ещё раз", () => location.reload()),
          2600,
        );
      }
    }
  }
  const ph = t * 8,
    happy = state === 2;
  legs.forEach(
    (l, i) =>
      (l.rotation.x = ease(
        l.rotation.x,
        walking ? sin(ph + i * PI) * 0.7 : 0,
        0.3,
      )),
  );
  rig.position.y = walking
    ? abs(sin(ph)) * 0.1
    : happy
      ? abs(sin(t * 4)) * 0.22
      : 0;
  rig.rotation.z = walking ? sin(ph) * 0.08 : 0;
  gn.rotation.y = ease(
    gn.rotation.y,
    walking ? 1.05 : happy ? -0.15 : 0.12,
    0.08,
  );
  body.scale.y = 1 + sin(t * 2) * 0.012;
  head.rotation.z = sin(t * 1.1) * 0.06;
  head.rotation.y = ease(head.rotation.y, walking ? -0.3 : nx * 0.45, 0.06);
  head.rotation.x = ny * 0.12;
  beard.rotation.x = sin(t * (walking ? 16 : 2)) * (walking ? 0.07 : 0.025);
  hat.rotation.set(
    -0.03 + sin(t * (walking ? 8 : 2.2)) * 0.03,
    0,
    sin(t * (walking ? 8 : 2.2) + 1) * 0.035,
  );
  eyes.forEach((e) => (e.scale.y = t % 3.4 < 0.13 ? 0.1 : 1));
  arms[0].rotation.set(
    walking ? -1.15 + sin(ph) * 0.1 : -0.9 + sin(t * 1.5) * 0.06,
    0,
    -0.75,
  );
  arms[1].rotation.set(
    walking ? sin(ph) * 0.6 : 0,
    0,
    happy ? 2.5 + sin(t * 9) * 0.3 : 0.6,
  );
  basket.rotation.z = -arms[1].rotation.z;
  gn.updateMatrixWorld(true);
  arms[0].hand.getWorldPosition(lan.position);
  lan.rotation.z = sin(walking ? ph : t * 1.8) * (walking ? 0.28 : 0.08);
  if (walking && Math.sign(sin(ph)) !== side) {
    side = Math.sign(sin(ph));
    const f = M(
      Cy(0.12, 0.12, 0.012, 10),
      0xb9c0ea,
      scene,
      gn.position.x,
      0.04,
      side * 0.2,
    );
    f.castShadow = false;
    f.scale.x = 1.5;
  }
  // свет
  const flick = sin(t * 13) * 0.07 + sin(t * 31) * 0.04;
  flame.visible = lit;
  flame.scale.set(1, 1.8 + flick * 5, 1);
  hemi.intensity = ease(hemi.intensity, happy ? 0.95 : lit ? 0.68 : 0.45);
  sun.intensity = ease(sun.intensity, happy ? 0.75 : lit ? 0.45 : 0.25);
  lamp.intensity = ease(
    lamp.intensity,
    lit ? 1.5 + found * 0.25 + flick * 3 : 0,
    0.06,
  );
  halo.material.opacity = ease(
    halo.material.opacity,
    lit ? (happy ? 0.35 : 0.65) + flick : 0,
    0.06,
  );
  glass.material.emissiveIntensity = ease(
    glass.material.emissiveIntensity,
    lit ? 1 : 0.05,
    0.06,
  );
  if (happy) {
    scene.fog.color.lerp(warmFog, 0.015 * dt);
    sun.color.lerp(warmSun, 0.015 * dt);
    stars.material.opacity = ease(stars.material.opacity, 0.2);
  }
  // камера
  const tall = W < H;
  off = ease(off, state === 1 || move ? 1.6 : happy ? 1.5 : 0);
  tx = ease(tx, gn.position.x + off, 0.07);
  dist = ease(
    dist,
    happy
      ? tall
        ? 13
        : 11
      : state === 1
        ? tall
          ? 11.5
          : 9.2
        : tall
          ? 10
          : 7.8,
    0.025,
  );
  const yaw = nx * 0.24 + sin(t * 0.25) * 0.04;
  cam.position.set(tx + sin(yaw) * dist, 2.7 - ny * 0.7, cos(yaw) * dist);
  cam.lookAt(tx, (ly = ease(ly, happy ? 3.1 : 2.15, 0.025)), 0);
  cam.updateMatrixWorld();
  sun.position.set(tx + 4, 9, 7);
  sun.target.position.set(tx, 0, 0);
  // волшебный огонёк за указателем
  ray.setFromCamera({ x: nx, y: -ny }, cam);
  if (ray.ray.intersectPlane(plane, hit)) {
    magic.position.lerp(hit, min(1, 0.15 * dt));
    spark.position.copy(magic.position);
  }
  magic.intensity = ease(
    magic.intensity,
    lit && !happy ? 1.3 + found * 0.2 : 0,
  );
  spark.material.opacity = ease(
    spark.material.opacity,
    lit && !happy ? 0.5 + flick : 0,
  );
  spark.scale.setScalar(0.7 + sin(t * 5) * 0.12);
  // письма
  envs.forEach((q) => {
    const [x, y] = onScreen(q.g),
      near = state === 1 && !move && hypot(px - x, py - y) < min(W, H) * 0.18;
    q.k = ease(q.k, q.got ? 0 : near ? 1 : 0, 0.1);
    q.g.scale.setScalar(
      q.got ? ease(q.g.scale.x, 0.001, 0.12) : 0.4 + q.k * 0.75,
    );
    q.g.position.y = q.y + sin(t * 2 + q.i * 2) * 0.12;
    q.g.rotation.y = sin(t * 1.5 + q.i) * (0.9 - q.k * 0.7);
    q.h.material.opacity = max(
      q.k * 0.85,
      0.18 + max(0, sin(t * 2.5 + q.i * 2)) * 0.4,
    );
  });
  // мир живёт
  sway.forEach((s, i) => (s.rotation.z = sin(t * 1.3 + i) * 0.025));
  smoke.forEach(([p, o]) => {
    const k = (t * 0.22 + o) % 1;
    p.position.set(0.62 + k * 0.7 + sin(k * 6) * 0.1, 2.55 + k * 1.8, -0.2);
    p.scale.setScalar(sin(PI * k) * 1.4 + 0.01);
  });
  flames.forEach((f, i) => {
    f.scale.set(1, 1 + sin(t * (11 + i * 4)) * 0.22, 1);
    f.rotation.z = sin(t * 7 + i) * 0.12;
  });
  fl.intensity = 1.3 + flick * 4;
  bulbs.forEach((b, i) => b.scale.setScalar(0.85 + sin(t * 3 + i * 1.7) * 0.3));
  if (happy) {
    fin.forEach((b, i) =>
      b.scale.setScalar(
        max(0.001, min(1, (now - party - i * 30) / 250)) *
          (1.1 + sin(t * 4 + i * 2) * 0.3),
      ),
    );
    star.material.emissive.set(0xffb300);
    starGlow.material.opacity = ease(starGlow.material.opacity, 0.9);
  }
  star.rotation.y = t;
  rab.position.y = t % 2.6 < 0.5 ? sin(((t % 2.6) / 0.5) * PI) * 0.35 : 0;
  snowmen.forEach((s, i) => (s.rotation.z = sin(t * 1.6 + i) * 0.04));
  let a = snow.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i) + sin(t + i) * 0.004 * dt,
      y = a.getY(i) - (0.008 + (i % 5) * 0.003) * dt;
    if (y < 0) y = 9;
    if (x < tx - 14) x += 28;
    if (x > tx + 14) x -= 28;
    a.setX(i, x);
    a.setY(i, y);
  }
  a.needsUpdate = true;
  a = flies.geometry.attributes.position;
  for (let i = 0; i < a.count; i++) {
    a.setX(i, a.getX(i) + sin(t * 0.8 + i * 3) * 0.006 * dt);
    a.setY(i, a.getY(i) + cos(t + i * 7) * 0.005 * dt);
  }
  a.needsUpdate = true;
  if (conf.visible) {
    a = conf.geometry.attributes.position;
    for (let i = 0; i < CN; i++) {
      const u = cv[i];
      u[0] *= 0.98;
      u[2] *= 0.98;
      u[1] = max(u[1] - 0.002 * dt, -0.018);
      let x = a.getX(i) + u[0] * dt + sin(t * 3 + i) * 0.006,
        y = a.getY(i) + u[1] * dt,
        z = a.getZ(i) + u[2] * dt;
      if (y < 0) {
        y = 7;
        x = tx - 7 + R() * 14;
        z = -3 + R() * 5;
      }
      a.setXYZ(i, x, y, z);
    }
    a.needsUpdate = true;
  }
  ren.render(scene, cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
