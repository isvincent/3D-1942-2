// Three.js 高精細實體 3D 歷史地球儀（含 2K 程序地形凹凸貼圖、海洋鏡面高光、動態雲層、瑞利大氣散射 Shader、黃銅子午環支架與球面電訊光弧）
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const R = 2.5;

// 簡化高辨識度世界大陸經緯輪廓 [lon, lat]，用於繪製 2048x1024 精細陸地、海岸線、山脈浮雕與海深漸層
const CONTINENTS = [
  // 歐亞大陸主體（歐洲至東亞、中南半島、印度、阿拉伯）
  [[-9,37],[-9,43],[-2,44],[3,43],[5,52],[10,54],[8,58],[5,61],[12,68],[20,70],[30,70],[42,67],[60,69],[75,72],[95,75],[115,73],[135,71],[160,69],[170,66],[162,59],[155,52],[142,53],[140,46],[135,43],[131,42],[129,35],[126,35],[124,40],[121,39],[122,37],[120,35],[122,31],[121,28],[117,23],[110,20],[108,16],[109,12],[105,9],[103,2],[100,6],[98,16],[92,22],[88,22],[85,19],[80,13],[77,8],[73,18],[68,24],[62,25],[56,26],[51,24],[48,30],[54,24],[59,22],[44,12],[40,20],[35,31],[36,36],[27,37],[26,40],[29,41],[38,44],[34,46],[29,45],[24,38],[20,40],[18,45],[13,45],[16,38],[14,41],[9,44],[5,43],[3,42],[-2,36],[-6,36],[-9,37]],
  // 不列顛與愛爾蘭
  [[-6,50],[-5,54],[-3,58],[0,57],[1,53],[1,51],[-6,50]],
  [[-10,52],[-9,55],[-6,55],[-6,52],[-10,52]],
  // 日本列島
  [[130,31],[131,34],[135,34],[137,37],[140,41],[145,44],[144,42],[141,38],[140,35],[136,34],[132,32],[130,31]],
  // 臺灣與海南
  [[120.1,22],[120.3,24.5],[121.9,25.2],[121.6,23.2],[120.8,21.9],[120.1,22]],
  [[108.6,18.2],[109.5,20.0],[111.0,19.8],[110.4,18.3],[108.6,18.2]],
  // 印尼與菲律賓主要島嶼
  [[95,5.5],[99,3],[104,-2],[106,-6],[102,-5],[98,0],[95,5.5]],
  [[106,-6.2],[110,-6.8],[114,-7.8],[114,-8.6],[108,-7.8],[106,-6.2]],
  [[109,1],[114,4],[118,5],[117,0],[114,-3.5],[110,-3],[109,1]],
  [[120,14],[121,18.5],[123,16],[124,13],[126,8],[125,6],[122,7],[121,12],[120,14]],
  [[132,-2],[138,-3],[144,-5],[150,-9],[147,-10],[140,-8],[134,-5],[132,-2]],
  // 非洲
  [[-17,15],[-16,21],[-13,27],[-6,35],[3,37],[10,37],[12,33],[24,32],[32,31],[39,22],[43,12],[51,12],[49,5],[41,-2],[40,-11],[36,-18],[35,-24],[31,-30],[25,-34],[18,-34],[16,-28],[14,-22],[12,-15],[12,-6],[9,4],[4,6],[-4,5],[-8,4],[-13,9],[-17,15]],
  // 馬達加斯加
  [[44,-16],[49,-12],[50,-16],[47,-25],[44,-24],[44,-16]],
  // 北美洲与中美洲
  [[-166,60],[-165,65],[-156,71],[-140,70],[-125,70],[-110,73],[-95,72],[-82,70],[-78,63],[-64,60],[-56,52],[-60,46],[-66,44],[-70,42],[-75,38],[-76,35],[-81,31],[-80,25],[-83,29],[-90,29],[-97,26],[-97,20],[-90,21],[-88,18],[-84,15],[-83,10],[-78,8],[-80,9],[-85,11],[-92,15],[-98,16],[-105,20],[-109,24],[-112,30],[-115,28],[-110,23],[-114,27],[-117,32],[-122,37],[-124,42],[-124,48],[-130,54],[-138,59],[-148,61],[-152,59],[-160,56],[-166,60]],
  // 格陵蘭
  [[-52,60],[-43,60],[-34,66],[-22,72],[-20,81],[-45,83],[-60,78],[-56,70],[-52,60]],
  // 南美洲
  [[-78,8],[-72,11],[-62,10],[-52,4],[-48,0],[-39,-4],[-35,-7],[-38,-13],[-39,-18],[-43,-23],[-48,-26],[-53,-33],[-58,-38],[-65,-42],[-67,-48],[-68,-54],[-73,-53],[-75,-46],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,1],[-78,8]],
  // 澳洲与紐西蘭
  [[114,-22],[122,-17],[130,-12],[136,-12],[139,-17],[142,-11],[146,-17],[150,-22],[153,-28],[151,-34],[147,-38],[140,-38],[135,-34],[130,-32],[122,-34],[115,-34],[113,-26],[114,-22]],
  [[167,-45],[171,-42],[174,-41],[173,-44],[169,-46],[167,-45]],
  [[173,-35],[176,-37],[178,-38],[175,-41],[174,-39],[173,-35]],
  // 南極洲邊緣
  [[-180,-74],[-120,-73],[-65,-65],[-40,-75],[0,-71],[50,-68],[110,-67],[165,-72],[180,-74],[180,-90],[-180,-90],[-180,-74]]
];

