// CesiumJS：細緻 3D 數位地球 — 含晨昏日照線、經緯度格網、立體地標光柱、駝峰航線、逃荒列車 3D 實體跟拍與世界戰局
// 使用 Cesium 內建 Natural Earth II 影像，不需要 Cesium ion 金鑰。
import { GEO } from './history-data.js';
import { loadScript, loadCss } from './loader.js';

const CESIUM_VER = '1.123.0';
const BASE = `https://cdn.jsdelivr.net/npm/cesium@${CESIUM_VER}/Build/Cesium/`;

const WORLD_POINTS = [
  { name: '重慶（戰時首都）', lon: 106.55, lat: 29.56, pillar: 180000, color: '#6ba0c4', desc: '國民政府戰時首都。災情消息需從河南層層上報至此；白修德亦返回重慶發電報並面見蔣介石。' },
  { name: '洛陽（河南前線）', lon: 112.45, lat: 34.62, pillar: 240000, color: '#e9a24d', desc: '1943 年春，白修德與張高峰等記者從洛陽與豫西出發深入災區採訪。' },
  { name: '花園口（1938 決堤）', lon: 113.65, lat: 34.91, pillar: 210000, color: '#4c9ed9', desc: '1938 年 6 月黃河花園口決堤處，河水東南漫流形成黃泛區，深刻改變豫東生態。' },
  { name: '延安', lon: 109.49, lat: 36.59, pillar: 140000, color: '#c7a542', desc: '中共陝甘寧邊區中心，《解放日報》等亦曾報導豫災。' },
  { name: '昆明（駝峰航線東端）', lon: 102.71, lat: 25.04, pillar: 150000, color: '#7fb89a', desc: '滇緬公路受阻後，盟軍物資須經喜馬拉雅山「駝峰航線」空運至此，反映戰時外部救援運輸極度受限。' },
  { name: '紐約（《時代》雜誌）', lon: -73.99, lat: 40.75, pillar: 220000, color: '#f2bc64', desc: '白修德的報導刊登於《時代》雜誌（1943 年 3 月），讓美國讀者看見河南饑荒並促成國際賑濟。' },
  { name: '史達林格勒', lon: 44.52, lat: 48.71, pillar: 200000, color: '#b5524a', desc: '1942 下半年至 1943 年初的史達林格勒戰役吸走了全球目光——這也是河南饑荒初期被國際忽略的背景。' },
  { name: '阿拉曼', lon: 28.95, lat: 30.83, pillar: 170000, color: '#b5524a', desc: '1942 年秋的北非阿拉曼戰役，同樣是當時國際新聞頭條焦點。' },
  { name: '珍珠港', lon: -157.95, lat: 21.35, pillar: 180000, color: '#5c93c4', desc: '1941 年底太平洋戰爭爆發，中國戰區與太平洋戰場連動牽制日軍。' },
  { name: '加爾各答（孟加拉饑荒）', lon: 88.36, lat: 22.57, pillar: 210000, color: '#9b8bc2', desc: '1943 年英屬印度孟加拉也發生大饑荒。Mitter 以此作國際比較，說明戰時政府犯下類似治理錯誤的不只中國。' }
];

export const GLOBE_VIEWS = {
  world: { lon: 75, lat: 30, h: 17500000, pitch: -90, caption: '1942–43 年的世界：歐洲、北非與太平洋戰場同時燃燒，河南的饑荒很難成為國際頭條。' },
  china: { lon: 112.0, lat: 21.5, h: 2600000, pitch: -62, caption: '紅色立體區塊為日軍占領區（示意），藍色為黃泛區；河南（金色）夾在戰線之間，光柱高度象徵事件關注焦點。' },
  route: { lon: 110.4, lat: 30.8, h: 420000, pitch: -38, heading: 8, caption: '隴海鐵路上的逃荒列車：災民從豫中經洛陽、潼關，西行至西安與寶雞。可點擊「跟拍列車」體驗隨行鏡頭！' },
  hump: { lon: 99.5, lat: 20.0, h: 2400000, pitch: -55, heading: 12, caption: '駝峰航線與孟加拉對照：喜馬拉雅山南麓為 1943 孟加拉饑荒區，上方青色弧線為盟軍飛越險峰運補昆明的駝峰航線。' },
  news: { lon: 175, lat: 32, h: 14500000, pitch: -80, caption: '新聞之路：記者從洛陽到重慶，再把電報送往紐約《時代》雜誌。資訊流動的速度，決定了救援抵達的速度。' }
};

export class HistoryGlobe {
  constructor({ container, audio, onCaption, onStatus }) {
    this.container = container;
    this.audio = audio;
    this.onCaption = onCaption;
    this.onStatus = onStatus;
    this.viewer = null;
    this.graticuleEntities = [];
    this.trainEntity = null;
    this.spinOn = false;
    this.lightingOn = true;
    this.graticuleOn = true;
  }

