/* ============================================================
   3 · ESCENA 3D  (Three.js r128)
   Tot es modela en mm dins «root», que s'escala a 0,1.
   ============================================================ */
const CASE_FINISHES = {
  default: { label: 'Original' },
  matte_black: { label: 'Negre mat', color: 0x141518, rough: 0.72, metal: 0.3 },
  chalk_white: { label: 'Blanc estudi', color: 0xeceae4, rough: 0.55, metal: 0.1 },
  titanium: { label: 'Titani polit', color: 0x8b9098, rough: 0.3, metal: 0.9 },
  copper: { label: 'Coure', color: 0xb4694a, rough: 0.32, metal: 0.9 }
};
const CABLE_PALETTES = {
  default: { label: 'Estàndard', c: [0x26282c, 0x1b1c1f] },
  white: { label: 'Blanc trenat', c: [0xf0f0ee, 0xd9dadb] },
  duo: { label: 'Negre i blanc', c: [0x1a1b1e, 0xf0f0ee] },
  orange: { label: 'Taronja', c: [0xf0641e, 0x26282c] },
  blue: { label: 'Blau', c: [0x2f6df0, 0x9fc2ff] },
  red: { label: 'Vermell', c: [0xc9212b, 0x1b1c1f] }
};
const ARGB_PRESETS = {
  off: { label: 'Apagada' },
  white: { label: 'Blanc', hex: 0xf4f6ff },
  cyan: { label: 'Cian', hex: 0x2fd8f0 },
  amber: { label: 'Ambre', hex: 0xff9d2e },
  purple: { label: 'Violeta', hex: 0xa65cff },
  emerald: { label: 'Verd', hex: 0x2fe08a },
  crimson: { label: 'Vermell', hex: 0xff3a50 }
};
const SCALE_REFS = {
  none: { label: 'Cap' },
  desk_27: { label: 'Monitor de 27"' },
  desk_kb: { label: 'Teclat i llauna' },
  ghost_itx: { label: 'Contorn ITX (18 L)', L: 376, W: 185, H: 292 },
  ghost_matx: { label: 'Contorn mATX (31 L)', L: 438, W: 225, H: 312 },
  ghost_atx: { label: 'Contorn torre ATX (52 L)', L: 465, W: 230, H: 490 },
  ghost_full: { label: 'Contorn torre gran (70 L)', L: 530, W: 245, H: 540 }
};
const SKINS = {
  studio: { hemi: 0.34, key: 1.05, env: 0.62, grid: '40,44,50', gridA: 0.16, shadow: 0.32, exp: 0.98 },
  dark: { hemi: 0.3, key: 1.1, env: 0.6, grid: '255,255,255', gridA: 0.1, shadow: 0.55, exp: 1.08 },
  blueprint: { hemi: 0.9, key: 0.5, env: 0.5, grid: '210,232,255', gridA: 0.3, shadow: 0.18, exp: 1.0 }
};

const GROUNDS = { grid: { label: 'Estudi amb quadrícula' }, desk: { label: 'Taula de fusta' }, plain: { label: 'Fons net' } };
const LENSES = { persp: { label: 'Natural' }, ortho: { label: 'Sense perspectiva' } };
const QUALITIES = { auto: { label: 'Automàtica' }, high: { label: 'Alta' }, low: { label: 'Estalvi de bateria' } };