// 山脈高地中心 [lon, lat, radiusDeg, height]
const MOUNTAIN_RANGES = [
  [86, 30, 14, 1.0],   // 喜馬拉雅與青藏高原
  [102, 34, 9, 0.72],  // 橫斷山與秦嶺巴山
  [109, 36, 6, 0.58],  // 黃土高原與太行山
  [74, 38, 9, 0.85],   // 帕米爾與天山
  [44, 42, 6, 0.6],    // 高加索
  [10, 46, 5, 0.62],   // 阿爾卑斯
  [-110, 44, 12, 0.72],// 落磯山脈
  [-70, -20, 13, 0.82],// 安地斯山脈北段
  [-71, -38, 10, 0.75],// 安地斯山脈南段
  [38, 8, 8, 0.55]     // 東非高原
];

export const TACTICAL_LOCATIONS = [
  { id: 'luoyang', name: '洛陽・河南災區', lon: 112.45, lat: 34.62, color: '#f2bc64', tag: '核心現場', desc: '1942–43 河南大饑荒核心西緣重鎮，第一戰區司令長官部所在地；1943 年春白修德與張高峰皆由此深入災區見證實況。' },
  { id: 'zhengzhou', name: '花園口・鄭州', lon: 113.65, lat: 34.82, color: '#4c9ed9', tag: '戰爭生態', desc: '隴海與平漢鐵路交會。1938 年 6 月國軍於花園口掘堤阻日，黃河東南漫流九年形成黃泛區，重創豫東農田水利。' },
  { id: 'xian', name: '潼關・西安', lon: 109.2, lat: 34.42, color: '#e9862a', tag: '西遷終點', desc: '百萬河南災民推著獨輪車或攀附隴海線蒸汽火車，冒著嚴寒穿越潼關進入陝西關中平原求生。' },
  { id: 'chongqing', name: '重慶（戰時首都）', lon: 106.55, lat: 29.56, color: '#6ba0c4', tag: '決策中樞', desc: '國民政府戰時陪都。《大公報》在此刊出〈看重慶，念中原！〉社評，白修德亦返回重慶發電報並面見高層。' },
  { id: 'hump', name: '昆明・駝峰航線', lon: 102.71, lat: 25.04, color: '#7fb89a', tag: '盟軍補給', desc: '日軍切斷滇緬公路後，盟軍飛機須飛越喜馬拉雅山險峻的「駝峰航線」運補中國，突顯戰時外部物資進入內陸之艱難。' },
  { id: 'bengal', name: '加爾各答（孟加拉）', lon: 88.36, lat: 22.57, color: '#b494db', tag: '國際比較', desc: '1943 年英屬印度孟加拉亦爆發大饑荒。史家 Mitter 與經濟學家沈恩皆以此研究戰時通膨、徵購與糧食權利失靈。' },
  { id: 'stalingrad', name: '史達林格勒', lon: 44.52, lat: 48.71, color: '#d96055', tag: '歐洲戰局', desc: '1942 冬至 1943 初蘇德決戰焦點，吸引全球媒體版面，也是河南災情初期在國際間少受關注的時代背景。' },
  { id: 'alamein', name: '阿拉曼（北非）', lon: 28.95, lat: 30.83, color: '#d96055', tag: '北非戰局', desc: '1942 年秋同盟國在北非的重要轉折戰役，與太平洋瓜達康納爾島戰役同時占據西方世界頭條。' },
  { id: 'pearl', name: '珍珠港（太平洋）', lon: -157.95, lat: 21.35, color: '#6ba0c4', tag: '太平洋戰場', desc: '1941 年 12 月太平洋戰爭爆發後，中國正式成為同盟國戰區一員，持續牽制大量日軍兵力。' },
  { id: 'newyork', name: '紐約（《時代》總部）', lon: -73.99, lat: 40.75, color: '#ffd98a', tag: '國際輿論', desc: '1943 年 3 月，《時代》雜誌刊出白修德發自河南的災情電訊，震撼美國社會並推動國際援華救濟。' }
];