  async init() {
    this.onStatus?.('載入 CesiumJS 3D 地球中（約數 MB，首次需要一點時間）…');
    window.CESIUM_BASE_URL = BASE;
    await loadCss(`${BASE}Widgets/widgets.css`);
    await loadScript(`${BASE}Cesium.js`);
    const C = window.Cesium;
    const imagery = C.ImageryLayer.fromProviderAsync(
      C.TileMapServiceImageryProvider.fromUrl(C.buildModuleUrl('Assets/Textures/NaturalEarthII'))
    );
    const v = new C.Viewer(this.container, {
      baseLayer: imagery,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      animation: false,
      timeline: false,
      fullscreenButton: false,
      infoBox: true,
      selectionIndicator: true
    });
    this.viewer = v;
    v.scene.globe.enableLighting = this.lightingOn;
    v.scene.skyAtmosphere.show = true;
    v.scene.skyAtmosphere.atmosphereLightIntensity = 22.0;
    v.scene.globe.showGroundAtmosphere = true;
    v.scene.backgroundColor = C.Color.fromCssColorString('#080b10');

    this._addGraticule(C);
    this._addRegions(C);
    this._addPoints(C);
    this._addRoutes(C);
    this._addNewsArcs(C);
    this._addTrain(C);

    // 自轉監聽
    v.clock.onTick.addEventListener(() => {
      if (this.spinOn && !v.trackedEntity) {
        v.scene.camera.rotate(C.Cartesian3.UNIT_Z, -0.0012);
      }
    });

    this.fly('world', 0);
    this.onStatus?.('');
  }

  _addGraticule(C) {
    // 繪製每 15° 經緯度網格與赤道／北回歸線
    const gridColor = C.Color.fromCssColorString('#dfd3ba').withAlpha(0.16);
    const tropicColor = C.Color.fromCssColorString('#f2bc64').withAlpha(0.42);

    for (const lat of [-60, -45, -30, -15, 0, 15, 23.5, 30, 45, 60, 75]) {
      const coords = [];
      for (let lon = -180; lon <= 180; lon += 5) coords.push(lon, lat, 4000);
      const isSpecial = lat === 0 || lat === 23.5;
      this.graticuleEntities.push(
        this.viewer.entities.add({
          name: lat === 23.5 ? '北回歸線 (23.5°N)' : lat === 0 ? '赤道' : `緯線 ${lat}°`,
          polyline: {
            positions: C.Cartesian3.fromDegreesArrayHeights(coords),
            width: isSpecial ? 1.8 : 1.0,
            material: isSpecial
              ? new C.PolylineDashMaterialProperty({ color: tropicColor, dashLength: 14 })
              : gridColor
          }
        })
      );
    }
    for (let lon = -180; lon < 180; lon += 15) {
      const coords = [];
      for (let lat = -75; lat <= 75; lat += 5) coords.push(lon, lat, 4000);
      this.graticuleEntities.push(
        this.viewer.entities.add({
          name: `經線 ${lon}°`,
          polyline: {
            positions: C.Cartesian3.fromDegreesArrayHeights(coords),
            width: 1.0,
            material: gridColor
          }
        })
      );
    }
  }

  _poly(C, coords, color, alpha, height, name, desc) {
    return this.viewer.entities.add({
      name,
      description: desc ? `<p style="font-size:14px">${desc}</p>` : undefined,
      polygon: {
        hierarchy: C.Cartesian3.fromDegreesArray(coords.flat()),
        material: C.Color.fromCssColorString(color).withAlpha(alpha),
        extrudedHeight: height,
        height: 0,
        outline: true,
        outlineColor: C.Color.fromCssColorString(color).withAlpha(0.9)
      }
    });
  }

  _addRegions(C) {
    const P = GEO.polygons;
    this._poly(C, P.manchukuo, '#b5524a', 0.35, 25000, '滿洲國（日本扶植）', '1932 年由日本扶植成立，1945 年覆滅。');
    this._poly(C, P.occ1938, '#c9604a', 0.4, 40000, '日軍占領區（1938–43，示意）', '主要城市與鐵路沿線為日軍控制，廣大鄉村仍有拉鋸。');
    this._poly(C, P.occ1937b, '#c9604a', 0.4, 40000, '日軍占領區（上海、南京一帶）', '');
    this._poly(C, P.occGuangzhou, '#c9604a', 0.4, 40000, '日軍占領區（廣州一帶）', '');
    this._poly(C, P.floodZone, '#4c8fbf', 0.6, 14000, '黃泛區（1938–47，示意）', '1938 年花園口決堤後形成的洪泛區。');
    this._poly(C, P.henan, '#f2bc64', 0.45, 72000, '河南省（今日行政界，示意）', '1942–43 年饑荒的主要災區，東半部為日軍占領，西半部為國府控制。');
    this._poly(C, P.ccpShaanganning, '#c7a542', 0.35, 20000, '中共陝甘寧邊區（示意）', '');
  }

