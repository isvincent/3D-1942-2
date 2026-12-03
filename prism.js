// Babylon.js：「史觀稜鏡」3D 圓頂列柱展廳 — 同一史實，七種立場透鏡照射、陀螺光譜環與多鏡位切換
import { PERSPECTIVES } from './history-data.js';
import { loadScript } from './loader.js';

const BABYLON_JS = 'https://cdn.jsdelivr.net/npm/babylonjs@7/babylon.js';

export class PerspectivePrism {
  constructor({ canvas, audio, onSelect, onStatus }) {
    this.canvas = canvas;
    this.audio = audio;
    this.onSelect = onSelect;
    this.onStatus = onStatus;
    this.lenses = [];
    this.active = null;
    this.hovered = null;
    this.running = false;
  }

  async init() {
    this.onStatus?.('載入 Babylon.js 3D 展廳中…');
    await loadScript(BABYLON_JS);
    const B = window.BABYLON;
    this.B = B;
    const engine = new B.Engine(this.canvas, true, { stencil: true, preserveDrawingBuffer: false }, true);
    this.engine = engine;
    const scene = new B.Scene(engine);
    this.scene = scene;
    scene.clearColor = new B.Color4(0.05, 0.06, 0.062, 1);
    scene.fogMode = B.Scene.FOGMODE_EXP2;
    scene.fogDensity = 0.018;
    scene.fogColor = new B.Color3(0.05, 0.06, 0.062);

    const cam = new B.ArcRotateCamera('cam', -Math.PI / 2, 1.12, 14.2, new B.Vector3(0, 1.8, 0), scene);
    cam.attachControl(this.canvas, true);
    cam.lowerRadiusLimit = 5.2;
    cam.upperRadiusLimit = 23;
    cam.upperBetaLimit = 1.5;
    cam.wheelPrecision = 30;
    cam.pinchPrecision = 60;
    cam.useAutoRotationBehavior = true;
    cam.autoRotationBehavior.idleRotationSpeed = 0.11;
    cam.autoRotationBehavior.idleRotationWaitTime = 4000;
    this.cam = cam;

    const hemi = new B.HemisphericLight('hemi', new B.Vector3(0, 1, 0), scene);
    hemi.intensity = 0.4;
    hemi.groundColor = new B.Color3(0.12, 0.1, 0.08);

    // 頂部博物館穹頂聚光燈（SpotLight）
    const domeSpot = new B.SpotLight('domeSpot', new B.Vector3(0, 10.5, 0), new B.Vector3(0, -1, 0), Math.PI / 2.6, 2.2, scene);
    domeSpot.diffuse = new B.Color3(1, 0.92, 0.78);
    domeSpot.intensity = 1.35;
    this.domeSpot = domeSpot;

    const glow = new B.GlowLayer('glow', scene, { blurKernelSize: 48 });
    glow.intensity = 0.78;
    this.glow = glow;

    // 地板、階梯與同心刻度圓環
    const floor = B.MeshBuilder.CreateDisc('floor', { radius: 12.5, tessellation: 72 }, scene);
    floor.rotation.x = Math.PI / 2;
    const floorMat = new B.StandardMaterial('floorMat', scene);
    floorMat.diffuseColor = new B.Color3(0.1, 0.115, 0.11);
    floorMat.specularColor = new B.Color3(0.12, 0.11, 0.09);
    floor.material = floorMat;

    [3.2, 6.2, 9.4, 11.4].forEach((r, idx) => {
      const ring = B.MeshBuilder.CreateTorus(`ring${r}`, { diameter: r * 2, thickness: idx === 3 ? 0.06 : 0.03, tessellation: 96 }, scene);
      ring.position.y = 0.015;
      const m = new B.StandardMaterial(`rm${r}`, scene);
      m.emissiveColor = new B.Color3(0.48, 0.35, 0.19);
      m.disableLighting = true;
      m.alpha = idx === 3 ? 0.6 : 0.42;
      ring.material = m;
    });

    // 外圍博物館古典環廊列柱與頂環樑（14 柱）
    const colMat = new B.StandardMaterial('colMat', scene);
    colMat.diffuseColor = new B.Color3(0.2, 0.21, 0.2);
    colMat.specularColor = new B.Color3(0.08, 0.08, 0.08);
    const colCount = 14;
    const colRadius = 11.2;
    for (let i = 0; i < colCount; i++) {
      const ca = (i / colCount) * Math.PI * 2;
      const cx = Math.cos(ca) * colRadius;
      const cz = Math.sin(ca) * colRadius;
      const shaft = B.MeshBuilder.CreateCylinder(`cshaft-${i}`, { diameterTop: 0.34, diameterBottom: 0.42, height: 5.4, tessellation: 12 }, scene);
      shaft.position.set(cx, 2.7, cz);
      shaft.material = colMat;
      shaft.isPickable = false;
      const cap = B.MeshBuilder.CreateBox(`ccap-${i}`, { width: 0.56, height: 0.22, depth: 0.56 }, scene);
      cap.position.set(cx, 5.45, cz);
      cap.rotation.y = -ca;
      cap.material = colMat;
      cap.isPickable = false;
    }
    const architrave = B.MeshBuilder.CreateTorus('architrave', { diameter: colRadius * 2, thickness: 0.26, tessellation: 84 }, scene);
    architrave.position.y = 5.62;
    architrave.material = colMat;
    architrave.isPickable = false;

    // 中央：同一史實的多面稜晶 + 雙層陀螺儀光環
    const step1 = B.MeshBuilder.CreateCylinder('step1', { diameterTop: 2.7, diameterBottom: 3.1, height: 0.22, tessellation: 8 }, scene);
    step1.position.y = 0.11;
    const base = B.MeshBuilder.CreateCylinder('base', { diameterTop: 1.9, diameterBottom: 2.35, height: 0.58, tessellation: 8 }, scene);
    base.position.y = 0.48;
    const baseMat = new B.StandardMaterial('baseMat', scene);
    baseMat.diffuseColor = new B.Color3(0.34, 0.32, 0.29);
    step1.material = baseMat;
    base.material = baseMat;

    const crystal = B.MeshBuilder.CreatePolyhedron('crystal', { type: 1, size: 1.05 }, scene);
    crystal.scaling = new B.Vector3(1, 1.58, 1);
    crystal.position.y = 2.5;
    const cMat = new B.StandardMaterial('cMat', scene);
    cMat.diffuseColor = new B.Color3(0.92, 0.89, 0.82);
    cMat.emissiveColor = new B.Color3(0.55, 0.5, 0.42);
    cMat.specularPower = 128;
    cMat.alpha = 0.86;
    crystal.material = cMat;
    this.crystal = crystal;
    this.cMat = cMat;

    const core = B.MeshBuilder.CreateSphere('core', { diameter: 0.56, segments: 18 }, scene);
    core.position.y = 2.5;
    const coreMat = new B.StandardMaterial('coreMat', scene);
    coreMat.emissiveColor = new B.Color3(1, 0.86, 0.56);
    coreMat.disableLighting = true;
    core.material = coreMat;
    this.coreMat = coreMat;

    // 陀螺儀黃銅光環（圍繞中央稜晶）
    const gyroMat = new B.StandardMaterial('gyroMat', scene);
    gyroMat.emissiveColor = new B.Color3(0.85, 0.65, 0.35);
    gyroMat.disableLighting = true;
    gyroMat.alpha = 0.65;
    this.gyro1 = B.MeshBuilder.CreateTorus('gyro1', { diameter: 3.1, thickness: 0.035, tessellation: 64 }, scene);
    this.gyro1.position.y = 2.5;
    this.gyro1.material = gyroMat;
    this.gyro1.isPickable = false;

    this.gyro2 = B.MeshBuilder.CreateTorus('gyro2', { diameter: 3.55, thickness: 0.028, tessellation: 64 }, scene);
    this.gyro2.position.y = 2.5;
    this.gyro2.material = gyroMat;
    this.gyro2.isPickable = false;

    this.centerLight = new B.PointLight('cl', new B.Vector3(0, 2.5, 0), scene);
    this.centerLight.intensity = 0.72;
    this.centerLight.diffuse = new B.Color3(1, 0.85, 0.6);
    this._label('1942–43 河南饑荒', '同一個史實・多元史觀折射', new B.Vector3(0, 4.75, 0), '#f2bc64', 3.8);

    // 七面透鏡柱台（每一種立場）
    const n = PERSPECTIVES.length;
    PERSPECTIVES.forEach((p, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const r = 7.1;
      const pos = new B.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
      const col = B.Color3.FromHexString(p.color);
      const root = new B.TransformNode(`lens-${p.id}`, scene);
      root.position = pos;

      const pillar = B.MeshBuilder.CreateCylinder(`pillar-${p.id}`, { diameterTop: 0.92, diameterBottom: 1.18, height: 1.32, tessellation: 14 }, scene);
      pillar.position.y = 0.66;
      pillar.parent = root;
      const pm = new B.StandardMaterial(`pm-${p.id}`, scene);
      pm.diffuseColor = new B.Color3(0.22, 0.22, 0.2);
      pm.emissiveColor = col.scale(0.09);
      pillar.material = pm;

      // 柱頂發光透鏡環
      const lensHalo = B.MeshBuilder.CreateTorus(`lhalo-${p.id}`, { diameter: 1.08, thickness: 0.04, tessellation: 36 }, scene);
      lensHalo.position.y = 1.33;
      lensHalo.parent = root;
      const hm = new B.StandardMaterial(`hm-${p.id}`, scene);
      hm.emissiveColor = col;
      hm.disableLighting = true;
      hm.alpha = 0.55;
      lensHalo.material = hm;

      const iconMat = new B.StandardMaterial(`im-${p.id}`, scene);
      iconMat.diffuseColor = col;
      iconMat.emissiveColor = col.scale(0.38);
      const icon = this._icon(p.id, iconMat);
      icon.parent = root;
      icon.position.y = 1.98;

      // 立場投射光束（選取時亮起）
      const beamPath = [new B.Vector3(pos.x, 1.98, pos.z), new B.Vector3(0, 2.5, 0)];
      const beam = B.MeshBuilder.CreateTube(`beam-${p.id}`, { path: beamPath, radius: 0.055, tessellation: 10 }, scene);
      const bm = new B.StandardMaterial(`bm-${p.id}`, scene);
      bm.emissiveColor = col;
      bm.disableLighting = true;
      bm.alpha = 0.0;
      beam.material = bm;
      beam.isPickable = false;

      // 折射穿過稜晶延伸至對側地面的光譜投射斑
      const oppX = -Math.cos(a) * 4.4;
      const oppZ = -Math.sin(a) * 4.4;
      const refractBeam = B.MeshBuilder.CreateTube(`rbeam-${p.id}`, {
        path: [new B.Vector3(0, 2.5, 0), new B.Vector3(oppX, 0.05, oppZ)],
        radius: 0.038,
        tessellation: 8
      }, scene);
      refractBeam.material = bm;
      refractBeam.isPickable = false;

      const light = new B.PointLight(`pl-${p.id}`, new B.Vector3(pos.x * 0.55, 2.7, pos.z * 0.55), scene);
      light.diffuse = col;
      light.intensity = 0;

      this._label(`${p.icon} ${p.title}`, '', new B.Vector3(pos.x, 3.12, pos.z), p.color, 2.65);

      [pillar, lensHalo, ...icon.getChildMeshes(), icon].forEach((m) => {
        if (m.getClassName && m.getClassName() === 'Mesh') m.metadata = { lens: i };
      });
      this.lenses.push({ p, a, root, icon, beam, refractBeam, bm, hm, light, col, pm });
    });

    // 漂浮微光粒子
    const mote = B.MeshBuilder.CreateSphere('mote', { diameter: 0.06, segments: 4 }, scene);
    const mm = new B.StandardMaterial('mm', scene);
    mm.emissiveColor = new B.Color3(1, 0.84, 0.52);
    mm.disableLighting = true;
    mote.material = mm;
    mote.isPickable = false;
    this.motes = [];
    for (let i = 0; i < 80; i++) {
      const inst = mote.createInstance(`m${i}`);
      inst.isPickable = false;
      const d = { a: Math.random() * Math.PI * 2, r: 1.5 + Math.random() * 9.5, y: 0.3 + Math.random() * 5.2, s: 0.05 + Math.random() * 0.15 };
      this.motes.push({ inst, d });
    }

    scene.onPointerObservable.add((info) => {
      if (info.type === B.PointerEventTypes.POINTERMOVE) {
        const pick = scene.pick(scene.pointerX, scene.pointerY);
        let node = pick?.pickedMesh;
        while (node && !node.metadata && node.name !== 'crystal' && node.name !== 'core') node = node.parent;
        const hitLens = node?.metadata?.lens;
        this.hovered = hitLens !== undefined ? hitLens : null;
        this.canvas.style.cursor = (hitLens !== undefined || node?.name === 'crystal' || node?.name === 'core') ? 'pointer' : 'grab';
      } else if (info.type === B.PointerEventTypes.POINTERPICK) {
        const m = info.pickInfo?.pickedMesh;
        let node = m;
        while (node && !node.metadata) node = node.parent;
        if (node?.metadata?.lens !== undefined) this.select(node.metadata.lens);
        else if (m?.name === 'crystal' || m?.name === 'core') this.synthesis();
      }
    });

    let t = 0;
    scene.onBeforeRenderObservable.add(() => {
      const dt = engine.getDeltaTime() / 1000;
      t += dt;
      crystal.rotation.y += dt * 0.36;
      crystal.position.y = 2.5 + Math.sin(t * 1.3) * 0.08;
      this.gyro1.rotation.x = Math.sin(t * 0.45) * 0.65;
      this.gyro1.rotation.y = t * 0.28;
      this.gyro2.rotation.z = Math.cos(t * 0.38) * 0.65;
      this.gyro2.rotation.y = -t * 0.22;

      this.lenses.forEach((l, i) => {
        const isAct = this.active === i;
        const isHov = this.hovered === i;
        l.icon.rotation.y += dt * (isAct ? 1.7 : isHov ? 1.1 : 0.4);
        l.icon.position.y = 1.98 + Math.sin(t * 1.5 + i) * 0.06;
        const targetScale = isAct ? 1.24 : isHov ? 1.12 : 1.0;
        const cur = l.icon.scaling.x;
        l.icon.scaling.setAll(cur + (targetScale - cur) * Math.min(1, dt * 8));
      });
      this.motes.forEach(({ inst, d }) => {
        d.a += dt * d.s;
        inst.position.set(Math.cos(d.a) * d.r, d.y + Math.sin(t + d.r) * 0.2, Math.sin(d.a) * d.r);
      });
    });

    this._ro = new ResizeObserver(() => engine.resize());
    this._ro.observe(this.canvas);
    const io = new IntersectionObserver((es) => (es[0].isIntersecting ? this.start() : this.stop()));
    io.observe(this.canvas);
    this.start();
    this.onStatus?.('');
  }