const ARCS = [
  { from: [113.65, 34.76], to: [108.94, 34.34], color: '#ff9c3b', height: 0.09, speed: 0.55 }, // 隴海西遷走廊
  { from: [112.45, 34.62], to: [106.55, 29.56], color: '#f2bc64', height: 0.14, speed: 0.45 }, // 洛陽 → 重慶
  { from: [106.55, 29.56], to: [-73.99, 40.75], color: '#ffe08c', height: 0.68, speed: 0.28 }, // 重慶 → 紐約跨洋電訊
  { from: [95.3, 27.5], to: [102.71, 25.04], color: '#7fb89a', height: 0.16, speed: 0.5 },     // 駝峰航線
  { from: [88.36, 22.57], to: [112.45, 34.62], color: '#b494db', height: 0.25, speed: 0.32 }   // 孟加拉 ↔ 河南比較軸
];

function lonLatToVec3(lon, lat, radius = R) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new T.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function buildEarthTextures() {
  const W = 2048, H = 1024;
  const toXY = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

  // 1. 地表色彩貼圖
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d');

  // 深海緯度漸層
  const seaGrad = ctx.createLinearGradient(0, 0, 0, H);
  seaGrad.addColorStop(0, '#163042');
  seaGrad.addColorStop(0.22, '#0f283d');
  seaGrad.addColorStop(0.5, '#0b2236');
  seaGrad.addColorStop(0.78, '#0f283d');
  seaGrad.addColorStop(1, '#183345');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 0, W, H);

  // 海洋水深紋理細節
  ctx.strokeStyle = 'rgba(72, 138, 178, 0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 48; i++) {
    ctx.beginPath();
    const y0 = (i / 48) * H;
    ctx.moveTo(0, y0);
    for (let x = 0; x <= W; x += 64) {
      ctx.lineTo(x, y0 + Math.sin(x * 0.008 + i) * 10);
    }
    ctx.stroke();
  }

  // 2. 粗糙度遮罩畫布（海洋亮反光 = 低 roughness，陸地高 roughness）
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const rCtx = roughCanvas.getContext('2d');
  rCtx.fillStyle = '#484848'; // 海洋光滑度適中偏亮
  rCtx.fillRect(0, 0, W, H);

  // 3. 地形凹凸貼圖畫布
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bCtx = bumpCanvas.getContext('2d');
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, W, H);

  // 繪製大陸輪廓與大陸棚淺海光暈
  CONTINENTS.forEach((poly, idx) => {
    const drawPoly = (targetCtx) => {
      targetCtx.beginPath();
      poly.forEach(([lon, lat], i) => {
        const [x, y] = toXY(lon, lat);
        if (i === 0) targetCtx.moveTo(x, y);
        else targetCtx.lineTo(x, y);
      });
      targetCtx.closePath();
    };

    // 淺海大陸棚微光
    ctx.save();
    drawPoly(ctx);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 18;
    ctx.strokeStyle = 'rgba(42, 108, 138, 0.28)';
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(74, 152, 176, 0.32)';
    ctx.stroke();

    // 陸地自然植被與氣候帶漸層
    const isPolar = idx === 14 || idx === CONTINENTS.length - 1;
    if (isPolar) {
      ctx.fillStyle = '#d8e3ea';
    } else {
      const landGrad = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.85);
      landGrad.addColorStop(0, '#727c68');    // 寒溫帶苔原針葉林
      landGrad.addColorStop(0.28, '#536b48'); // 溫帶平原森林
      landGrad.addColorStop(0.42, '#8b7952'); // 乾燥內陸與黃土帶
      landGrad.addColorStop(0.55, '#46683f'); // 熱帶季風雨林
      landGrad.addColorStop(0.75, '#7c704c'); // 南半球草原荒漠
      landGrad.addColorStop(1, '#58694b');
      ctx.fillStyle = landGrad;
    }
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(218, 202, 168, 0.55)';
    ctx.stroke();
    ctx.restore();

    // 陸地粗糙度與基礎高度
    drawPoly(rCtx);
    rCtx.fillStyle = '#dcdcdc';
    rCtx.fill();

    drawPoly(bCtx);
    bCtx.fillStyle = '#686868';
    bCtx.fill();
  });

  // 疊加全球山脈浮雕與高原雪線色彩
  MOUNTAIN_RANGES.forEach(([lon, lat, radDeg, h]) => {
    const [cx, cy] = toXY(lon, lat);
    const rx = (radDeg / 360) * W;
    const g = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx);
    g.addColorStop(0, h > 0.8 ? 'rgba(232, 228, 218, 0.68)' : 'rgba(165, 142, 108, 0.55)');
    g.addColorStop(0.5, 'rgba(132, 112, 82, 0.32)');
    g.addColorStop(1, 'rgba(132, 112, 82, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();

    const bg = bCtx.createRadialGradient(cx, cy, rx * 0.05, cx, cy, rx);
    const peak = Math.round(135 + h * 120);
    bg.addColorStop(0, `rgb(${peak},${peak},${peak})`);
    bg.addColorStop(0.55, 'rgba(145,145,145,0.6)');
    bg.addColorStop(1, 'rgba(104,104,104,0)');
    bCtx.fillStyle = bg;
    bCtx.beginPath();
    bCtx.arc(cx, cy, rx, 0, Math.PI * 2);
    bCtx.fill();
  });

  // 繪製黃河、長江與 1942 河南災區歷史紋理
  const drawRiver = (pts, col, w) => {
    ctx.beginPath();
    pts.forEach(([lon, lat], i) => {
      const [x, y] = toXY(lon, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  // 黃河與長江
  drawRiver([[97,35],[101,36],[104,36],[106,38],[109,40],[111,38],[111,35],[114,35],[116,36.5],[118.8,37.8]], '#4fa0d4', 2.6);
  drawRiver([[99,31],[102,27],[105,29],[107,30],[111,30.7],[114.3,30.6],[117,30.5],[119,32],[121.5,31.4]], '#428ec2', 2.6);
  // 1938 黃泛區水路
  drawRiver([[113.65,34.9],[114.6,33.7],[116.2,32.6],[118.6,33.3]], 'rgba(76, 158, 217, 0.85)', 3.2);

  // 1942 河南旱災核心警示暖斑
  const [hx, hy] = toXY(113.2, 34.0);
  const hGrad = ctx.createRadialGradient(hx, hy, 2, hx, hy, 24);
  hGrad.addColorStop(0, 'rgba(235, 148, 56, 0.72)');
  hGrad.addColorStop(0.6, 'rgba(201, 96, 74, 0.35)');
  hGrad.addColorStop(1, 'rgba(201, 96, 74, 0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(hx, hy, 24, 0, Math.PI * 2);
  ctx.fill();

  // 微細地表雜訊顆粒提升真實感
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,230,0.035)' : 'rgba(20,16,12,0.04)';
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  }

  // 4. 半透明雲層貼圖
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 1024;
  cloudCanvas.height = 512;
  const cCtx = cloudCanvas.getContext('2d');
  for (let i = 0; i < 240; i++) {
    const cx = Math.random() * 1024;
    const cy = 60 + Math.random() * 392;
    const rx = 22 + Math.random() * 75;
    const ry = 8 + Math.random() * 22;
    const cg = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255,255,255,0.42)');
    cg.addColorStop(0.55, 'rgba(245,248,252,0.16)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    cCtx.fillStyle = cg;
    cCtx.save();
    cCtx.translate(cx, cy);
    cCtx.scale(1, ry / rx);
    cCtx.beginPath();
    cCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.restore();
  }

  const colorTex = new T.CanvasTexture(colorCanvas);
  colorTex.colorSpace = T.SRGBColorSpace;
  colorTex.anisotropy = 4;

  const bumpTex = new T.CanvasTexture(bumpCanvas);
  const roughTex = new T.CanvasTexture(roughCanvas);
  const cloudTex = new T.CanvasTexture(cloudCanvas);
  cloudTex.wrapS = T.RepeatWrapping;

  return { colorTex, bumpTex, roughTex, cloudTex };
}

export class TacticalGlobe {
  constructor({ container, audio, onCaption, onSelectLocation }) {
    this.container = typeof container === 'string' ? document.getElementById(container) : container;
    this.audio = audio;
    this.onCaption = onCaption;
    this.onSelectLocation = onSelectLocation;
    this.autoSpin = true;
    this.showBrass = true;
    this.showClouds = true;
    this.showGrid = true;
    this.daylightAngle = 1.1;
    this.pins = [];
    this.pulses = [];
    this.camTween = null;
    this.running = false;
  }

  init() {
    if (!this.container || this.scene) return;
    const w = this.container.clientWidth || 720;
    const h = this.container.clientHeight || 500;

    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(42, w / h, 0.1, 120);
    this.camera.position.set(-2.2, 2.2, 6.8);

    this.renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.55;
    this.controls.maxDistance = 12.5;
    this.controls.addEventListener('start', () => {
      this.camTween = null;
    });

    // 深空星雲背景與繁星粒子
    this.scene.background = new T.Color(0x090d12);
    this._buildStars();

    // 光源配置：太陽平行光 + 半球環境補光 + 黃銅暖色輪廓光
    this.hemi = new T.HemisphereLight(0xcbe2ff, 0x2a2118, 0.78);
    this.scene.add(this.hemi);

    this.sun = new T.DirectionalLight(0xfff0d4, 2.65);
    this._updateSunPosition();
    this.scene.add(this.sun);

    this.rimLight = new T.PointLight(0xd49a4a, 1.4, 22);
    this.rimLight.position.set(-6, -3, -5);
    this.scene.add(this.rimLight);

    // 地球儀群組
    this.rig = new T.Group();
    this.scene.add(this.rig);

    this.globeGroup = new T.Group();
    // 初始旋轉讓東亞與中國面向鏡頭
    this.globeGroup.rotation.y = -0.38;
    this.rig.add(this.globeGroup);

    const { colorTex, bumpTex, roughTex, cloudTex } = buildEarthTextures();
    const earthMat = new T.MeshStandardMaterial({
      map: colorTex,
      bumpMap: bumpTex,
      bumpScale: 0.085,
      roughnessMap: roughTex,
      roughness: 0.85,
      metalness: 0.08
    });
    this.earthMesh = new T.Mesh(new T.SphereGeometry(R, 96, 64), earthMat);
    this.globeGroup.add(this.earthMesh);

    // 動態立體雲層球體
    this.cloudMesh = new T.Mesh(
      new T.SphereGeometry(R * 1.014, 64, 48),
      new T.MeshStandardMaterial({
        map: cloudTex,
        alphaMap: cloudTex,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        roughness: 1
      })
    );
    this.globeGroup.add(this.cloudMesh);

    // Fresnel 瑞利大氣散射邊緣光暈球
    const atmoMat = new T.ShaderMaterial({
      side: T.BackSide,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColorDay: { value: new T.Color(0x4ea6ff) },
        uColorWarm: { value: new T.Color(0xf2bc64) }
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorDay;
        uniform vec3 uColorWarm;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = pow(clamp(0.72 - dot(vNormal, vViewDir), 0.0, 1.0), 2.8);
          vec3 col = mix(uColorDay, uColorWarm, 0.22);
          gl_FragColor = vec4(col, rim * 0.78);
        }
      `
    });
    this.atmoMesh = new T.Mesh(new T.SphereGeometry(R * 1.09, 64, 48), atmoMat);
    this.scene.add(this.atmoMesh);

    this._buildGraticule();
    this._buildBrassStand();
    this._buildPinsAndArcs();
    this._bindInteractions();

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);

    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) this.start();
      else this.stop();
    });
    io.observe(this.container);

    this.focusLocation('luoyang', false);
    this.start();
  }

  _buildStars() {
    const count = 900;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 34 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const mat = new T.PointsMaterial({ color: 0xe6eef8, size: 0.12, transparent: true, opacity: 0.75 });
    this.stars = new T.Points(geo, mat);
    this.scene.add(this.stars);
  }

  _buildGraticule() {
    this.gridGroup = new T.Group();
    const lineMat = new T.LineBasicMaterial({ color: 0xd9ceb8, transparent: true, opacity: 0.14 });
    const specialMat = new T.LineBasicMaterial({ color: 0xf2bc64, transparent: true, opacity: 0.36 });
    const gr = R * 1.003;

    // 緯線（每 15 度，含赤道與北回歸線 23.5°）
    for (const lat of [-60, -45, -30, -15, 0, 15, 23.5, 30, 45, 60, 75]) {
      const pts = [];
      for (let lon = -180; lon <= 180; lon += 4) {
        pts.push(lonLatToVec3(lon, lat, gr));
      }
      const g = new T.BufferGeometry().setFromPoints(pts);
      this.gridGroup.add(new T.Line(g, lat === 0 || lat === 23.5 ? specialMat : lineMat));
    }
    // 經線（每 15 度）
    for (let lon = -180; lon < 180; lon += 15) {
      const pts = [];
      for (let lat = -80; lat <= 80; lat += 4) {
        pts.push(lonLatToVec3(lon, lat, gr));
      }
      const g = new T.BufferGeometry().setFromPoints(pts);
      this.gridGroup.add(new T.Line(g, lineMat));
    }
    this.globeGroup.add(this.gridGroup);
  }

  _buildBrassStand() {
    // 博物館復古黃銅子午環、極軸針與胡桃木底座
    this.brassGroup = new T.Group();
    const brassMat = new T.MeshStandardMaterial({ color: 0xc89a4b, metalness: 0.78, roughness: 0.28 });
    const woodMat = new T.MeshStandardMaterial({ color: 0x3b2618, metalness: 0.1, roughness: 0.65 });

    // 子午刻度銅環
    const meridian = new T.Mesh(new T.TorusGeometry(R * 1.15, 0.045, 16, 96), brassMat);
    meridian.rotation.y = Math.PI / 2;
    this.brassGroup.add(meridian);

    // 緯度刻度短齒
    for (let a = 0; a < 360; a += 15) {
      const rad = (a * Math.PI) / 180;
      const tick = new T.Mesh(new T.BoxGeometry(0.02, 0.08, 0.06), brassMat);
      tick.position.set(0, Math.sin(rad) * R * 1.15, Math.cos(rad) * R * 1.15);
      tick.rotation.x = -rad;
      this.brassGroup.add(tick);
    }

    // 南北極軸栓
    for (const s of [-1, 1]) {
      const pin = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.42, 12), brassMat);
      pin.position.y = s * (R + 0.18);
      this.brassGroup.add(pin);
    }

    // 赤道地平托環與底座支柱
    const horizonRing = new T.Mesh(new T.TorusGeometry(R * 1.24, 0.055, 14, 96), woodMat);
    horizonRing.rotation.x = Math.PI / 2;
    this.brassGroup.add(horizonRing);

    const stem = new T.Mesh(new T.CylinderGeometry(0.14, 0.28, 0.95, 18), brassMat);
    stem.position.y = -R * 1.15 - 0.48;
    this.brassGroup.add(stem);

    const plinth = new T.Mesh(new T.CylinderGeometry(1.15, 1.38, 0.22, 32), woodMat);
    plinth.position.y = -R * 1.15 - 0.98;
    this.brassGroup.add(plinth);

    this.rig.add(this.brassGroup);
  }

  _makeLabelSprite(text, color) {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 72;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(14, 18, 20, 0.84)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(8, 8, 304, 56, 28);
    else ctx.rect(8, 8, 304, 56);
    ctx.fill();
    ctx.stroke();
    ctx.font = '700 25px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#f6ecd8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 160, 37);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.92, 0.21, 1);
    return sp;
  }

  _buildPinsAndArcs() {
    this.pins = [];
    TACTICAL_LOCATIONS.forEach((loc) => {
      const pSurface = lonLatToVec3(loc.lon, loc.lat, R);
      const normal = pSurface.clone().normalize();
      const grp = new T.Group();
      grp.position.copy(pSurface);
      grp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), normal);

      const col = new T.Color(loc.color);
      const stem = new T.Mesh(
        new T.CylinderGeometry(0.014, 0.028, 0.24, 8),
        new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 })
      );
      stem.position.y = 0.12;
      grp.add(stem);

      const head = new T.Mesh(
        new T.OctahedronGeometry(0.065, 1),
        new T.MeshStandardMaterial({ color: 0xffffff, emissive: col, emissiveIntensity: 1.6 })
      );
      head.position.y = 0.26;
      grp.add(head);

      const halo = new T.Mesh(
        new T.RingGeometry(0.06, 0.11, 24),
        new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, side: T.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.012;
      grp.add(halo);

      const label = this._makeLabelSprite(loc.name.split('（')[0], loc.color);
      label.position.y = 0.43;
      grp.add(label);

      grp.userData = { loc };
      head.userData = { loc };
      stem.userData = { loc };
      this.globeGroup.add(grp);
      this.pins.push({ grp, head, halo, loc });
    });

    // 球面大圓光弧與流動電訊粒子
    this.pulses = [];
    ARCS.forEach((arc) => {
      const v1 = lonLatToVec3(arc.from[0], arc.from[1], R * 1.005);
      const v2 = lonLatToVec3(arc.to[0], arc.to[1], R * 1.005);
      const mid = v1.clone().add(v2).multiplyScalar(0.5);
      if (mid.lengthSq() < 0.01) mid.set(0, R, 0);
      mid.normalize().multiplyScalar(R + arc.height * R);

      const curve = new T.QuadraticBezierCurve3(v1, mid, v2);
      const tubeGeo = new T.TubeGeometry(curve, 56, 0.013, 6, false);
      const col = new T.Color(arc.color);
      const tubeMat = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.58 });
      this.globeGroup.add(new T.Mesh(tubeGeo, tubeMat));

      // 沿弧線飛行的發光訊號球
      const bead = new T.Mesh(
        new T.SphereGeometry(0.038, 10, 8),
        new T.MeshBasicMaterial({ color: 0xffffff })
      );
      this.globeGroup.add(bead);
      this.pulses.push({ curve, bead, speed: arc.speed, t: Math.random() });
    });
  }

  _bindInteractions() {
    const raycaster = new T.Raycaster();
    const ndc = new T.Vector2();
    let downXY = null;
    const dom = this.renderer.domElement;

    const pick = (cx, cy) => {
      const r = dom.getBoundingClientRect();
      ndc.x = ((cx - r.left) / r.width) * 2 - 1;
      ndc.y = -((cy - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(ndc, this.camera);
      const meshes = this.pins.flatMap((p) => [p.head, p.grp]);
      const hits = raycaster.intersectObjects(meshes, true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o && !o.userData?.loc) o = o.parent;
      return o?.userData?.loc || null;
    };

    dom.addEventListener('pointerdown', (e) => {
      downXY = [e.clientX, e.clientY];
    });
    dom.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      dom.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : 'grab';
    });
    dom.addEventListener('pointerup', (e) => {
      if (!downXY) return;
      const d = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
      downXY = null;
      if (d > 6) return;
      const loc = pick(e.clientX, e.clientY);
      if (loc) this.focusLocation(loc.id, true);
    });
  }

  _updateSunPosition() {
    if (!this.sun) return;
    this.sun.position.set(
      Math.cos(this.daylightAngle) * 14,
      3.8,
      Math.sin(this.daylightAngle) * 14
    );
  }

  setOptions({ autoSpin, showBrass, showClouds, showGrid, daylightAngle } = {}) {
    if (typeof autoSpin === 'boolean') this.autoSpin = autoSpin;
    if (typeof showBrass === 'boolean') {
      this.showBrass = showBrass;
      if (this.brassGroup) this.brassGroup.visible = showBrass;
    }
    if (typeof showClouds === 'boolean') {
      this.showClouds = showClouds;
      if (this.cloudMesh) this.cloudMesh.visible = showClouds;
    }
    if (typeof showGrid === 'boolean') {
      this.showGrid = showGrid;
      if (this.gridGroup) this.gridGroup.visible = showGrid;
    }
    if (typeof daylightAngle === 'number') {
      this.daylightAngle = daylightAngle;
      this._updateSunPosition();
    }
  }

  focusLocation(id, playSfx = true) {
    const loc = TACTICAL_LOCATIONS.find((x) => x.id === id);
    if (!loc || !this.globeGroup) return;
    this.autoSpin = false;

    // 計算該地標在目前地球旋轉下的世界方向，將鏡頭平滑飛往其正上方
    const localVec = lonLatToVec3(loc.lon, loc.lat, 1).normalize();
    const worldDir = localVec.clone().applyQuaternion(this.globeGroup.quaternion).normalize();
    const dist = id === 'luoyang' || id === 'zhengzhou' || id === 'xian' ? 4.85 : 5.85;
    const targetCamPos = worldDir.multiplyScalar(dist);

    this.camTween = {
      start: this.camera.position.clone(),
      end: targetCamPos,
      elapsed: 0,
      duration: 0.95
    };

    this.pins.forEach((p) => {
      const active = p.loc.id === id;
      p.head.scale.setScalar(active ? 1.55 : 1);
    });

    this.onCaption?.(`【${loc.tag}｜${loc.name}】${loc.desc}`);
    this.onSelectLocation?.(loc);
    if (playSfx) this.audio?.playGlobeSpin?.();
  }

  start() {
    if (this.running || !this.renderer) return;
    this.running = true;
    let prev = performance.now();
    this.renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const sec = now / 1000;

      if (this.autoSpin && !this.camTween) {
        this.globeGroup.rotation.y += dt * 0.11;
      }
      if (this.cloudMesh && this.cloudMesh.visible) {
        this.cloudMesh.rotation.y += dt * 0.035;
      }

      if (this.camTween) {
        this.camTween.elapsed += dt;
        const t = Math.min(1, this.camTween.elapsed / this.camTween.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        this.camera.position.lerpVectors(this.camTween.start, this.camTween.end, ease);
        if (t >= 1) this.camTween = null;
      }

      // 地標光環呼吸與電訊光球流動
      this.pins.forEach((p, i) => {
        const s = 1 + Math.sin(sec * 3.2 + i) * 0.25;
        p.halo.scale.setScalar(s);
        p.halo.material.opacity = 0.8 - (s - 0.75) * 0.9;
      });
      this.pulses.forEach((pl) => {
        pl.t = (pl.t + dt * pl.speed) % 1;
        pl.bead.position.copy(pl.curve.getPoint(pl.t));
      });

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    });
  }

  stop() {
    if (!this.running || !this.renderer) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  resize() {
    if (!this.renderer || !this.container) return;
    const w = this.container.clientWidth || 720;
    const h = this.container.clientHeight || 500;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}