  _addPoints(C) {
    WORLD_POINTS.forEach((p) => {
      const col = C.Color.fromCssColorString(p.color);
      // 3D 立體地標光柱
      this.viewer.entities.add({
        name: p.name,
        description: `<p style="font-size:14px">${p.desc}</p>`,
        position: C.Cartesian3.fromDegrees(p.lon, p.lat, p.pillar / 2),
        cylinder: {
          length: p.pillar,
          topRadius: 16000,
          bottomRadius: 4200,
          material: col.withAlpha(0.58),
          outline: false
        }
      });
      // 地表光圈與標籤
      this.viewer.entities.add({
        name: p.name,
        description: `<p style="font-size:14px">${p.desc}</p>`,
        position: C.Cartesian3.fromDegrees(p.lon, p.lat, p.pillar + 8000),
        point: { pixelSize: 11, color: col, outlineColor: C.Color.WHITE, outlineWidth: 2 },
        label: {
          text: p.name,
          font: '600 14.5px "Noto Sans TC", "Microsoft JhengHei", sans-serif',
          fillColor: C.Color.WHITE,
          outlineColor: C.Color.BLACK,
          outlineWidth: 3,
          style: C.LabelStyle.FILL_AND_OUTLINE,
          pixelOffset: new C.Cartesian2(0, -18),
          distanceDisplayCondition: new C.DistanceDisplayCondition(0, 2.4e7)
        }
      });
    });
  }

  _addRoutes(C) {
    this.viewer.entities.add({
      name: '隴海鐵路',
      polyline: {
        positions: C.Cartesian3.fromDegreesArrayHeights(GEO.lines.longhai.flatMap(([x, y]) => [x, y, 2500])),
        width: 4,
        material: new C.PolylineDashMaterialProperty({ color: C.Color.fromCssColorString('#f4ecd8'), gapColor: C.Color.fromCssColorString('#2b2621'), dashLength: 18 }),
        clampToGround: false
      }
    });
    this.viewer.entities.add({
      name: '災民西逃路線（示意）',
      description: '<p style="font-size:14px">災民沿隴海鐵路與官道西行，經洛陽、潼關前往陝西。</p>',
      polyline: {
        positions: C.Cartesian3.fromDegreesArrayHeights(GEO.lines.refugeeWest.flatMap(([x, y]) => [x, y, 2500])),
        width: 10,
        material: new C.PolylineGlowMaterialProperty({ glowPower: 0.25, color: C.Color.fromCssColorString('#f2a03c') }),
        clampToGround: false
      }
    });
    this.viewer.entities.add({
      name: '黃河決堤後河道（示意）',
      polyline: {
        positions: C.Cartesian3.fromDegreesArrayHeights(GEO.lines.yellowFlood.flatMap(([x, y]) => [x, y, 2500])),
        width: 5,
        material: C.Color.fromCssColorString('#2f78b0'),
        clampToGround: false
      }
    });
  }