  _label(text, sub, pos, color, width) {
    const B = this.B;
    const plane = B.MeshBuilder.CreatePlane(`label-${text}`, { width, height: width * 0.28 }, this.scene);
    plane.position = pos;
    plane.billboardMode = B.Mesh.BILLBOARDMODE_ALL;
    plane.isPickable = false;
    const tex = new B.DynamicTexture(`dt-${text}`, { width: 1024, height: 288 }, this.scene, true);
    tex.hasAlpha = true;
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, 1024, 288);
    ctx.fillStyle = 'rgba(16,19,18,0.82)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(12, 40, 1000, 208, 48) : ctx.rect(12, 40, 1000, 208);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = '700 88px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    ctx.fillText(text, 512, sub ? 118 : 146);
    if (sub) {
      ctx.fillStyle = '#e6dcc6';
      ctx.font = '500 50px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
      ctx.fillText(sub, 512, 204);
    }
    tex.update();
    const mat = new B.StandardMaterial(`lm-${text}`, this.scene);
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.disableLighting = true;
    mat.backFaceCulling = false;
    plane.material = mat;
    this.glow?.addExcludedMesh(plane);
    return plane;
  }

  _icon(id, mat) {
    const B = this.B;
    const s = this.scene;
    const g = new B.Mesh(`icon-${id}`, s);
    const add = (m, x = 0, y = 0, z = 0) => {
      m.parent = g;
      m.position.set(x, y, z);
      m.material = mat;
      return m;
    };
    if (id === 'film') {
      const reel = add(B.MeshBuilder.CreateTorus('reel', { diameter: 0.8, thickness: 0.14, tessellation: 24 }, s));
      reel.rotation.x = Math.PI / 2;
      for (let k = 0; k < 3; k++) {
        const sp = add(B.MeshBuilder.CreateBox('sp', { width: 0.7, height: 0.06, depth: 0.06 }, s));
        sp.rotation.z = (k * Math.PI) / 3;
      }
    } else if (id === 'mitter') {
      add(B.MeshBuilder.CreateBox('book', { width: 0.62, height: 0.82, depth: 0.16 }, s));
      add(B.MeshBuilder.CreateBox('pages', { width: 0.56, height: 0.76, depth: 0.18 }, s), 0.03, 0, 0).material = (() => {
        const m = new B.StandardMaterial('pg', s);
        m.diffuseColor = new B.Color3(0.92, 0.88, 0.78);
        return m;
      })();
    } else if (id === 'press') {
      const paper = add(B.MeshBuilder.CreateBox('paper', { width: 0.8, height: 0.56, depth: 0.03 }, s));
      paper.rotation.x = -0.25;
      add(B.MeshBuilder.CreateBox('fold', { width: 0.8, height: 0.06, depth: 0.05 }, s), 0, 0.3, 0.05);
    } else if (id === 'archive') {
      [0, 1, 2].forEach((k) => add(B.MeshBuilder.CreateBox('file', { width: 0.66 - k * 0.06, height: 0.16, depth: 0.5 }, s), k * 0.02, -0.25 + k * 0.2, 0).rotation.y = k * 0.2);
    } else if (id === 'ecology') {
      add(B.MeshBuilder.CreateCylinder('stem', { diameter: 0.06, height: 0.9 }, s));
      [0, 1, 2, 3].forEach((k) => {
        const leaf = add(B.MeshBuilder.CreateSphere('grain', { diameterX: 0.12, diameterY: 0.24, diameterZ: 0.12 }, s), (k % 2 ? 0.08 : -0.08), 0.15 + k * 0.1, 0);
        leaf.rotation.z = k % 2 ? -0.5 : 0.5;
      });
      const wave = add(B.MeshBuilder.CreateTorus('wave', { diameter: 0.7, thickness: 0.05, tessellation: 24 }, s), 0, -0.4, 0);
      wave.scaling.y = 0.4;
    } else if (id === 'numbers') {
      [0.4, 0.75, 0.55].forEach((h, k) => add(B.MeshBuilder.CreateBox('bar', { width: 0.18, height: h, depth: 0.18 }, s), -0.25 + k * 0.25, -0.4 + h / 2, 0));
    } else if (id === 'roc') {
      add(B.MeshBuilder.CreateBox('roof', { width: 0.9, height: 0.1, depth: 0.5 }, s), 0, 0.32, 0);
      add(B.MeshBuilder.CreateBox('baseb', { width: 0.9, height: 0.08, depth: 0.5 }, s), 0, -0.3, 0);
      [-0.3, 0, 0.3].forEach((x) => add(B.MeshBuilder.CreateCylinder('col', { diameter: 0.08, height: 0.56 }, s), x, 0, 0.12));
    }
    return g;
  }

  _animateCamTo(alphaTarget, radius = 11.5, beta = 1.1) {
    const B = this.B;
    const cam = this.cam;
    const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
    const target = cam.alpha + wrap(alphaTarget - cam.alpha);
    B.Animation.CreateAndStartAnimation('ca', cam, 'alpha', 60, 48, cam.alpha, target, B.Animation.ANIMATIONLOOPMODE_CONSTANT);
    B.Animation.CreateAndStartAnimation('cr', cam, 'radius', 60, 48, cam.radius, radius, B.Animation.ANIMATIONLOOPMODE_CONSTANT);
    B.Animation.CreateAndStartAnimation('cb', cam, 'beta', 60, 48, cam.beta, beta, B.Animation.ANIMATIONLOOPMODE_CONSTANT);
  }

  setViewMode(mode) {
    if (!this.B || !this.cam) return;
    if (mode === 'overview') this._animateCamTo(this.cam.alpha + 0.3, 18.5, 0.72);
    else if (mode === 'gallery') this._animateCamTo(this.cam.alpha, 12.2, 1.38);
    else if (mode === 'closeup') this._animateCamTo(this.cam.alpha + 0.4, 6.8, 1.15);
    this.audio?.playWhoosh?.();
  }

  select(i) {
    const B = this.B;
    if (!B) return;
    this.active = i;
    this.lenses.forEach((l, k) => {
      const on = k === i;
      l.bm.alpha = on ? 0.78 : 0;
      l.light.intensity = on ? 2.4 : 0;
      l.pm.emissiveColor = l.col.scale(on ? 0.48 : 0.09);
      l.hm.alpha = on ? 0.95 : 0.45;
    });
    const l = this.lenses[i];
    this.cMat.emissiveColor = l.col.scale(0.78);
    this.coreMat.emissiveColor = l.col;
    this.centerLight.diffuse = l.col;
    this._animateCamTo(l.a + 2.3, 13.8, 1.04);
    if (this.audio?.playPrismResonance) this.audio.playPrismResonance(i);
    else this.audio?.playChime?.(330 + i * 44);
    this.onSelect?.(l.p.id);
  }

  synthesis() {
    const B = this.B;
    if (!B) return;
    this.active = null;
    this.lenses.forEach((l) => {
      l.bm.alpha = 0.58;
      l.light.intensity = 0.95;
      l.pm.emissiveColor = l.col.scale(0.32);
      l.hm.alpha = 0.85;
    });
    this.cMat.emissiveColor = new B.Color3(0.95, 0.9, 0.8);
    this.coreMat.emissiveColor = new B.Color3(1, 1, 0.92);
    this.centerLight.diffuse = new B.Color3(1, 0.95, 0.85);
    this._animateCamTo(this.cam.alpha + 0.6, 17.2, 0.84);
    this.audio?.playBell?.(220);
    this.onSelect?.('synthesis');
  }

  selectById(id) {
    const i = PERSPECTIVES.findIndex((p) => p.id === id);
    if (i >= 0) this.select(i);
  }

  start() {
    if (this.running || !this.engine) return;
    this.running = true;
    this.engine.runRenderLoop(() => this.scene.render());
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.engine.stopRenderLoop();
  }
}
