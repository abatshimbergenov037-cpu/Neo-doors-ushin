/* NEO Studio — 3D bólme (three.js r128): diywallar, ayna hám esik, panel, reyka, stik, mebel, ólshemler, kórinisler. */
(() => {
  'use strict';
  const M = window.NeoModel;
  const T3 = window.THREE;
  if (!T3) return;
  const V3 = (x, y, z) => new T3.Vector3(x, y, z);

  /* ---------------- diywal koordinatası ----------------
     u — bólme ishinen diywalǵa qaraǵanda shep múyeshten, v — joqarıǵa, n — bólmege qaray */
  function frame(room, w) {
    const L = +room.dims.L, W = room.zone === 'devor' ? 0 : +room.dims.W;
    switch (w) {
      case 'back': return { o: V3(-L / 2, 0, -W / 2), u: V3(1, 0, 0), n: V3(0, 0, 1), len: L };
      case 'front': return { o: V3(L / 2, 0, W / 2), u: V3(-1, 0, 0), n: V3(0, 0, -1), len: L };
      case 'left': return { o: V3(-L / 2, 0, W / 2), u: V3(0, 0, -1), n: V3(1, 0, 0), len: W };
      default: return { o: V3(L / 2, 0, -W / 2), u: V3(0, 0, 1), n: V3(-1, 0, 0), len: W };
    }
  }
  const wallPoint = (f, u, n, y = 0) => f.o.clone().addScaledVector(f.u, u).addScaledVector(f.n, n).setY(y);
  const faceRot = (v) => Math.atan2(v.x, v.z); // jergilikli +z → v baǵdarı

  /* ---------------- materiallar ---------------- */
  const std = (color, rough = 0.8, metal = 0, extra) => new T3.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal, envMapIntensity: metal > 0.5 ? 0.9 : 0.22 }, extra || {}));

  function textCanvas(text, opt = {}) {
    const fs = opt.size || 64;
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    ctx.font = `700 ${fs}px Manrope, system-ui, sans-serif`;
    const w = Math.ceil(ctx.measureText(text).width) + fs;
    c.width = w; c.height = Math.ceil(fs * 1.6);
    ctx.font = `700 ${fs}px Manrope, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (opt.bg) { ctx.fillStyle = opt.bg; const r = c.height / 2; ctx.beginPath(); ctx.moveTo(r, 0); ctx.arcTo(w, 0, w, c.height, r); ctx.arcTo(w, c.height, 0, c.height, r); ctx.arcTo(0, c.height, 0, 0, r); ctx.arcTo(0, 0, w, 0, r); ctx.fill(); }
    ctx.fillStyle = opt.color || '#8a6a3d';
    ctx.fillText(text, w / 2, c.height / 2 + 2);
    return c;
  }

  class Engine {
    constructor(host, opts = {}) {
      this.host = host;
      this.opts = opts;
      this.view = 'over';
      this.light = 'day';
      this.showFurn = true;
      this.showStik = true;
      this.texCache = {};
      this.dirty = true;
      this.alive = true;
      const r = (this.renderer = new T3.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }));
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      r.outputEncoding = T3.sRGBEncoding;
      r.toneMapping = T3.ACESFilmicToneMapping;
      r.toneMappingExposure = 1.0;
      r.shadowMap.enabled = true;
      r.shadowMap.type = T3.PCFSoftShadowMap;
      r.setClearColor(0x000000, 0);
      host.appendChild(r.domElement);
      r.domElement.className = 'gl';
      this.maxAniso = Math.min(8, r.capabilities.getMaxAnisotropy());

      const sc = (this.scene = new T3.Scene());
      try {
        const pm = new T3.PMREMGenerator(r);
        this.envTex = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture;
        sc.environment = this.envTex;
        pm.dispose();
      } catch (e) { /* env joq bolsa da isleydi */ }
      this.cam = new T3.PerspectiveCamera(38, 1, 0.05, 400);
      this.ctl = new T3.OrbitControls(this.cam, r.domElement);
      this.ctl.enableDamping = true;
      this.ctl.dampingFactor = 0.09;
      this.ctl.screenSpacePanning = true;
      this.ctl.addEventListener('change', () => (this.dirty = true));

      this.hemi = new T3.HemisphereLight(0xfff8ef, 0xcdbfae, 0.35);
      sc.add(this.hemi);
      this.sun = new T3.DirectionalLight(0xfff1dc, 1.6);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(2048, 2048);
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.025;
      sc.add(this.sun, this.sun.target);
      this.fill = new T3.PointLight(0xfff4e6, 0.25, 0, 2);
      sc.add(this.fill);
      this.root = new T3.Group();
      sc.add(this.root);

      // tańlaw (diywaldı basıw)
      this.ray = new T3.Raycaster();
      let down = null;
      const el = r.domElement;
      el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
      el.addEventListener('pointerup', (e) => {
        if (!down) return;
        const d = Math.hypot(e.clientX - down.x, e.clientY - down.y);
        down = null;
        if (d > 6 || this.view === '360') return;
        this.pick(e);
      });
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(host);
      this.resize();
      const loop = () => {
        if (!this.alive) return;
        requestAnimationFrame(loop);
        if (this.paused) return;
        const moved = this.ctl.update();
        if (this.pulse) { const k = (Date.now() - this.pulse.t0) / 1000; this.pulse.mat.opacity = k < 1.2 ? 0.1 + 0.18 * Math.abs(Math.sin(k * Math.PI * 1.6)) : 0.12; this.dirty = true; }
        if (moved || this.dirty) { this.updateWalls(); r.render(sc, this.cam); this.dirty = false; }
      };
      loop();
    }

    resize() {
      const w = this.host.clientWidth || 1, h = this.host.clientHeight || 1;
      this.renderer.setSize(w, h, false);
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.cam.aspect = w / h;
      this.cam.updateProjectionMatrix();
      this.dirty = true;
    }

    dispose() {
      this.alive = false;
      this.ro.disconnect();
      this.clear();
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }

    /* ---------------- teksturalar ---------------- */
    tex(url, opts = {}) {
      const key = url + (opts.floor ? '#f' : '');
      if (this.texCache[key]) return this.texCache[key];
      const p = new Promise((res) => {
        new T3.TextureLoader().load(url, (t) => {
          t.encoding = T3.sRGBEncoding;
          t.wrapS = t.wrapT = T3.RepeatWrapping;
          t.anisotropy = this.maxAniso;
          res(t);
        }, undefined, () => res(null));
      });
      this.texCache[key] = p;
      return p;
    }

    floorTex(kind) {
      const key = 'floor:' + kind;
      if (this.texCache[key]) return this.texCache[key];
      const src = { oak: 'tex/wood-natural-oak.jpg', light: 'tex/wood-white-oak.jpg', herring: 'tex/wood-teak.jpg', dark: 'tex/wood-grey-oak.jpg' }[kind] || 'tex/wood-natural-oak.jpg';
      const p = new Promise((res) => {
        const img = new Image();
        img.onload = () => {
          // parket: 2.4 × 2.4 m, taqtay 0.2 × 1.2 m, araları jıljıǵan
          const S = 1536, c = document.createElement('canvas');
          c.width = c.height = S;
          const x = c.getContext('2d');
          const px = S / 2.4, pw = 0.2 * px, pl = 1.2 * px;
          let seed = 7;
          const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
          for (let i = 0; i < 12; i++) {
            const off = (i % 3) * pl / 3 + rnd() * 40;
            for (let j = -1; j < 3; j++) {
              const y0 = j * pl + off;
              const sx = rnd() * (img.width - pw * img.width / (1.22 * px)), sy = rnd() * img.height * 0.5;
              x.save();
              x.beginPath(); x.rect(i * pw, y0, pw, pl); x.clip();
              x.filter = `brightness(${0.93 + rnd() * 0.1}) saturate(1.05)`;
              x.drawImage(img, sx, sy, img.width * 0.2 / 1.22, img.height * 1.2 / 2.8, i * pw, y0, pw, pl);
              x.restore();
              x.fillStyle = 'rgba(40,25,15,.35)';
              x.fillRect(i * pw, y0, pw, 2);
            }
            x.fillStyle = 'rgba(40,25,15,.3)';
            x.fillRect(i * pw, 0, 1.5, S);
          }
          const t = new T3.CanvasTexture(c);
          t.encoding = T3.sRGBEncoding;
          t.wrapS = t.wrapT = T3.RepeatWrapping;
          t.anisotropy = this.maxAniso;
          res(t);
        };
        img.onerror = () => res(null);
        img.src = src;
      });
      this.texCache[key] = p;
      return p;
    }

    /* ---------------- tazalaw ---------------- */
    clear() {
      this.root.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map && m.map.isCanvasTexture && !m.map.shared) m.map.dispose(); m.dispose(); });
      });
      this.root.clear();
      this.walls = {};
      this.pickables = [];
      this.lampMesh = null;
      this.pulse = null;
    }

    /* ---------------- bólmeni qurıw ---------------- */
    async setRoom(room, vi, style, keepCam) {
      const token = (this.token = (this.token || 0) + 1);
      const V = room.variants[vi] || room.variants[0];
      const ids = new Set();
      Object.values(V.walls).forEach((w) => (w.segs || []).forEach((s) => s.p && ids.add(s.p)));
      const S = M.STYLES[style] || M.STYLES.modern;
      const texs = {};
      await Promise.all([...ids].map(async (id) => { const P = M.panel(id); if (P) texs[id] = await this.tex(P.tex); }));
      const floor = await this.floorTex(S.floor);
      if (token !== this.token) return; // jańası baslandı
      const sameDims = this.room && this.room.dims.L === room.dims.L && this.room.dims.W === room.dims.W && this.room.dims.H === room.dims.H && this.room.zone === room.zone && this.room.accent === room.accent;
      this.clear();
      this.room = JSON.parse(JSON.stringify(room));
      this.vi = vi;
      this.style = style;
      this.S = S;
      this.build(room, V, texs, floor, S);
      if (!keepCam || !sameDims) this.setView(this.view, true);
      this.applyLight();
      this.dirty = true;
      if (this.opts.onBuilt) this.opts.onBuilt();
    }

    build(room, V, texs, floorTex, S) {
      const L = +room.dims.L, H = +room.dims.H;
      const solo = room.zone === 'devor';
      const W = solo ? 1.6 : +room.dims.W;
      const T = 0.12;
      const ops = M.openings(room);
      const root = this.root;

      // pol
      const fl = new T3.Mesh(new T3.PlaneGeometry(L, W), std(0xffffff, 0.62, 0, { map: null }));
      if (floorTex) { const t = floorTex.clone(); t.needsUpdate = true; t.repeat.set(L / 2.4, W / 2.4); fl.material.map = t; }
      else fl.material.color.set('#b08d68');
      fl.rotation.x = -Math.PI / 2;
      if (solo) fl.position.z = W / 2;
      fl.receiveShadow = true;
      root.add(fl);
      // poldıń qalıńlıǵı (sırttan kórinedi)
      const slab = new T3.Mesh(new T3.BoxGeometry(L + 2 * T, 0.12, W + (solo ? T : 2 * T)), std('#e9e2d7', 0.95));
      slab.position.set(0, -0.061, solo ? (W - T) / 2 : 0);
      slab.receiveShadow = true;
      root.add(slab);

      // shift
      if (!solo) {
        const ce = new T3.Mesh(new T3.PlaneGeometry(L, W), std('#f7f5f1', 0.95));
        ce.rotation.x = Math.PI / 2;
        ce.position.y = H;
        root.add(ce);
        this.ceiling = ce;
      } else this.ceiling = null;

      const walls = M.wallsOf(room);
      walls.forEach((w) => {
        const f = frame(room, w);
        if (solo) f.o.z = 0;
        const g = new T3.Group();
        const m = new T3.Matrix4().makeBasis(f.u, V3(0, 1, 0), f.n);
        m.setPosition(f.o);
        g.matrixAutoUpdate = false;
        g.matrix.copy(m);
        g.userData = { wall: w, f };
        root.add(g);
        this.walls[w] = g;
        const spec = V.walls[w] || { segs: [{ f: 1, p: null }], paint: S.paint };
        const wo = ops[w] || [];
        this.buildWall(g, w, f, room, spec, wo, texs, H, T, S, V);
      });

      // shift karnizi hám LED
      if (!solo) {
        const corn = std('#fbfaf7', 0.9);
        walls.forEach((w) => {
          const g = this.walls[w], len = g.userData.f.len;
          const c = new T3.Mesh(new T3.BoxGeometry(len, 0.09, 0.09), corn);
          c.position.set(len / 2, H - 0.045, 0.045);
          g.add(c);
          const led = new T3.Mesh(new T3.BoxGeometry(len - 0.1, 0.015, 0.01), new T3.MeshBasicMaterial({ color: 0xffd9a0 }));
          led.position.set(len / 2, H - 0.1, 0.1);
          led.userData.led = true;
          g.add(led);
        });
        // shift shırası
        const lamp = new T3.Mesh(new T3.CylinderGeometry(0.28, 0.28, 0.04, 40), std('#ffffff', 0.4, 0, { emissive: '#fff2dc', emissiveIntensity: 0.6 }));
        lamp.position.set(0, H - 0.02, 0);
        lamp.userData.lamp = true;
        root.add(lamp);
        this.lampMesh = lamp;
      }

      // mebel
      this.furn = new T3.Group();
      root.add(this.furn);
      if (!solo && room.showFurn !== false && L * W <= 100.5 && room.furn && room.furn !== 'none') {
        try { buildFurniture(this.furn, room, S, ops); } catch (e) { console.warn(e); }
      }
      this.furn.visible = this.showFurn;
      this.furn.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

      // ólshemler
      this.dims = new T3.Group();
      root.add(this.dims);
      this.buildDims(L, W, H, solo);

      // jarıq ornı
      const winWall = room.win && room.win.wall !== 'none' && ops[room.win.wall] && ops[room.win.wall].length ? room.win.wall : null;
      const ff = winWall ? frame(room, winWall) : null;
      const R = Math.max(L, W, H);
      if (ff) {
        const c = wallPoint(ff, ff.len / 2, 0, H * 0.6);
        this.sun.position.copy(c).addScaledVector(ff.n, -R * 1.4).add(V3(0, R * 0.9, 0)).addScaledVector(ff.u, R * 0.35);
        this.sun.target.position.set(0, 0, 0).addScaledVector(ff.n, 0.1);
      } else {
        this.sun.position.set(R * 0.6, R * 1.6, R * 1.1);
        this.sun.target.position.set(0, 0, 0);
      }
      const sc = this.sun.shadow.camera;
      sc.left = sc.bottom = -R * 0.9; sc.right = sc.top = R * 0.9; sc.near = 0.5; sc.far = R * 5;
      sc.updateProjectionMatrix();
      this.fill.position.set(0, H * 0.85, 0);
      this.hasWindow = !!ff;
    }

    buildWall(g, w, f, room, spec, wo, texs, H, T, S, V) {
      const len = f.len;
      // diywal (tesikleri menen)
      const sh = new T3.Shape();
      sh.moveTo(-T, 0); sh.lineTo(len + T, 0); sh.lineTo(len + T, H + 0.001); sh.lineTo(-T, H + 0.001); sh.lineTo(-T, 0);
      wo.forEach((o) => {
        const p = new T3.Path();
        p.moveTo(o.u0, Math.max(o.v0, 0.0005)); p.lineTo(o.u0, o.v1); p.lineTo(o.u1, o.v1); p.lineTo(o.u1, Math.max(o.v0, 0.0005)); p.lineTo(o.u0, Math.max(o.v0, 0.0005));
        sh.holes.push(p);
      });
      const wg = new T3.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false });
      const wm = new T3.Mesh(wg, std(spec.paint || S.paint, 0.93));
      wm.position.z = -T;
      wm.castShadow = wm.receiveShadow = true;
      wm.userData = { wall: w, seg: -1 };
      g.add(wm);
      this.pickables.push(wm);
      // diywal ústi (sırttan kesik kórinedi)
      const capM = std('#d9d0c3', 0.95);
      const cap = new T3.Mesh(new T3.BoxGeometry(len + 2 * T, 0.005, T), capM);
      cap.position.set(len / 2, H + 0.003, -T / 2);
      g.add(cap);

      // panel bólekleri
      const srs = M.segRanges(room, w, spec);
      const stikCol = M.stikColor(V.stik);
      let maxT = 0;
      srs.forEach((sr, k) => {
        const P = sr.p && M.panel(sr.p);
        if (!P) return;
        const t = Math.max(0.005, (P.t || 5) / 1000);
        maxT = Math.max(maxT, t);
        const rects = freeRects(sr.a, sr.b, H, wo);
        const geo = rectGeo(rects, sr.a, P.w, P.h, t);
        const tx = texs[sr.p];
        const mat = std(tx ? '#ffffff' : P.color, P.rough != null ? P.rough : 0.7, P.metal || 0, { envMapIntensity: P.metal > 0.5 ? 0.9 : P.rough < 0.4 ? 0.4 : 0.25 });
        if (tx) { mat.map = tx; tx.shared = true; }
        if (P.kind === 'reyka' && tx) { mat.bumpMap = tx; mat.bumpScale = 0.012; }
        const pm = new T3.Mesh(geo, mat);
        pm.receiveShadow = true;
        pm.castShadow = false;
        pm.userData = { wall: w, seg: k };
        g.add(pm);
        this.pickables.push(pm);
        // panel qırları (qalıńlıǵı): bólektiń shetlerinde
        const edgeM = std(P.color, 0.8);
        [sr.a, sr.b].forEach((u, j) => {
          const ok = (j === 0 && (k === 0 || !srs[k - 1].p)) || (j === 1 && (k === srs.length - 1 || !srs[k + 1].p));
          if (!ok || u <= 0.001 || u >= len - 0.001) return;
          const e = new T3.Mesh(new T3.BoxGeometry(0.004, H, t), edgeM);
          e.position.set(u + (j ? -0.002 : 0.002), H / 2, t / 2);
          g.add(e);
        });
        // shegaralar: stik yamasa jińishke sızıq
        const joints = [];
        if (P.kind !== 'reyka') for (let u = sr.a + P.w; u < sr.b - 0.01; u += P.w) joints.push(u);
        if (k > 0 && srs[k - 1].p) joints.push(sr.a);
        const sm = stikCol ? std(stikCol, 0.32, 0.75) : new T3.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 });
        const sw = stikCol ? 0.01 : 0.0022, sd = stikCol ? 0.006 : 0.001;
        joints.forEach((u) => {
          vSpans(u, H, wo).forEach(([a, b]) => {
            const s = new T3.Mesh(new T3.BoxGeometry(sw, b - a, sd), sm);
            s.position.set(u, (a + b) / 2, t + sd / 2);
            s.userData.stik = !!stikCol;
            g.add(s);
          });
        });
        if (P.kind !== 'reyka') for (let v = P.h; v < H - 0.01; v += P.h) {
          hSpans(sr.a, sr.b, v, wo).forEach(([a, b]) => {
            const s = new T3.Mesh(new T3.BoxGeometry(b - a, sw, sd), sm);
            s.position.set((a + b) / 2, v, t + sd / 2);
            s.userData.stik = !!stikCol;
            g.add(s);
          });
        }
      });

      // plintus
      const skM = std(S.floor === 'dark' ? '#2e2a27' : '#f4f1ec', 0.6);
      hSpans(0, len, 0.03, wo).forEach(([a, b]) => {
        if (b - a < 0.02) return;
        const s = new T3.Mesh(new T3.BoxGeometry(b - a, 0.07, 0.014), skM);
        s.position.set((a + b) / 2, 0.035, maxT + 0.007);
        s.castShadow = false;
        s.receiveShadow = true;
        g.add(s);
      });

      // ayna hám esik
      wo.forEach((o) => (o.kind === 'window' ? this.buildWindow(g, o, T, H) : this.buildDoor(g, o, T, maxT, S)));
    }

    buildWindow(g, o, T, H) {
      const w = o.u1 - o.u0, h = o.v1 - o.v0, cx = (o.u0 + o.u1) / 2, cy = (o.v0 + o.v1) / 2;
      const fm = std('#f6f6f4', 0.45);
      const fz = -T * 0.55, fw = 0.06, fd = 0.07;
      const add = (bw, bh, x, y) => { const b = new T3.Mesh(new T3.BoxGeometry(bw, bh, fd), fm); b.position.set(x, y, fz); b.castShadow = true; g.add(b); };
      add(w, fw, cx, o.v0 + fw / 2); add(w, fw, cx, o.v1 - fw / 2); add(fw, h, o.u0 + fw / 2, cy); add(fw, h, o.u1 - fw / 2, cy);
      if (w > 1.0) add(fw * 0.8, h, cx, cy);
      const gl = new T3.Mesh(new T3.PlaneGeometry(w - fw, h - fw), new T3.MeshStandardMaterial({ color: 0xdfeaf2, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false }));
      gl.position.set(cx, cy, fz);
      g.add(gl);
      // sırtta — aspan (jaqtı fon)
      const sky = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: 0xe9f1f8 }));
      sky.position.set(cx, cy, -T - 0.004);
      sky.userData.sky = true;
      g.add(sky);
      // podokonnik
      const sill = new T3.Mesh(new T3.BoxGeometry(w + 0.12, 0.03, T * 0.6 + 0.1), std('#fbfaf8', 0.5));
      sill.position.set(cx, o.v0 - 0.015, -T * 0.3 + 0.05);
      sill.receiveShadow = true;
      g.add(sill);
      // perde
      const ch = Math.min(H - 0.1, o.v1 + 0.35);
      const cm = std('#f3efe8', 0.95, 0, { side: T3.DoubleSide, transparent: true, opacity: 0.93 });
      [-1, 1].forEach((s) => {
        const pw = Math.min(0.5, w * 0.25 + 0.14);
        const geo = new T3.PlaneGeometry(pw, ch - 0.02, 24, 1);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) / pw) * Math.PI * 7) * 0.035);
        geo.computeVertexNormals();
        const c = new T3.Mesh(geo, cm);
        c.position.set(s < 0 ? o.u0 - pw * 0.3 : o.u1 + pw * 0.3, (ch - 0.02) / 2 + 0.02, 0.16);
        c.castShadow = true;
        g.add(c);
      });
      const rod = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, w + 0.8, 12), std('#2b2b2b', 0.4, 0.6));
      rod.rotation.z = Math.PI / 2;
      rod.position.set(cx, ch, 0.16);
      g.add(rod);
    }

    buildDoor(g, o, T, pt, S) {
      const w = o.u1 - o.u0, h = o.v1 - o.v0, cx = (o.u0 + o.u1) / 2;
      const dark = S.floor === 'dark';
      const leafM = std(dark ? '#3b3430' : '#f1eee8', 0.55);
      const frM = std(dark ? '#2e2825' : '#f7f5f1', 0.55);
      const jw = 0.04;
      // karobka
      [[jw, h, o.u0 + jw / 2, h / 2], [jw, h, o.u1 - jw / 2, h / 2], [w, jw, cx, h - jw / 2]].forEach(([bw, bh, x, y]) => {
        const b = new T3.Mesh(new T3.BoxGeometry(bw, bh, T + 0.004), frM);
        b.position.set(x, y, -T / 2);
        g.add(b);
      });
      // nalichnik
      const nw = 0.07, nt = 0.014;
      [[nw, h + nw, o.u0 - nw / 2, (h + nw) / 2], [nw, h + nw, o.u1 + nw / 2, (h + nw) / 2], [w + 2 * nw, nw, cx, h + nw / 2]].forEach(([bw, bh, x, y]) => {
        const b = new T3.Mesh(new T3.BoxGeometry(bw, bh, nt), frM);
        b.position.set(x, y, pt + nt / 2);
        b.castShadow = true;
        g.add(b);
      });
      // polotno
      const lw = w - 2 * jw - 0.006, lh = h - jw - 0.008;
      const leaf = new T3.Mesh(new T3.BoxGeometry(lw, lh, 0.04), leafM);
      leaf.position.set(cx, lh / 2 + 0.004, -0.03);
      leaf.castShadow = true;
      g.add(leaf);
      // polotnodaǵı naǵıs
      const inl = std(dark ? '#2c2623' : '#e6e1d8', 0.6);
      [[0.62, 0.72], [0.62, 0.28]].forEach(([fy, fh]) => {
        const p = new T3.Mesh(new T3.BoxGeometry(lw * 0.7, lh * 0.36, 0.006), inl);
        p.position.set(cx, lh * fy - 0.02 + (fy > 0.5 ? 0.02 : 0) + (fh - 0.5) * 0, -0.007);
        g.add(p);
      });
      const hd = new T3.Mesh(new T3.BoxGeometry(0.13, 0.025, 0.05), std('#1f1f1f', 0.35, 0.8));
      hd.position.set(o.u1 - jw - 0.12, 1.0, 0.0);
      g.add(hd);
    }

    buildDims(L, W, H, solo) {
      const g = this.dims;
      const col = 0xb59a6e;
      const lm = new T3.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 });
      const seg = (a, b) => { const geo = new T3.BufferGeometry().setFromPoints([a, b]); g.add(new T3.Line(geo, lm)); };
      const R = Math.max(L, W, H);
      const off = Math.max(0.35, R * 0.07), tk = Math.max(0.08, R * 0.018);
      const label = (txt, p) => {
        const c = textCanvas(txt, { size: 56, color: '#8a6d3e' });
        const t = new T3.CanvasTexture(c);
        t.encoding = T3.sRGBEncoding;
        const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
        const hh = Math.max(0.2, R * 0.045);
        s.scale.set(hh * c.width / c.height, hh, 1);
        s.position.copy(p);
        s.renderOrder = 10;
        g.add(s);
      };
      const fz = solo ? W + off : W / 2 + off;
      seg(V3(-L / 2, 0, fz), V3(L / 2, 0, fz));
      seg(V3(-L / 2, 0, fz - tk), V3(-L / 2, 0, fz + tk));
      seg(V3(L / 2, 0, fz - tk), V3(L / 2, 0, fz + tk));
      label(fmtM(L), V3(0, 0, fz + off * 0.75));
      if (!solo) {
        const rx = L / 2 + off;
        seg(V3(rx, 0, -W / 2), V3(rx, 0, W / 2));
        seg(V3(rx - tk, 0, -W / 2), V3(rx + tk, 0, -W / 2));
        seg(V3(rx - tk, 0, W / 2), V3(rx + tk, 0, W / 2));
        label(fmtM(W), V3(rx + off * 0.8, 0, 0));
      }
      const hx = L / 2 + off * 0.6, hz = solo ? 0 : -W / 2;
      seg(V3(hx, 0, hz), V3(hx, H, hz));
      seg(V3(hx - tk, H, hz), V3(hx + tk, H, hz));
      label(fmtM(H), V3(hx + off * 0.9, H / 2, hz));
    }

    /* ---------------- diywallardı kórsetiw/jasırıw (kamera tárepindegiler) ---------------- */
    updateWalls() {
      if (!this.walls) return;
      const cp = this.cam.position;
      const inside = this.view === 'in' || this.view === '360';
      Object.values(this.walls).forEach((g) => {
        const f = g.userData.f;
        const c = f.o.clone().addScaledVector(f.u, f.len / 2);
        const vis = inside || this.room.zone === 'devor' || f.n.dot(cp.clone().sub(c)) > -0.05;
        if (g.visible !== vis) { g.visible = vis; }
      });
      if (this.ceiling) this.ceiling.visible = inside;
      if (this.lampMesh) this.lampMesh.visible = inside;
      if (this.dims) {
        this.dims.visible = this.view === 'over' || this.view === 'top';
        // ólshem sızıqları kamera tárepine ótedi — diywal artında qalmasın
        this.dims.scale.x = cp.x < 0 ? -1 : 1;
        if (this.room.zone !== 'devor') this.dims.scale.z = cp.z < 0 ? -1 : 1;
      }
    }

    /* ---------------- kórinisler ---------------- */
    setView(v, instant) {
      this.view = v;
      const room = this.room;
      if (!room) return;
      const L = +room.dims.L, H = +room.dims.H, solo = room.zone === 'devor';
      const W = solo ? 1.6 : +room.dims.W;
      const ctl = this.ctl, cam = this.cam;
      const af = frame(room, room.accent || 'back');
      if (solo) af.o.z = 0;
      const D = solo ? W : M.wallLen(room, room.accent === 'back' || room.accent === 'front' ? 'left' : 'back');
      ctl.enableZoom = true; ctl.enablePan = true; ctl.rotateSpeed = 0.8; ctl.minPolarAngle = 0; ctl.maxPolarAngle = Math.PI * 0.495;
      ctl.minDistance = 0.01; ctl.maxDistance = 400; ctl.minAzimuthAngle = -Infinity; ctl.maxAzimuthAngle = Infinity;
      if (v === 'over' || v === 'top') {
        cam.fov = 38;
        const R = 0.5 * Math.sqrt(L * L + W * W + H * H);
        const asp = Math.min(1, cam.aspect || 1);
        const dist = (R / Math.sin((cam.fov * Math.PI) / 360)) * (asp < 1 ? 1.12 / Math.pow(Math.max(0.5, asp), 0.85) : 1.18);
        const tgt = solo ? V3(0, H * 0.45, W * 0.3) : V3(0, H * 0.32, 0);
        let dir;
        if (v === 'top') dir = V3(0, 1, 0).addScaledVector(af.n, 0.18).normalize();
        else if (solo) dir = af.n.clone().multiplyScalar(1.4).add(V3(0, 0.38, 0)).addScaledVector(af.u, 0.32).normalize();
        else dir = af.n.clone().multiplyScalar(1.25).add(V3(0, 1.0, 0)).addScaledVector(af.u, 0.95 * this.camSide()).normalize();
        cam.position.copy(tgt).addScaledVector(dir, dist * (v === 'top' ? 0.95 : 1));
        ctl.target.copy(tgt);
        ctl.minDistance = R * 0.5; ctl.maxDistance = R * 6;
      } else {
        // ishinen: qarama-qarsı diywal qasınan aktsent diywalǵa qaraw; 360 — bólme ortasınan
        cam.fov = v === '360' ? 72 : 62;
        const eye = Math.min(1.55, H * 0.55);
        const pos = v === '360' ? V3(0, eye, 0) : wallPoint(af, af.len * 0.5, Math.max(0.6, D - 0.45), eye).addScaledVector(af.u, -af.len * 0.12);
        const look = wallPoint(af, af.len / 2, 0, Math.min(H * 0.45, 1.3));
        const dir = look.clone().sub(pos).normalize();
        cam.position.copy(pos);
        ctl.target.copy(pos).addScaledVector(dir, 0.05);
        ctl.enableZoom = false; ctl.enablePan = false; ctl.rotateSpeed = -0.35; ctl.minPolarAngle = Math.PI * 0.18; ctl.maxPolarAngle = Math.PI * 0.82;
        ctl.minDistance = ctl.maxDistance = 0.05;
      }
      cam.near = 0.03;
      cam.updateProjectionMatrix();
      ctl.update();
      this.dirty = true;
    }

    // kamera qaysı tárepte turadı: sol táreptegi diywal jasırınadı — kóbirek panelli diywal kórinip tursın
    camSide() {
      const room = this.room, V = room.variants[this.vi] || room.variants[0];
      const acc = room.accent || 'back';
      const f = frame(room, acc);
      const ops = M.openings(room);
      const sides = M.WALLS.filter((w) => w !== acc && w !== M.OPP[acc]);
      const score = (w) => {
        const spec = V.walls[w];
        const pan = spec ? M.segRanges(room, w, spec).reduce((s, r) => s + (r.p ? r.b - r.a : 0), 0) / Math.max(0.1, M.wallLen(room, w)) : 0;
        return pan * 10 + (ops[w].some((o) => o.kind === 'window') ? 1 : 0) - (ops[w].some((o) => o.kind === 'door') ? 0.5 : 0);
      };
      // +u tárepindegi diywal
      const plus = sides.find((w) => frame(room, w).n.dot(f.u) < -0.5);
      const minus = sides.find((w) => w !== plus);
      return score(plus) > score(minus) ? -1 : 1;
    }

    zoomBy(k) {
      if (this.view === 'in' || this.view === '360') { this.cam.fov = M.clamp(this.cam.fov * k, 30, 90); this.cam.updateProjectionMatrix(); this.dirty = true; return; }
      const off = this.cam.position.clone().sub(this.ctl.target).multiplyScalar(k);
      const d = M.clamp(off.length(), this.ctl.minDistance, this.ctl.maxDistance);
      this.cam.position.copy(this.ctl.target).add(off.setLength(d));
      this.dirty = true;
    }

    /* ---------------- jarıq ---------------- */
    setLight(l) { this.light = l; this.applyLight(); }
    applyLight() {
      const ev = this.light === 'evening';
      this.hemi.intensity = ev ? 0.16 : 0.45;
      this.sun.intensity = ev ? 0 : this.hasWindow ? 1.0 : 0.75;
      this.sun.castShadow = !ev;
      this.fill.intensity = ev ? 0.9 : 0.1;
      this.fill.color.set(ev ? '#ffd29a' : '#fff4e6');
      this.renderer.toneMappingExposure = ev ? 0.85 : 0.9;
      if (this.scene.environment !== undefined) this.scene.environment = ev ? null : this.envTex;
      this.root.traverse((o) => {
        if (o.userData.led) o.visible = ev;
        if (o.userData.sky) o.material.color.set(ev ? '#1e2a3a' : '#e9f1f8');
        if (o.userData.lamp) o.material.emissiveIntensity = ev ? 1.6 : 0.4;
        if (o.userData.glow) { o.material.emissive.set(ev ? '#ffd9a0' : '#000000'); o.material.emissiveIntensity = ev ? 1.2 : 0; }
      });
      if (ev && !this.eveLights) {
        this.eveLights = new T3.Group();
        this.scene.add(this.eveLights);
      }
      if (this.eveLights) {
        this.eveLights.clear();
        if (ev && this.room) {
          const H = +this.room.dims.H;
          // LED karniz jarıǵı — diywallardı jumsaq jaqtılandıradı
          M.wallsOf(this.room).forEach((w) => {
            const f = frame(this.room, w);
            const p = new T3.PointLight(0xffc98a, 0.32, Math.max(4, f.len), 1.6);
            p.position.copy(wallPoint(f, f.len / 2, 0.35, H - 0.25));
            this.eveLights.add(p);
          });
        }
      }
      this.dirty = true;
    }

    setFurniture(on) { this.showFurn = on; if (this.furn) this.furn.visible = on; this.dirty = true; }
    setStik(on) { this.showStik = on; this.root.traverse((o) => { if (o.userData.stik !== undefined && o.userData.stik) o.visible = on; }); this.dirty = true; }

    /* ---------------- tańlaw ---------------- */
    pick(e) {
      const r = this.renderer.domElement.getBoundingClientRect();
      const p = new T3.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(p, this.cam);
      const vis = this.pickables.filter((m) => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
      const hits = this.ray.intersectObjects(vis.concat(this.showFurn && this.furn ? [this.furn] : []), true);
      if (!hits.length) return;
      const h = hits[0].object;
      if (!h.userData || !h.userData.wall) return; // mebel
      let seg = h.userData.seg;
      if (seg < 0) { // boyalǵan jer: qaysı bólek ekenin u boyınsha tabamız
        const g = this.walls[h.userData.wall];
        const loc = g.worldToLocal(hits[0].point.clone());
        const srs = M.segRanges(this.room, h.userData.wall, (this.room.variants[this.vi] || {}).walls ? this.room.variants[this.vi].walls[h.userData.wall] : null);
        const s = srs.find((x) => loc.x >= x.a - 1e-3 && loc.x <= x.b + 1e-3);
        seg = s ? s.i : 0;
      }
      if (this.opts.onPick) this.opts.onPick(h.userData.wall, seg);
    }

    highlight(wall) {
      if (this.hl) { this.hl.parent && this.hl.parent.remove(this.hl); this.hl.geometry.dispose(); this.hl.material.dispose(); this.hl = null; this.pulse = null; }
      if (!wall || !this.walls || !this.walls[wall]) { this.dirty = true; return; }
      const g = this.walls[wall], f = g.userData.f, H = +this.room.dims.H;
      const m = new T3.MeshBasicMaterial({ color: 0xd9b26a, transparent: true, opacity: 0.2, depthWrite: false });
      const hl = new T3.Mesh(new T3.PlaneGeometry(f.len, H), m);
      hl.position.set(f.len / 2, H / 2, 0.035);
      hl.renderOrder = 5;
      g.add(hl);
      this.hl = hl;
      this.pulse = { t0: Date.now(), mat: m };
      this.dirty = true;
    }

    /* ---------------- súwret ---------------- */
    snapshot(w = 1600, h = 1000, view) {
      const r = this.renderer;
      const prev = { pr: r.getPixelRatio(), w: this.host.clientWidth, h: this.host.clientHeight, view: this.view, pos: this.cam.position.clone(), tgt: this.ctl.target.clone(), fov: this.cam.fov, hl: this.hl };
      if (this.hl) this.hl.visible = false;
      r.setPixelRatio(1);
      r.setSize(w, h, false);
      this.cam.aspect = w / h;
      this.cam.updateProjectionMatrix();
      if (view && view !== this.view) this.setView(view, true);
      else if (view) this.setView(view, true);
      this.updateWalls();
      r.setClearColor(0xf3ede4, 1); // JPEG-te móldir fon qara bolıp ketpesin
      r.render(this.scene, this.cam);
      const url = r.domElement.toDataURL('image/jpeg', 0.9);
      r.setClearColor(0x000000, 0);
      r.setPixelRatio(prev.pr);
      this.view = prev.view;
      this.cam.position.copy(prev.pos);
      this.ctl.target.copy(prev.tgt);
      this.cam.fov = prev.fov;
      if (view) this.setViewLimits(prev.view);
      this.resize();
      if (this.hl) this.hl.visible = true;
      this.ctl.update();
      this.updateWalls();
      r.render(this.scene, this.cam);
      return url;
    }
    setViewLimits(v) { // kamera ornın ózgertpey tek sheklerin qaytarıw
      const pos = this.cam.position.clone(), tgt = this.ctl.target.clone(), fov = this.cam.fov;
      this.setView(v, true);
      this.cam.position.copy(pos); this.ctl.target.copy(tgt); this.cam.fov = fov; this.cam.updateProjectionMatrix();
    }
  }

  const fmtM = (n) => Number(n).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m';

  /* ---------------- geometriya járdemshileri ---------------- */
  // [a,b] × [0,H] tesiklersiz tórtmúyeshlerge
  function freeRects(a, b, H, ops) {
    const xs = [a, b];
    ops.forEach((o) => { if (o.u0 > a && o.u0 < b) xs.push(o.u0); if (o.u1 > a && o.u1 < b) xs.push(o.u1); });
    xs.sort((x, y) => x - y);
    const out = [];
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1];
      if (x1 - x0 < 1e-4) continue;
      let sp = [[0, H]];
      ops.forEach((o) => {
        if (o.u0 < x1 - 1e-6 && o.u1 > x0 + 1e-6) {
          const nx = [];
          sp.forEach(([s, e]) => { if (o.v1 <= s || o.v0 >= e) nx.push([s, e]); else { if (o.v0 > s) nx.push([s, o.v0]); if (o.v1 < e) nx.push([o.v1, e]); } });
          sp = nx;
        }
      });
      sp.forEach(([s, e]) => { if (e - s > 1e-4) out.push([x0, x1, s, e]); });
    }
    return out;
  }
  function rectGeo(rects, a, pw, ph, z) {
    const pos = [], uv = [], nor = [], idx = [];
    rects.forEach(([x0, x1, y0, y1]) => {
      const i = pos.length / 3;
      [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y]) => { pos.push(x, y, z); uv.push((x - a) / pw, y / ph); nor.push(0, 0, 1); });
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    });
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    return g;
  }
  function vSpans(u, H, ops) {
    let sp = [[0, H]];
    ops.forEach((o) => {
      if (o.u0 < u - 1e-6 && o.u1 > u + 1e-6) {
        const nx = [];
        sp.forEach(([s, e]) => { if (o.v1 <= s || o.v0 >= e) nx.push([s, e]); else { if (o.v0 > s) nx.push([s, o.v0]); if (o.v1 < e) nx.push([o.v1, e]); } });
        sp = nx;
      }
    });
    return sp.filter(([s, e]) => e - s > 0.01);
  }
  function hSpans(a, b, v, ops) {
    let sp = [[a, b]];
    ops.forEach((o) => {
      if (o.v0 < v && o.v1 > v) {
        const nx = [];
        sp.forEach(([s, e]) => { if (o.u1 <= s || o.u0 >= e) nx.push([s, e]); else { if (o.u0 > s) nx.push([s, o.u0]); if (o.u1 < e) nx.push([o.u1, e]); } });
        sp = nx;
      }
    });
    return sp.filter(([s, e]) => e - s > 0.01);
  }

  /* ================= MEBEL ================= */
  function rbox(w, h, d, mat, r = 0.02) {
    const rr = Math.max(0, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002));
    const geo = rr > 0.003 && T3.RoundedBoxGeometry ? new T3.RoundedBoxGeometry(w, h, d, 2, rr) : new T3.BoxGeometry(w, h, d);
    return new T3.Mesh(geo, mat);
  }
  function at(o, x, y, z, ry) { o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; }
  function cyl(rt, rb, h, mat, seg = 24) { return new T3.Mesh(new T3.CylinderGeometry(rt, rb, h, seg), mat); }

  function mats(S) {
    return {
      fabric: std(S.fabric, 0.96),
      fabric2: std(shade(S.fabric, -0.12), 0.96),
      wood: std(S.wood, 0.6),
      white: std('#f3f1ec', 0.55),
      black: std('#1e1e1e', 0.4, 0.5),
      metal: std('#b89a62', 0.3, 0.9),
      linen: std('#f5f2ec', 0.95),
      green: std('#4f6b3c', 0.85),
      green2: std('#6b8a4d', 0.85),
      pot: std('#d9d3c9', 0.7),
      screen: std('#0d0e10', 0.18, 0.2),
      marble: std('#ece9e3', 0.2),
      glass: new T3.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.25 }),
      mirror: std('#e7ecef', 0.04, 1.0),
      shadeM: std('#fbf4e6', 0.9, 0, { emissive: '#000000', side: T3.DoubleSide }),
      rug: std(shade(S.fabric, 0.12), 1.0)
    };
  }
  function shade(hex, k) {
    const c = new T3.Color(hex);
    const hsl = {};
    c.getHSL(hsl);
    c.setHSL(hsl.h, hsl.s, M.clamp(hsl.l + k, 0, 1));
    return '#' + c.getHexString();
  }

  // bólshekler (jergilikli: aldı +z, ortası polda)
  const F = {
    sofa(m, w = 2.3, d = 0.92) {
      const g = new T3.Group();
      g.add(at(rbox(w, 0.24, d, m.fabric2, 0.04), 0, 0.2, 0));
      const n = w > 2 ? 3 : 2, cw = (w - 0.4) / n;
      for (let i = 0; i < n; i++) g.add(at(rbox(cw - 0.02, 0.16, d - 0.28, m.fabric, 0.06), -w / 2 + 0.2 + cw * (i + 0.5), 0.39, 0.1));
      g.add(at(rbox(w - 0.36, 0.42, 0.24, m.fabric, 0.08), 0, 0.6, -d / 2 + 0.14));
      g.add(at(rbox(0.2, 0.56, d, m.fabric, 0.07), -w / 2 + 0.1, 0.36, 0));
      g.add(at(rbox(0.2, 0.56, d, m.fabric, 0.07), w / 2 - 0.1, 0.36, 0));
      [[-0.55, 0.2], [0.6, -0.15]].forEach(([x, r]) => { const p = rbox(0.42, 0.36, 0.12, m.linen, 0.05); p.rotation.set(-0.25, r, 0); g.add(at(p, x * w / 2.3, 0.62, -d / 2 + 0.33)); });
      [-1, 1].forEach((s) => [-1, 1].forEach((t) => g.add(at(cyl(0.018, 0.014, 0.08, m.black, 8), s * (w / 2 - 0.08), 0.04, t * (d / 2 - 0.08)))));
      return g;
    },
    armchair(m) {
      const g = new T3.Group();
      g.add(at(rbox(0.82, 0.22, 0.82, m.fabric2, 0.04), 0, 0.2, 0));
      g.add(at(rbox(0.56, 0.15, 0.6, m.fabric, 0.05), 0, 0.38, 0.08));
      g.add(at(rbox(0.82, 0.42, 0.2, m.fabric, 0.07), 0, 0.58, -0.31));
      g.add(at(rbox(0.14, 0.5, 0.82, m.fabric, 0.06), -0.34, 0.34, 0));
      g.add(at(rbox(0.14, 0.5, 0.82, m.fabric, 0.06), 0.34, 0.34, 0));
      return g;
    },
    coffee(m) {
      const g = new T3.Group();
      g.add(at(rbox(1.1, 0.05, 0.62, m.marble, 0.02), 0, 0.4, 0));
      g.add(at(rbox(0.9, 0.36, 0.42, m.black, 0.01), 0, 0.19, 0));
      g.add(at(rbox(0.22, 0.03, 0.16, m.wood, 0.01), 0.25, 0.44, 0.05));
      g.add(at(cyl(0.05, 0.06, 0.18, m.white, 16), -0.3, 0.52, -0.05));
      return g;
    },
    tvstand(m, w = 1.8) {
      const g = new T3.Group();
      g.add(at(rbox(w, 0.42, 0.42, m.wood, 0.015), 0, 0.31, 0));
      for (let i = 1; i < 3; i++) g.add(at(new T3.Mesh(new T3.BoxGeometry(0.004, 0.36, 0.005), m.black), -w / 2 + (w / 3) * i, 0.31, 0.212));
      [-1, 1].forEach((s) => g.add(at(new T3.Mesh(new T3.BoxGeometry(0.03, 0.1, 0.3), m.black), s * (w / 2 - 0.1), 0.05, 0)));
      g.add(at(rbox(0.6, 0.07, 0.1, m.black, 0.02), 0, 0.555, 0.05));
      return g;
    },
    tv(m, w = 1.45) {
      const g = new T3.Group();
      g.add(at(new T3.Mesh(new T3.BoxGeometry(w, w * 0.57, 0.035), m.black), 0, 0, 0));
      g.add(at(new T3.Mesh(new T3.PlaneGeometry(w - 0.02, w * 0.57 - 0.02), m.screen), 0, 0, 0.0182));
      return g;
    },
    rug(m, w, d) { return at(rbox(w, 0.012, d, m.rug, 0.004), 0, 0.006, 0); },
    lamp(m, h = 1.6) {
      const g = new T3.Group();
      g.add(at(cyl(0.16, 0.18, 0.02, m.black), 0, 0.01, 0));
      g.add(at(cyl(0.012, 0.012, h, m.black, 8), 0, h / 2, 0));
      const sh = cyl(0.17, 0.22, 0.28, m.shadeM.clone(), 28);
      sh.material.side = T3.DoubleSide;
      sh.userData.glow = true;
      g.add(at(sh, 0, h + 0.05, 0));
      return g;
    },
    plant(m, h = 1.2) {
      const g = new T3.Group();
      g.add(at(cyl(0.2, 0.15, 0.42, m.pot, 24), 0, 0.21, 0));
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = 0.12 + (i % 3) * 0.05;
        const leaf = new T3.Mesh(new T3.SphereGeometry(0.16 + (i % 2) * 0.05, 12, 8), i % 2 ? m.green : m.green2);
        leaf.scale.set(1, 1.5, 0.5);
        g.add(at(leaf, Math.cos(a) * r, 0.55 + (i / 9) * (h - 0.6), Math.sin(a) * r));
      }
      g.add(at(cyl(0.015, 0.02, h - 0.4, std('#5a4630', 0.9), 6), 0, 0.42 + (h - 0.4) / 2, 0));
      return g;
    },
    bed(m, w = 1.8, l = 2.1) {
      const g = new T3.Group();
      g.add(at(rbox(w + 0.1, 0.3, l, m.fabric2, 0.03), 0, 0.17, 0));
      g.add(at(rbox(w, 0.22, l - 0.1, m.linen, 0.05), 0, 0.43, 0.03));
      g.add(at(rbox(w + 0.04, 0.06, l * 0.55, m.fabric, 0.03), 0, 0.55, l * 0.2));
      g.add(at(rbox(w + 0.06, 0.03, 0.4, m.fabric2, 0.01), 0, 0.59, l * 0.3));
      [-1, 1].forEach((s) => { const p = rbox(w * 0.4, 0.16, 0.36, m.linen, 0.06); p.rotation.x = -0.3; g.add(at(p, s * w * 0.23, 0.62, -l / 2 + 0.3)); });
      g.add(at(rbox(w + 0.3, 1.15, 0.1, m.fabric, 0.03), 0, 0.6, -l / 2 - 0.02));
      return g;
    },
    nightstand(m) {
      const g = new T3.Group();
      g.add(at(rbox(0.5, 0.44, 0.42, m.wood, 0.015), 0, 0.27, 0));
      g.add(at(new T3.Mesh(new T3.BoxGeometry(0.42, 0.004, 0.005), m.black), 0, 0.3, 0.212));
      g.add(at(cyl(0.05, 0.08, 0.26, m.white, 16), 0, 0.62, 0));
      const sh = cyl(0.12, 0.15, 0.2, m.shadeM.clone(), 24);
      sh.userData.glow = true;
      g.add(at(sh, 0, 0.84, 0));
      return g;
    },
    wardrobe(m, w = 1.8, h = 2.3) {
      const g = new T3.Group();
      g.add(at(rbox(w, h, 0.6, m.white, 0.01), 0, h / 2, 0));
      const n = Math.max(2, Math.round(w / 0.6));
      for (let i = 1; i < n; i++) g.add(at(new T3.Mesh(new T3.BoxGeometry(0.004, h - 0.06, 0.004), m.black), -w / 2 + (w / n) * i, h / 2, 0.302));
      for (let i = 0; i < n; i++) g.add(at(new T3.Mesh(new T3.BoxGeometry(0.012, 0.25, 0.02), m.metal), -w / 2 + (w / n) * (i + 0.5) + (i % 2 ? -0.05 : 0.05), h * 0.5, 0.31));
      return g;
    },
    chair(m, seatM) {
      const g = new T3.Group();
      g.add(at(rbox(0.46, 0.06, 0.46, seatM || m.fabric, 0.02), 0, 0.46, 0));
      g.add(at(rbox(0.46, 0.44, 0.05, seatM || m.fabric, 0.02), 0, 0.72, -0.21));
      [-1, 1].forEach((s) => [-1, 1].forEach((t) => g.add(at(new T3.Mesh(new T3.BoxGeometry(0.03, 0.45, 0.03), m.black), s * 0.2, 0.225, t * 0.2))));
      return g;
    },
    table(m, w = 1.4, d = 0.8, h = 0.75, top) {
      const g = new T3.Group();
      g.add(at(rbox(w, 0.04, d, top || m.wood, 0.01), 0, h - 0.02, 0));
      [-1, 1].forEach((s) => [-1, 1].forEach((t) => g.add(at(new T3.Mesh(new T3.BoxGeometry(0.04, h - 0.04, 0.04), m.black), s * (w / 2 - 0.08), (h - 0.04) / 2, t * (d / 2 - 0.08)))));
      return g;
    },
    roundTable(m, r = 0.4, h = 0.75) {
      const g = new T3.Group();
      g.add(at(cyl(r, r, 0.035, m.marble, 32), 0, h - 0.018, 0));
      g.add(at(cyl(0.04, 0.04, h - 0.04, m.black, 10), 0, (h - 0.04) / 2, 0));
      g.add(at(cyl(0.22, 0.24, 0.025, m.black, 24), 0, 0.012, 0));
      return g;
    },
    counter(m, w, withTop = true) {
      const g = new T3.Group();
      g.add(at(rbox(w, 0.82, 0.58, m.white, 0.008), 0, 0.41 + 0.04, 0));
      g.add(at(new T3.Mesh(new T3.BoxGeometry(w - 0.02, 0.08, 0.5), m.black), 0, 0.04, -0.02));
      const n = Math.max(2, Math.round(w / 0.6));
      for (let i = 1; i < n; i++) g.add(at(new T3.Mesh(new T3.BoxGeometry(0.004, 0.78, 0.004), std('#cfcac2', 0.6)), -w / 2 + (w / n) * i, 0.45, 0.292));
      if (withTop) g.add(at(rbox(w + 0.02, 0.04, 0.62, m.marble, 0.008), 0, 0.885, 0.01));
      return g;
    },
    desk(m, w = 1.5, d = 0.75) {
      const g = new T3.Group();
      g.add(at(rbox(w, 0.04, d, m.wood, 0.01), 0, 0.74, 0));
      g.add(at(rbox(0.04, 0.72, d - 0.04, m.white, 0.005), -w / 2 + 0.03, 0.36, 0));
      g.add(at(rbox(0.42, 0.6, d - 0.06, m.white, 0.005), w / 2 - 0.23, 0.42, 0));
      g.add(at(new T3.Mesh(new T3.BoxGeometry(0.5, 0.3, 0.02), m.black), -0.15, 0.95, -d / 2 + 0.12));
      return g;
    },
    officeChair(m) {
      const g = new T3.Group();
      g.add(at(rbox(0.5, 0.08, 0.5, m.black, 0.03), 0, 0.48, 0));
      g.add(at(rbox(0.46, 0.55, 0.06, m.black, 0.03), 0, 0.82, -0.23));
      g.add(at(cyl(0.025, 0.025, 0.4, m.black, 8), 0, 0.25, 0));
      g.add(at(cyl(0.3, 0.3, 0.03, m.black, 5), 0, 0.05, 0));
      return g;
    },
    shelf(m, w = 1.6, h = 2.0, d = 0.38) {
      const g = new T3.Group();
      [-1, 1].forEach((s) => g.add(at(new T3.Mesh(new T3.BoxGeometry(0.03, h, d), m.wood), s * (w / 2 - 0.015), h / 2, 0)));
      const n = 5;
      for (let i = 0; i < n; i++) {
        const y = 0.05 + (h - 0.1) * i / (n - 1);
        g.add(at(new T3.Mesh(new T3.BoxGeometry(w, 0.025, d), m.wood), 0, y, 0));
        if (i < n - 1) for (let k = 0; k < 4; k++) { const bw = 0.1 + ((i + k) % 3) * 0.06; g.add(at(rbox(bw, 0.24 + (k % 2) * 0.06, d * 0.7, [m.white, m.fabric, m.black, m.fabric2][(i + k) % 4], 0.01), -w / 2 + 0.2 + k * (w - 0.3) / 4, y + 0.14 + (k % 2) * 0.03, 0)); }
      }
      return g;
    },
    mirror(m, w = 0.8, h = 1.0, round) {
      const g = new T3.Group();
      if (round) {
        g.add(at(cyl(w / 2 + 0.02, w / 2 + 0.02, 0.025, m.metal, 48), 0, 0, 0)).rotation.x = Math.PI / 2;
        const mm = new T3.Mesh(new T3.CircleGeometry(w / 2, 48), m.mirror);
        g.add(at(mm, 0, 0, 0.014));
      } else {
        g.add(at(new T3.Mesh(new T3.BoxGeometry(w + 0.04, h + 0.04, 0.025), m.metal), 0, 0, 0));
        g.add(at(new T3.Mesh(new T3.PlaneGeometry(w, h), m.mirror), 0, 0, 0.014));
      }
      return g;
    },
    reception(m, w = 2.4) {
      const g = new T3.Group();
      g.add(at(rbox(w, 1.05, 0.6, m.white, 0.01), 0, 0.525, 0));
      g.add(at(rbox(w + 0.06, 0.04, 0.34, m.wood, 0.01), 0, 1.07, 0.16));
      g.add(at(new T3.Mesh(new T3.BoxGeometry(w - 0.1, 0.05, 0.01), m.metal), 0, 0.2, 0.301));
      return g;
    },
    bath(m) {
      const g = new T3.Group();
      g.add(at(rbox(1.7, 0.56, 0.78, m.white, 0.08), 0, 0.28, 0));
      g.add(at(rbox(1.55, 0.1, 0.62, std('#e7ecef', 0.2), 0.06), 0, 0.52, 0));
      return g;
    },
    vanity(m) {
      const g = new T3.Group();
      g.add(at(rbox(1.0, 0.5, 0.48, m.wood, 0.01), 0, 0.6, 0));
      g.add(at(rbox(1.02, 0.03, 0.5, m.marble, 0.008), 0, 0.865, 0));
      g.add(at(rbox(0.45, 0.12, 0.34, m.white, 0.05), 0, 0.92, 0.02));
      g.add(at(cyl(0.012, 0.012, 0.2, m.metal, 8), 0, 0.98, -0.16));
      return g;
    }
  };

  // diywalǵa jaqın qoyıw: u — diywal boyınsha, n — diywaldan, face: 'in' (bólmege qaraydı) yamasa 'wall' (diywalǵa qaraydı)
  function place(group, room, wall, u, n, obj, face = 'in', y = 0) {
    const f = frame(room, wall);
    obj.position.copy(wallPoint(f, u, n, y));
    obj.rotation.y = faceRot(face === 'in' ? f.n : f.n.clone().negate());
    group.add(obj);
    return obj;
  }

  function buildFurniture(G, room, S, ops) {
    const m = mats(S);
    const acc = room.accent || 'back';
    const af = frame(room, acc);
    const aLen = af.len;
    const sides = M.WALLS.filter((w) => w !== acc && w !== M.OPP[acc]);
    const D = M.wallLen(room, sides[0]);
    const H = +room.dims.H;
    const blocked = (w) => ops[w] && ops[w].length > 0;
    const sideFree = sides.find((w) => !blocked(w));
    const pt = 0.03; // panel qalıńlıǵı + bos
    const c = aLen / 2;
    const kind = room.furn;
    if (kind === 'living') {
      const tw = Math.min(1.8, aLen * 0.42);
      place(G, room, acc, c, pt + 0.22, F.tvstand(m, tw));
      place(G, room, acc, c, pt + 0.02, F.tv(m, Math.min(1.45, aLen * 0.3)), 'in', 1.3);
      if (D >= 2.8) {
        const sw = Math.min(2.4, aLen * 0.5);
        const sn = M.clamp(D * 0.68, 2.2, D - 0.55);
        place(G, room, acc, c, sn, F.sofa(m, sw), 'wall');
        place(G, room, acc, c, sn - 1.05, F.coffee(m));
        place(G, room, acc, c, sn - 0.75, F.rug(m, Math.min(2.8, aLen * 0.6), Math.min(2.0, D * 0.5)));
        if (aLen >= 3.8) { const a = place(G, room, acc, c + sw / 2 + 0.75, sn - 1.0, F.armchair(m), 'wall'); a.rotation.y += 0.9; }
        if (aLen >= 3.4) place(G, room, acc, c - sw / 2 - 0.35, sn + 0.05, F.lamp(m));
      }
      if (aLen >= 3) place(G, room, acc, aLen - 0.4, 0.4, F.plant(m));
    } else if (kind === 'bedroom') {
      const bw = aLen >= 3.4 ? 1.8 : 1.4;
      if (D >= 2.8) {
        place(G, room, acc, c, pt + 0.12 + 1.05, F.bed(m, bw), 'in');
        place(G, room, acc, c, pt + 0.12 + 1.15, F.rug(m, Math.min(aLen * 0.75, bw + 1.2), 1.8));
        if (aLen >= bw + 1.3) { place(G, room, acc, c - bw / 2 - 0.42, pt + 0.25, F.nightstand(m)); place(G, room, acc, c + bw / 2 + 0.42, pt + 0.25, F.nightstand(m)); }
      }
      if (sideFree && M.wallLen(room, sideFree) >= 2.4 && aLen >= 3.2) {
        const sl = M.wallLen(room, sideFree);
        place(G, room, sideFree, sl * 0.6, 0.32, F.wardrobe(m, Math.min(2.0, sl * 0.45), Math.min(2.3, H - 0.2)));
      }
    } else if (kind === 'kitchen') {
      place(G, room, acc, c, pt + 0.3, F.counter(m, Math.max(1.2, aLen - 0.1)));
      if (D >= 2.6) {
        const tn = M.clamp(D * 0.62, 1.6, D - 0.9);
        place(G, room, acc, c, tn, F.table(m, 1.4, 0.85));
        [[-0.4, -0.6], [0.4, -0.6]].forEach(([x]) => place(G, room, acc, c + x, tn - 0.62, F.chair(m), 'wall').rotation.y += Math.PI);
        [[-0.4], [0.4]].forEach(([x]) => place(G, room, acc, c + x, tn + 0.62, F.chair(m), 'wall'));
      }
    } else if (kind === 'hall') {
      place(G, room, acc, c, pt + 0.2, F.counter(m, Math.min(1.4, aLen * 0.4), true)).scale.set(1, 0.95, 0.6);
      place(G, room, acc, c, pt + 0.03, F.mirror(m, 0.75, 0, true), 'in', 1.55);
      if (aLen > 2.6) place(G, room, acc, aLen - 0.4, 0.35, F.plant(m, 1.0));
    } else if (kind === 'kids') {
      if (sideFree) { const sl = M.wallLen(room, sideFree); place(G, room, sideFree, Math.min(sl - 1.1, sl * 0.62), pt + 0.5, F.bed(m, 0.9, 2.0)); }
      place(G, room, acc, c, pt + 0.38, F.desk(m, 1.2, 0.6));
      place(G, room, acc, c, pt + 0.9, F.chair(m), 'wall');
      place(G, room, acc, c, Math.min(D * 0.55, 2), F.rug(m, 1.6, 1.4));
    } else if (kind === 'office') {
      if (D >= 3) {
        place(G, room, acc, c, pt + 1.15, F.desk(m, 1.6, 0.8), 'wall');
        place(G, room, acc, c, pt + 0.5, F.officeChair(m), 'in');
        [-0.45, 0.45].forEach((x) => place(G, room, acc, c + x, pt + 1.95, F.chair(m), 'wall'));
      }
      if (sideFree) { const sl = M.wallLen(room, sideFree); place(G, room, sideFree, sl / 2, 0.22, F.shelf(m, Math.min(1.8, sl * 0.5), Math.min(2.1, H - 0.3))); }
      if (aLen >= 3) place(G, room, acc, aLen - 0.4, 0.4, F.plant(m));
    } else if (kind === 'office2') {
      const nx = Math.max(1, Math.floor((aLen - 1.2) / 1.9)), ny = Math.max(1, Math.floor((D - 1.6) / 2.2));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const u = (aLen - (nx - 1) * 1.9) / 2 + i * 1.9, n = 1.4 + j * 2.2;
        place(G, room, acc, u, n, F.desk(m, 1.4, 0.7), 'wall');
        place(G, room, acc, u, n - 0.6, F.officeChair(m), 'in');
      }
    } else if (kind === 'conference') {
      const tl = Math.min(aLen - 2, 4.2);
      if (D >= 3.5 && tl > 1.5) {
        const t = place(G, room, acc, c, D * 0.55, F.table(m, 1.2, tl), 'in');
        const k = Math.floor(tl / 0.75);
        for (let i = 0; i < k; i++) {
          const off = -tl / 2 + 0.4 + i * (tl - 0.8) / Math.max(1, k - 1);
          place(G, room, acc, c - 0.95, D * 0.55 + off, F.officeChair(m), 'in').rotation.y += Math.PI / 2 * (acc === 'back' ? -1 : -1);
          place(G, room, acc, c + 0.95, D * 0.55 + off, F.officeChair(m), 'in').rotation.y += Math.PI / 2;
        }
        t.rotation.y += Math.PI / 2;
      }
      place(G, room, acc, c, pt + 0.02, F.tv(m, Math.min(2.0, aLen * 0.3)), 'in', 1.45);
    } else if (kind === 'reception') {
      place(G, room, acc, c, pt + 1.3, F.reception(m, Math.min(2.6, aLen * 0.42)), 'wall');
      place(G, room, acc, c, pt + 0.5, F.officeChair(m), 'in');
      if (sideFree && D >= 3.2) { const sl = M.wallLen(room, sideFree); place(G, room, sideFree, sl / 2, 0.55, F.sofa(m, Math.min(2.2, sl * 0.45))); }
      if (aLen >= 3) { place(G, room, acc, 0.45, 0.45, F.plant(m)); place(G, room, acc, aLen - 0.45, 0.45, F.plant(m)); }
    } else if (kind === 'cafe') {
      const sp = 2.1;
      const nx = Math.max(1, Math.floor((aLen - 1.4) / sp)), ny = Math.max(1, Math.floor((D - 1.6) / sp));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const u = (aLen - (nx - 1) * sp) / 2 + i * sp, n = 1.5 + j * sp;
        place(G, room, acc, u, n, F.roundTable(m, 0.42));
        place(G, room, acc, u, n - 0.6, F.chair(m), 'in');
        place(G, room, acc, u, n + 0.6, F.chair(m), 'wall');
      }
    } else if (kind === 'shop') {
      sides.forEach((w) => { if (blocked(w)) return; const sl = M.wallLen(room, w); const k = Math.max(1, Math.floor((sl - 1) / 1.7)); for (let i = 0; i < k; i++) place(G, room, w, (sl - (k - 1) * 1.7) / 2 + i * 1.7, 0.22, F.shelf(m, 1.6, Math.min(2.2, H - 0.3), 0.42)); });
      place(G, room, acc, c, pt + 1.1, F.reception(m, Math.min(2.2, aLen * 0.35)), 'wall');
    } else if (kind === 'salon') {
      const k = Math.max(1, Math.floor((aLen - 0.8) / 1.3));
      for (let i = 0; i < k; i++) {
        const u = (aLen - (k - 1) * 1.3) / 2 + i * 1.3;
        place(G, room, acc, u, pt + 0.03, F.mirror(m, 0.6, 1.0), 'in', 1.4);
        place(G, room, acc, u, pt + 0.25, F.counter(m, 0.9, true)).scale.set(1, 0.9, 0.5);
        place(G, room, acc, u, pt + 0.95, F.officeChair(m), 'wall');
      }
    } else if (kind === 'bath') {
      place(G, room, acc, c, pt + 0.26, F.vanity(m));
      place(G, room, acc, c, pt + 0.03, F.mirror(m, 0.7, 0.9), 'in', 1.55);
      if (sideFree) { const sl = M.wallLen(room, sideFree); if (sl >= 1.8) place(G, room, sideFree, sl - 0.9, pt + 0.4, F.bath(m)); }
    }
  }

  window.NeoEngine = Engine;
  window.NeoEngine.frame = frame;
})();