function createScene(canvas, labelsEl, hooks) {
  const T3 = window.THREE,
    MM = 0.1;
  const V = (x, y, z) => new T3.Vector3(x, y, z);
  const lin = c => new T3.Color(c).convertSRGBToLinear(); // r128 no converteix els colors sRGB tot sol
  const renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T3.sRGBEncoding;
  renderer.toneMapping = T3.ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T3.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // les ombres només es recalculen quan es mou una peça
  const scene = new T3.Scene();
  const camera = new T3.PerspectiveCamera(30, 1, 1, 900);

  // Reflexos: un petit plató amb panells de llum, convertit en mapa d'entorn
  const envMap = (() => {
    const s = new T3.Scene(),
      pm = new T3.PMREMGenerator(renderer);
    s.add(new T3.Mesh(new T3.BoxGeometry(20, 12, 20), new T3.MeshBasicMaterial({ color: 0x6b6e73, side: T3.BackSide })));
    const lamp = (x, y, z, w, h, i) => {
      const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(i, i, i), side: T3.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    lamp(0, 5.8, 0, 10, 8, 5);
    lamp(-9, 1, 4, 3, 8, 3.4);
    lamp(9, 2, 5, 2, 9, 4);
    lamp(3, 1, -9.5, 8, 2, 2.4);
    lamp(0, -5.8, 0, 16, 16, 0.25);
    const t = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    return t;
  })();
  scene.environment = envMap;

  const hemi = new T3.HemisphereLight(0xffffff, 0x8a8478, 0.5);
  const key = new T3.DirectionalLight(0xffffff, 1.2);
  key.position.set(38, 72, 58);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.06;
  key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 10, far: 200 });
  const fill = new T3.DirectionalLight(0xdfe8ff, 0.35);
  fill.position.set(-50, 30, 40);
  const glow = new T3.PointLight(0xffffff, 0, 60, 1.6);
  const rim = new T3.DirectionalLight(0xffffff, 0.5);
  rim.position.set(-40, 46, -60);
  scene.add(hemi, key, fill, rim, glow);

  const floor = new T3.Mesh(new T3.PlaneGeometry(400, 400), new T3.ShadowMaterial({ opacity: 0.3 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new T3.Mesh(new T3.PlaneGeometry(200, 200), new T3.MeshBasicMaterial({ transparent: true, depthWrite: false }));
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = 0.02;
  scene.add(grid);
  const desk = new T3.Group();
  scene.add(desk);
  let ground = 'grid';
  function setGround(k, sh) {
    ground = k;
    if (k === 'desk' && !desk.children.length) {
      const t = TEX.oak.clone();
      t.needsUpdate = true;
      t.wrapS = t.wrapT = T3.RepeatWrapping;
      t.repeat.set(3, 0.9);
      t.rotation = Math.PI / 2;
      const top = new T3.Mesh(
        new T3.BoxGeometry(170, 3.2, 84),
        new T3.MeshStandardMaterial({ map: t, color: lin(0xe6d8c8), roughness: 0.62, metalness: 0, envMapIntensity: 0.45 })
      );
      top.position.set(0, -1.62, 2);
      top.receiveShadow = true;
      top.layers.enable(1);
      desk.add(top);
    }
    desk.visible = k === 'desk';
    grid.visible = k === 'grid';
    floor.visible = k !== 'desk' && sh;
  }
  function drawGrid(rgb, a) {
    const n = 1600,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const x = c.getContext('2d'),
      st = n / 20; // 20 quadres de 10 cm
    for (let i = 0; i <= 20; i++) {
      x.strokeStyle = `rgba(${rgb},${i % 5 ? a * 0.6 : a * 1.5})`;
      x.lineWidth = i % 5 ? 1.6 : 2.4;
      x.beginPath();
      x.moveTo(i * st, 0);
      x.lineTo(i * st, n);
      x.moveTo(0, i * st);
      x.lineTo(n, i * st);
      x.stroke();
    }
    const g = x.createRadialGradient(n / 2, n / 2, n * 0.12, n / 2, n / 2, n * 0.5);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in';
    x.fillStyle = g;
    x.fillRect(0, 0, n, n);
    if (grid.material.map) grid.material.map.dispose();
    const t = new T3.CanvasTexture(c);
    t.anisotropy = 8;
    t.encoding = T3.sRGBEncoding;
    grid.material.map = t;
    grid.material.needsUpdate = true;
  }

  /* ---- textures procedurals (es creen un sol cop) ---- */
  const tex = (w, h, draw, repeat) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c);
    t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = T3.RepeatWrapping;
    return t;
  };
  // Un forat centrat per rajola, o dos al portell
  const holes = (w, h, f) => tex(w, h, x => {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#000';
    f(x);
  }, true);
  const hexa = (x, a, b, r) => {
    x.beginPath();
    for (let i = 0; i < 6; i++) x.lineTo(a + r * Math.sin((i * Math.PI) / 3), b + r * Math.cos((i * Math.PI) / 3));
    x.fill();
  };
  // Forats en forma de Y que encaixen entre ells (Corsair FRAME i 3500X). Rajola de 20 × 34,6
  const ypsilon = x => {
    x.scale(128 / 20, 220 / 34.6);
    x.strokeStyle = '#000';
    x.lineWidth = 4.1;
    x.lineCap = 'round';
    for (const [a, b] of [[0, 0], [20, 0], [0, 34.6], [20, 34.6], [10, 17.3]])
      for (const k of [-90, 30, 150]) {
        const r = (k * Math.PI) / 180;
        x.beginPath();
        x.moveTo(a, b);
        x.lineTo(a + 7 * Math.cos(r), b - 7 * Math.sin(r));
        x.stroke();
      }
  };
  const PITCH = { mesh: [7, 7], sq: [8.6, 8.6], sqb: [11, 11], fine: [3.6, 3.6], hex: [9.5, 19], dot: [13, 13], sqs: [4.2, 4.2], brick: [24, 7], tri: [19.05, 11], yy: [20, 34.6], yys: [8.4, 14.5] }; // mida real de la rajola, en mm
  const TEX = {
    sqs: holes(64, 64, x => x.fillRect(10, 10, 44, 44)),
    tri: holes(128, 64, x => {
      // Triangles que formen una Y: dos per fila, amb les barres a la vertical i a ±30°
      x.scale(128 / 19.05, 64 / 11);
      const w = 9.525;
      for (let j = -1; j < 2; j++)
        for (const [q, s] of [[[0, 0, 0, 11, w, 5.5]], [[w, -5.5, w, 5.5, 0, 0]], [[2 * w, 0, 2 * w, 11, w, 5.5]], [[w, -5.5, w, 5.5, 2 * w, 0]]].map(t => [t[0], 0.7])) {
          const y = j * 11,
            a = (q[0] + q[2] + q[4]) / 3,
            b = (q[1] + q[3] + q[5]) / 3;
          x.beginPath();
          for (let k = 0; k < 6; k += 2) x.lineTo(a + (q[k] - a) * s, b + y + (q[k + 1] - b) * s);
          x.fill();
        }
    }),
    yy: holes(128, 220, x => ypsilon(x)),
    yys: holes(128, 220, x => ypsilon(x)),
    brick: holes(128, 32, x => x.fillRect(6, 5, 116, 22)),
    sq: holes(64, 64, x => x.fillRect(8, 8, 48, 48)),
    sqb: holes(64, 64, x => x.fillRect(10, 10, 44, 44)),
    fine: holes(64, 64, x => [[16, 16], [48, 48]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); })),
    dot: holes(64, 64, x => [[16, 16], [48, 48]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 9.5, 12, 0, 0, 7); x.fill(); })),
    hex: holes(64, 128, x => [[32, 0], [32, 128], [0, 64], [64, 64]].forEach(([a, b]) => hexa(x, a, b, 33))),
    mesh: tex(
      64,
      64,
      x => {
        x.fillStyle = '#fff';
        x.fillRect(0, 0, 64, 64);
        x.fillStyle = '#000';
        for (const [a, b] of [
          [16, 16],
          [48, 48]
        ]) {
          x.beginPath();
          x.arc(a, b, 14.5, 0, 7);
          x.fill();
        }
      },
      true
    ),
    wood: tex(
      256,
      512,
      (x, w, h) => {
        x.fillStyle = '#7d5232';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 240; i++) {
          const a = Math.random() * w;
          x.strokeStyle = `rgba(${Math.random() < 0.5 ? '48,26,12' : '190,138,92'},${0.05 + Math.random() * 0.17})`;
          x.lineWidth = 0.6 + Math.random() * 2.2;
          x.beginPath();
          x.moveTo(a, 0);
          x.bezierCurveTo(a + 14 * Math.random(), h * 0.3, a - 14 * Math.random(), h * 0.7, a + 6 * Math.random(), h);
          x.stroke();
        }
      },
      true
    ),
    oak: tex(
      256,
      512,
      (x, w, h) => {
        x.fillStyle = '#c99b68';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 220; i++) {
          const a = Math.random() * w;
          x.strokeStyle = `rgba(${Math.random() < 0.5 ? '128,84,44' : '236,200,152'},${0.05 + Math.random() * 0.16})`;
          x.lineWidth = 0.6 + Math.random() * 2;
          x.beginPath();
          x.moveTo(a, 0);
          x.bezierCurveTo(a + 12 * Math.random(), h * 0.3, a - 12 * Math.random(), h * 0.7, a + 5 * Math.random(), h);
          x.stroke();
        }
      },
      true
    ),
    pcb: tex(1024, 1024, (x, w, h) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, w, h);
      let s = 7;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      x.strokeStyle = 'rgba(120,120,130,.55)';
      x.lineWidth = 2;
      for (let i = 0; i < 130; i++) {
        let a = r() * w,
          b = r() * h;
        x.beginPath();
        x.moveTo(a, b);
        for (let k = 0; k < 3; k++) {
          const d = 30 + r() * 120;
          if (r() < 0.5) a += r() < 0.5 ? d : -d;
          else b += r() < 0.5 ? d : -d;
          x.lineTo(a, b);
          const e = r() * 30;
          x.lineTo((a += e), (b += e));
        }
        x.stroke();
      }
      for (let i = 0; i < 420; i++) {
        x.fillStyle = r() < 0.3 ? 'rgba(200,170,110,.8)' : 'rgba(150,150,160,.6)';
        x.fillRect(r() * w, r() * h, 3 + r() * 9, 3 + r() * 5);
      }
    })
  };
  TEX.wood.encoding = TEX.oak.encoding = TEX.pcb.encoding = T3.sRGBEncoding;
  const labelTex = new Map();
  function textTexture(txt, color, ratio) {
    const k = `${txt}|${color}|${ratio.toFixed(2)}`;
    if (labelTex.has(k)) return labelTex.get(k);
    const t = tex(Math.round(160 * ratio), 160, (x, w, h) => {
      x.fillStyle = color;
      x.font = '600 128px "Barlow Semi Condensed", Arial, sans-serif';
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      x.fillText(txt, w / 2, h / 2 + 8, w - 12);
    });
    t.encoding = T3.sRGBEncoding;
    labelTex.set(k, t);
    return t;
  }

  /* ---- primitives ---- */
  const clip = new T3.Plane(V(-1, 0, 0), 0);
  let clipOn = false;
  const geoCache = new Map();
  const cached = (k, f) => {
    if (!geoCache.has(k)) {
      const g = f();
      g.userData.keep = true;
      geoCache.set(k, g);
    }
    return geoCache.get(k);
  };
  const mat = (color, o = {}) => {
    const m = new T3.MeshStandardMaterial({
      color: o.glow ? lin(color).multiplyScalar((o.glowI ?? 1.4) > 1 ? 0.06 : 0.3) : lin(color),
      roughness: o.rough ?? 0.5,
      metalness: o.metal ?? 0.3,
      map: o.map || null,
      alphaMap: o.alphaMap || null,
      transparent: !!(o.opacity !== undefined || o.alphaMap),
      opacity: o.opacity ?? 1,
      side: o.double ? T3.DoubleSide : T3.FrontSide,
      emissive: o.glow ? lin(o.glow) : 0,
      emissiveIntensity: o.glow ? (o.glowI ?? 1.4) : 0
    });
    if (o.env !== undefined) m.userData.env = o.env;
    return m;
  };
  const put = (g, geo, m, x = 0, y = 0, z = 0) => {
    const me = new T3.Mesh(geo, m);
    me.position.set(x, y, z);
    g.add(me);
    return me;
  };
  const box = (g, x, y, z, dx, dy, dz, m) => {
    const me = put(
      g,
      cached('unit', () => new T3.BoxGeometry(1, 1, 1)),
      m,
      x + dx / 2,
      y + dy / 2,
      z + dz / 2
    );
    me.scale.set(dx, dy, dz);
    return me;
  };
  const roundRect = (S, x, y, w, h, r) => {
    S.moveTo(x + r, y);
    S.lineTo(x + w - r, y);
    S.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    S.lineTo(x + w, y + h - r);
    S.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    S.lineTo(x + r, y + h);
    S.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    S.lineTo(x, y + r);
    S.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return S;
  };
  // Caixa arrodonida: extrusió sobre l'eix indicat
  function rbox(g, x, y, z, dx, dy, dz, r, m, axis = 'z') {
    const [w, h, d] = axis === 'z' ? [dx, dy, dz] : axis === 'y' ? [dx, dz, dy] : [dz, dy, dx];
    const b = Math.min(1.4, d * 0.2, r * 0.5);
    const geo = new T3.ExtrudeGeometry(
      roundRect(new T3.Shape(), -w / 2 + b, -h / 2 + b, w - 2 * b, h - 2 * b, Math.max(0.2, Math.min(r, w / 2 - b - 0.1, h / 2 - b - 0.1))),
      { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 5 }
    );
    geo.translate(0, 0, -(d - 2 * b) / 2);
    if (axis === 'y') geo.rotateX(-Math.PI / 2);
    else if (axis === 'x') geo.rotateY(Math.PI / 2);
    return put(g, geo, m, x + dx / 2, y + dy / 2, z + dz / 2);
  }
  const cyl = (g, x, y, z, r, h, m, axis = 'z', seg = 32) => {
    const me = put(
      g,
      cached('cyl' + seg, () => new T3.CylinderGeometry(1, 1, 1, seg)),
      m,
      x,
      y,
      z
    );
    me.scale.set(r, h, r);
    if (axis === 'z') me.rotation.x = Math.PI / 2;
    else if (axis === 'x') me.rotation.z = Math.PI / 2;
    return me;
  };
  const inst = (g, m, list) => {
    // llista de [x,y,z,dx,dy,dz] amb cantonada mínima
    const me = new T3.InstancedMesh(
        cached('unit', () => new T3.BoxGeometry(1, 1, 1)),
        m,
        list.length
      ),
      M4 = new T3.Matrix4();
    list.forEach(([x, y, z, a, b, c], i) => {
      M4.makeScale(a, b, c);
      M4.setPosition(x + a / 2, y + b / 2, z + c / 2);
      me.setMatrixAt(i, M4);
    });
    me.frustumCulled = false;
    g.add(me);
    return me;
  };
  const tube = (g, pts, r, m, seg = 40, rs = 8) =>
    put(g, new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(q => (Array.isArray(q) ? V(...q) : q))), seg, r, rs, false), m);
  // Planxa perforada amb la mida real del forat (en mm)
  function meshPlate(g, w, h, m, x, y, z, rot) {
    const geo = new T3.PlaneGeometry(w, h),
      uv = geo.attributes.uv;
    const q = PITCH[m.userData.hole] || PITCH.mesh;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / q[0], (uv.getY(i) * h) / q[1]);
    const me = put(g, geo, m, x, y, z);
    if (rot === 'x') me.rotation.y = Math.PI / 2;
    if (rot === 'y') me.rotation.x = -Math.PI / 2;
    me.userData.plate = true;
    return me;
  }
  const decal = (g, txt, w, h, x, y, z, rot, color = '#f2f2ef') => {
    const me = put(
      g,
      new T3.PlaneGeometry(w, h),
      new T3.MeshBasicMaterial({ map: textTexture(txt, color, w / h), transparent: true, depthWrite: false, toneMapped: false }),
      x,
      y,
      z
    );
    if (rot) me.rotation.set(...rot);
    me.userData.noExport = true;
    return me;
  };

  function bladeGeometry(R1) {
    return cached('blades' + R1, () => {
      const pos = [],
        idx = [],
        N = 9,
        r0 = R1 * 0.36,
        A = 5,
        B = 5;
      for (let b = 0; b < N; b++) {
        const base = pos.length / 3,
          a0 = (b / N) * Math.PI * 2;
        for (let i = 0; i <= A; i++)
          for (let j = 0; j <= B; j++) {
            const u = i / A,
              v = j / B,
              r = r0 + (R1 - r0) * u,
              ang = a0 + (v - 0.5) * (0.78 - 0.1 * u) + u * u * 0.42,
              z = (v - 0.5) * (17 - 5 * u) + Math.sin(v * Math.PI) * 2;
            pos.push(Math.cos(ang) * r, Math.sin(ang) * r, z);
          }
        for (let i = 0; i < A; i++)
          for (let j = 0; j < B; j++) {
            const k = base + i * (B + 1) + j;
            idx.push(k, k + 1, k + B + 1, k + 1, k + B + 2, k + B + 1);
          }
      }
      const g = new T3.BufferGeometry();
      g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    });
  }
  const frameGeo = (S, th) =>
    cached(`frame${S}_${th}`, () => {
      const s = roundRect(new T3.Shape(), -S / 2, -S / 2, S, S, 7),
        h = new T3.Path();
      h.absarc(0, 0, S / 2 - 3.2, 0, Math.PI * 2, true);
      s.holes.push(h);
      for (const [a, b] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ]) {
        const q = new T3.Path();
        q.absarc(a * S * 0.4375, b * S * 0.4375, 2.2, 0, Math.PI * 2, true);
        s.holes.push(q);
      }
      const g = new T3.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 28 });
      g.translate(0, 0, -th / 2);
      return g;
    });
  let rotors = [];
  // Ventilador centrat a l'origen, amb el flux cap a +Z
  function fanUnit(S, th, color, rgb) {
    const g = new T3.Group(),
      dark = new T3.Color(color).getHSL({}).l < 0.5;
    put(g, frameGeo(S, th), mat(color, { rough: 0.6, metal: 0.05 }));
    const rot = new T3.Group(),
      bl = rgb
        ? mat(0xf4f5f7, { rough: 0.35, metal: 0, double: true, glow: rgb, glowI: 0.55 })
        : mat(dark ? new T3.Color(color).offsetHSL(0, 0, 0.05).getHex() : color, { rough: 0.45, metal: 0.05, double: true });
    put(rot, bladeGeometry(R(S / 2 - 5.5)), bl);
    cyl(rot, 0, 0, 0, S * 0.185, th * 0.62, mat(color, { rough: 0.4 }));
    cyl(rot, 0, 0, th * 0.32, S * 0.15, 0.8, mat(dark ? 0x3a3d42 : 0xc9ccd0, { rough: 0.3, metal: 0.7 }));
    g.add(rot);
    rotors.push(rot);
    const spoke = mat(color, { rough: 0.6, metal: 0.05 });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5,
        s = box(g, 0, 0, 0, S * 0.4, 3, 3, spoke);
      s.position.set(Math.cos(a) * S * 0.3, Math.sin(a) * S * 0.3, -th / 2 + 2);
      s.rotation.z = a;
    }
    if (rgb) {
      const ring = put(
        g,
        cached('ring' + S, () => new T3.TorusGeometry(S / 2 - 4.4, 1.1, 8, 48)),
        mat(0xffffff, { glow: rgb, glowI: 1.6 })
      );
      ring.position.z = th / 2 - 1;
    }
    return g;
  }
  const orient = (o, axis) => {
    o.quaternion.setFromUnitVectors(V(0, 0, 1), V(...axis).normalize());
    return o;
  };

  /* ---- peces ---- */
  const noAo = o => {
    o.userData.noAo = true;
    return o;
  }; // llistons molt prims: les ombres de contacte hi farien dibuixos estranys
  function buildCase(p, st, argb) {
    const c = p.c,
      fin = CASE_FINISHES[st.caseFinish] || CASE_FINISHES.default,
      col = fin.color ?? c.color,
      K0 = lookOf(c),
      F = K0.front || { m: c.front },
      LF = K0.left || {},
      TP = K0.top || {},
      rnd = K0.r || 0,
      L = c.L,
      W = c.W,
      H = c.H - (c.hd || 0);
    const steel = mat(col, { rough: fin.rough ?? 0.52, metal: fin.metal ?? 0.35 }),
      inner = mat(col, { rough: 0.92, metal: 0.02, env: 0.4 });
    const perf = (k = K0.hole || 'mesh') => {
      const m = mat(col, { rough: fin.rough ?? 0.55, metal: fin.metal ?? 0.35, alphaMap: TEX[k] || TEX.mesh, double: true });
      m.userData.hole = TEX[k] ? k : 'mesh';
      return m;
    };
    const ink = mat(0x0b0c0e, { rough: 0.35, metal: 0.2 }),
      frame = new T3.Color(col).getHSL({}).l > 0.5 ? steel : ink; // el marc del vidre va del color de la caixa
    // Ports del davant: botó, dos USB, un USB-C i l'àudio, en fila o en columna
    const ports = (g, x, y, z, along, out, sp = 15) => {
      const m = mat(0x08090b, { rough: 0.5 }),
        lip = mat(0x8c9197, { rough: 0.3, metal: 0.85 }),
        P2 = i => [x + (along === 'x' ? -i * sp : 0), y + (along === 'y' ? -i * sp : 0), z + (along === 'z' ? -i * sp : 0)],
        bx = (i, a, b, mm) => {
          const q = P2(i), // a: al llarg del cantó curt de la fila · b: l'altre
            d = { x: [a, b, 0], y: [0, a, b], z: [0, b, a] }[along],
            o = out === 'x' ? [1.2, d[1] || b, d[2] || b] : [d[0] || b, d[1] || b, 1.2];
          box(g, q[0] - (out === 'x' ? 0.4 : o[0] / 2), q[1] - o[1] / 2, q[2] - (out === 'x' ? o[2] / 2 : 0.4), ...o, mm);
        };
      bx(0, 11, 11, lip);
      bx(1, 5.5, 13, m);
      bx(2, 5.5, 13, m);
      bx(3, 3.2, 9, m);
      bx(4, 4, 4, m);
    };
    const part = Object.fromEntries(
      ['base', 'right', 'front', 'top', 'glass', 'shroud'].map(k => {
        const g = new T3.Group();
        g.userData = { role: 'case', panel: k };
        return [k, g];
      })
    );
    // Ports posats un per un: [símbol, u, v] en mm. u des del davant (o des del vidre, al frontal) i v des de baix (o des del vidre, al sostre)
    // P botó quadrat · O botó rodó · S botó petit · A USB-A · C USB-C · J àudio · R reinici · en minúscula, ajagut
    const PT = { P: [13, 13], O: [12, 12], S: [9, 9], A: [5.4, 13], C: [3.6, 9.4], J: [5.6, 5.6], R: [3.4, 11] };
    const portsAt = ({ face, ring, list }) => {
      const g = part[{ front: 'front', left: 'glass', top: 'top' }[face]],
        hue = ring ? mat(ring, { rough: 0.4, metal: 0.1 }) : mat(0x6f747b, { rough: 0.3, metal: 0.8 }),
        hol = mat(0x050607, { rough: 0.6 });
      list.forEach(([k, u, v, cl]) => {
        if (face === 'top' && v < 0) v += W; // comptat des del cantó contrari del vidre
        const K = k.toUpperCase(),
          [a, b] = k === K ? PT[K] : [...PT[K]].reverse(),
          at = (da, db, o, t, m) => {
            if (face === 'front') box(g, L - 1.6, c.feet + v - db / 2, W - u - da / 2, t + o + 1.1, db, da, m);
            else if (face === 'left') box(g, L - u - da / 2, c.feet + v - db / 2, W - 0.4, da, db, t + o + 0.5, m);
            else box(g, L - u - da / 2, H - 0.6, W - v - db / 2, da, t + o, db, m);
          };
        if (K === 'J' || K === 'O') {
          const o = face === 'front' ? [L + 0.3, c.feet + v, W - u, 'x'] : face === 'left' ? [L - u, c.feet + v, W + 0.3, 'z'] : [L - u, H + 0.3, W - v, 'y'];
          cyl(g, o[0], o[1], o[2], a / 2 + 0.9, 1.6, cl ? mat(cl, { rough: 0.35, metal: 0.3 }) : mat(0x9a9fa6, { rough: 0.25, metal: 0.9 }), o[3], 24);
          cyl(g, o[0], o[1], o[2], a / 2 - (K === 'O' ? 0.4 : 0), 2, K === 'O' ? steel : hol, o[3], 24);
          return;
        }
        const button = K === 'P' || K === 'S';
        at(a + 1.8, b + 1.8, 0, 1, cl ? mat(cl, { rough: 0.35, metal: 0.3 }) : hue);
        at(a, b, 0.25, 1, button ? steel : hol);
        if (ring && K === 'A') at(a > b ? 9 : 1.9, a > b ? 1.9 : 9, 0.45, 1, hue);
      });
    };
    // Línia de llum: s'encén amb l'ARGB
    const ledMat = () => (argb ? mat(0xffffff, { glow: argb, glowI: 1.7 }) : mat(0xaeb4bb, { rough: 0.3, metal: 0.2 }));
    const y0 = c.feet,
      x1 = p.xGmax + p.f.th + 4,
      xf = Math.min(L - 6, Math.max(x1, L - 40));
    // Frontal amb cantells trencats: [amplada, fondària, material, trams si és corbat] a cada costat
    const PL = F.plan,
      [fz, fx] = (PL && PL.far) || [0, 0],
      [nz, nx] = (PL && PL.near) || [0, 0],
      xn = nx ? Math.min(xf, L - nx - 2) : xf, // on acaba el lateral de vidre
      xr = fx ? L - fx - 2 : xf + 4; // on acaba el panell dret
    const arc = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a * (1 - Math.cos((i / n) * Math.PI / 2)), b * (1 - Math.sin((i / n) * Math.PI / 2))]),
      outline = !PL
        ? null
        : [
            ...(fz ? (PL.far[3] ? arc(fz, fx, PL.far[3]).map(([z, x]) => [z, L - x]) : [[0, L - fx], [fz, L]]) : [[0, L]]),
            ...(nz ? (PL.near[3] ? arc(nz, nx, PL.near[3]).reverse().map(([z, x]) => [W - z, L - x]) : [[W - nz, L], [W, L - nx]]) : [[W, L]])
          ]; // [z, x] del cantó contrari del vidre cap al vidre
    const planPlate = (g, y, t, m, hole) => {
      const s = new T3.Shape();
      s.moveTo(2, 0);
      outline.forEach(([z, x]) => s.lineTo(x, -z));
      s.lineTo(2, -W);
      s.closePath();
      if (hole) s.holes.push(roundRect(new T3.Path(), hole[0], -hole[3], hole[1] - hole[0], hole[3] - hole[2], 3));
      const q = new T3.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
      q.rotateX(-Math.PI / 2);
      return put(g, q, m, 0, y, 0);
    };
    // Safata amb finestra per al suport del dissipador i passacables
    const wall = p.pos.wall,
      U = p.unit,
      atRear = ['floor', 'roof', 'rear'].includes(wall) && !p.pos.cross, // la font toca la paret del darrere
      sideish = wall === 'side' || wall === 'front';
    const xt = Math.min(fz && p.trayZ < fz ? L - fx * (1 - p.trayZ / fz) - 5 : L, sideish && p.pos.z !== 'glass' ? Math.max(p.bx1 + 1, Math.min(U.x0 - 3, xf)) : xf); // la safata s'acaba on comença la font
    const sh = new T3.Shape();
    sh.moveTo(3, p.yB);
    sh.lineTo(xt, p.yB);
    sh.lineTo(xt, H - 4);
    sh.lineTo(3, H - 4);
    sh.closePath();
    const hole = (x, y, w, h, r = 6) => sh.holes.push(roundRect(new T3.Path(), x, y, w, h, r));
    hole(p.cpuX - 62, p.cpuY - 58, 124, 112);
    const gx = Math.max(p.bx1 + 10, p.bx0 + 252 < x1 - 40 && c.ff === 'ATX' ? p.bx0 + 254 : 0);
    if (gx + 24 < Math.min(xt - 4, c.fans.side ? p.xGmax - 134 : xf)) for (let y = p.by1 - 110; y > p.floorY + 24 && y > p.by1 - 330; y -= 100) hole(gx, y, 24, 78, 10);
    if (H - 6 - p.by1 > 22 && !c.roof) for (let i = 0; i < 2; i++) hole(p.bx0 + 18 + i * 110, p.by1 + 4, 60, Math.min(18, H - 14 - p.by1), 6);
    if (p.c.fans.side) {
      const sf = p.fans.filter(f => f.part === 'side'),
        hs = sf.length
          ? sf.map(f => [(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, f.S / 2 - 4])
          : Array.from({ length: c.fans.side }, (_, i) => [p.xGmax - 70, p.yT - 76 - 120 * i, 56]);
      hs.forEach(([x, y, r]) => {
        const q = new T3.Path();
        q.absarc(x, y, r, 0, 7);
        sh.holes.push(q);
      });
    }
    const tray = put(part.base, new T3.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false, curveSegments: 10 }), inner, 0, 0, p.trayZ - 1.2);
    tray.material.side = T3.DoubleSide;
    // Darrere: finestra d'I/O, reixa del ventilador i ranures d'expansió
    const rs = new T3.Shape();
    rs.moveTo(0, y0);
    rs.lineTo(W, y0);
    if (rnd) {
      rs.lineTo(W, H - rnd);
      rs.absarc(W - rnd, H - rnd, rnd, 0, Math.PI / 2, false);
      rs.absarc(rnd, H - rnd, rnd, Math.PI / 2, Math.PI, false);
    } else {
      rs.lineTo(W, H);
      rs.lineTo(0, H);
    }
    rs.closePath();
    const rh = (z, y, w, h) => rs.holes.push(roundRect(new T3.Path(), z, y, w, h, 1.5));
    rh(p.pcbZ + 1, p.by1 - 164, 45, 159);
    const sTop0 = p.slotY + 26;
    const rf = p.fans.find(b => b.part === 'rear') || (c.fans.rear ? { y0: p.cpuY - 60, y1: p.cpuY + 60, z0: p.glassIn - 128, z1: p.glassIn - 8 } : null);
    // El forat no pot tocar la finestra d'I/O: si no hi cap sencer, es fa més petit
    const rfR = rf ? Math.min((rf.S || 120) / 2 - 4, (rf.z0 + rf.z1) / 2 - p.pcbZ - 48, W - 3 - (rf.z0 + rf.z1) / 2) : 0;
    const RM = K0.rear && rf ? [p.pcbZ + 52, sTop0 + 6, W - 10 - p.pcbZ - 52, H - 14 - sTop0 - 6] : null;
    if (RM) {
      rs.holes.push(roundRect(new T3.Path(), ...RM, 4));
      meshPlate(part.base, RM[2], RM[3], perf(K0.rear), 0.7, RM[1] + RM[3] / 2, RM[0] + RM[2] / 2, 'x');
      // La reixa continua cap avall, al costat de les ranures
      const z2 = p.pcbZ + 130,
        y2 = Math.max(y0 + 12, p.floorY + 8),
        q2 = [z2, y2, W - 12 - z2, sTop0 - 2 - y2];
      if (q2[2] > 12 && q2[3] > 30) {
        rs.holes.push(roundRect(new T3.Path(), ...q2, 3));
        meshPlate(part.base, q2[2], q2[3], perf(K0.rear), 0.7, q2[1] + q2[3] / 2, q2[0] + q2[2] / 2, 'x');
      }
    } else if (rfR > 20) {
      const q = new T3.Path();
      q.absarc((rf.z0 + rf.z1) / 2, (rf.y0 + rf.y1) / 2, rfR, 0, 7);
      rs.holes.push(q);
    }
    const nSlots = { ATX: 7, mATX: 4, ITX: 3 }[c.ff],
      sTop = p.slotY + 26,
      K = p.card;
    const lim = p.by1 - 166,
      slotCut = y => (y + 14 <= lim ? [0, 14] : lim - y >= 7 ? [0, lim - y] : [43, 14]); // si només la toca una mica, la ranura es retalla per dalt
    // Gràfica dreta: les ranures també van dretes, al costat del suport de la targeta
    if (c.riser)
      for (let i = 0; i < 3; i++) {
        const z = c.riser.face === 'back' ? K.z1 - 20.3 * (i + 1) + 2 : K.z0 + 20.3 * i + 3;
        if (z > 2 && z + 14 < W - 2) rh(z, c.riser.face === 'back' ? K.y1 - 114 : K.y0 + 4, 14, 110);
      }
    for (let i = 0; i < (c.riser ? 0 : nSlots); i++) {
      const y = sTop - 20.3 * (i + 1);
      const [io, h] = slotCut(y); // no pot trepitjar la finestra d'I/O: la planxa quedaria mal tallada
      if (y > p.floorY + 3) rh(p.pcbZ + 6 + io, y, 112 - io, h);
    }
    if (atRear) rh(U.z0 + 5, U.y0 + 5, U.z1 - U.z0 - 10, U.y1 - U.y0 - 10);
    else rh(6, p.iecY - 14, 28, 26);
    const rg = new T3.ExtrudeGeometry(rs, { depth: 1.4, bevelEnabled: false, curveSegments: 24 });
    rg.rotateY(-Math.PI / 2); // (z,y) → pla del darrere
    const rear = put(part.base, rg, inner, 1.4, 0, 0);
    rear.material.side = T3.DoubleSide;
    const cov = [];
    for (let i = 0; i < (c.riser ? 0 : nSlots); i++) {
      const y = sTop - 20.3 * (i + 1);
      if (y > p.floorY + 3 && (y > p.gpuTop + 4 || y + 14 < p.card.y0 - 2)) cov.push([1.5, y - 2, p.pcbZ + 4 + slotCut(y)[0], 1, slotCut(y)[1] + 4, 116 - slotCut(y)[0]]);
    }
    if (cov.length) inst(part.base, mat(0x9b9fa5, { rough: 0.35, metal: 0.8 }), cov);
    if (rf && !RM) {
      const w = mat(0x2a2c30, { rough: 0.4, metal: 0.6 });
      [0.3, 0.54, 0.78, 1]
        .map(k => R(rfR * k))
        .filter(r => r > 5)
        .forEach(r => {
          const t = put(
            part.base,
            cached('grill' + r, () => new T3.TorusGeometry(r, 0.9, 6, 48)),
            w,
            0,
            (rf.y0 + rf.y1) / 2,
            (rf.z0 + rf.z1) / 2
          );
          t.rotation.y = Math.PI / 2;
        });
      for (let k = 0; k < 2; k++) {
        const t = box(part.base, 0, 0, 0, 1.4, rfR * 2, 1.8, w);
        t.position.set(0, (rf.y0 + rf.y1) / 2, (rf.z0 + rf.z1) / 2);
        t.rotation.x = (k * Math.PI) / 2 + 0.78;
      }
    }
    // Base, bastidor i peus
    if (PL) {
      const hl = K0.floor ? [26, L - 30 - Math.max(fx, nx), 14, W - 14] : null;
      planPlate(part.base, y0, 1.6, inner, hl);
      if (hl) meshPlate(part.base, hl[1] - hl[0], hl[3] - hl[2], perf(K0.floor), (hl[0] + hl[1]) / 2, y0 + 0.8, W / 2, 'y');
    } else if (K0.floor) {
      // Terra foradat
      meshPlate(part.base, L - 50, W - 28, perf(K0.floor), L / 2 - 2, y0 + 0.8, W / 2, 'y');
      box(part.base, 2, y0, 1, L - 6, 1.6, 14, inner);
      box(part.base, 2, y0, W - 15, L - 6, 1.6, 14, inner);
      box(part.base, 2, y0, 14, 22, 1.6, W - 28, inner);
      box(part.base, L - 28, y0, 14, 24, 1.6, W - 28, inner);
    } else box(part.base, 2, y0, 1, L - 6, 1.6, W - 2, inner);
    const post = 7;
    [
      ...(LF.pano ? [] : [[xf - post, W - 4 - post]]),
      [Math.min(xf, xr) - post, 2],
      [2, W - 4 - post]
    ].forEach(([x, z]) => box(part.base, x, y0, z, post, H - y0 - (rnd || 4), post, steel));
    box(part.base, 2, H - (rnd ? rnd + 8 : 12), W - 4 - post, xn - 4, 8, post, steel);
    box(part.base, 2, y0, W - 4 - post, xn - 4, 8, post, steel);
    const foot = mat(c.front === 'wood' ? 0x3a3b3e : 0x1a1b1d, { rough: 0.4, metal: 0.5 }),
      rubber = mat(0x101112, { rough: 0.95, metal: 0 });
    [
      [26, 18],
      [L - 66, 18],
      [26, W - 38],
      [L - 66, W - 38]
    ].forEach(([x, z], i) => {
      if (i === 1 && fz > 20) x = L - fx - 30 + Math.min(20, 20 * (38 / fz));
      if (i === 3 && nx) x = L - nx - 46;
      if (K0.feet === 'legs') {
        // Potes planes als dos extrems; pels altres costats el panell arriba a terra
        if (i < 2) return;
        box(part.base, i === 2 ? 2 : xn - 24, 1, W - 5, 24, y0 - 1, 4, steel);
        if (i === 2) {
          box(part.base, 2, 1, 0, xr - 2, y0 - 1, 1.2, steel);
          (outline || [[0, L], [W, L]]).slice(1).forEach(([zb, xb], k) => {
            const [za, xa] = (outline || [[0, L]])[k],
              ln = Math.hypot(zb - za, xb - xa),
              q = new T3.Group();
            q.position.set(xa, 0, za);
            q.rotation.y = Math.atan2(xb - xa, zb - za);
            box(q, -3, 1, 0, 3, y0, ln, steel);
            part.front.add(q);
          });
          [[8, 8], [xr - 40, 8], [8, W - 20], [xn - 22, W - 20]].forEach(([a, b]) => box(part.base, a, 0, b, 18, 2, 12, rubber));
        }
      } else if (K0.feet === 'wedge') {
        // Peu amb la cara de dins inclinada
        const s = new T3.Shape(),
          f = i % 2;
        s.moveTo(0, 0);
        s.lineTo(34, 0);
        s.lineTo(58, y0);
        s.lineTo(0, y0);
        s.closePath();
        const q = new T3.ExtrudeGeometry(s, { depth: 30, bevelEnabled: false }),
          o = put(part.base, q, steel, f ? L - 1 : 3, 0, z < W / 2 ? 1 : W - 31);
        if (f) {
          o.rotation.y = Math.PI;
          o.position.z += 30;
        }
        box(part.base, f ? L - 32 : 6, -0.4, z < W / 2 ? 5 : W - 27, 28, 1.2, 22, rubber);
      } else if (K0.feet === 'skirt') {
        box(part.base, i % 2 ? L - 74 : 4, 2, z < W / 2 ? 2 : W - 8, 70, c.feet, 6, steel);
        box(part.base, i % 2 ? L - 74 : 4, 0, z < W / 2 ? 2 : W - 8, 70, 2, 6, rubber);
      } else if (K0.feet === 'round') {
        cyl(part.base, x + 20, c.feet / 2 + 1.5, z + 10, 14, c.feet - 3, foot, 'y');
        cyl(part.base, x + 20, 1.5, z + 10, 12, 3, rubber, 'y');
      } else if (K0.feet === 'rail') {
        if (i > 1) return;
        rbox(part.base, x - 2, 3, 16, 46, c.feet - 2, W - 32, 4, foot, 'y');
        box(part.base, x + 4, 0, 24, 32, 3.2, W - 48, rubber);
      } else {
        rbox(part.base, x, 3, z, 40, c.feet - 2, 20, 6, foot, 'y');
        box(part.base, x + 5, 0, z + 4, 30, 3.2, 12, rubber);
      }
    });
    if (!atRear) box(part.base, -1, p.iecY - 13, 7, 14, 24, 26, mat(0x0d0e10, { rough: 0.6 })); // endoll posterior amb allargador
    // Panell dret, amb reixa davant del ventilador de la font
    const rp = new T3.Shape();
    rp.moveTo(2, y0);
    rp.lineTo(xr, y0);
    rp.lineTo(xr, H - rnd);
    rp.lineTo(2, H - rnd);
    rp.closePath();
    const vent =
      p.pos.z === 'glass'
        ? null
        : wall === 'side' || wall === 'rear'
        ? [
            Math.max(8, U.x0 + 6),
            wall === 'side' ? Math.max(y0 + 14, U.y0 - 40) : U.y0 + 6,
            U.x1 - U.x0 - 12,
            wall === 'side' ? U.y1 - Math.max(y0 + 14, U.y0 - 40) - 4 : U.y1 - U.y0 - 12
          ]
        : c.fans.side
          ? null
          : wall === 'front'
            ? [U.x0 - 120, H * 0.4, 110, H * 0.45]
            : null;
    const RZ = K0.right && K0.right.z;
    const vents = RZ ? RZ.map(([a, b, d, e]) => [2 + a * xf, y0 + d * (H - y0), (b - a) * xf, (e - d) * (H - y0)]) : c.openSides ? [[14, y0 + 14, xf - 24, H - y0 - 28]] : [vent, c.fans.side ? [p.xGmax - 130, p.yT - 372, 120, 360] : null].filter(Boolean);

    vents.forEach(([x, y, w, h]) => {
      rp.holes.push(roundRect(new T3.Path(), x, y, w, h, 5));
      meshPlate(part.right, w, h, perf((K0.right && K0.right.h) || undefined), x + w / 2, y + h / 2, 0.6);
    });
    put(part.right, new T3.ExtrudeGeometry(rp, { depth: 1, bevelEnabled: false, curveSegments: 6 }), steel);
    if (K0.right && K0.right.m === 'ribs') inst(part.right, steel, Array.from({ length: Math.floor((xf - 20) / 14) }, (_, i) => [10 + i * 14, y0 + 8, -3, 7, H - y0 - 14, 3]));
    // Safates i gàbia de discos
    p.trayBoxes.forEach(b => {
      const dk = mat(0x1b1c1f, { rough: 0.5, metal: 0.4 }),
        dx = b.x1 - b.x0,
        dy = b.y1 - b.y0,
        dz = b.z1 - b.z0;
      if (dy < 60) {
        box(part.base, b.x0, b.y0, b.z0, dx, 1.4, dz, dk);
        box(part.base, b.x0, b.y0, b.z0, 1.4, 22, dz, dk);
        box(part.base, b.x1 - 1.4, b.y0, b.z0, 1.4, 22, dz, dk);
      } else {
        [0, dy - 2].forEach(k => box(part.base, b.x0, b.y0 + k, b.z0, dx, 2, dz, dk));
        [0, dx - 2].forEach(k => box(part.base, b.x0 + k, b.y0, b.z0, 2, dy, dz, dk));
      }
    });
    // Coberta de la font al sostre (Torrent)
    if (c.roof) {
      const w = p.xGmax - 6;
      box(part.shroud, 3, p.yT - c.roof, p.trayZ, w * 0.45, 1.4, p.glassIn - p.trayZ - 3, inner);
      meshPlate(part.shroud, w * 0.55, p.glassIn - p.trayZ - 3, perf(), 3 + w * 0.725, p.yT - c.roof + 0.7, (p.trayZ + p.glassIn - 3) / 2, 'y');
      box(part.shroud, 3, p.yT - c.roof, p.glassIn - 5, w, c.roof + 4, 1.4, inner);
    }
    // Frontal segons el model
    const fd = L - xf;
    const bar = F.bar || 0;
    if (PL) {
      // Cada tram del contorn és un panell amb la barra de baix i la de dalt
      const ya = y0 + 4 + bar,
        hd = F.hd || 8,
        yb = H - hd - 4,
        D = { t: 0, b: 0, n: 0, g: 0, ...F.bd };
      outline.slice(1).forEach(([zb, xb], i) => {
        const [za, xa] = outline[i],
          ln = Math.hypot(zb - za, xb - xa),
          side = zb <= fz + 0.1 ? PL.far : za >= W - nz - 0.1 && nz ? PL.near : null,
          m = side ? side[2] : F.pm || 'glass',
          q = new T3.Group();
        q.position.set(xa, 0, za);
        q.rotation.y = Math.atan2(xb - xa, zb - za);
        part.front.add(q);
        box(q, -4, y0, 0, 4, 4 + bar, ln, steel);
        box(q, -4, yb, 0, 4, hd, ln, steel);
        if (m === 'glass') {
          glassPane(q, -4, ya, 0, 4, yb - ya, ln, st);
          const e = side && side[3] ? [0, 0] : side ? [2, 2] : [D.n, D.g];
          [[ya, D.b, 0, ln], [yb - D.t, D.t, 0, ln], [ya, yb - ya, 0, e[0]], [ya, yb - ya, ln - e[1], e[1]]].forEach(([y, h, z, w]) => h > 0 && w > 0 && box(q, -0.3, y, z, 0.6, h, w, frame));
        } else if (m === 'solid') box(q, -3, ya, 0, 3, yb - ya, ln, steel);
        else {
          const b = 5;
          meshPlate(q, ln - b * 2, yb - ya, perf(m), -1.4, (ya + yb) / 2, ln / 2, 'x');
          box(q, -4, ya, 0, 4, yb - ya, b, steel);
          box(q, -4, ya, ln - b, 4, yb - ya, b, steel);
        }
      });
    } else if (F.m === 'wood' || F.m === 'ribs') {
      const ribs = F.m === 'ribs',
        pit = F.pitch || 13.2,
        in2 = rnd && !F.same ? 10 : 0,
        n = Math.floor((W - 14 - in2 * 2) / pit),
        wd = ribs
          ? mat(col, { rough: 0.45, metal: 0.55 })
          : mat(new T3.Color(col).getHSL({}).l < 0.4 ? 0xb9c6d2 : 0xffffff, { map: col === 0x1b1d20 || new T3.Color(col).getHSL({}).l < 0.4 ? TEX.wood : TEX.oak, rough: 0.62, metal: 0 }),
        y = y0 + 6 + bar + (rnd ? 4 : 0),
        h = H - y - 6 - (rnd ? 6 : 0);
      meshPlate(part.front, W - 8 - in2 * 2, h, perf(), ribs ? xf + 6 : L - 15, y + h / 2, W / 2, 'x');
      for (let i = 0; i < n; i++) {
        const z = (W - n * pit) / 2 + i * pit + (pit - 8.4) / 2,
          sw = ribs ? Math.min(8.4, pit - 4) : 8,
          s = noAo(rbox(part.front, ribs ? xf + 5 : L - 12, y, z, ribs ? fd - 6 : 11, h, sw, 2.4, wd, 'y'));
        const uv = s.geometry.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.006 + i * 0.137, uv.getY(k) * 0.004 + i * 0.21);
      }
      if (rnd) {
        // Marc d'una sola peça amb els cantells rodons
        const s = roundRect(new T3.Shape(), 0, y0, W, H - y0, rnd);
        s.holes.push(roundRect(new T3.Path(), 7, y - 2, W - 14, h + 4, Math.max(3, rnd - 8)));
        const g = new T3.ExtrudeGeometry(s, { depth: fd - 2, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 2, curveSegments: 10 });
        g.rotateY(Math.PI / 2);
        put(part.front, g, steel, xf, 0, W);
        if (bar && F.same) box(part.front, L - 1.6, y0 + bar + 3, 3, 1.2, 1, W - 6, mat(0x8c9197, { rough: 0.3, metal: 0.85 }));
        else if (bar) rbox(part.front, L - 1.6, y0 + 7, 12, 2, bar - 8, W - 24, Math.min(8, bar / 3), mat(0x55585e, { rough: 0.35, metal: 0.85 }), 'x');
      } else {
        rbox(part.front, xf, y0, 0, fd, 7 + bar, W, 3, steel, 'y');
        rbox(part.front, xf, H - 7, 0, fd, 7, W, 3, steel, 'y');
        const ed = F.edge ? mat(F.edge, { rough: 0.38, metal: 0.6 }) : steel,
          ew = F.edge ? fd - 4 : ribs ? 8 : fd - 13;
        box(part.front, xf, y0, 0, ew, H - y0, 4, ed);
        box(part.front, xf, y0, W - 4, ew, H - y0, 4, ed);
      }
    } else if (F.m === 'grille') {
      // reixa oberta de lamel·les inclinades
      const n = 9,
        h = H - y0 - 14;
      for (let i = 0; i < n; i++) {
        const s = box(part.front, xf + 8, y0 + 8 + (i * h) / n, 6, fd - 14, (h / n) * 0.34, W - 12, steel);
        s.rotation.z = -0.42;
        s.position.y += 8;
      }
      rbox(part.front, xf, y0, 0, fd, 8, W, 3, steel, 'y');
      rbox(part.front, xf, H - 8, 0, fd, 8, W, 3, steel, 'y');
      box(part.front, xf, y0, 0, fd - 3, H - y0, 6, steel);
      box(part.front, xf, y0, W - 6, fd - 3, H - y0, 6, steel);
    } else if (F.m === 'glass') {
      const cz = F.col ? W * F.col : 0;
      glassPane(part.front, L - 5, y0 + 6 + bar, cz + 2, 4, H - y0 - 12 - bar, W - 3 - cz, st);
      box(part.front, xf, y0, 1, fd, 7 + bar, W - 2, steel);
      box(part.front, xf, H - 7, 1, fd, 7, W - 2, steel);
      box(part.front, xf, y0, 0, fd - 1, H - y0, 2, steel);
      if (cz) {
        rbox(part.front, xf, y0 + 4, 1, fd - 1, H - y0 - 8, cz, 3, steel, 'x');
        if (!F.plain) box(part.front, L - 1.2, y0 + (H - y0) * 0.42, 5, 1, (H - y0) * 0.54, cz - 8, mat(0x0a0b0d, { rough: 0.08, metal: 0.4 })); // pantalla
        if (F.plain) box(part.front, L - 1.3, y0 + (H - y0) * 0.8, 0.6, 1.2, 9, 15, ink); // botó, al cantó de fora
        if (F.led) box(part.front, L - 2, y0 + 7, cz + 0.6, 1.6, H - y0 - 14, 1.6, ledMat());
      }
      if (F.bd) {
        // Marc imprès al vidre: t dalt, b baix, n al costat contrari del vidre lateral, g al costat del vidre lateral
        const D = { t: 0, b: 0, n: 0, g: 0, ...F.bd },
          ya = y0 + 7 + bar,
          yb = H - 7;
        [
          [ya, D.b, cz + 2, W - 3 - cz],
          [yb - D.t, D.t, cz + 2, W - 3 - cz],
          [ya, yb - ya, cz + 2, D.n],
          [ya, yb - ya, W - 1 - D.g, D.g]
        ].forEach(([y, h, z, w]) => h > 0 && w > 0 && box(part.front, L - 0.9, y, z, 0.5, h, w, frame));
        (F.cut || []).forEach(q => {
          const s = new T3.Shape();
          q.forEach(([u, v], i) => s[i ? 'lineTo' : 'moveTo'](u * (W - 2), y0 + v * (H - y0)));
          s.closePath();
          const g = new T3.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false });
          g.rotateY(Math.PI / 2);
          put(part.front, g, frame, L - 1, 0, W - 1);
        });
      } else if (LF.bord) [[H - 7 - LF.bord, LF.bord], [y0 + 7, LF.bord]].forEach(([y, h]) => box(part.front, L - 0.9, y, cz + 2, 0.5, h, W - 3 - cz, ink));
    } else if (['mesh', 'sq', 'sqb', 'sqs', 'fine', 'hex', 'dot', 'tri', 'yy', 'yys'].includes(F.m)) {
      const b = F.b ?? 9,
        y1 = y0 + b + bar,
        h = H - b - y1,
        cz = F.col ? W * F.col : 0, // columna llisa, al costat contrari del vidre
        bs = F.bs ?? b, // amplada dels muntants
        w = W - 2 * bs - (cz ? cz - bs : 0),
        mz = cz ? cz : bs;
      meshPlate(part.front, w, h, perf(F.m), L - 2, y1 + h / 2, mz + w / 2, 'x');
      if (cz) {
        rbox(part.front, xf, y0 + 2, 0, fd - 2, H - y0 - 4, cz - 3, 3, steel, 'x');
        box(part.front, L - 5, y0, cz - 3, 2, H - y0, 3, ink);
      }
      (F.cut || []).forEach(q => {
        const s = new T3.Shape();
        q.forEach(([u, v], i) => s[i ? 'lineTo' : 'moveTo'](u * (W - 2), y0 + v * (H - y0)));
        s.closePath();
        const g = new T3.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 1 });
        g.rotateY(Math.PI / 2); // (u cap a −Z, v amunt)
        put(part.front, g, steel, L - 2.5, 0, W - 1);
      });
      const trim = F.trim ? mat(0xb0bdc9, { map: TEX.wood, rough: 0.6, metal: 0 }) : steel;
      box(part.front, xf, y0, 0, fd - 1, b + bar, W, trim);
      box(part.front, xf, H - b, 0, fd - 1, b, W, trim);
      if (!cz) box(part.front, xf, y1, 0, fd - 1, h, bs, trim);
      box(part.front, xf, y1, W - bs, fd - 1, h, bs, trim);
      if (F.slot) [F.slot[0], W - F.slot[1]].forEach(z => box(part.front, L - 1.6, y0 + 8 + (F.slot[2] || 0), z, 1, H - y0 - 16 - (F.slot[2] || 0), F.slot[1] - F.slot[0], ink)); // entrades d'aire enfonsades a banda i banda
      (F.fold || []).forEach(([[u0, v0], [u1, v1]]) => {
        // Plec de la reixa
        const a = [W - u0 * W, y0 + v0 * (H - y0)],
          e = [W - u1 * W, y0 + v1 * (H - y0)],
          m = box(part.front, 0, 0, 0, 1.6, Math.hypot(e[0] - a[0], e[1] - a[1]), 2.2, steel);
        m.position.set(L - 1, (a[1] + e[1]) / 2, (a[0] + e[0]) / 2);
        m.rotation.x = Math.atan2(e[0] - a[0], e[1] - a[1]);
      });
      if (F.gap) [bs, W - bs - F.gap].forEach(z => box(part.front, L - 3.4, y1, z, 2, h, F.gap, ink)); // canals llisos als costats de la reixa
      if (F.flute) {
        // Reixa plegada en plecs verticals
        const z0 = bs + (F.gap || 0),
          n = Math.floor((W - 2 * z0) / F.flute);
        inst(part.front, steel, Array.from({ length: n + 1 }, (_, i) => [L - 2.2, y1 + 14, z0 + ((W - 2 * z0) * i) / n - 0.8, 2.4, h - 28, 1.6]));
      }
      if (bar) box(part.front, L - 1.4, y0 + b + bar - 1, 2, 1, 1.4, W - 4, ink);
      if (F.split) {
        box(part.front, xf + 4, y1 + h * F.split - 2.5, 1, fd - 5, 5, W - 2, steel);
        box(part.front, L - 1.3, y1 + h * F.split - 0.8, 1, 0.8, 1.6, W - 2, ink);
      }
      if (F.fade) {
        // Els forats s'acaben en escala cap a baix, més avall pel costat del vidre
        const s = PITCH[F.m][1],
          [lo, hi] = Array.isArray(F.fade) ? F.fade : [0, 0.5], // per sota de lo és llis; entre lo i hi, l'escala
          n0 = Math.floor((h * lo) / s),
          n = Math.floor((h * hi) / s);
        for (let i = 0; i < n; i++) {
          const k = i < n0 ? 1 : Math.min(1, Math.max(0, (n - i) / (n - n0) - 0.22 + (i % 2) * 0.05) * 1.25),
            cw = Math.round((w * k) / s) * s;
          if (cw > 1) box(part.front, L - 1.8, y1 + i * s, b, 0.9, s + 0.1, Math.min(w, cw), steel);
        }
      }
    } else if (F.m === 'facet') {
      // Dues cares planes que es troben en diagonal
      const g = new T3.BufferGeometry(),
        A = [L - 1, H, W - 2],
        B = [L - 7, H, 2],
        C = [L - 1, y0 - 4, 2],
        D = [L - 3, y0 - 4, W - 2];
      g.setAttribute('position', new T3.Float32BufferAttribute([...A, ...D, ...C, ...A, ...C, ...B], 3));
      g.setAttribute('uv', new T3.Float32BufferAttribute(new Array(12).fill(0), 2));
      g.computeVertexNormals();
      const m2 = steel.clone();
      m2.userData = { ...steel.userData };
      m2.side = T3.DoubleSide;
      put(part.front, g, m2);
      [0, W - 4].forEach(z => box(part.front, xf, y0 - 4, z, fd - 8, H - y0 + 4, 4, steel));
      box(part.front, xf, H - 5, 4, fd - 8, 5, W - 8, steel);
    } else {
      rbox(part.front, L - 7, y0, 0, 6, H - y0, W, 6, steel, 'x');
      if (F.two && frame === ink) box(part.front, L - 1.2, y0 + 1, 1, 0.7, (H - y0) * F.two, W - 2, mat(0x0d0e11, { rough: 0.34, metal: 0.6 })); // dos acabats
      if (c.front === 'strip') rbox(part.front, L - 2, y0 + 8, 6, 3, 34, W - 12, 3, mat(0xffffff, { map: TEX.wood, rough: 0.6, metal: 0 }), 'x');
      [0, W - 4].forEach(z => box(part.front, xf, y0, z, fd - 7, H - y0, 4, steel));
      [y0, H - 5].forEach(y => box(part.front, xf, y, 4, fd - 7, 5, W - 8, steel));
    }
    (F.line || []).slice(1).forEach(([u, v], i) => {
      // Línia de llum al davant
      const [u0, v0] = F.line[i],
        a = [W - u0 * W, y0 + v0 * (H - y0)],
        e = [W - u * W, y0 + v * (H - y0)],
        m = box(part.front, 0, 0, 0, 1.4, Math.hypot(e[0] - a[0], e[1] - a[1]), 4, ledMat());
      m.position.set(L + 1.2, (a[1] + e[1]) / 2, (a[0] + e[0]) / 2);
      m.rotation.x = Math.atan2(e[0] - a[0], e[1] - a[1]);
    });
    const IO = K0.io || 'top';
    if (K0.foot) rbox(part.front, L - 50, 1, W - K0.foot[1], 48, y0, K0.foot[1] - K0.foot[0], 3, mat(0x17181b, { rough: 0.5, metal: 0.4 }), 'x');
    if (IO.list) portsAt(IO);
    if (IO === 'bar') ports(part.front, L + (F.m === 'facet' ? -2.4 : 0.6), y0 + (bar || 22) / 2 + 2, W / 2 + 32, 'z', 'x', 16);
    if (IO === 'side') ports(part.front, L - 0.8, y0 + (H - y0) * 0.36, 16, 'y', 'x', 15);
    if (IO === 'col') ports(part.front, L - (F.m === 'glass' ? 0.6 : 1.6), y0 + (H - y0) * (F.m === 'glass' ? 0.36 : 0.9), (W * F.col) / 2, 'y', 'x', F.m === 'glass' ? 15 : 20);
    // Sostre
    const tw = xf - 24,
      tz = W - 28;
    const tb = Math.max(TP.b ?? 14, rnd);
    if (PL) {
      // Sostre amb el contorn del frontal; la reixa no arriba mai als cantells trencats
      const m = TP.b ?? 12,
        za = Math.max(4, (TP.zone ? TP.zone[0] : 0.05) * W),
        zb = Math.min(W - 4, (TP.zone ? TP.zone[1] : 0.95) * W),
        xb = L - Math.max(m, za < fz ? fx * (1 - za / fz) + 6 : 0, W - zb < nz ? nx * (1 - (W - zb) / nz) + 6 : 0),
        hl = TP.m === 'solid' ? null : [2 + m, xb, za, zb];
      planPlate(part.top, H - 4, 4, steel, hl);
      if (hl) meshPlate(part.top, hl[1] - hl[0], zb - za, perf(TP.m), (hl[0] + hl[1]) / 2, H - 1.5, (za + zb) / 2, 'y');
    } else if (TP.zone) {
      // Només una part del sostre és foradada: zone va de 0 (cantó contrari del vidre) a 1
      const [za, zb] = TP.zone.map(v => v * W),
        m = TP.b ?? 14,
        xa = 2 + m,
        xb = xf - m * 0.6;
      if (TP.m === 'glass') glassPane(part.top, 3, H - 4, za, L - 9, 4, zb - za, st);
      else if (TP.m === 'slat') {
        const n = Math.floor((zb - za) / 10.5);
        meshPlate(part.top, xb - xa, zb - za, perf('fine'), (xa + xb) / 2, H - 4, (za + zb) / 2, 'y');
        inst(part.top, steel, Array.from({ length: n + 1 }, (_, i) => [xa, H - 4, za + ((zb - za - 5) * i) / n, xb - xa, 4, 5]));
      } else meshPlate(part.top, xb - xa, zb - za, perf(TP.m), (xa + xb) / 2, H - 1.5, (za + zb) / 2, 'y');
      const tr = TP.trim ? mat(0xb0bdc9, { map: TEX.wood, rough: 0.6, metal: 0 }) : steel;
      if (za > 1) box(part.top, 2, H - 4, 0, xf - 2, 4, za, tr);
      if (zb < W - 1) box(part.top, 2, H - 4, zb, xf - 2, 4, W - zb, tr);
      if (TP.m !== 'glass') {
        box(part.top, 2, H - 4, za, m, 4, zb - za, tr);
        box(part.top, xb, H - 4, za, xf - xb, 4, zb - za, tr);
        if (TP.tab) box(part.top, 4, H - 0.4, zb - 26, 9, 2.4, 22, mat(TP.tab, { rough: 0.6, metal: 0 }));
      }
    } else if (TP.m === 'wood') {
      const wd = mat(0xb0bdc9, { map: TEX.wood, rough: 0.6, metal: 0 }),
        n = Math.floor((W - 30) / 10.5);
      const wb = (x, z, dx, dz) => {
        const q = new T3.BoxGeometry(dx, 5, dz),
          uv = q.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (dz / 130) + z * 0.011, uv.getY(k) * (dx / 300));
        put(part.top, q, wd, x + dx / 2, H - 2.5, z + dz / 2);
      };
      wb(4, 4, L - 14, 11);
      wb(4, W - 15, L - 14, 11);
      wb(4, 15, 16, W - 30);
      wb(L - 26, 15, 16, W - 30);
      wb(L / 2 - 8, 15, 12, W - 30);
      for (let i = 0; i < n; i++) noAo((wb(18, 17 + i * 10.5, L - 42, 5.6), part.top.children[part.top.children.length - 1]));
    } else if (TP.m === 'ribs') {
      const n = Math.floor((xf + 20) / 13.5);
      meshPlate(part.top, xf - 6, W - 10, perf('fine'), xf / 2, H - 5, W / 2, 'y');
      inst(part.top, steel, Array.from({ length: n }, (_, i) => [3 + i * 13.5, H - 5, 2, 7.5, 5, W - 4]));
      box(part.top, 2, H - 5, W - 6, L - 4, 5, 5, steel);
    } else if (c.fans.top || c.rad.top || TP.m) {
      meshPlate(part.top, xf - 2 - tb - 10, W - tb * 2, perf(TP.m || undefined), 2 + 10 + (xf - 12 - tb) / 2, H - 1.5, W / 2, 'y');
      if (!rnd) {
        box(part.top, 2, H - 4, 0, xf - 2, 4, tb, steel);
        box(part.top, 2, H - 4, W - tb, xf - 2, 4, tb - 2, steel);
      }
      box(part.top, 2, H - 4, tb, 10, 4, W - tb * 2, steel);
      box(part.top, xf - tb, H - 4, tb, tb, 4, W - tb * 2, steel);
    } else box(part.top, 2, H - 4, 0, xf, 4, W - 4, steel);
    if (rnd) {
      // Cantells rodons de dalt, al llarg de tota la caixa
      const q = (z0, s) => {
        const S2 = new T3.Shape();
        S2.moveTo(0, 0);
        S2.lineTo(0, rnd);
        S2.lineTo(s * 3, rnd);
        S2.absarc(s * rnd, 0, rnd, s > 0 ? Math.PI : 0, Math.PI / 2, s > 0);
        S2.lineTo(s * rnd, rnd - 1.5);
        S2.absarc(s * rnd, 0, rnd - 1.5, Math.PI / 2, s > 0 ? Math.PI : 0, s < 0);
        const g = new T3.BufferGeometry(),
          P3 = [],
          N = 10;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * (Math.PI / 2),
            b = ((i + 1) / N) * (Math.PI / 2),
            v = k => [H - rnd + rnd * Math.sin(k), z0 + s * (rnd - rnd * Math.cos(k))];
          const [ya, za] = v(a),
            [yb, zb] = v(b);
          P3.push([2, ya, za], [xf, ya, za], [xf, yb, zb], [2, ya, za], [xf, yb, zb], [2, yb, zb]);
        }
        g.setAttribute('position', new T3.Float32BufferAttribute(P3.flat(), 3));
        g.setAttribute('uv', new T3.Float32BufferAttribute(new Array(P3.length * 2).fill(0), 2));
        g.computeVertexNormals();
        const m2 = steel.clone();
        m2.userData = { ...steel.userData };
        m2.side = T3.DoubleSide;
        put(part.top, g, m2);
      };
      q(0, 1);
      q(W, -1);
    }
    if (TP.handle) {
      const tall = TP.handle === 'tall',
        hl = tall ? L * 0.56 : L * 0.5,
        hx = (L - hl) / 2 - 6,
        hz = W / 2 - 14,
        hh = tall ? 24 : 7;
      rbox(part.top, hx, H + hh - 4, hz, hl, 4, 28, 3, steel, 'y');
      [hx, hx + hl - 30].forEach(x => rbox(part.top, x, H - 2, hz + (tall ? 2 : 0), tall ? 22 : 30, hh, tall ? 24 : 28, 3, tall ? steel : foot, 'y'));
    }
    const io = mat(0x0d0e10, { rough: 0.5 }),
      px = Math.min(L - 58, xf + fd / 2 - 34);
    if (IO === 'left') ports(part.glass, xf - 34, y0 + (LF.rail || 40) / 2, W - 0.3, 'x', 'z', 15);
    if (IO === 'top') cyl(part.top, px + 26, H + 0.4, W / 2 + 30, 6, 1.6, mat(0xc8a46a, { rough: 0.25, metal: 0.95 }), 'y');
    if (IO === 'top') [0, 1].forEach(i => box(part.top, px + 20, H - 0.4, W / 2 - 4 - i * 22, 6, 1, 14, io));
    if (IO === 'top') box(part.top, px + 20, H - 0.4, W / 2 + 14, 6, 1, 8, io);
    // Carenat de la font
    if (c.shroud) {
      const sl = xf - 8 - (c.fans.front ? xf - 8 - p.xGmax + 6 : 0);
      box(part.shroud, 3, p.floorY - 1.4, p.trayZ, sl * 0.52, 1.4, p.glassIn - p.trayZ - 3, inner);
      meshPlate(part.shroud, sl * 0.48, p.glassIn - p.trayZ - 3, perf(), 3 + sl * 0.76, p.floorY - 0.7, (p.trayZ + p.glassIn - 3) / 2, 'y');
      if (!LF.railM) box(part.shroud, 3, y0 + 1.6, p.glassIn - 5, sl, c.shroud, 1.4, inner); // si la franja de baix és de reixa, es veu la font
    }
    // Panell esquerre: vidre, o malla a l'A3
    const rl = LF.rail || 0,
      bd = LF.band || 0,
      gy = y0 + 2 + rl,
      gh = H - 4 - bd - gy,
      gw = LF.pano ? (nx ? L - nx : L) - 6 : xf - 2,
      op = LF.open || 0; // mm oberts sota la franja, entre les potes
    if (rl && LF.railM) {
      // Franja de baix foradada
      const [a, b] = (LF.railX || [0.02, 0.98]).map(v => v * xf);
      meshPlate(part.glass, b - a, rl - 12 - op, perf(LF.railM), (a + b) / 2, y0 + 6 + op + (rl - 12 - op) / 2, W - 1);
      if (op) box(part.glass, a, y0 - 2, W - 9, b - a, op + 2, 2, ink);
      [
        [a, y0 + op, b - a, 6],
        [2, y0 + rl - 6, xf - 2, 6],
        [2, y0, a - 2, rl],
        [b, y0, xf - b, rl]
      ].forEach(([x, y, dx, dy]) => dx > 0 && box(part.glass, x, y, W - 4, dx, dy, 4, steel));
    } else if (rl) box(part.glass, 2, y0, W - 4, (PL ? xn + 2 : xf) - 2, rl, 4, steel);
    if (bd) box(part.glass, 2, H - bd - (rnd ? 0 : 2), W - 4, (PL ? xn + 2 : xf) - 2, Math.max(2, bd - rnd), 4, LF.bandC ? mat(LF.bandC, { rough: 0.38, metal: 0.6 }) : LF.bandW ? mat(0xb0bdc9, { map: TEX.wood, rough: 0.6, metal: 0 }) : steel);
    if (LF.hinge) rbox(part.glass, 8, H - bd - 16, W - 1, xf - 22, 11, 7, 3, ink, 'x');
    if (LF.solid) {
      // Xapa amb una zona foradada
      const [a, b, d, e] = LF.zone.map((v, i) => (i < 2 ? v * L : y0 + v * (H - y0))),
        s = new T3.Shape(),
        sl = LF.slant ? 34 : 0,
        q = new T3.Path();
      s.moveTo(2, y0);
      s.lineTo(xf, y0);
      s.lineTo(xf, H);
      s.lineTo(2, H);
      s.closePath();
      q.moveTo(a + sl, d);
      q.lineTo(b, d);
      q.lineTo(b - sl, e);
      q.lineTo(a, e);
      q.closePath();
      s.holes.push(q);
      // La xapa es dibuixa mig transparent: si no, no es veuria res de dins
      const gh2 = steel.clone(),
        pf = perf();
      gh2.userData = { ...steel.userData };
      gh2.transparent = true;
      gh2.opacity = 0.48;
      gh2.depthWrite = false;
      pf.opacity = 0.7;
      put(part.glass, new T3.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), gh2, 0, 0, W - 2);
      meshPlate(part.glass, b - a, e - d, pf, (a + b) / 2, (d + e) / 2, W - 2.4);
      return Object.values(part);
    }
    if (c.leftMesh || LF.mesh || (c.openSides && !LF.railM) || p.fans.some(f => f.part === 'left')) {
      const m = perf(),
        fr = LF.mesh ? 9 : 0;
      m.opacity = LF.mesh ? 0.6 : 0.42;
      meshPlate(part.glass, xf - 4 - fr * 2, gh - fr * 2 + (rl ? 0 : 0), m, 3 + (xf - 4) / 2, gy + gh / 2, W - 2);
      if (fr)
        [
          [2, gy, xf - 2, fr],
          [2, gy + gh - fr, xf - 2, fr],
          [2, gy, fr, gh],
          [xf - fr, gy, fr, gh]
        ].forEach(([x, y, a, b]) => box(part.glass, x, y, W - 3, a, b, 2, steel));
      return Object.values(part);
    }
    glassPane(part.glass, 3, gy, W - 4, gw, gh, 4, st);
    if (LF.bd) {
      const D = { t: 0, b: 0, r: 0, f: 0, ...LF.bd };
      [
        [3, gy, gw, D.b],
        [3, gy + gh - D.t, gw, D.t],
        [3, gy, D.r, gh],
        [3 + gw - D.f, gy, D.f, gh]
      ].forEach(([x, y, dx, dy]) => dx > 0 && dy > 0 && box(part.glass, x, y, W - 0.3, dx, dy, 0.5, frame));
    }
    if (LF.cut) {
      // Peça llisa de baix amb la vora trencada, i la línia de llum que la ressegueix
      const X = u => 2 + u * (L - 4),
        Y = v => y0 + v * (H - y0),
        s = new T3.Shape();
      LF.cut.forEach(([u, v], i) => s[i ? 'lineTo' : 'moveTo'](X(u), Y(v)));
      s.closePath();
      put(part.glass, new T3.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false }), steel, 0, 0, W - 0.6);
      (LF.led || []).slice(1).forEach(([u, v], i) => {
        const [a, b] = [X(LF.led[i][0]), Y(LF.led[i][1])],
          dx = X(u) - a,
          dy = Y(v) - b,
          m = box(part.glass, 0, 0, 0, Math.hypot(dx, dy), 2, 1.4, ledMat());
        m.position.set(a + dx / 2, b + dy / 2, W + 0.4);
        m.rotation.z = Math.atan2(dy, dx);
      });
      if (LF.groove) {
        // Solcs en diagonal a la part del darrere
        const [gt, sl, max] = LF.groove,
          at = k => (k <= gt ? [0, k] : [(k - gt) / sl, gt]),
          en = k => [k / sl, 0];
        for (let k = 6; k < max; k += 14) {
          const q = new T3.Shape(),
            P4 = [at(k), at(k + 7), en(k + 7), en(k)];
          P4.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](4 + x, y0 + 3 + y));
          q.closePath();
          put(part.glass, new T3.ExtrudeGeometry(q, { depth: 1, bevelEnabled: false }), frame === ink ? ink : mat(0xb9bbbf, { rough: 0.7, metal: 0.1 }), 0, 0, W + 0.2);
        }
      }
    }
    if (LF.bord) {
      const b = LF.bord;
      [
        [3, gy, gw, b],
        [3, gy + gh - b, gw, b],
        [3, gy + b, b, gh - 2 * b],
        ...(LF.pano ? [] : [[3 + gw - b, gy + b, b, gh - 2 * b]])
      ].forEach(([x, y, dx, dy]) => box(part.glass, x, y, W - 0.3, dx, dy, 0.5, ink));
      if (LF.screws) [[3 + 9, gy + 9], [gw - 6, gy + 9], [3 + 9, gy + gh - 9], [gw - 6, gy + gh - 9]].forEach(([x, y]) => cyl(part.glass, x, y, W + 1, 4.5, 3, mat(0x9ea2a8, { rough: 0.3, metal: 0.9 }), 'z', 20));
    }
    return Object.values(part);
  }
  // El vidre són dues capes: una de tint i una que només suma reflexos, sense enfosquir el que hi ha darrere
  const glassPane = (g, x, y, z, dx, dy, dz, st) => {
    box(g, x, y, z, dx, dy, dz, glassMat(st)).userData.glass = true;
    if (st.skin === 'blueprint') return;
    const m = new T3.MeshPhysicalMaterial({
      color: 0,
      metalness: 0,
      roughness: 0.05,
      reflectivity: 0.42,
      transparent: true,
      depthWrite: false,
      blending: T3.CustomBlending,
      blendSrc: T3.OneFactor,
      blendDst: T3.OneFactor,
      blendSrcAlpha: T3.ZeroFactor,
      blendDstAlpha: T3.OneFactor
    });
    m.userData = { glass: true, env: 0.62 };
    const s = box(g, x - 0.1, y, z - 0.1, dx + 0.2, dy, dz + 0.2, m);
    s.userData.glass = true;
    s.userData.noExport = true;
    s.renderOrder = 3;
  };
  const glassMat = st => {
    const m = new T3.MeshPhysicalMaterial({
      color: lin(0xdfe9ec),
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.09,
      envMapIntensity: 1.2,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      depthWrite: false
    });
    m.userData.glass = true;
    return m;
  };

  function buildMobo(p, st, rgb) {
    const g = new T3.Group(),
      m = p.mb,
      z = p.pcbZ,
      light = new T3.Color(m.tint).getHSL({}).l > 0.5,
      bx = p.bx0,
      top = p.by1,
      w = p.mw,
      h = p.mh,
      itx = m.ff === 'ITX';
    const sink = mat(light ? 0xe8e9eb : 0x2b2d31, { rough: 0.38, metal: 0.75 }),
      sink2 = mat(light ? 0xcfd2d6 : 0x1b1c1f, { rough: 0.45, metal: 0.6 }),
      blk = mat(light ? 0xf0f0f0 : 0x121315, { rough: 0.5, metal: 0.1 }),
      gold = mat(0xc9a45c, { rough: 0.3, metal: 0.9 });
    box(g, bx, p.by0, z - 1.6, w, h, 1.6, mat(m.tint, { map: TEX.pcb, rough: 0.55, metal: 0.15 }));
    inst(
      g,
      gold,
      [
        [bx + 5, top - 9],
        [bx + w - 9, top - 9],
        [bx + 5, p.by0 + 5],
        [bx + w - 9, p.by0 + 5]
      ].map(([x, y]) => [x, y, z - 8, 4, 4, 8.4])
    );
    // Dissipadors de fases, blindatge d'I/O i sòcol
    rbox(g, bx - 1, top - 152, z, 34, 146, 42, 5, sink);
    rbox(g, bx + 33, top - 118, z, 17, 104, 26, 3, sink2);
    rbox(g, bx + 52, top - 27, z, 86, 21, 25, 3, sink2);
    inst(
      g,
      sink2,
      Array.from({ length: 9 }, (_, i) => [bx + 34, top - 114 + i * 11, z + 26, 15, 4, 5])
    );
    const sock = box(g, p.cpuX - 33, p.cpuY - 37, z, 66, 74, 4.5, mat(0xa9adb3, { rough: 0.3, metal: 0.9 }));
    if (!(st.off || []).includes('cpu')) {
      const ihs = box(g, p.cpuX - 20, p.cpuY - 20, z + 2, 40, 40, 5.2, mat(0xc6c9ce, { rough: 0.22, metal: 0.95 }));
      ihs.userData.item = sock.userData.item = 'cpu';
      const nm = decal(g, p.cpu.name.replace(/^(AMD|Intel) /, ''), 36, 6, p.cpuX, p.cpuY, z + 7.5, null, '#2b2d31');
      nm.userData.item = 'cpu';
    }
    if (rgb) box(g, bx + 2, top - 90, z + 42.2, 26, 2.4, 0.8, mat(0xffffff, { glow: rgb, glowI: 1.6 }));
    decal(g, m.btf ? 'BTF' : m.socket, 44, 7, bx + 16, top - 52, z + 42.6, [0, 0, Math.PI / 2], light ? '#33363b' : '#c9ccd2');
    // Ranures de memòria
    inst(
      g,
      blk,
      p.ramX.map(x => [x - 0.2, top - 150, z, 7.6, 143, 8])
    );
    inst(
      g,
      mat(light ? 0xd0d3d8 : 0x55585e),
      p.ramX.flatMap(x => [
        [x, top - 11, z, 7.2, 5, 13],
        [x, top - 151, z, 7.2, 4, 9]
      ])
    );
    // PCIe, M.2 i xipset
    // Ranures PCIe: les llargues i les curtes que diu la fitxa, a les posicions estàndard
    const [nl, nc] = m.io && m.io.q ? m.io.q : m.ff === 'ATX' ? [3, 0] : m.ff === 'mATX' ? [2, 0] : [1, 0],
      rows = m.ff === 'ATX' ? 6 : m.ff === 'mATX' ? 3 : 1,
      place = { 0: 'l' },
      spot = { ATX: { l: [3, 5, 4, 2], c: [1, 2, 4, 5, 3] }, mATX: { l: [3, 2, 1], c: [2, 1, 3] }, ITX: { l: [], c: [] } }[m.ff];
    [['l', nl - 1], ['c', nc]].forEach(([k, q]) => spot[k].forEach(i => q > 0 && i < rows + 1 && !place[i] && ((place[i] = k), q--)));
    Object.entries(place).forEach(([d, k]) => {
      const y = p.slotY - d * 20.32,
        len = k === 'l' ? 90 : 25;
      if (y - 6 > p.by0) {
        box(g, bx + 46, y - 4, z, len, 7.5, 11, +d ? blk : mat(0x9a9ea5, { rough: 0.3, metal: 0.85 }));
        box(g, bx + 50, y - 1, z + 9, len - 8, 1.6, 2.4, mat(0x050506));
      }
    });
    if (!itx) {
      const yy = m.ff === 'ATX' ? top - 170 : top - 154;
      rbox(g, bx + 44, Math.max(yy, p.slotY + 7), z, 100, Math.max(8, Math.min(22, top - 150 - p.slotY - 8)), 9, 2, sink);
      rbox(g, bx + 44, p.slotY - 50, z, 112, 40, 9, 3, sink);
      if (p.slotY - 98 > p.by0) rbox(g, bx + 44, p.slotY - 95, z, 112, 28, 9, 3, sink);
      rbox(g, bx + 164, p.by0 + 26, z, 68, 74, 13, 5, sink);
      decal(g, m.socket === 'AM5' ? 'AMD AM5' : 'INTEL', 48, 7.5, bx + 198, p.by0 + 62, z + 13.4, null, light ? '#33363b' : '#aeb2b9');
      if (rgb) box(g, bx + 172, p.by0 + 34, z + 13.2, 52, 2, 0.8, mat(0xffffff, { glow: rgb, glowI: 1.5 }));
    } else rbox(g, bx + 44, top - 146, z, 92, 24, 16, 3, sink);
    // Condensadors, connectors i capçals
    const cap = mat(0x34373c, { rough: 0.35, metal: 0.6 });
    for (let i = 0; i < (itx ? 5 : 9); i++) cyl(g, bx + 60 + i * 8.6, top - 124 - (i % 2) * 3, z + 4.5, 3, 9, cap, 'z', 12);
    const zc = m.btf ? z - 14 : z;
    box(g, bx + w - 12, top - (itx ? 86 : 104), zc, 10, 52, 12, blk);
    // Corrent del processador: un connector de 8 pins per cada un que diu la fitxa, i mig si n'hi ha un de 4
    const eps = (m.io && m.io.e) || (itx ? 1 : 2);
    for (let i = 0; i < Math.ceil(eps); i++) box(g, bx + 18 + i * 20, top - 13, zc, i < Math.floor(eps) ? 18 : 9.4, 9, 12, blk);
    inst(
      g,
      blk,
      Array.from({ length: itx ? 3 : 8 }, (_, i) => [bx + 40 + i * 24, p.by0 + 4, z, 16, 5, 8])
    );
    if (!itx)
      inst(
        g,
        blk,
        Array.from({ length: Math.max(1, Math.min(4, Math.ceil((m.sata || 0) / 2))) }, (_, i) => [bx + w - 14, p.by0 + 88 + i * 17, z, 13, 14, 9])
      );
    // Ports del darrere, els que té aquest model i amb la mida real. Vistos des de darrere amb la caixa dreta, els USB van de costat
    const met = mat(0xb7bbc1, { rough: 0.3, metal: 0.9 }),
      port = mat(0x08090a, { rough: 0.6 }),
      tongue = { u: 0x1d1e21, b: 0x2f6df0, r: /ASUS/i.test(m.name) ? 0x17a398 : /ASRock/i.test(m.name) ? 0x39a7d8 : 0xd23b3b },
      io = z + 1, // tapa d'I/O amb els connectors
      cols = rearCols(rearOf(m).n),
      sumW = cols.reduce((a, c) => a + c[0], 0),
      gapY = Math.max(0, Math.min(7, (152 - sumW) / Math.max(1, cols.length - 1))),
      kY = Math.min(1, 152 / (sumW + gapY * (cols.length - 1)));
    box(g, 2.2, top - 163, io, 1.2, 157, 43, sink2);
    const sh = (cy, dz, h, w2, m2, inset = 1) => {
      box(g, 0.2, cy - h / 2, io + dz - w2 / 2, 2.6, h, w2, met);
      box(g, -0.1, cy - h / 2 + inset, io + dz - w2 / 2 + inset, 0.6, h - 2 * inset, w2 - 2 * inset, m2 || port);
    };
    let yy0 = top - 9;
    cols.forEach(([cw, list]) => {
      const cy = yy0 - (cw * kY) / 2;
      yy0 -= cw * kY + gapY * kY;
      list.forEach(([s, dz]) => {
        const k = s[0];
        if ('ubr'.includes(k)) {
          sh(cy, dz, 14, 6.6);
          box(g, -0.3, cy - 5.4, io + dz + 0.1, 0.6, 10.8, 1.9, mat(tongue[k], { rough: 0.5 }));
        } else if (k === 'c' || k === 't') {
          sh(cy, dz, 9.6, 3.9, null, 0.6);
          if (k === 't') box(g, -0.1, cy - 1.4, io + dz + 3, 0.5, 2.8, 2.8, mat(0xe8eaed, { rough: 0.5 }));
        } else if (k === 'h') sh(cy, dz, 15.2, 6);
        else if (k === 'd') {
          sh(cy, dz, 16.6, 6.2);
          box(g, -0.3, cy + 5.6, io + dz - 2.1, 0.7, 2, 2, met);
        } else if (k === 'l') {
          sh(cy, dz, 16, 14);
          [-5.4, 5.4].forEach((q, i) => box(g, -0.3, cy + q - 1.2, io + dz + 4.2, 0.6, 2.4, 1.8, mat(i ? 0x3fbf5a : 0xe7a53a, { rough: 0.4 })));
        } else if (k === 'g' || k === 'v') {
          sh(cy, dz, k === 'g' ? 30 : 36, 12, mat(k === 'g' ? 0x2456b5 : 0xeeeeea, { rough: 0.5 }), 1.6);
        } else if (k === 'p') {
          cyl(g, 1, cy, io + dz, 7, 3.6, met, 'x', 24);
          cyl(g, 0.4, cy, io + dz, 5.8, 3.6, mat(0x6b4fa0, { rough: 0.5 }), 'x', 24);
          cyl(g, 0.2, cy, io + dz, 4, 3.7, port, 'x', 20);
        } else if (k === 'a') {
          cyl(g, -3, cy, io + dz, 3.2, 9, mat(0xc9a45c, { rough: 0.3, metal: 0.9 }), 'x', 14);
          cyl(g, 0.6, cy, io + dz, 4.8, 2.4, mat(0xc9a45c, { rough: 0.3, metal: 0.9 }), 'x', 6);
        } else if (k === 'j') {
          cyl(g, 0.6, cy, io + dz, 4.4, 3, mat([0x7fc48d, 0x6fa3d8, 0xd58aa5, 0xd9822b, 0x1f2023, 0x8b8f96][+s[1]] || 0x1f2023, { rough: 0.4 }), 'x', 20);
          cyl(g, 0.2, cy, io + dz, 2, 3, port, 'x', 14);
        } else if (k === 'o') sh(cy, dz, 9, 9, mat(0x2a2b2e, { rough: 0.6 }));
        else if (k === 'k') {
          box(g, 0.2, cy - 3.4, io + dz - 3.4, 2.4, 6.8, 6.8, met);
          cyl(g, 0, cy, io + dz, 2.1, 2.2, mat(0x202124, { rough: 0.5 }), 'x', 14);
        }
      });
    });
    return g;
  }
  function buildStorage(p, st) {
    const g = new T3.Group();
    p.drives.forEach(d => {
      const b = d.box,
        x = d.x;
      if (!b || (d.i < 0 && (st.off || []).includes('storage'))) return;
      const dx = b.x1 - b.x0,
        dy = b.y1 - b.y0,
        dz = b.z1 - b.z0,
        cx = (b.x0 + b.x1) / 2,
        cy = (b.y0 + b.y1) / 2,
        cz = (b.z0 + b.z1) / 2,
        cap = tbText(x.tb);
      if (d.kind === 'nvme') {
        box(g, b.x0, b.y0, b.z0, dx, dy, dz, mat(x.gen === 5 ? 0x34373d : 0x17181a, { rough: 0.4, metal: 0.5 }));
        decal(g, `${cap} · Gen${x.gen}`, 66, 11, cx, cy, b.back ? b.z0 - 0.4 : b.z1 + 0.3, b.back ? [0, Math.PI, 0] : null);
        return;
      }
      const hdd = d.kind === 'hdd',
        body = hdd ? mat(0xa7abb1, { rough: 0.35, metal: 0.85 }) : mat(0x1c1e22, { rough: 0.35, metal: 0.6 }),
        thin = [dx, dy, dz].indexOf(Math.min(dx, dy, dz)),
        ink = hdd ? '#1b1c1f' : '#e8e9eb';
      rbox(g, b.x0, b.y0, b.z0, dx, dy, dz, hdd ? 3 : 2, body, 'xyz'[thin]);
      const txt = `${hdd ? 'HDD' : 'SSD'} ${cap}`;
      // Etiqueta a les dues cares grans
      if (thin === 2)
        [
          [b.z1 + 0.4, 0],
          [b.z0 - 0.4, Math.PI]
        ].forEach(([z, r]) => decal(g, txt, dx * 0.78, dx * 0.16, cx, cy, z, [0, r, 0], ink));
      else if (thin === 1) decal(g, txt, dx * 0.7, 14, cx, b.y1 + 0.4, cz, [-Math.PI / 2, 0, 0], ink);
      else decal(g, txt, dz * 0.8, 14, b.x0 - 0.4, cy, cz, [0, -Math.PI / 2, 0], ink);
    });
    return g;
  }
  function buildRam(p, st, rgb) {
    const g = new T3.Group(),
      r = p.r,
      body = mat(r.tint, { rough: 0.34, metal: 0.8 }),
      on = r.rgb && (rgb || 0xf4f6ff);
    p.ramBoxes.forEach(b => {
      const h = r.H;
      box(g, b.x0 + 3.2, b.y0, b.z0, 1.2, 133, h - 3, mat(0x101112));
      rbox(g, b.x0 + 0.3, b.y0 + 1, b.z0 + 5, 6.9, 131, h - 5 - (on ? 6 : 0), 1.5, body);
      if (on) rbox(g, b.x0 + 1, b.y0 + 3, b.z0 + h - 6, 5.5, 127, 6, 1.5, mat(0xffffff, { rough: 0.4, metal: 0, glow: on, glowI: rgb ? 1.5 : 0.5 }));
      else
        inst(
          g,
          body,
          [0, 1, 2, 3, 4, 5].map(i => [b.x0 + 0.6, b.y0 + 6 + i * 21, b.z0 + h - 0.5, 6.3, 15, 1.6])
        );
      decal(g, `DDR${r.ddr}`, 34, 6, b.x1 - 0.05, b.y0 + 66, b.z0 + 5 + (h - 5) * 0.45, [Math.PI / 2, Math.PI / 2, 0]);
    });
    return g;
  }
  function buildCooler(p, st, rgb) {
    const g = new T3.Group(),
      co = p.co,
      X = p.cpuX,
      Y = p.cpuY,
      alu = mat(0xc9ccd1, { rough: 0.32, metal: 0.92 }),
      cop = mat(co.fan === 0x7a5a45 ? 0xd8dadd : 0xb87552, { rough: 0.25, metal: 0.95 }),
      blk = mat(0x1a1b1e, { rough: 0.4, metal: 0.6 });
    if (co.type === 'tower') {
      const f = p.fins,
        h = co.H,
        zTop = p.ihsZ + h,
        two = co.towers === 2,
        tw = two ? (co.L - 50) / 2 : co.L - 50;
      box(g, X - 24, Y - 22, p.ihsZ, 48, 44, 12, cop);
      rbox(g, X - 34, Y - 10, p.ihsZ + 10, 68, 20, 6, 3, blk);
      const fx = two ? [f.x0, f.x0 + tw + 25] : [f.x0 + 25],
        cz0 = f.z0 + (two ? 6 : 0);
      fx.forEach(x => {
        inst(
          g,
          alu,
          Array.from({ length: Math.floor((zTop - 4 - cz0) / 2.6) }, (_, i) => [x, f.y0 + 2, cz0 + i * 2.6, tw, co.W - 4, 0.7])
        );
        rbox(g, x - 0.5, f.y0 + 1, zTop - 4, tw + 1, co.W - 2, 4, 3, co.fan === 0x7a5a45 ? alu : blk);
        for (let k = 0; k < 5; k++) {
          const y = Y + (k - 2) * (co.W * 0.17),
            xx = x + tw / 2 + (k % 2 ? 8 : -8);
          tube(
            g,
            [
              [X + (k - 2) * 5, Y + (k - 2) * 7, p.ihsZ + 6],
              [X + (xx - X) * 0.55, Y + (y - Y) * 0.7, p.ihsZ + 9],
              [xx, y, cz0 - 1],
              [xx, y, zTop + 1.4]
            ],
            3,
            cop,
            26,
            8
          );
        }
      });
      const fanS = Math.min(co.W - 2, 140) > 130 ? 138 : 120,
        zc = Math.max(zTop - fanS / 2 - 4, f.z0 + fanS / 2);
      const add = (x, dz) => {
        const u = orient(fanUnit(fanS, 25, co.fan, rgb && co.fan !== 0x7a5a45 ? rgb : 0), [-1, 0, 0]);
        u.position.set(x + 12.5, Y, zc + dz);
        g.add(u);
      };
      if (two) {
        add(f.x0 + tw, 0);
        add(f.x0 + 2 * tw + 25, p.raise);
      } else {
        add(f.x0, 0);
        add(f.x1 - 25, p.raise);
      }
    } else if (co.type === 'low') {
      const f = p.fins,
        fth = 15,
        zf = p.ihsZ + co.H - fth,
        S = Math.min(co.L, 120) - 2;
      box(g, X - 22, Y - 20, p.ihsZ, 44, 40, 9, cop);
      inst(
        g,
        alu,
        Array.from({ length: Math.floor((co.W - 6) / 2.4) }, (_, i) => [f.x0 + 2, f.y0 + 3 + i * 2.4, f.z0, co.L - 4, 0.6, zf - f.z0])
      );
      for (let k = 0; k < 4; k++) {
        const y = Y + (k - 1.5) * 14;
        tube(
          g,
          [
            [X + 10, y * 0.6 + Y * 0.4, p.ihsZ + 5],
            [f.x0 - 2, y, p.ihsZ + 9],
            [f.x0 + 1, y, f.z0 + 5],
            [f.x1 - 8, y, f.z0 + 6]
          ],
          3,
          cop,
          30,
          8
        );
      }
      const u = orient(fanUnit(S, fth, co.fan, 0), [0, 0, -1]);
      u.position.set(X, Y, zf + fth / 2);
      g.add(u);
    } else {
      const b = p.rad,
        pump = p.pump,
        top = b.mount === 'top',
        front = b.mount === 'front',
        vert = !top && b.y1 - b.y0 > b.x1 - b.x0;
      cyl(g, X, Y, p.ihsZ + 5, 30, 10, cop);
      cyl(g, X, Y, p.ihsZ + 10 + (co.H - 10) / 2, 35, co.H - 10, blk, 'z', 48);
      cyl(g, X, Y, p.ihsZ + co.H - 2, 31, 4.6, mat(0x050607, { rough: 0.08, metal: 0.2 }), 'z', 48);
      const ring = put(
        g,
        cached('pring', () => new T3.TorusGeometry(32.6, 1.3, 10, 64)),
        mat(0xffffff, { glow: rgb || 0xf4f6ff, glowI: rgb ? 1.8 : 0.5 }),
        X,
        Y,
        p.ihsZ + co.H + 0.2
      );
      decal(g, `${hooks.temp ? hooks.temp() : 58}°`, 50, 24, X, Y, p.ihsZ + co.H + 0.9);
      // Radiador: eix llarg (u), eix curt (v), gruix (n)
      const Lr = co.L,
        Wr = co.W,
        tr = co.T - 25,
        rg = new T3.Group(),
        n = co.size === 360 ? 3 : 2,
        FS = co.size === 280 ? 138 : 120;
      box(rg, -Lr / 2, -Wr / 2, -tr / 2, 16, Wr, tr, blk);
      box(rg, Lr / 2 - 20, -Wr / 2, -tr / 2, 20, Wr, tr, blk);
      box(rg, -Lr / 2, -Wr / 2, -tr / 2, Lr, 4, tr, blk);
      box(rg, -Lr / 2, Wr / 2 - 4, -tr / 2, Lr, 4, tr, blk);
      inst(
        rg,
        mat(0x2c2e32, { rough: 0.4, metal: 0.7 }),
        Array.from({ length: Math.floor((Lr - 38) / 3) }, (_, i) => [-Lr / 2 + 17 + i * 3, -Wr / 2 + 4, -tr / 2 + 1, 0.7, Wr - 8, tr - 2])
      );
      inst(
        rg,
        blk,
        Array.from({ length: 10 }, (_, i) => [-Lr / 2 + 16, -Wr / 2 + 6 + (i * (Wr - 12)) / 9.6, -tr / 2 + 0.5, Lr - 36, 2, tr - 1])
      );
      const flip = b.mount !== 'front' ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const u = fanUnit(FS, 25, co.fan, rgb);
        u.position.set((i - (n - 1) / 2) * FS - 2, 0, -flip * (tr / 2 + 12.5));
        if (b.mount === 'front') u.rotation.y = Math.PI;
        rg.add(u);
      }
      const cx = (b.x0 + b.x1) / 2,
        cy = (b.y0 + b.y1) / 2,
        cz = (b.z0 + b.z1) / 2;
      rg.position.set(cx, cy, cz);
      if (top) {
        rg.rotation.x = -Math.PI / 2;
        rg.position.y += 12.5;
      } else if (front) {
        rg.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, 1), V(1, 0, 0)));
        rg.position.x -= 12.5;
      } else if (vert) {
        rg.rotation.z = Math.PI / 2;
        rg.position.z -= 12.5;
      } else {
        rg.position.z += 12.5;
      }
      g.add(rg);
      rg.updateMatrix();
      const tub = mat(0x141517, { rough: 0.85, metal: 0 });
      [-1, 1].forEach(k => {
        const a = V(-Lr / 2 + 6, k * 18, -flip * (tr / 2)).applyMatrix4(rg.matrix),
          nrm = V(0, 0, -flip * 1).applyQuaternion(rg.quaternion),
          st0 = V(X + (front || b.mount === 'side' ? 26 : -8 + k * 12), Y + (front || b.mount === 'side' ? k * 12 : 30), p.ihsZ + co.H * 0.55),
          dir = front || b.mount === 'side' ? V(40, 0, 6) : V(-6, 26, 10);
        const mid = a.clone().addScaledVector(nrm, 46);
        tube(
          g,
          [
            st0,
            st0.clone().add(dir),
            st0
              .clone()
              .add(dir)
              .lerp(mid, 0.5)
              .add(V(0, 0, 14)),
            mid,
            a.clone().addScaledVector(nrm, 12),
            a
          ],
          5.6,
          tub,
          48,
          10
        );
        cyl(g, ...a.clone().addScaledVector(nrm, 5).toArray(), 7.4, 10, blk, Math.abs(nrm.y) > 0.5 ? 'y' : Math.abs(nrm.x) > 0.5 ? 'x' : 'z', 18);
      });
    }
    return g;
  }
  function buildGpu(p, st, rgb) {
    // Es modela plana i, si la caixa porta riser, després es posa dreta
    const rz = p.c.riser,
      K = p.card,
      g = new T3.Group(),
      G = p.g,
      b = rz ? { x0: K.x0, x1: K.x1, y0: 0, y1: G.H, z0: 0, z1: G.W } : K,
      L = G.L,
      H = G.H,
      W = G.W,
      fe = /Founders/.test(G.name),
      amd = /^RX/.test(G.short),
      arc = /^Arc/.test(G.short),
      lt = !!G.light;
    const body = mat(lt ? 0xd6d8db : fe ? 0x3b3e43 : amd ? 0x1e1f22 : 0x26282c, { rough: fe ? 0.42 : lt ? 0.6 : 0.88, metal: fe ? 0.85 : 0.03, env: fe ? 1 : 0.4 }),
      trim = mat(fe || lt ? 0xb9bdc3 : amd ? 0xb4252c : arc ? 0x2f7fd6 : 0x6f747b, { rough: 0.3, metal: 0.85 }),
      alu = mat(0xbfc3c9, { rough: 0.35, metal: 0.9 }),
      dark = mat(0x111214, { rough: 0.5, metal: 0.3 });
    const S = Math.min(W - 16, L / G.fans - 9),
      fanT = Math.min(16, H * 0.38);
    box(g, b.x0 - 1.5, b.y1 - H - 0 + (H > 44 ? H - 44 : 0) - 0, b.z0 - 14, 1.4, Math.min(H, 44), 122, mat(0xb9bcc1, { rough: 0.3, metal: 0.95 }));
    // Sortides de vídeo de la fitxa: HDMI amb les dues puntes de baix trencades, DisplayPort amb una
    const [nh, nd] = (G.io && G.io.v) || [1, 3],
      outs = [...Array(nd).fill('d'), ...Array(nh).fill('h')].slice(0, 5),
      step = Math.min(25, 106 / outs.length),
      // Van centrades a la ranura de la caixa per on surten
      oy = rz ? b.y1 - 15 : (p.slotY - 14.6 + Math.min(p.slotY - 0.6, p.by1 - 166)) / 2,
      oz = rz ? b.z0 - 2 : p.pcbZ + 8;
    outs.forEach((k, i) => {
      const sh = (w, h, c1, c2) => {
          const s = new T3.Shape();
          s.moveTo(-w / 2, h / 2);
          s.lineTo(w / 2, h / 2);
          s.lineTo(w / 2, -h / 2 + c2);
          s.lineTo(w / 2 - c2, -h / 2);
          s.lineTo(-w / 2 + c1, -h / 2);
          s.lineTo(-w / 2, -h / 2 + c1);
          s.closePath();
          return s;
        },
        at = (s, d, m, x) => {
          const q = new T3.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
          q.rotateY(-Math.PI / 2);
          put(g, q, m, x, oy, oz + step / 2 + i * step);
        };
      at(sh(17.5, 7, k === 'h' ? 2 : 0.4, 2), 1.4, mat(0xd8dade, { rough: 0.25, metal: 0.9 }), b.x0 - 1.4);
      at(sh(15.4, 5, k === 'h' ? 1.7 : 0.2, 1.7), 1.5, mat(0x050607, { rough: 0.6 }), b.x0 - 1.5);
      at(sh(11.5, 1.3, 0, 0), 1.6, mat(k === 'h' ? 0x2b2d31 : 0x3a3c41, { rough: 0.5, metal: 0.2 }), b.x0 - 1.6);
    });
    if (H > 34) inst(g, dark, Array.from({ length: 15 }, (_, i) => [b.x0 - 1.9, (rz ? oy - 26.5 : p.slotY - 34.2), oz + i * 7.2, 1, 12.6, 4.2])); // reixa de la segona ranura
    rbox(g, b.x0 + 6, b.y1 - 2.4, b.z0, L - 7, 2.4, W, 6, body, 'y'); // placa posterior
    if (L > 200) {
      const gx = b.x0 + L * 0.75,
        gw = L * 0.21,
        n = Math.floor(gw / 6);
      box(g, gx, b.y1 - 0.1, b.z0 + 12, gw, 0.5, W - 24, dark);
      inst(
        g,
        body,
        Array.from({ length: n }, (_, i) => [gx + (i * gw) / n + 3.4, b.y1, b.z0 + 12, 1.7, 0.9, W - 24])
      );
    } // sortida d'aire a la placa
    [
      [14, 10],
      [14, W - 14],
      [L - 16, 10],
      [L - 16, W - 14]
    ].forEach(([x, z]) => cyl(g, b.x0 + x, b.y1 + 0.2, b.z0 + z, 2.6, 0.8, trim, 'y', 14));
    decal(g, G.short, Math.min(L * 0.36, 110), Math.min(22, W * 0.17), b.x0 + L * 0.42, b.y1 + 0.6, b.z0 + W * 0.6, [-Math.PI / 2, 0, 0], lt ? '#4a4d52' : '#8d9299');
    box(g, b.x0 + 8, b.y1 - 6.2, b.z0 + 3, L * (fe ? 0.55 : 0.74), 1.6, W - 10, mat(0x0c0d0f, { rough: 0.6 }));
    box(g, b.x0 + 46, b.y1 - 6, b.z0 - 9, 88, 1.5, 12, mat(0xc9a45c, { rough: 0.3, metal: 0.9 }));
    inst(
      g,
      alu,
      Array.from({ length: Math.floor((L - 22) / 3) }, (_, i) => [b.x0 + 12 + i * 3, b.y0 + fanT, b.z0 + 5, 0.7, H - fanT - 7, W - 10])
    );
    for (let k = 0; k < 4; k++)
      tube(
        g,
        [
          [b.x0 + 24, b.y1 - 12, b.z0 + 22 + k * 24],
          [b.x0 + L / 2, b.y1 - 12 - (k % 2) * 3, b.z0 + 22 + k * 24],
          [b.x1 - 14, b.y1 - 12, b.z0 + 22 + k * 24]
        ],
        3,
        mat(0xb87552, { rough: 0.25, metal: 0.95 }),
        8,
        8
      );
    // Carcassa amb els forats dels ventiladors (mirant avall)
    const sh = roundRect(new T3.Shape(), 0, 0, L - 7, W, fe ? 8 : 11),
      cx = [];
    for (let i = 0; i < G.fans; i++) {
      const x = ((L - 7) * (i + 0.5)) / G.fans;
      cx.push(x);
      const q = new T3.Path();
      q.absarc(x, W / 2, S / 2 + 1.5, 0, Math.PI * 2, true);
      sh.holes.push(q);
    }
    const sg = new T3.ExtrudeGeometry(sh, { depth: fanT, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 2, curveSegments: 26 });
    sg.rotateX(Math.PI / 2); // (x,y)→(x,·,z), gruix cap avall
    put(g, sg, body, b.x0 + 6, b.y0 + fanT, b.z0);
    cx.forEach((x, i) => {
      const r = new T3.Group();
      put(r, bladeGeometry(R(S / 2 - 1)), mat(0x1b1c1f, { rough: 0.4, metal: 0.1, double: true })).scale.z = 0.62;
      cyl(r, 0, 0, 0, S * 0.2, fanT * 0.8, dark);
      cyl(r, 0, 0, fanT * 0.42, S * 0.15, 0.8, trim);
      r.rotation.x = Math.PI / 2;
      const h = new T3.Group();
      h.position.set(b.x0 + 6 + x, b.y0 + fanT / 2, b.z0 + W / 2);
      h.add(r);
      g.add(h);
      rotors.push(r);
    });
    // Cantell visible des del vidre
    const eH = H - fanT - 3;
    rbox(g, b.x0 + 6, b.y0 + fanT + 0.5, b.z1 - 5, L * 0.6, eH, 5, 2, body);
    rbox(g, b.x0 + 6 + L * 0.74, b.y0 + fanT + 0.5, b.z1 - 5, L * 0.26 - 7, eH, 5, 2, body);
    box(g, b.x0 + 10, b.y0 + fanT - 1.2, b.z1 - 1.4, L - 16, 1.8, 2, trim);
    decal(g, G.short, Math.min(L * 0.44, 128), Math.min(20, eH * 0.62), b.x0 + 6 + L * 0.3, b.y0 + fanT + eH / 2, b.z1 + 0.7, null, lt ? '#2b2d31' : '#f2f2ef');
    if (rgb) box(g, b.x0 + 12, b.y1 - 3.6, b.z1 - 1, L - 20, 2, 1.6, mat(0xffffff, { glow: rgb, glowI: 1.8 }));
    box(g, p.plug[0] - 11, b.y1 - 15, b.z1 - 12, 22, 9, 9, mat(0x060607, { rough: 0.6 }));
    if (!rz) return g;
    const back = rz.face === 'back',
      w = new T3.Group();
    g.rotation.x = back ? Math.PI / 2 : -Math.PI / 2;
    g.position.set(0, back ? K.y1 : K.y0, back ? K.z0 : K.z1);
    w.add(g);
    // Cable riser: de la ranura de la placa al cantell de la targeta
    const rib = mat(0x15161a, { rough: 0.75, metal: 0.05 }),
      x = p.bx0 + 46,
      ys = p.slotY - 6,
      ze = back ? K.z1 - 14 : K.z0 + 4,
      ye = back ? K.y1 + 2 : K.y0 - 4,
      zs = back ? p.trayZ - 2 : p.pcbZ + 11;
    if (back) {
      box(w, x, ys - 4, zs, 86, 3, p.pcbZ + 14 - zs, rib);
      box(w, x, ys - 4, zs, 86, ye - ys + 5, 1.2, rib);
      box(w, x, ye, ze, 86, 1.4, zs - ze + 1, rib);
    } else {
      box(w, x, Math.min(ys, ye), zs, 86, Math.abs(ys - ye) + 2, 1.4, rib);
      box(w, x, ye, Math.min(zs, ze), 86, 1.4, Math.abs(ze - zs) + 12, rib);
    }
    return w;
  }
  function buildSag(p) {
    if (p.c.riser) return null;
    const g = new T3.Group(),
      b = p.card,
      x = b.x1 - 34,
      y = p.floorY,
      z = b.z1 - 34,
      h = b.y0 - y;
    if (h < 12) return null;
    const m = mat(0x2a2c30, { rough: 0.35, metal: 0.8 });
    cyl(g, x, y + 2.5, z, 15, 5, m, 'y');
    cyl(g, x, y + h / 2, z, 4.4, h - 4, m, 'y');
    cyl(g, x, y + h * 0.35, z, 6.2, h * 0.6, mat(0x55585e, { rough: 0.3, metal: 0.85 }), 'y');
    cyl(g, x, y + h - 2, z, 10, 3.6, mat(0x101112, { rough: 0.95, metal: 0 }), 'y');
    return g;
  }
  // Eixos locals: X = cap als cables · Y = cara del ventilador · Z = amplada
  function buildPsu(p) {
    const g = new T3.Group(),
      b = p.unit,
      L = p.ps.L,
      [w, h] = PSU_DIM[p.ps.fmt],
      out = V(...b.out),
      face = V(...b.face),
      o = new T3.Group();
    o.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(out, face, out.clone().cross(face)));
    o.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    g.add(o);
    const blk = mat(0x1d1e21, { rough: 0.62, metal: 0.45 }),
      wire = mat(0x5a5e64, { rough: 0.35, metal: 0.8 }),
      conn = mat(0x0b0c0d, { rough: 0.6 });
    rbox(o, -L / 2, -h / 2, -w / 2, L, h, w, 3, blk, 'x');
    // Ventilador darrere la reixa: gira i mostra per on entra l'aire
    const S = Math.min(L - 14, w - 12, p.ps.fmt === 'ATX' ? 135 : 92) / 2,
      fx = -L / 2 + 6 + S,
      gg = new T3.Group();
    gg.rotation.x = -Math.PI / 2;
    gg.position.set(fx, h / 2, 0);
    o.add(gg);
    cyl(gg, 0, 0, 0.1, S, 0.5, mat(0x08090a, { rough: 0.8 }), 'z', 48);
    const rot = new T3.Group();
    put(rot, bladeGeometry(R(S - 3)), mat(0x3b3e43, { rough: 0.5, metal: 0.1, double: true })).scale.z = 0.06;
    cyl(rot, 0, 0, 0.7, S * 0.24, 1, blk);
    rot.position.z = 0.9;
    gg.add(rot);
    rotors.push(rot);
    for (let r = S; r > 10; r -= 8) put(gg, new T3.TorusGeometry(r, 0.7, 6, 44), wire, 0, 0, 2.2);
    for (let k = 0; k < 2; k++) {
      const s = box(gg, 0, 0, 0, S * 2, 1.4, 1, wire);
      s.position.set(0, 0, 2.2);
      s.rotation.z = (k * Math.PI) / 2 + 0.78;
    }
    // Cara dels cables i cara de l'endoll
    inst(
      o,
      conn,
      Array.from({ length: 8 }, (_, k) => [
        L / 2 - 1.5,
        -h / 2 + h * (0.18 + Math.floor(k / 4) * 0.36),
        -w / 2 + 9 + ((k % 4) * (w - 18)) / 4,
        3,
        h * 0.24,
        (w - 18) / 4 - 5
      ])
    );
    const hon = put(o, new T3.PlaneGeometry(w - 34, h - 14), mat(0x9a9da3, { rough: 0.4, metal: 0.6, alphaMap: TEX.mesh, double: true }), -L / 2 - 0.4, 0, 12);
    hon.rotation.y = -Math.PI / 2;
    const uv = hon.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (w - 34)) / 9, (uv.getY(i) * (h - 14)) / 9);
    hon.userData.plate = true;
    box(o, -L / 2 - 2, -12, -w / 2 + 4, 3, 22, 26, conn);
    box(o, -L / 2 - 2.4, 14, -w / 2 + 8, 3, 9, 16, conn);
    // Etiqueta a la cara que es veu des del vidre, si no hi ha el ventilador
    const c = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
    if (b.face[2] !== 1 && !p.pos.cross) decal(g, `${p.ps.watt} W`, Math.min((b.x1 - b.x0) * 0.7, 96), 15, c[0], c[1], b.z1 + 0.5);
    // Marc de fixació de les posicions penjades
    if (b.out[1] < 0) {
      const st = mat(0x8e9298, { rough: 0.35, metal: 0.85 }),
        y = b.y1;
      box(g, b.x0 - 6, y, b.z0 - 2, b.x1 - b.x0 + 12, 1.6, 9, st);
      box(g, b.x0 - 6, y, b.z1 - 7, b.x1 - b.x0 + 12, 1.6, 9, st);
      if (p.pos.wall === 'side') {
        box(g, b.x0 - 7, y - 60, b.z0 - 1, 1.6, 61, 22, st);
        box(g, b.x1 + 5.4, y - 60, b.z0 - 1, 1.6, 61, 22, st);
      } else {
        box(g, b.x1 - 20, y - 60, b.z0 - 3, 22, 61, 1.6, st);
        box(g, b.x1 - 20, y - 60, b.z1 + 1.4, 22, 61, 1.6, st);
      }
    }
    return g;
  }
  function buildFans(p, st, rgb) {
    const g = new T3.Group();
    p.fans.forEach((b, i) => {
      const m = b.m,
        u = orient(fanUnit(b.S, m.th, m.color, m.rgb || rgb ? rgb || (m.rgb ? 0xf4f6ff : 0) : 0), b.axis);
      u.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
      u.userData.out = b.part;
      u.userData.item = `fan:${i}`;
      g.add(u);
    });
    return g;
  }
  function buildCables(p, st) {
    const g = new T3.Group(),
      pal = (CABLE_PALETTES[st.cablePalette] || CABLE_PALETTES.default).c,
      mats = pal.map(c => mat(c, { rough: 0.78, metal: 0 }));
    const plug = mat(0x0b0c0d, { rough: 0.5 });
    const bundle = (pts, n, r, spread, w0, w1) => {
      for (let i = 0; i < n; i++) {
        const t = n > 1 ? i / (n - 1) - 0.5 : 0;
        tube(
          g,
          pts.map((q, k) => {
            const w = w0 + (w1 - w0) * Math.min(1, k / (pts.length - 2));
            return [q[0] + spread[0] * t * w, q[1] + spread[1] * t * w, q[2] + spread[2] * t * w];
          }),
          r,
          mats[i % mats.length],
          46,
          6
        );
      }
    };
    bundle(p.cable.atx, 11, 1.9, [0, 1, 0], 45, 26);
    bundle(p.cable.eps, 6, 1.8, [1, 0, 0], 22, 16);
    if (p.cable.gpu) bundle(p.cable.gpu, 7, 1.9, [1, 0, 0], 17, 20);
    if (p.iec) tube(g, p.iec, 3.6, mat(0x111214, { rough: 0.8, metal: 0 }), 50, 8);
    const a = p.cable.atx[0];
    if (!p.mb.btf) box(g, a[0] - 6, a[1] - 26, a[2] - 5, 10, 52, 10, plug);
    if (p.c.riser && !p.g.none) box(g, p.plug[0] - 10, p.plug[1] - (p.c.riser.face === 'back' ? 12 : 2), p.plug[2] - 5, 20, 14, 9, plug);
    else box(g, p.plug[0] - 10, p.plug[1] - 4.5, p.plug[2] - 5, 20, 9, 16, plug);
    const e = p.cable.eps[0];
    if (!p.mb.btf) box(g, e[0] - 13, e[1] - 6, e[2] - 5, 26, 9, 10, plug);
    return g;
  }

  /* ---- ombres de contacte (oclusió ambiental) ----
     1) es dibuixa l'escena; 2) es torna a dibuixar només la profunditat, a la resolució de la pàgina;
     3) un filtre calcula quant de tancat és cada punt i enfosqueix la imatge multiplicant-la.
     Només hi entren els objectes de la capa 1: ni vidres, ni línies, ni etiquetes. */
  const ao = (() => {
    if (!renderer.capabilities.isWebGL2) return null;
    const depth = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, side: T3.DoubleSide });
    depth.blending = T3.NoBlending;
    const o = { minFilter: T3.NearestFilter, magFilter: T3.NearestFilter },
      rd = new T3.WebGLRenderTarget(4, 4, o),
      ra = new T3.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false });
    const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fsCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const q = new T3.Mesh(new T3.PlaneGeometry(2, 2)),
      qs = new T3.Scene();
    q.frustumCulled = false;
    qs.add(q);
    const calc = new T3.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      blending: T3.NoBlending,
      vertexShader: vs,
      uniforms: { tD: { value: rd.texture }, px: { value: new T3.Vector2() }, P: { value: new T3.Matrix4() }, iP: { value: new T3.Matrix4() }, R: { value: 6 } },
      fragmentShader: `
      #include <packing>
      varying vec2 vUv; uniform sampler2D tD; uniform vec2 px; uniform mat4 P, iP; uniform float R;
      float dp(vec2 u){ return unpackRGBAToDepth(texture2D(tD, u)); }
      vec3 at(vec2 u, float d){ vec4 v = iP*vec4(vec3(u, d)*2. - 1., 1.); return v.xyz/v.w; }
      void main(){
        float d = dp(vUv); if (d > .9999) { gl_FragColor = vec4(1.); return; }
        vec3 p = at(vUv, d); vec2 dx = vec2(px.x, 0.), dy = vec2(0., px.y);
        vec3 r = at(vUv + dx, dp(vUv + dx)) - p, l = p - at(vUv - dx, dp(vUv - dx)), t = at(vUv + dy, dp(vUv + dy)) - p, b = p - at(vUv - dy, dp(vUv - dy));
        vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b));
        float a = 6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), s = 0., rad = R*P[1][1]*.5/-p.z, bias = .06 + .0011*-p.z*(P[1][1] > 10. ? .2 : 1.); if (P[3][3] > .5) rad = R*P[1][1]*.5;
        for (int i = 0; i < 14; i++) { float k = (float(i) + .5)/14., g = a + k*6.2831853*5.; vec2 u = vUv + vec2(cos(g)*px.x/px.y, sin(g))*k*rad; if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) continue; vec3 v = at(u, dp(u)) - p; float vv = dot(v, v), f = max(1. - vv/(R*R), 0.); s += f*f*max(dot(v, n) - bias, 0.)/sqrt(vv + .02); }
        gl_FragColor = vec4(vec3(clamp(1. - s*.21, 0., 1.)), 1.);
      }`
    });
    const mix = new T3.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T3.CustomBlending,
      blendSrc: T3.ZeroFactor,
      blendDst: T3.SrcColorFactor,
      blendSrcAlpha: T3.OneFactor,
      blendDstAlpha: T3.OneMinusSrcAlphaFactor,
      vertexShader: vs,
      uniforms: { tA: { value: ra.texture }, tD: { value: rd.texture }, px: { value: calc.uniforms.px.value }, K: { value: 1 } },
      fragmentShader: `
      #include <packing>
      varying vec2 vUv; uniform sampler2D tA, tD; uniform vec2 px; uniform float K;
      void main(){ float c = unpackRGBAToDepth(texture2D(tD, vUv)), s = 0., w = 0.; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 u = vUv + vec2(float(x), float(y))*px; float k = 1./(1. + 9000.*abs(unpackRGBAToDepth(texture2D(tD, u)) - c)); s += texture2D(tA, u).r*k; w += k; } float a = mix(1., s/w, K); gl_FragColor = vec4(vec3(a), 1. - a); }`
    });
    mix.toneMapped = calc.toneMapped = false;
    return {
      size(w, h) {
        w = Math.max(2, Math.round(w));
        h = Math.max(2, Math.round(h));
        rd.setSize(w, h);
        ra.setSize(w, h);
        calc.uniforms.px.value.set(1 / w, 1 / h);
      },
      draw(k) {
        const auto = renderer.autoClear,
          col = renderer.getClearColor(new T3.Color()),
          al = renderer.getClearAlpha();
        depth.clippingPlanes = clipOn ? [clip] : null;
        if (depth.userData.c !== clipOn) {
          depth.userData.c = clipOn;
          depth.needsUpdate = true;
        }
        renderer.setClearColor(0xffffff, 1);
        renderer.setRenderTarget(rd);
        renderer.clear();
        camera.layers.set(1);
        scene.overrideMaterial = depth;
        renderer.render(scene, camera);
        scene.overrideMaterial = null;
        camera.layers.set(0);
        calc.uniforms.P.value.copy(camera.projectionMatrix);
        calc.uniforms.iP.value.copy(camera.projectionMatrixInverse);
        q.material = calc;
        renderer.setRenderTarget(ra);
        renderer.render(qs, fsCam);
        renderer.setRenderTarget(null);
        renderer.autoClear = false;
        mix.uniforms.K.value = k;
        q.material = mix;
        renderer.render(qs, fsCam);
        renderer.autoClear = auto;
        renderer.setClearColor(col, al);
      }
    };
  })();
  floor.layers.enable(1);
  let aoOn = true;
  const drawAll = () => {
    renderer.render(scene, camera);
    if (ao && aoOn && ST && ST.skin !== 'blueprint' && !ST.xray) ao.draw(ST.skin === 'dark' ? 0.8 : 0.9);
  };

  /* ---- muntatge ---- */
  const root = new T3.Group();
  root.scale.setScalar(MM);
  scene.add(root);
  const aux = new T3.Group();
  scene.add(aux);
  let parts = [],
    P = null,
    ST = null,
    selected = null,
    items = [],
    pins = [],
    selBox = null,
    dims = [],
    dimLines = null,
    meas = null,
    flow = null,
    aabb = null,
    refGroup = null,
    guideStep = -1;
  const disposeTree = o =>
    o.traverse(x => {
      if (x.geometry && !x.geometry.userData.keep) x.geometry.dispose();
      if (x.material) x.material.dispose();
    });
  const clear = g => {
    while (g.children.length) {
      const c = g.children[0];
      g.remove(c);
      disposeTree(c);
    }
  };
  // Direcció d'explosió de cada grup, en mm
  const GPU_OFF = [0, -50, 400];
  const EXPLODE = {
    base: [0, 0, 0],
    right: [0, 0, -190],
    front: [200, 0, 0],
    top: [0, 170, 0],
    glass: [0, 0, 560],
    shroud: [0, -60, 300],
    mobo: [0, 0, 90],
    storage: [0, 0, 170],
    ram: [0, 30, 250],
    cooler: [-20, 40, 330],
    gpu: [0, -50, 400],
    sag: [0, -60, 400],
    psu: [-40, -70, 190],
    fan: [0, 0, 0],
    cables: [0, 0, 0]
  };

  function build(p, st, therm) {
    P = p;
    ST = st;
    clear(root);
    rotors = [];
    parts = [];
    root.position.set((-p.c.L / 2) * MM, 0, (-p.c.W / 2) * MM);
    const rgb = (ARGB_PRESETS[st.argbMode] || {}).hex;
    const add = (k, g) => {
      if (!g) return;
      g.userData.key = k;
      g.userData.role = g.userData.role || k;
      g.userData.off = V(0, 0, 0);
      parts.push(g);
      root.add(g);
    };
    // Cada panell té materials propis: així es poden fer translúcids per separat
    buildCase(p, st, rgb).forEach(g => {
      const own = new Map();
      g.traverse(o => {
        if (!o.isMesh) return;
        if (!own.has(o.material)) {
          const m = o.material.clone();
          m.userData = { ...o.material.userData };
          own.set(o.material, m);
        }
        o.material = own.get(o.material);
      });
      add(g.userData.panel, g);
    });
    add('mobo', buildMobo(p, st, rgb));
    const off = st.off || [];
    items = pickItems(p, off);
    add('storage', buildStorage(p, st));
    if (!off.includes('ram')) add('ram', buildRam(p, st, rgb));
    if (!off.includes('cooler')) add('cooler', buildCooler(p, st, rgb));
    if (!p.g.none) add('gpu', buildGpu(p, st, rgb));
    if (!off.includes('psu')) add('psu', buildPsu(p));
    add('fan', buildFans(p, st, rgb));
    if (!off.includes('psu')) add('cables', buildCables(p, st));
    if (st.showAntiSag && !p.g.none) {
      const s = buildSag(p);
      if (s) {
        s.userData.role = 'gpu';
        add('sag', s);
      }
    }
    if (therm) paintThermal(therm);
    const bp = st.skin === 'blueprint' && !therm;
    root.traverse(o => {
      if (!o.isMesh) return;
      const m = o.material,
        glass = m.userData.glass;
      if (bp && !m.isMeshBasicMaterial) blueprintify(o, glass);
      o.castShadow = !glass && !o.userData.noExport && !o.userData.plate;
      o.receiveShadow = !glass && !m.isMeshBasicMaterial;
      m.clippingPlanes = clipOn ? [clip] : null;
      if (m.envMapIntensity !== undefined && (!glass || m.userData.env)) m.envMapIntensity = SKINS[st.skin].env * (m.userData.env ?? 1);
    });
    // Material original per poder treure el ressaltat
    root.traverse(o => {
      if (o.isMesh && o.material.emissive) o.material.userData.e = [o.material.emissive.getHex(), o.material.emissiveIntensity];
    });
    EXPLODE.psu = { floor: p.pos.cross ? [60, -60, 200] : [-40, -80, 200], roof: [0, 170, 0], rear: [0, 0, -250], side: [0, 0, -230], front: [170, 0, 0] }[p.pos.wall];
    if (p.pos.wall === 'front') EXPLODE.front = [330, 0, 0];
    else EXPLODE.front = [200, 0, 0];
    EXPLODE.shroud = p.c.roof ? [0, 60, 300] : [0, -60, 300];
    if (p.pos.z === 'glass') EXPLODE.psu = [0, 0, 230];
    EXPLODE.gpu = p.c.riser && p.c.riser.face === 'back' ? [0, 0, -230] : GPU_OFF;
    EXPLODE.right = p.c.riser || ['rear', 'side'].includes(p.pos.wall) ? [0, 0, -430] : [0, 0, -190];
    EXPLODE.top = p.c.roof ? [0, 330, 0] : [0, 170, 0];
    glow.color.setHex(rgb || 0xffffff);
    glow.intensity = rgb ? 1.5 : 0;
    glow.position.set((p.cpuX + 60 - p.c.L / 2) * MM, (p.cpuY - 40) * MM, (p.ihsZ + 90 - p.c.W / 2) * MM);
    buildAABB(p);
    buildDims(p);
    buildFlow(p);
    buildReference(p, st);
    applyView(true);
    if (selected && selected !== 'case' && !items.some(q => q.id === selected) && !['cables', 'storage', 'fan'].includes(selected)) {
      selected = null;
      hooks.onSelect(null);
    }
    select(selected, true);
    invalidate();
  }
  function blueprintify(o, glass) {
    const lit = o.material.emissiveIntensity > 0.3,
      old = o.material;
    o.material = new T3.MeshBasicMaterial({
      color: lin(lit ? 0xffd84d : 0x1b5f9f),
      transparent: true,
      opacity: glass ? 0.05 : lit ? 0.9 : old.alphaMap ? 0.1 : 0.42,
      side: old.side,
      depthWrite: !glass && !old.alphaMap,
      toneMapped: false
    });
    o.material.userData = { glass, bp: true };
    old.dispose();
    if (o.isInstancedMesh || !o.geometry.attributes.position || o.geometry.attributes.position.count > 6000) return;
    const k = 'edges' + o.geometry.uuid,
      eg = o.geometry.userData.keep ? cached(k, () => new T3.EdgesGeometry(o.geometry, 28)) : new T3.EdgesGeometry(o.geometry, 28);
    const l = new T3.LineSegments(eg, new T3.LineBasicMaterial({ color: lin(0xe6f2ff), transparent: true, opacity: 0.62, toneMapped: false }));
    l.userData.line = true;
    o.add(l);
  }
  const heat = t => {
    const k = clamp((t - 30) / 60, 0, 1),
      s = [
        [0, 0.32, 0.85],
        [0, 0.72, 0.72],
        [0.35, 0.78, 0.25],
        [1, 0.75, 0.05],
        [0.95, 0.18, 0.1]
      ],
      i = Math.min(3, Math.floor(k * 4)),
      f = k * 4 - i;
    return new T3.Color(...s[i].map((v, j) => v + (s[i + 1][j] - v) * f));
  };
  function paintThermal(t) {
    parts.forEach(g => {
      const r = g.userData.role,
        v = r === 'case' ? null : t[r === 'cooler' ? 'cpu' : r];
      if (v == null) return;
      const c = heat(v).convertSRGBToLinear();
      g.traverse(o => {
        if (o.isMesh && !o.material.isMeshBasicMaterial) {
          o.material.color.copy(c).multiplyScalar(0.5);
          o.material.map = null;
          o.material.metalness = 0.1;
          o.material.roughness = 0.6;
          o.material.emissive.copy(c);
          o.material.emissiveIntensity = 0.4;
        }
      });
    });
  }

  function applyView(snap) {
    if (!P) return;
    const st = ST,
      ex = st.explode / 100,
      order = hooks.guideOrder,
      step = guideStep;
    parts.forEach(g => {
      const k = g.userData.key,
        role = g.userData.role;
      let vis = true;
      if (role === 'case') {
        vis = st.showCase;
        if (k === 'glass') vis = vis && st.showGlass;
        if (k === 'right') vis = vis && st.showRight;
        if (k === 'front') vis = vis && st.showFront;
        if (k === 'top') vis = vis && st.showTop;
        if (k === 'shroud') vis = vis && st.showShroud;
      }
      if (k === 'cables') vis = st.showCables && ex < 0.04;
      if (st.isolate && selected) vis = role === (selected === 'cpu' ? 'mobo' : roleOf(selected));
      let off = V(...EXPLODE[k]).multiplyScalar(ex);
      if (step >= 0) {
        const s = order.findIndex(o => o.show.includes(k));
        vis = s <= step;
        if (['glass', 'top', 'front', 'right'].includes(k)) vis = step >= order.length - 1;
        if (vis && s === step && !snap && !g.visible)
          g.position
            .copy(V(...EXPLODE[k]))
            .multiplyScalar(k === 'fan' || k === 'cables' ? 0 : 0.7)
            .add(k === 'fan' ? V(0, 60, 0) : V(0, 0, 0));
        off.set(0, 0, 0);
      }
      g.visible = vis;
      g.userData.off.copy(off);
      if (snap) g.position.copy(off);
      if (k === 'fan')
        g.children.forEach(u => {
          u.userData.home = u.userData.home || u.position.clone();
          const d = { front: [70, 0, 0], rear: [-130, 0, 0], top: [0, 110, 0], bottom: [0, -10, 170], side: [0, 0, 230], left: [0, 0, 190] }[u.userData.out];
          u.userData.t = u.userData.home.clone().add(V(...d).multiplyScalar(ex));
          if (snap) u.position.copy(u.userData.t);
        });
      const psuSel = selected === 'psu',
        xr =
          (selected === 'cpu' && role === 'cooler' && !st.isolate) ||
          role === 'case' &&
          (st.xray ||
            (psuSel && (k === 'shroud' || k === 'right' || (k === 'glass' && P.c.leftMesh) || (P.pos.wall === 'front' && k === 'front') || (P.c.roof && k === 'top'))));
      g.traverse(o => {
        if (!o.isMesh || o.userData.noExport) return;
        const m = o.material,
          u = m.userData;
        if (u.op === undefined) {
          u.op = m.opacity;
          u.tr = m.transparent;
          u.dw = m.depthWrite;
        }
        m.opacity = xr ? u.op * 0.14 : u.op;
        m.transparent = xr || u.tr;
        m.depthWrite = xr ? false : u.dw;
        o.castShadow = !xr && !u.glass && !o.userData.plate;
        if (!xr && !u.glass && !o.userData.noAo && !(u.tr && !m.alphaMap)) o.layers.enable(1);
        else o.layers.disable(1);
      });
    });
    setLens(st.lens);
    setQuality(st.quality);
    if (dimLines) dimLines.visible = st.showDims && ex < 0.04 && step < 0;
    dims.forEach(d => {
      d.el.hidden = !(dimLines && dimLines.visible);
    });
    if (flow) flow.visible = st.showFlow && ex < 0.04 && step < 0;
    if (aabb) {
      aabb.visible = ex < 0.04 && step < 0 && !st.isolate;
      aabb.children.forEach(o => {
        o.visible = o.userData.hit || st.showAABB;
      });
    } // els xocs es marquen sempre
    key.castShadow = st.enableShadows;
    renderer.shadowMap.needsUpdate = true;
    setGround(st.ground, st.enableShadows);
    const ax = st.clipAxis;
    const on = ax !== 'none';
    if (on) {
      const n = { x: [-1, 0, 0], y: [0, -1, 0], z: [0, 0, -1] }[ax],
        D = { x: P.c.L, y: P.c.H, z: P.c.W }[ax],
        o = { x: -P.c.L / 2, y: 0, z: -P.c.W / 2 }[ax];
      clip.normal.set(...n);
      clip.constant = (o + (D * st.clipPos) / 100) * MM;
    }
    if (on !== clipOn) {
      clipOn = on;
      root.traverse(o => {
        if (o.material) {
          o.material.clippingPlanes = on ? [clip] : null;
          o.material.needsUpdate = true;
        }
      });
    }
    invalidate();
  }

  function lineBox(b, color, pad = 0) {
    const g = new T3.EdgesGeometry(new T3.BoxGeometry(b.x1 - b.x0 + pad * 2, b.y1 - b.y0 + pad * 2, b.z1 - b.z0 + pad * 2)),
      l = new T3.LineSegments(g, new T3.LineBasicMaterial({ color: lin(color), toneMapped: false }));
    l.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
    l.userData.line = true;
    return l;
  }
  function buildAABB(p) {
    if (aabb) {
      root.remove(aabb);
      disposeTree(aabb);
    }
    aabb = new T3.Group();
    const bad = new Set(p.hits.flatMap(h => [h.a, h.b]));
    p.boxes.forEach(b => aabb.add(lineBox(b, bad.has(b) ? 0xff2b3a : new T3.Color(ROLE_COLOR[b.role]).getHex())));
    p.hits.forEach(h => {
      const { a, b } = h,
        q = {
          x0: Math.max(a.x0, b.x0),
          x1: Math.min(a.x1, b.x1),
          y0: Math.max(a.y0, b.y0),
          y1: Math.min(a.y1, b.y1),
          z0: Math.max(a.z0, b.z0),
          z1: Math.min(a.z1, b.z1)
        };
      const m = new T3.Mesh(
        new T3.BoxGeometry(q.x1 - q.x0, q.y1 - q.y0, q.z1 - q.z0),
        new T3.MeshBasicMaterial({ color: lin(0xff2b3a), transparent: true, opacity: 0.55, depthTest: false, toneMapped: false })
      );
      m.position.set((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, (q.z0 + q.z1) / 2);
      m.userData.hit = true;
      aabb.add(m);
    });
    root.add(aabb);
  }

  function buildDims(p) {
    if (dimLines) {
      root.remove(dimLines);
      disposeTree(dimLines);
    }
    dims.forEach(d => d.el.remove());
    dims = [];
    clearMeasure();
    const pts = [],
      c = p.c,
      seg = (a, b) => pts.push(...a, ...b);
    const add = (a, b, tick, txt, cls) => {
      seg(a, b);
      [a, b].forEach(q =>
        seg(
          q.map((v, i) => v - tick[i] * 7),
          q.map((v, i) => v + tick[i] * 7)
        )
      );
      const el = document.createElement('span');
      el.textContent = txt;
      if (cls) el.className = cls;
      labelsEl.append(el);
      dims.push({ el, at: V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) });
    };
    const o = 28,
      z = c.W + o,
      lvl = v => (v < 0 ? 'bad' : v < 12 ? 'near' : 'fine');
    add([0, 0, z], [c.L, 0, z], [0, 0, 1], `${c.L} mm`);
    add([-o, 0, c.W], [-o, c.H, c.W], [1, 0, 0], `${c.H} mm`);
    add([c.L + o, 0, 0], [c.L + o, 0, c.W], [1, 0, 0], `${c.W} mm`);
    const g = p.card,
      gy = g.y0 - 12,
      lim = g.x0 + p.g.L + p.m.gpuLen;
    if (!p.g.none) add([g.x0, gy, g.z1], [g.x1, gy, g.z1], [0, 1, 0], `Gràfica ${p.g.L}`);
    if (!p.g.none && Math.abs(p.m.gpuLen) > 4)
      add([Math.min(g.x1, lim), g.y1 + 8, g.z1], [Math.max(g.x1, lim), g.y1 + 8, g.z1], [0, 1, 0], `${p.m.gpuLen > 0 ? '+' : ''}${p.m.gpuLen}`, lvl(p.m.gpuLen));
    if (!c.riser && !p.g.none) add([g.x0 + 40, g.y1 + 6, g.z1], [g.x0 + 40, g.y1 + 6, p.glassIn], [0, 1, 0], `Vidre ${p.m.gpuGlass}`, p.m.bend < 25 ? 'bad' : p.m.bend < 30 ? 'near' : 'fine');
    
    add([p.cpuX, p.cpuY + 40, p.coolTop], [p.cpuX, p.cpuY + 40, p.coolZ], [0, 1, 0], `${c.riser ? 'Marge' : 'Vidre'} ${p.m.cooler}`, lvl(p.m.cooler));
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    dimLines = new T3.LineSegments(geo, new T3.LineBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, toneMapped: false }));
    dimLines.renderOrder = 9;
    root.add(dimLines);
    tintLines();
  }
  const cssColor = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#2440f0';
  function tintLines() {
    if (dimLines) dimLines.material.color.copy(lin(cssColor('--accent')));
    if (selBox) selBox.material.color.copy(lin(cssColor('--accent')));
  }

  function buildFlow(p) {
    if (flow) {
      root.remove(flow);
      disposeTree(flow);
    }
    const center = b => V((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2),
      ins = p.fans.filter(f => f.flow === 'in').map(f => ({ c: center(f), a: V(...f.axis) })),
      outs = p.fans.filter(f => f.flow === 'out').map(f => ({ c: center(f), a: V(...f.axis) }));
    if (p.rad) {
      const b = p.rad,
        n = p.co.size === 360 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        if (b.mount === 'top') outs.push({ c: V(b.x0 + (b.x1 - b.x0) * t, b.y1, (b.z0 + b.z1) / 2), a: V(0, 1, 0) });
        else if (b.mount === 'front') ins.push({ c: V(b.x0, b.y0 + (b.y1 - b.y0) * t, (b.z0 + b.z1) / 2), a: V(-1, 0, 0) });
        else if (leftRad(p.c)) ins.push({ c: V(b.x0 + (b.x1 - b.x0) * t, (b.y0 + b.y1) / 2, b.z1), a: V(0, 0, -1) });
        else ins.push({ c: V((b.x0 + b.x1) / 2, b.y0 + (b.y1 - b.y0) * t, b.z1), a: V(0, 0, 1) });
      }
    }
    if (!ins.length) ins.push({ c: V(p.xGmax, p.floorY + 60, p.c.W / 2), a: V(-1, 0, 0) });
    if (!outs.length) outs.push({ c: V(p.rearIn, p.cpuY, p.c.W / 2), a: V(-1, 0, 0) });
    const N = 520,
      paths = [],
      hot = [V(p.cpuX + 20, p.cpuY, p.ihsZ + 55), p.c.riser ? V(p.card.x0 + p.g.L * 0.55, (p.card.y0 + p.card.y1) / 2, p.c.riser.face === 'back' ? p.card.z0 - 6 : p.card.z1 + 6) : V(p.card.x0 + p.g.L * 0.55, p.card.y0 - 16, p.card.z0 + p.g.W * 0.55)];
    ins.forEach((i, k) =>
      outs.forEach((o, j) =>
        paths.push(
          new T3.CatmullRomCurve3([
            i.c.clone().addScaledVector(i.a, -150),
            i.c,
            i.c
              .clone()
              .addScaledVector(i.a, 60)
              .lerp(hot[(k + j) % 2], 0.3),
            hot[(k + j) % 2],
            o.c.clone().addScaledVector(o.a, -30),
            o.c,
            o.c.clone().addScaledVector(o.a, 170)
          ])
        )
      )
    );
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(new Float32Array(N * 3), 3));
    geo.setAttribute('color', new T3.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const dot = tex(32, 32, x => {
      const g = x.createRadialGradient(16, 16, 2, 16, 16, 15);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 32, 32);
    });
    flow = new T3.Points(geo, new T3.PointsMaterial({ size: 5, map: dot, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
    flow.frustumCulled = false;
    flow.userData = {
      paths: paths.map(c => c.getPoints(60)),
      d: Array.from({ length: N }, (_, i) => ({
        k: i % paths.length,
        t: Math.random(),
        v: (0.16 + Math.random() * 0.1) * ({ quiet: 0.7, max: 1.5 }[p.fanMode] || 1),
        o: V((Math.random() - 0.5) * 78, (Math.random() - 0.5) * 78, (Math.random() - 0.5) * 60)
      }))
    };
    root.add(flow);
    stepFlow(0);
  }
  const cold = [0.12, 0.55, 1],
    warm = [1, 0.3, 0.12];
  function stepFlow(dt) {
    const { paths, d } = flow.userData,
      a = flow.geometry.attributes.position,
      c = flow.geometry.attributes.color;
    d.forEach((q, i) => {
      q.t = (q.t + dt * q.v) % 1;
      const P0 = paths[q.k],
        f = q.t * 60,
        n = Math.min(59, Math.floor(f)),
        k = f - n,
        A = P0[n],
        B = P0[n + 1],
        w = clamp((q.t - 0.35) * 2.6, 0, 1);
      a.setXYZ(i, A.x + (B.x - A.x) * k + q.o.x, A.y + (B.y - A.y) * k + q.o.y, A.z + (B.z - A.z) * k + q.o.z);
      c.setXYZ(i, cold[0] + (warm[0] - cold[0]) * w, cold[1] + (warm[1] - cold[1]) * w, cold[2] + (warm[2] - cold[2]) * w);
    });
    a.needsUpdate = c.needsUpdate = true;
  }

  // Referències a escala 1:1
  function buildReference(p, st) {
    if (refGroup) {
      scene.remove(refGroup);
      disposeTree(refGroup);
      refGroup = null;
    }
    const ref = SCALE_REFS[st.scaleRef],
      sp = st.space && st.space.on && st.space.show !== false ? st.space : null;
    if ((!ref || st.scaleRef === 'none') && !sp) return;
    const g = (refGroup = new T3.Group());
    g.scale.setScalar(MM);
    if (sp) {
      // La caixa va enganxada al davant del forat i centrada d'amplada: el que sobra queda al darrere
      const W = sp.w || p.c.W + 200,
        H = sp.h || p.c.H + 150,
        D = sp.d || p.c.L + 150,
        lv = spaceFit(p.c, sp).level,
        col = lv === 'crit' ? 0xd8323c : lv === 'warn' ? 0xe08a00 : 0x1f9d57,
        x1 = p.c.L / 2 + 2,
        m = new T3.Mesh(new T3.BoxGeometry(D, H, W), new T3.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0.07, depthWrite: false, side: T3.BackSide }));
      m.position.set(x1 - D / 2, H / 2, 0);
      m.userData.noExport = true;
      g.add(m, lineBox({ x0: x1 - D, x1, y0: 0, y1: H, z0: -W / 2, z1: W / 2 }, col));
    }
    if (!ref || st.scaleRef === 'none') {
      scene.add(g);
      return;
    }
    if (st.scaleRef === 'desk_27') {
      const m = new T3.Group(),
        blk = mat(0x16171a, { rough: 0.5 }),
        met = mat(0x8d9197, { rough: 0.35, metal: 0.85 });
      rbox(m, -120, 0, -95, 240, 8, 190, 14, met, 'y');
      box(m, -19, 8, -60, 38, 280, 18, met);
      rbox(m, -306.5, 119, -38, 613, 366, 20, 8, blk);
      box(m, -298, 134, -17.6, 596, 336, 0.6, mat(0x0c1424, { rough: 0.1, metal: 0.1, glow: 0x274b8f, glowI: 0.35 }));
      m.position.set(-p.c.L / 2 - 380, 0, -30);
      m.rotation.y = 0.28;
      g.add(m);
    } else if (st.scaleRef === 'desk_kb') {
      const k = new T3.Group();
      rbox(k, -157, 0, -52, 315, 20, 105, 8, mat(0x2b2d31, { rough: 0.5, metal: 0.5 }), 'y');
      const keys = [];
      for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) keys.push([-150 + i * 18.8, 19, -45 + r * 18.6, 16.4, 9, 16]);
      inst(k, mat(0xe9e7e0, { rough: 0.7, metal: 0 }), keys);
      k.position.set(-20, 0, p.c.W / 2 + 190);
      g.add(k);
      cyl(g, p.c.L / 2 + 100, 57, p.c.W / 2 + 40, 33, 108, mat(0xc9272f, { rough: 0.3, metal: 0.6 }), 'y', 40);
      cyl(g, p.c.L / 2 + 100, 113, p.c.W / 2 + 40, 29, 4, mat(0xd4d7db, { rough: 0.25, metal: 0.95 }), 'y', 40);
    } else {
      const l = lineBox({ x0: -ref.L / 2, x1: ref.L / 2, y0: 0, y1: ref.H, z0: -ref.W / 2, z1: ref.W / 2 }, 0xff5a3c);
      const f = new T3.Mesh(
        new T3.BoxGeometry(ref.L, ref.H, ref.W),
        new T3.MeshBasicMaterial({ color: lin(0xff5a3c), transparent: true, opacity: 0.08, depthWrite: false })
      );
      f.position.y = ref.H / 2;
      g.add(l, f);
    }
    g.traverse(o => {
      if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true;
    });
    scene.add(g);
  }

  /* ---- selecció ---- */
  // selected és «gpu», «fan:2», «disk:0»…: la peça exacta. roleOf en dona el tipus
  const roleOf = id => (!id ? null : id === 'rad' ? 'cooler' : id.startsWith('disk') ? 'storage' : id.split(':')[0]);
  const shift = V(0, 0, 0);
  // Quant s'ha mogut una peça en separar-les o en el pas a pas
  function offOf(id) {
    const g = parts.find(q => q.userData.role === (id === 'cpu' ? 'mobo' : roleOf(id)));
    shift.copy(g ? g.position : V(0, 0, 0));
    if (g && id.startsWith('fan:')) {
      const u = g.children.find(q => q.userData.item === id);
      if (u && u.userData.home) shift.add(u.position).sub(u.userData.home);
    }
    return shift;
  }
  function roleBounds(id) {
    const b = new T3.Box3(),
      q = items.find(x => x.id === id);
    if (q) {
      const s = offOf(id);
      b.min.set(q.b.x0, q.b.y0, q.b.z0).add(s);
      b.max.set(q.b.x1, q.b.y1, q.b.z1).add(s);
      root.updateWorldMatrix(true, false);
      return b.applyMatrix4(root.matrixWorld);
    }
    parts
      .filter(g => g.userData.role === roleOf(id) && g.visible)
      .forEach(g => {
        g.updateWorldMatrix(true, true);
        g.traverse(o => {
          if (o.isMesh && !o.isInstancedMesh && !o.userData.noExport) b.expandByObject(o);
        });
      });
    return b;
  }
  function select(id, silent) {
    if (selBox) {
      scene.remove(selBox);
      disposeTree(selBox);
      selBox = null;
    }
    parts.forEach(g =>
      g.traverse(o => {
        const m = o.material;
        if (o.isMesh && m.userData.e) {
          m.emissive.setHex(m.userData.e[0]);
          m.emissiveIntensity = m.userData.e[1];
        }
      })
    );
    const was = selected;
    selected = id || null;
    if (was !== selected && ['psu', 'cpu'].some(k => k === was || k === selected) && ST) applyView(false);
    if (selected) {
      const b = roleBounds(selected),
        role = roleOf(selected);
      if (!b.isEmpty()) {
        selBox = new T3.Box3Helper(b.expandByScalar(0.25), lin(cssColor('--accent')));
        selBox.material.toneMapped = false;
        selBox.material.depthTest = false;
        selBox.renderOrder = 12;
        scene.add(selBox);
      }
      if (!ST.thermalMode && role !== 'case')
        parts
          .filter(g => g.userData.role === (selected === 'cpu' ? 'mobo' : role))
          .forEach(g =>
            g.traverse(o => {
              const m = o.material;
              if (!o.isMesh || !m.userData.e || m.userData.e[1] >= 0.3) return;
              if (selected === 'cpu' && o.userData.item !== 'cpu') return;
              if (selected.startsWith('fan:')) {
                let q = o;
                while (q && !q.userData.item) q = q.parent;
                if (!q || q.userData.item !== selected) return;
              }
              m.emissive.copy(lin(cssColor('--accent')));
              m.emissiveIntensity = selected === 'cpu' ? 0.35 : 0.06;
            })
          );
    }
    pins.forEach(q => q.el.classList.toggle('on', q.id === selected || (q.k && !!selected && items.some(x => x.id === selected && x.k === q.k))));
    if (!silent) hooks.onSelect(selected);
    invalidate();
  }
  const ray = new T3.Raycaster();
  const inBox = (b, q, m = 5) => q.x > b.x0 - m && q.x < b.x1 + m && q.y > b.y0 - m && q.y < b.y1 + m && q.z > b.z0 - m && q.z < b.z1 + m;
  // Totes les peces que hi ha sota un punt de la pantalla, de davant a darrere. Els panells opacs compten com a caixa
  function hitList(cx, cy) {
    const r = canvas.getBoundingClientRect(),
      H = [],
      hp = V(0, 0, 0),
      bx = new T3.Box3();
    ray.setFromCamera({ x: ((cx - r.left) / r.width) * 2 - 1, y: (-(cy - r.top) / r.height) * 2 + 1 }, camera);
    for (const h of ray.intersectObjects(parts.filter(g => g.visible), true)) {
      const o = h.object,
        m = o.material;
      if (o.isLine || o.isLineSegments || (clipOn && clip.distanceToPoint(h.point) < 0)) continue;
      let g = o,
        it = null;
      while (g && !g.userData.role) {
        it = it || g.userData.item;
        g = g.parent;
      }
      if (!g) continue;
      const role = g.userData.role;
      if (role === 'case') {
        if (!m.userData.glass && !m.alphaMap && m.opacity > 0.5 && !o.userData.noExport) H.push([h.distance, 'case']);
        continue;
      }
      if (!it) {
        const L = items.filter(q => q.role === role),
          q = root.worldToLocal(h.point.clone()).sub(g.position);
        it = (L.find(x => inBox(x.b, q)) || L[0] || { id: role }).id;
      }
      H.push([h.distance, it]);
    }
    // Ventiladors, memòria i discos: també compta l'espai que ocupen, no només les pales o els contactes
    items.forEach(q => {
      if (!['fan', 'ram', 'storage', 'cooler'].includes(q.role)) return;
      const g = parts.find(x => x.userData.role === q.role);
      if (!g || !g.visible) return;
      bx.copy(roleBounds(q.id));
      if (ray.ray.intersectBox(bx, hp) && !(clipOn && clip.distanceToPoint(hp) < 0)) H.push([hp.distanceTo(ray.ray.origin) + 0.05, q.id]);
    });
    H.sort((a, b) => a[0] - b[0]);
    return [...new Set(H.map(h => h[1]))];
  }
  function hitAt(cx, cy, touch) {
    const L = hitList(cx, cy);
    if (L.length && L[0] !== 'case') return L;
    // Amb el dit costa encertar: es mira també al voltant
    if (touch && !L.length)
      for (const d of [9, 17])
        for (let i = 0; i < 8; i++) {
          const q = hitList(cx + d * Math.cos((i * Math.PI) / 4), cy + d * Math.sin((i * Math.PI) / 4)).filter(x => x !== 'case');
          if (q.length) return q;
        }
    return L;
  }

  /* ---- càmera orbital amb inèrcia, gest de pinça i teclat ---- */
  const cam = { th: 0.62, ph: 1.32, r: 100, t: V(0, 22, 0) },
    goal = { th: 0.62, ph: 1.32, r: 100, t: V(0, 22, 0) };
  const VIEWS = {
    iso: [0.62, 1.3],
    right: [Math.PI * 0.86, 1.32],
    side: [0, 1.55],
    front: [Math.PI / 2, 1.5],
    top: [0, 0.02],
    back: [-Math.PI * 0.72, 1.3],
    rear: [-Math.PI / 2, 1.5],
    bottom: [0, 2.95]
  };
  const LIM = { min: 0.02, max: 3.05 };
  let lensK = 1; // lensK: quant s'allunya la càmera quan es redueix la perspectiva
  const zoomLim = r => clamp(r, 12 * lensK, 270 * lensK);
  const fitR = R0 => {
    const f = T3.MathUtils.degToRad(camera.fov / 2),
      h = Math.atan(Math.tan(f) * Math.min(1, camera.aspect));
    return R0 / Math.sin(h);
  };
  const size = () => (P ? (Math.hypot(P.c.L, P.c.W * 0.7, P.c.H) * MM) / 2 : 35);
  function setLens(k) {
    const fov = k === 'ortho' ? 4 : 30;
    if (camera.fov === fov) return;
    const old = Math.tan(T3.MathUtils.degToRad(camera.fov / 2)),
      now = Math.tan(T3.MathUtils.degToRad(fov / 2)),
      q = old / now;
    camera.fov = fov;
    lensK = Math.tan(T3.MathUtils.degToRad(15)) / now;
    cam.r *= q;
    goal.r *= q;
    camera.updateProjectionMatrix();
    invalidate();
  }
  const center = () => goal.t.set(0, (P ? P.c.H / 2 : 220) * MM - (canvas.clientHeight < 520 ? 1 : 0), ST && ST.explode > 20 ? ST.explode * 0.12 : 0);
  // pad: píxels de sota tapats per una targeta; el model es centra a la part que es veu
  let pad = 0,
    padNow = 0,
    shotH = 0;
  function setPad(v) {
    v = Math.min(v, canvas.clientHeight * 0.55);
    if (Math.abs(v - pad) < 2) return;
    const h = canvas.clientHeight || 1;
    goal.r = zoomLim((goal.r * (h - pad)) / (h - v));
    pad = v;
    invalidate();
  }
  const fullR = () => {
    const h = shotH || canvas.clientHeight;
    return (shotH ? 1 : h / (h - pad * 1.15)) * fitR(size() * (ST && ST.explode > 20 ? 1 + ST.explode / 210 : h > 620 ? 0.89 : 0.93) * (1 + 95 / Math.max(300, h)));
  };
  function view(name, snap) {
    const v = VIEWS[name] || VIEWS.iso,
      tau = Math.PI * 2;
    goal.th = v[0] + Math.round((cam.th - v[0]) / tau) * tau;
    goal.ph = v[1];
    goal.r = fullR();
    center();
    if (snap) {
      Object.assign(cam, { th: goal.th, ph: goal.ph, r: goal.r });
      cam.t.copy(goal.t);
    }
    invalidate();
  }
  function fit() {
    goal.r = fullR();
    center();
    invalidate();
  }
  function zoom(k) {
    goal.r = zoomLim(goal.r * k);
    invalidate();
  }
  function focus(role) {
    const b = roleBounds(role);
    if (b.isEmpty()) return;
    const s = b.getBoundingSphere(new T3.Sphere());
    goal.t.copy(s.center);
    goal.r = Math.max(24 * lensK, fitR(s.radius * 1.35));
    goal.th = Math.round(cam.th / (Math.PI * 2)) * Math.PI * 2 + 0.5;
    goal.ph = 1.25;
    invalidate();
  }
  // Modes de navegació: gir continu, moure amb un dit i mesurar
  let turning = false,
    panMode = false,
    measuring = false,
    tap = { t: 0, x: 0, y: 0 },
    hoverT = 0;
  function pointAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: ((cx - r.left) / r.width) * 2 - 1, y: (-(cy - r.top) / r.height) * 2 + 1 }, camera);
    for (const h of ray.intersectObjects(
      parts.filter(g => g.visible),
      true
    )) {
      const o = h.object;
      if (!o.isMesh || o.material.userData.glass || o.userData.noExport || (clipOn && clip.distanceToPoint(h.point) < 0)) continue;
      return root.worldToLocal(h.point.clone());
    }
    return null;
  }
  function clearMeasure() {
    if (!meas) return;
    root.remove(meas.g);
    disposeTree(meas.g);
    meas.els.forEach(e => e.remove());
    meas = null;
    invalidate();
  }
  function addMeasure(q) {
    if (!meas || meas.p.length > 1) {
      clearMeasure();
      meas = { g: new T3.Group(), p: [], els: [], dims: [] };
      root.add(meas.g);
    }
    meas.p.push(q);
    const col = lin(cssColor('--h2')),
      dot = new T3.Mesh(new T3.SphereGeometry(3.4, 16, 12), new T3.MeshBasicMaterial({ color: col, depthTest: false, transparent: true, toneMapped: false }));
    dot.position.copy(q);
    dot.renderOrder = 11;
    meas.g.add(dot);
    if (meas.p.length === 2) {
      const [a, b] = meas.p,
        geo = new T3.BufferGeometry().setFromPoints([a, b]),
        ln = new T3.Line(geo, new T3.LineBasicMaterial({ color: col, depthTest: false, transparent: true, toneMapped: false }));
      ln.renderOrder = 11;
      meas.g.add(ln);
      const el = document.createElement('span');
      el.className = 'ms';
      el.textContent = `${Math.round(a.distanceTo(b))} mm`;
      labelsEl.append(el);
      meas.els.push(el);
      meas.dims.push({ el, at: a.clone().lerp(b, 0.5) });
      hooks.onMeasure && hooks.onMeasure({ d: a.distanceTo(b), x: Math.abs(a.x - b.x), y: Math.abs(a.y - b.y), z: Math.abs(a.z - b.z) });
    } else hooks.onMeasure && hooks.onMeasure(null);
    invalidate();
  }
  function setMode(m) {
    if ('turn' in m) turning = m.turn;
    if ('pan' in m) panMode = m.pan;
    if ('measure' in m) {
      measuring = m.measure;
      if (!measuring) clearMeasure();
    }
    canvas.style.cursor = measuring ? 'crosshair' : panMode ? 'move' : '';
    invalidate();
  }
  const ptr = new Map();
  let moved = 0,
    pinch = null;
  canvas.addEventListener('pointerdown', e => {
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    if (ptr.size === 1) moved = 0;
    pinch = null;
    drag = null;
    if (ptr.size === 1 && !measuring && !panMode && selected && hooks.canDrag && hooks.canDrag(selected) && hitAt(e.clientX, e.clientY, true).includes(selected)) startDrag(e);
  });
  // Amb els MODS actius, la peça triada es mou arrossegant-la pels dos eixos que es veuen millor
  let drag = null;
  function startDrag(e) {
    const q = items.find(x => x.id === selected);
    if (!q) return;
    const r = canvas.getBoundingClientRect(),
      c = [(q.b.x0 + q.b.x1) / 2, (q.b.y0 + q.b.y1) / 2, (q.b.z0 + q.b.z1) / 2],
      px = v => {
        const w = root.localToWorld(V(...v)).project(camera);
        return [((w.x + 1) / 2) * r.width, ((1 - w.y) / 2) * r.height];
      },
      o = px(c),
      ax = [0, 1, 2].map(i => {
        const v = [...c];
        v[i] += 20;
        const a = px(v);
        return { i, x: (a[0] - o[0]) / 20, y: (a[1] - o[1]) / 20 };
      }),
      [a, b] = [...ax].sort((u, v) => Math.hypot(v.x, v.y) - Math.hypot(u.x, u.y)),
      det = a.x * b.y - a.y * b.x;
    if (Math.abs(det) < 1e-4) return;
    const g = parts.find(x => x.userData.role === q.role),
      o3 = selected.startsWith('fan:') ? g.children.find(u => u.userData.item === selected) : g;
    drag = { a, b, det, x: e.clientX, y: e.clientY, d: [0, 0, 0], o: o3, p0: o3.position.clone() };
  }
  canvas.addEventListener('pointermove', e => {
    const q = ptr.get(e.pointerId);
    if (!q) return;
    const dx = e.clientX - q.x,
      dy = e.clientY - q.y;
    moved += Math.abs(dx) + Math.abs(dy);
    q.x = e.clientX;
    q.y = e.clientY;
    const pan = (a, b) => {
      const s = (cam.r * Math.tan(T3.MathUtils.degToRad(camera.fov / 2)) * 2) / canvas.clientHeight;
      goal.t.addScaledVector(V(1, 0, 0).applyQuaternion(camera.quaternion), -a * s).addScaledVector(V(0, 1, 0).applyQuaternion(camera.quaternion), b * s);
      goal.t.clampLength(0, 90);
    };
    if (drag && ptr.size === 1) {
      const mx = e.clientX - drag.x,
        my = e.clientY - drag.y,
        { a, b, det } = drag;
      drag.d = [0, 0, 0];
      drag.d[a.i] = clamp(Math.round((mx * b.y - my * b.x) / det), -200, 200);
      drag.d[b.i] = clamp(Math.round((a.x * my - a.y * mx) / det), -200, 200);
      drag.o.position.copy(drag.p0).add(V(...drag.d));
      if (drag.o.userData.t) drag.o.userData.t.copy(drag.o.position);
      else drag.o.userData.off && drag.o.userData.off.copy(drag.o.position);
      hooks.onDragMove && hooks.onDragMove(selected, drag.d);
      if (selBox) selBox.visible = false;
      invalidate();
      return;
    }
    if (ptr.size === 1) {
      if (q.b === 2 || q.b === 1 || e.shiftKey !== panMode) pan(dx, dy);
      else {
        goal.th -= dx * 0.0075;
        goal.ph = clamp(goal.ph - dy * 0.0065, LIM.min, LIM.max);
      }
    } else if (ptr.size === 2) {
      const [a, b] = [...ptr.values()],
        d = Math.hypot(a.x - b.x, a.y - b.y),
        mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2;
      if (pinch) {
        goal.r = zoomLim((goal.r * pinch.d) / d);
        pan(mx - pinch.x, my - pinch.y);
      }
      pinch = { d, x: mx, y: my };
    }
    invalidate();
  });
  const up = e => {
    const had = ptr.delete(e.pointerId);
    pinch = null;
    if (drag) {
      const d = drag;
      drag = null;
      if (d.d.some(Boolean) && moved >= 6) {
        hooks.onDrag(selected, d.d);
        return;
      }
      d.o.position.copy(d.p0);
    }
    if (!had || e.type !== 'pointerup' || ptr.size || moved >= 8) return;
    if (measuring) {
      const q = pointAt(e.clientX, e.clientY);
      if (q) addMeasure(q);
      return;
    }
    const L = hitAt(e.clientX, e.clientY, e.pointerType !== 'mouse'),
      near = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 22,
      // Un altre toc al mateix lloc passa a la peça de darrere
      role = near && selected && L.includes(selected) && L.length > 1 ? L[(L.indexOf(selected) + 1) % L.length] : L[0] || null,
      now = performance.now(),
      twice = now - tap.t < 320 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 26;
    tap = { t: twice ? 0 : now, x: e.clientX, y: e.clientY };
    if (twice) {
      selected ? focus(selected) : fit();
      return;
    }
    select(role);
  };
  // Amb ratolí, el nom de la peça surt en passar-hi per sobre
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || ptr.size || !hooks.onHover) return;
    const t = performance.now();
    if (t - hoverT < 60) return;
    hoverT = t;
    const r = measuring ? null : hitAt(e.clientX, e.clientY)[0] || null;
    if (!measuring && !panMode) canvas.style.cursor = r ? 'pointer' : '';
    hooks.onHover(r, e.clientX, e.clientY);
  });
  canvas.addEventListener('pointerleave', () => hooks.onHover && hooks.onHover(null));
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  // La roda apropa cap al punt on hi ha el cursor
  canvas.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      const r0 = goal.r;
      goal.r = zoomLim(goal.r * Math.exp(clamp(e.deltaY, -120, 120) * 0.0012));
      const k = 1 - goal.r / r0;
      if (k > 0) {
        const b = canvas.getBoundingClientRect(),
          h = r0 * Math.tan(T3.MathUtils.degToRad(camera.fov / 2)),
          nx = ((e.clientX - b.left) / b.width) * 2 - 1,
          ny = 1 - ((e.clientY - b.top) / b.height) * 2;
        goal.t
          .addScaledVector(V(1, 0, 0).applyQuaternion(camera.quaternion), nx * h * camera.aspect * k)
          .addScaledVector(V(0, 1, 0).applyQuaternion(camera.quaternion), ny * h * k);
        goal.t.clampLength(0, 90);
      }
      invalidate();
    },
    { passive: false }
  );
  canvas.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { ArrowLeft: [-0.14, 0], ArrowRight: [0.14, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
    if (k) {
      goal.th += k[0];
      goal.ph = clamp(goal.ph + k[1], LIM.min, LIM.max);
    } else if (e.key === '+' || e.key === '=') zoom(0.9);
    else if (e.key === '-') zoom(1.1);
    else return;
    e.preventDefault();
    invalidate();
  });
  canvas.addEventListener('webglcontextlost', e => {
    if (dead) return;
    e.preventDefault();
    hooks.onLost && hooks.onLost();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    invalidate();
  });

  let dirty = 2,
    last = 0,
    last0 = 0,
    slow = 16,
    seen = 0,
    ratio = Math.min(window.devicePixelRatio || 1, 2);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function invalidate() {
    dirty = 2;
  }
  let fitted = false,
    quality = 'auto';
  function setQuality(q) {
    if (q === quality && q === 'auto') return;
    quality = q;
    aoOn = q !== 'low';
    const max = window.devicePixelRatio || 1;
    ratio = q === 'low' ? Math.min(1, max) : Math.min(q === 'high' ? 2.5 : 2, max);
    renderer.setPixelRatio(ratio);
    seen = 0;
    slow = 16;
    resize();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const old = camera.aspect;
    renderer.setSize(w, h, false);
    if (ao) ao.size(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (P) {
      if (!fitted) {
        fitted = true;
        view('iso', true);
      } else {
        const k = Math.min(1, old),
          n = Math.min(1, camera.aspect);
        if (Math.abs(k - n) > 0.01) goal.r *= k / n;
      }
    }
    invalidate();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const tmp = V(0, 0, 0);
  let dead = false;
  function frame(now) {
    if (dead) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (document.hidden || !P || !canvas.clientWidth) return;
    const e = calm ? 1 : 1 - Math.exp(-dt * 11);
    let mv = 0;
    if (turning && !ptr.size) goal.th += dt * 0.32;
    for (const k of ['th', 'ph', 'r']) {
      const d = goal[k] - cam[k];
      cam[k] += d * e;
      mv += Math.abs(d) * (k === 'r' ? 0.1 / lensK : 1);
    }
    mv += cam.t.distanceTo(goal.t) + Math.abs(pad - padNow) * 0.1;
    padNow = Math.abs(pad - padNow) < 0.5 ? pad : padNow + (pad - padNow) * e;
    cam.t.lerp(goal.t, e);
    const mv0 = mv,
      e2 = calm ? 1 : 1 - Math.exp(-dt * 8);
    parts.forEach(g => {
      const d = g.position.distanceTo(g.userData.off);
      if (d > 0.2) {
        g.position.lerp(g.userData.off, e2);
        mv += 1;
      }
      if (g.userData.key === 'fan')
        g.children.forEach(u => {
          if (u.userData.t && u.position.distanceTo(u.userData.t) > 0.2) {
            u.position.lerp(u.userData.t, e2);
            mv += 1;
          }
        });
    });
    if (mv > mv0) renderer.shadowMap.needsUpdate = true;
    const spin = ST.spin && !calm;
    if (spin)
      rotors.forEach((r, i) => {
        r.rotateZ(dt * (9 + (i % 3)));
      });
    if (flow && flow.visible) stepFlow(dt);
    if (mv < 0.002 && dirty <= 0 && !spin && !(flow && flow.visible)) return;
    dirty--;
    if (mv > 1 && selBox && selected) {
      const b = roleBounds(selected);
      selBox.box.copy(b.expandByScalar(0.25));
    }
    placeCam();
    drawAll();
    if (hooks.onCam) hooks.onCam(cam.th, cam.ph);
    // Si el dispositiu no arriba a uns 30 fotogrames per segon, baixa la resolució
    if (now - last0 < 400) {
      slow = slow * 0.95 + (now - last0) * 0.05;
      if (++seen > 60 && slow > 34 && quality === 'auto' && aoOn) {
        aoOn = false;
        seen = 0;
        slow = 16;
      } else if (seen > 60 && slow > 34 && quality === 'auto' && ratio > 1) {
        ratio = Math.max(1, ratio * 0.75);
        renderer.setPixelRatio(ratio);
        resize();
        seen = 0;
        slow = 16;
      }
    }
    last0 = now;
    placePins();
    if ((dimLines && dimLines.visible) || meas) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      [...(dimLines && dimLines.visible ? dims : []), ...(meas ? meas.dims : [])].forEach(d => {
        tmp.copy(d.at).applyMatrix4(root.matrixWorld).project(camera);
        d.el.style.transform = `translate(-50%,-50%) translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h}px)`;
        d.el.style.visibility = tmp.z < 1 ? '' : 'hidden';
      });
    }
  }
  requestAnimationFrame(frame);
  // Posició a la pantalla d'un punt del muntatge, en píxels del llenç
  const toPx = v => {
    tmp.copy(v).applyMatrix4(root.matrixWorld).project(camera);
    return { x: ((tmp.x + 1) / 2) * canvas.clientWidth, y: ((1 - tmp.y) / 2) * canvas.clientHeight, ok: tmp.z < 1 };
  };
  function placePins() {
    const show = ST && ST.showPins && guideStep < 0 && !measuring && !ST.isolate;
    pinBox && (pinBox.hidden = !show);
    if (!show) return;
    const L = pins
      .map(q => {
        const it = items.find(x => x.id === q.id);
        if (!it) return null;
        const b = it.b,
          at = V((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, it.role === 'fan' ? (b.z0 + b.z1) / 2 : b.z1).add(offOf(q.id));
        return { q, ...toPx(at) };
      })
      .filter(Boolean);
    // Si dues marques es trepitgen, se separen el just
    const gap = canvas.clientWidth < 500 ? 27 : 32;
    for (let k = 0; k < 6; k++)
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          const a = L[i],
            b = L[j],
            dx = b.x - a.x || 0.1,
            dy = b.y - a.y || 0.1,
            d = Math.hypot(dx, dy);
          if (d < gap) {
            const m = (gap - d) / 2 / d;
            a.x -= dx * m;
            a.y -= dy * m;
            b.x += dx * m;
            b.y += dy * m;
          }
        }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    L.forEach(({ q, x, y, ok }) => {
      q.el.style.transform = `translate(-50%,-50%) translate(${clamp(x, 16, w - 16).toFixed(1)}px,${clamp(y, 16, h - 16).toFixed(1)}px)`;
      q.el.style.visibility = ok ? '' : 'hidden';
    });
  }
  // Rectangle que ocupa a la pantalla la peça triada
  function rectOf(id) {
    const b = roleBounds(id);
    if (b.isEmpty()) return null;
    const P2 = [];
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const v = V(x, y, z).project(camera);
      P2.push([((v.x + 1) / 2) * canvas.clientWidth, ((1 - v.y) / 2) * canvas.clientHeight]);
    }
    return { x0: Math.min(...P2.map(q => q[0])), x1: Math.max(...P2.map(q => q[0])), y0: Math.min(...P2.map(q => q[1])), y1: Math.max(...P2.map(q => q[1])) };
  }
  let pinBox = null;
  function placeCam() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!shotH && padNow > 0.5 && h) camera.setViewOffset(w, h, 0, Math.max(0, padNow - 40) / 2, w, h);
    else if (camera.view) camera.clearViewOffset();
    camera.near = Math.max(1, cam.r - 85);
    camera.far = cam.r + 330;
    camera.updateProjectionMatrix();
    const s = Math.sin(cam.ph);
    camera.position.set(cam.t.x + cam.r * s * Math.sin(cam.th), cam.t.y + cam.r * Math.cos(cam.ph), cam.t.z + cam.r * s * Math.cos(cam.th));
    camera.up.set(0, 1, 0);
    camera.lookAt(cam.t);
  }

  function skin(name) {
    const k = SKINS[name];
    hemi.intensity = k.hemi;
    key.intensity = k.key;
    floor.material.opacity = k.shadow;
    renderer.toneMappingExposure = k.exp;
    drawGrid(k.grid, k.gridA);
    tintLines();
    invalidate();
  }
  // Imatge PNG amb el fons de l'escena
  function snapshot(cb) {
    drawAll();
    const o = document.createElement('canvas');
    o.width = canvas.width;
    o.height = canvas.height;
    const x = o.getContext('2d'),
      g = x.createRadialGradient(o.width / 2, o.height * 0.45, 0, o.width / 2, o.height * 0.45, o.width * 0.8);
    g.addColorStop(0, cssColor('--stage2'));
    g.addColorStop(1, cssColor('--stage'));
    x.fillStyle = g;
    x.fillRect(0, 0, o.width, o.height);
    x.drawImage(canvas, 0, 0);
    o.toBlob(cb, 'image/png');
  }

  // Sèrie d'imatges JPEG per a l'informe. Cada una: { view, guide, explode, w, h, zoom }
  function shots(list) {
    const lens0 = camera.fov,
      ao0 = aoOn;
    aoOn = !!ao;
    if (lens0 !== 30) setLens('persp');
    const keep = { g: guideStep, st: ST, sel: selected, a: camera.aspect, cam: { ...cam, t: cam.t.clone() }, goal: { ...goal, t: goal.t.clone() } },
      out = [];
    if (selBox) selBox.visible = false;
    selected = null;
    renderer.setPixelRatio(1);
    try {
      for (const q of list) {
        renderer.setSize(q.w, q.h, false);
        if (ao) ao.size(q.w * 0.75, q.h * 0.75);
        shotH = Math.max(q.h, 640);
        camera.aspect = q.w / q.h;
        camera.updateProjectionMatrix();
        guideStep = q.guide ?? -1;
        ST = {
          ...keep.st,
          explode: q.explode || 0,
          showDims: false,
          showFlow: false,
          showAABB: false,
          isolate: false,
          clipAxis: 'none',
          xray: false,
          showCase: true,
          showGlass: true,
          showFront: true,
          showTop: true,
          showRight: true,
          showShroud: true,
          showCables: true,
          ground: 'grid',
          lens: 'persp',
          ...(q.st || {})
        };
        applyView(true);
        if (q.view === 'now') {
          cam.th = keep.cam.th;
          cam.ph = keep.cam.ph;
          cam.r = (keep.cam.r * Math.min(1, keep.a)) / Math.min(1, camera.aspect);
          cam.t.copy(keep.cam.t);
        } else view(q.view || 'iso', true);
        cam.r *= q.zoom || 0.9;
        placeCam();
        renderer.shadowMap.needsUpdate = true;
        drawAll();
        const o = document.createElement('canvas');
        o.width = q.w;
        o.height = q.h;
        const x = o.getContext('2d');
        if (q.bg !== 'none') {
          x.fillStyle = q.bg || '#e4e4e1';
          x.fillRect(0, 0, q.w, q.h);
        }
        x.drawImage(canvas, 0, 0, q.w, q.h);
        out.push(q.png ? { cv: o, w: q.w, h: q.h } : { url: o.toDataURL('image/jpeg', q.q || 0.86), w: q.w, h: q.h });
      }
    } finally {
      shotH = 0;
      guideStep = keep.g;
      ST = keep.st;
      selected = keep.sel;
      if (selBox) selBox.visible = true;
      Object.assign(cam, keep.cam);
      cam.t.copy(keep.cam.t);
      Object.assign(goal, keep.goal);
      goal.t.copy(keep.goal.t);
      renderer.setPixelRatio(ratio);
      camera.aspect = keep.a;
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      if (ao) ao.size(canvas.clientWidth, canvas.clientHeight);
      camera.updateProjectionMatrix();
      aoOn = ao0;
      if (lens0 !== 30) setLens('ortho');
      applyView(true);
      invalidate();
    }
    return out;
  }

  /* ---- exportació de la geometria visible, en mm reals ---- */
  function eachTriangle(fn, onMesh) {
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert(),
      M4 = new T3.Matrix4(),
      I4 = new T3.Matrix4(),
      a = V(0, 0, 0),
      b = V(0, 0, 0),
      c = V(0, 0, 0);
    parts.forEach(g => {
      if (!g.visible) return;
      g.traverseVisible(o => {
        if (!o.isMesh || o.userData.noExport || !o.geometry) return;
        const pos = o.geometry.attributes.position,
          ix = o.geometry.index,
          n = ix ? ix.count : pos.count;
        onMesh && onMesh(g.userData.key, o.material);
        for (let k = 0, K = o.isInstancedMesh ? o.count : 1; k < K; k++) {
          M4.multiplyMatrices(inv, o.matrixWorld);
          if (o.isInstancedMesh) {
            o.getMatrixAt(k, I4);
            M4.multiply(I4);
          }
          for (let i = 0; i + 2 < n; i += 3) {
            const q = j => (ix ? ix.getX(j) : j);
            a.fromBufferAttribute(pos, q(i)).applyMatrix4(M4);
            b.fromBufferAttribute(pos, q(i + 1)).applyMatrix4(M4);
            c.fromBufferAttribute(pos, q(i + 2)).applyMatrix4(M4);
            fn(a, b, c);
          }
        }
      });
    });
  }
  function exportSTL() {
    let n = 0;
    eachTriangle(() => n++);
    const buf = new ArrayBuffer(84 + n * 50),
      d = new DataView(buf);
    new TextEncoder().encode('PC Builder 3D - mm').forEach((v, i) => d.setUint8(i, v));
    d.setUint32(80, n, true);
    let o = 84;
    const u = V(0, 0, 0),
      w = V(0, 0, 0);
    eachTriangle((a, b, c) => {
      u.subVectors(b, a).cross(w.subVectors(c, a)).normalize();
      for (const q of [u, a, b, c]) {
        d.setFloat32(o, q.x, true);
        d.setFloat32(o + 4, -q.z, true);
        d.setFloat32(o + 8, q.y, true);
        o += 12;
      }
      d.setUint16(o, 0, true);
      o += 2;
    });
    return { data: buf, tris: n };
  }
  // OBJ + MTL: cada material conserva el color. Torna els dos textos per ficar-los en un ZIP.
  function exportOBJ() {
    const out = ['# PC Builder 3D - unitats: mm - eix Y amunt', 'mtllib model.mtl'],
      map = new Map(),
      mats = new Map();
    let n = 0,
      vi = 1,
      cur = '';
    const f = v => (Math.round(v * 100) / 100).toString();
    const vert = q => {
      const k = `${f(q.x)} ${f(q.y)} ${f(q.z)}`;
      let i = map.get(k);
      if (!i) {
        i = vi++;
        map.set(k, i);
        out.push('v ' + k);
      }
      return i;
    };
    eachTriangle(
      (a, b, c) => {
        const i = vert(a),
          j = vert(b),
          k = vert(c);
        if (i !== j && j !== k && i !== k) {
          out.push(`f ${i} ${j} ${k}`);
          n++;
        }
      },
      (k, m) => {
        const c = (m.color || new T3.Color(1, 1, 1)).clone().convertLinearToSRGB(),
          id = `${c.getHexString()}_${Math.round((m.opacity ?? 1) * 100)}`;
        if (!mats.has(id))
          mats.set(
            id,
            `newmtl m_${id}\nKd ${[c.r, c.g, c.b].map(v => v.toFixed(3)).join(' ')}\nKs ${(0.1 + 0.5 * (m.metalness || 0)).toFixed(2)} ${(0.1 + 0.5 * (m.metalness || 0)).toFixed(2)} ${(0.1 + 0.5 * (m.metalness || 0)).toFixed(2)}\nNs ${Math.round((1 - (m.roughness ?? 0.5)) * 200)}\nd ${(m.opacity ?? 1).toFixed(2)}`
          );
        if (k !== cur) {
          cur = k;
          out.push(`g ${k}`);
        }
        out.push(`usemtl m_${id}`);
      }
    );
    return { data: out.join('\n'), mtl: [...mats.values()].join('\n\n'), tris: n };
  }

  resize();
  return {
    build,
    sync(st) {
      ST = st;
      applyView(false);
    },
    applyView,
    select,
    focus,
    view,
    skin,
    invalidate,
    snapshot,
    shots,
    fit,
    zoom,
    setPad,
    setMode,
    clearMeasure,
    get mode() {
      return { turn: turning, pan: panMode, measure: measuring };
    },
    get ao() {
      return !!ao && aoOn;
    },
    // Allibera la targeta gràfica: només es fa servir en canviar d'idioma
    destroy() {
      dead = true;
      ro.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
    },
    exportSTL,
    exportOBJ,
    get selected() {
      return selected;
    },
    get items() {
      return items;
    },
    rectOf,
    hitList,
    setPins(el, l) {
      pinBox = el;
      pins = l;
      pins.forEach(q => q.el.classList.toggle('on', q.id === selected));
      invalidate();
    },
    setGuide(n) {
      guideStep = n;
      applyView(false);
    },
    _debug: {
      renderer,
      scene,
      root,
      camera,
      get parts() {
        return parts;
      }
    }
  };
}