  _arc(C, from, to, peak, steps = 80) {
    const g = new C.EllipsoidGeodesic(C.Cartographic.fromDegrees(from[0], from[1]), C.Cartographic.fromDegrees(to[0], to[1]));
    const pos = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const c = g.interpolateUsingFraction(f);
      pos.push(C.Cartesian3.fromRadians(c.longitude, c.latitude, Math.sin(f * Math.PI) * peak));
    }
    return pos;
  }

  _addNewsArcs(C) {
    const luoyang = [112.45, 34.62];
    const chongqing = [106.55, 29.56];
    const ny = [-73.99, 40.75];
    const dinjan = [95.32, 27.48];
    const kunming = [102.71, 25.04];
    const pearl = [-157.95, 21.35];
    const tokyo = [139.69, 35.68];

    [
      { from: luoyang, to: chongqing, peak: 250000, name: '記者返回重慶發稿', color: '#f2bc64' },
      { from: chongqing, to: ny, peak: 2600000, name: '報導傳往美國《時代》雜誌', color: '#ffd98a' },
      { from: dinjan, to: kunming, peak: 220000, name: '駝峰航線（印度阿薩姆 → 昆明盟軍空運）', color: '#7fb89a' },
      { from: kunming, to: chongqing, peak: 160000, name: '西南後方物資轉運線', color: '#7fb89a' },
      { from: pearl, to: tokyo, peak: 1500000, name: '太平洋戰場對峙軸線', color: '#6ba0c4' }
    ].forEach((a) => {
      this.viewer.entities.add({
        name: a.name,
        polyline: {
          positions: this._arc(C, a.from, a.to, a.peak),
          width: 6,
          material: new C.PolylineGlowMaterialProperty({ glowPower: 0.3, color: C.Color.fromCssColorString(a.color) })
        }
      });
    });
  }

  _addTrain(C) {
    const v = this.viewer;
    const start = C.JulianDate.fromIso8601('1942-12-21T06:00:00Z');
    const pts = GEO.lines.refugeeWest;
    const pos = new C.SampledPositionProperty();
    let total = 0;
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segs.push(d);
      total += d;
    }
    const duration = 60;
    let acc = 0;
    pts.forEach((p, i) => {
      if (i > 0) acc += segs[i - 1];
      pos.addSample(C.JulianDate.addSeconds(start, (acc / total) * duration, new C.JulianDate()), C.Cartesian3.fromDegrees(p[0], p[1], 3200));
    });
    pos.setInterpolationOptions({ interpolationDegree: 2, interpolationAlgorithm: C.LagrangePolynomialApproximation });
    const stop = C.JulianDate.addSeconds(start, duration, new C.JulianDate());
    v.clock.startTime = start.clone();
    v.clock.stopTime = stop.clone();
    v.clock.currentTime = start.clone();
    v.clock.clockRange = C.ClockRange.LOOP_STOP;
    v.clock.multiplier = 1;
    v.clock.shouldAnimate = true;

    this.trainEntity = v.entities.add({
      name: '隴海線西行逃荒蒸汽列車（3D 立體示意）',
      description: '<p style="font-size:14px">寒冬中，列車車頂與車廂外擠滿西逃災民。可開啟「跟拍列車」由隨行視角觀察翻越潼關走廊。</p>',
      availability: new C.TimeIntervalCollection([new C.TimeInterval({ start, stop })]),
      position: pos,
      orientation: new C.VelocityOrientationProperty(pos),
      box: {
        dimensions: new C.Cartesian3(14000, 4800, 5200),
        material: C.Color.fromCssColorString('#d96b43').withAlpha(0.92),
        outline: true,
        outlineColor: C.Color.fromCssColorString('#ffe2b5')
      },
      point: { pixelSize: 13, color: C.Color.fromCssColorString('#ff7a2e'), outlineColor: C.Color.WHITE, outlineWidth: 2 },
      label: {
        text: '🚂 隴海西行列車',
        font: '600 14px "Noto Sans TC", sans-serif',
        fillColor: C.Color.fromCssColorString('#ffe2b5'),
        outlineColor: C.Color.BLACK,
        outlineWidth: 3,
        style: C.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new C.Cartesian2(0, -24),
        distanceDisplayCondition: new C.DistanceDisplayCondition(0, 4.5e6)
      },
      path: { leadTime: 0, trailTime: 14, width: 4, material: new C.PolylineGlowMaterialProperty({ glowPower: 0.3, color: C.Color.ORANGE }) }
    });
  }

  setLighting(on) {
    this.lightingOn = !!on;
    if (this.viewer) this.viewer.scene.globe.enableLighting = this.lightingOn;
  }

  setGraticule(on) {
    this.graticuleOn = !!on;
    this.graticuleEntities.forEach((e) => (e.show = this.graticuleOn));
  }

  setSpin(on) {
    this.spinOn = !!on;
    if (this.spinOn && this.viewer) this.viewer.trackedEntity = undefined;
  }

  trackTrain(on) {
    if (!this.viewer || !this.trainEntity) return false;
    if (on) {
      this.spinOn = false;
      this.viewer.trackedEntity = this.trainEntity;
      this.audio?.playTrainWhistle?.();
      this.onCaption?.('🚂 3D 隨行跟拍模式：鏡頭已鎖定隴海線西行列車，可拖曳旋轉觀察豫西至潼關走廊（點擊其他鏡位即可解除鎖定）。');
      return true;
    }
    this.viewer.trackedEntity = undefined;
    return false;
  }

  fly(key, duration = 2.8) {
    const C = window.Cesium;
    const s = GLOBE_VIEWS[key];
    if (!C || !this.viewer || !s) return;
    this.viewer.trackedEntity = undefined;
    this.spinOn = false;
    this.viewer.camera.flyTo({
      destination: C.Cartesian3.fromDegrees(s.lon, s.lat, s.h),
      orientation: { heading: C.Math.toRadians(s.heading || 0), pitch: C.Math.toRadians(s.pitch), roll: 0 },
      duration
    });
    this.onCaption?.(s.caption);
    if (duration > 0) this.audio?.playWhoosh?.();
  }

  resize() {
    this.viewer?.resize();
  }
}
