import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CHAPTERS, SEASONS, WEATHERS, TIME_PRESETS, formatClock } from './data.js';
import { CHAPTER_VIEWS, CHAPTER_SEL, CASEL } from './sel-data.js';
import { SOUNDBOARD_ITEMS } from './icons.js';
import { SoundEngine } from './audio.js';
import { SceneWorld } from './world.js';
import { DashboardManager } from './dashboards.js';
import { SELManager } from './sel.js';
import { Illustrations } from './illustrations.js';
import { whenVisible } from './loader.js';

const $ = (id) => document.getElementById(id);

const PANORAMA_POS = new T.Vector3(21, 15.5, 24);
const PANORAMA_TARGET = new T.Vector3(0, 1.2, -1);
const FILM_WARMTH = [0.1, 0.22, 0.3, 0.24, 0.18, 0.06];

// 各幕地面人眼平視漫遊鏡位（1.65m 平視仰望村落、水車、粥鍋、蒸汽火車、記者桌與紀念碑）
const WALK_VIEWS = [
  { pos: [0.4, 1.75, 9.2], target: [0.2, 1.8, -4.5] },
  { pos: [1.2, 1.7, 9.8], target: [5.2, 1.5, 2.5] },
  { pos: [-0.8, 1.7, 3.8], target: [-2.5, 1.6, -4.2] },
  { pos: [7.2, 1.85, 13.5], target: [12.0, 2.1, 3.5] },
  { pos: [-0.2, 1.68, 2.2], target: [-2.2, 1.35, -1.8] },
  { pos: [0.2, 1.7, 3.8], target: [0, 1.95, -3.4] }
];

let chapterIdx = 0;
let autoPlayTimer = null;
let timeFlowOn = false;
let spotOn = false;
let env = { ...CHAPTERS[0].defaultEnv };
let answers = {};
try {
  answers = JSON.parse(localStorage.getItem('henan1942') || '{}');
} catch {}

// --- 核心系統初始化 ---
const audio = new SoundEngine();
const dashboards = new DashboardManager();
const sel = new SELManager({ audio });

const viewEl = $('view');
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(46, 1, 0.1, 260);
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
viewEl.append(renderer.domElement);
$('loading')?.remove();

// --- 電影級後製管線：泛光 + 暗角 + 底片顆粒 + 歷史暖色調 ---
const FilmShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.032 },
    uWarmth: { value: FILM_WARMTH[0] }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; uniform float uWarmth; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      vec3 sepia = vec3(l * 1.07, l * 0.95, l * 0.78);
      c.rgb = mix(c.rgb, sepia, uWarmth);
      float d = length(vUv - 0.5);
      c.rgb *= mix(1.0, 0.58, smoothstep(0.32, 0.78, d));
      c.rgb += (rand(vUv * 1000.0 + fract(uTime) * 61.0) - 0.5) * uGrain;
      gl_FragColor = c;
    }`
};
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new T.Vector2(640, 400), 0.42, 0.55, 0.82);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());
const filmPass = new ShaderPass(FilmShader);
composer.addPass(filmPass);
let fxOn = !(window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 760);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI / 2.02;
controls.minDistance = 2.6;
controls.maxDistance = 58;
controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN };

const world = new SceneWorld(scene, audio);

// --- 平滑鏡頭飛行 ---
let cameraTween = null;
function flyTo(pos, target, duration = 0.75) {
  cameraTween = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: pos.clone(),
    endTarget: target.clone(),
    elapsed: 0,
    duration
  };
}

function resetPanorama(immediate = false) {
  if (immediate) {
    cameraTween = null;
    camera.position.copy(PANORAMA_POS);
    controls.target.copy(PANORAMA_TARGET);
    controls.update();
  } else {
    flyTo(PANORAMA_POS, PANORAMA_TARGET, 0.8);
  }
}

function chapterView(i, duration = 1.8) {
  const v = CHAPTER_VIEWS[i];
  flyTo(new T.Vector3(...v.pos), new T.Vector3(...v.target), duration);
}

function walkView(i, duration = 1.25) {
  const v = WALK_VIEWS[i] || WALK_VIEWS[0];
  flyTo(new T.Vector3(...v.pos), new T.Vector3(...v.target), duration);
  audio.playWhoosh();
}

function focusObject(obj) {
  if (!obj) return;
  const wp = new T.Vector3();
  obj.getWorldPosition(wp);
  const off = obj.userData.focusOffset || [4.2, 2.8, 5.0];
  let camPos = wp.clone().add(new T.Vector3(off[0], off[1], off[2]));
  if (obj.userData.character) {
    const yaw = obj.rotation.y + 0.35;
    const d = obj.userData.character.isChild ? 2.3 : 3.0;
    camPos = wp.clone().add(new T.Vector3(Math.sin(yaw) * d, 1.7, Math.cos(yaw) * d));
  }
  const target = wp.clone().add(new T.Vector3(0, obj.userData.character ? 1.3 : 1.0, 0));
  flyTo(camPos, target, 0.8);
}

controls.addEventListener('start', () => {
  cameraTween = null;
});

// --- 互動與人物對話卡 ---
let currentTargets = [];
let activeTargetObj = null;

function interact(obj, mode = 'click') {
  if (!obj) return;
  activeTargetObj = obj;
  world.selectObject(obj);
  const ch = obj.userData.character;
  if (ch) {
    if (mode === 'action') obj.userData.action?.();
    else ch.stopWalk();
    world.talk(obj);
    sel.renderPersona(obj.userData.id, (kind) => world.reactCharacter(obj, kind));
    $('sc-act').textContent = '切換行走／停駐';
  } else {
    obj.userData.action?.();
    sel.clearPersona();
    $('sc-act').textContent = obj.userData.id === 'memory-pier' ? '🏮 再放流一盞水燈' : '觸發動作';
  }
  const { name, role, desc } = obj.userData;
  $('info').textContent = `${name}｜${desc}`;
  $('sc-name').textContent = name;
  $('sc-role').textContent = role ? ` · ${role}` : '';
  $('sc-desc').textContent = desc;
  $('speech-card').classList.remove('hidden');
  $('speech-card').classList.toggle('is-person', !!ch);
}

function closeSpeech() {
  $('speech-card').classList.add('hidden');
  world.selectObject(null);
  activeTargetObj = null;
}
$('sc-close').onclick = closeSpeech;
$('sc-act').onclick = () => activeTargetObj && interact(activeTargetObj, 'action');
$('sc-focus').onclick = () => activeTargetObj && focusObject(activeTargetObj);

// --- 環境同步 ---
function syncEnvUI() {
  const h = ((env.time % 24) + 24) % 24;
  $('time-slider').value = h.toFixed(1);
  $('time-readout').textContent = formatClock(h);
  $('season-readout').textContent = SEASONS[env.season].full;
  $('weather-readout').textContent = WEATHERS[env.weather].label;
  [...$('season-btns').children].forEach((b) => b.classList.toggle('active', b.dataset.season === env.season));
  [...$('weather-btns').children].forEach((b) => b.classList.toggle('active', b.dataset.weather === env.weather));
  world.applyEnvironment(env);
  dashboards.renderClimate(env, chapterIdx);
  audio.applyEnvironment(env, chapterIdx, CHAPTERS[chapterIdx].musicMood);
}

// --- 章節電影字卡 ---
function showChapterCard(i) {
  const ch = CHAPTERS[i];
  const comp = CASEL[CHAPTER_SEL[i].competency];
  $('cc-num').textContent = `第 ${i + 1} 幕 · ${ch.date}`;
  $('cc-title').textContent = ch.title;
  $('cc-sub').textContent = ch.subtitle;
  $('cc-sel').textContent = `SEL 焦點｜${comp.icon} ${comp.label}`;
  const card = $('chapter-card');
  card.classList.remove('show');
  void card.offsetWidth;
  card.classList.add('show');
}

// --- 插圖與史觀模組 ---
let prism = null;
const illus = new Illustrations({
  audio,
  onLens: (id) => {
    illus.setActiveCard(id);
    illus.highlightLens(id);
    prism?.selectById(id);
  }
});

// --- 章節載入 ---
function showChapter(n, syncEnv = true) {
  chapterIdx = (n + CHAPTERS.length) % CHAPTERS.length;
  const ch = CHAPTERS[chapterIdx];

  $('date').textContent = ch.date;
  $('heading').textContent = ch.title;
  $('subtitle').textContent = ch.subtitle;
  $('story').textContent = ch.story;
  $('question').textContent = ch.question;
  $('progress').value = chapterIdx;
  $('answer').value = answers[chapterIdx] || '';
  $('hud-chapter-pill').textContent = `第 ${chapterIdx + 1} 幕 · ${ch.title}`;
  $('info').textContent = '點選 3D 場景中的人物、建築、機械或金色「史料光點」展開互動。';
  $('spawn-lantern-btn')?.classList.toggle('hidden', chapterIdx !== 5);
  illus.renderChapterIllus(chapterIdx);
  closeSpeech();

  [...$('timeline').children].forEach((b, i) => b.classList.toggle('active', i === chapterIdx));
  if (syncEnv) env = { ...ch.defaultEnv };

  currentTargets = world.build(chapterIdx);
  world.setSpotlightMode(spotOn);

  const objs = $('objects');
  objs.replaceChildren();
  currentTargets.forEach((obj) => {
    const b = document.createElement('button');
    const isChar = !!obj.userData.character;
    const isSpot = obj.userData.id?.startsWith('spot-');
    b.className = isChar ? 'chip-person' : isSpot ? 'chip-spot' : '';
    b.textContent = `${isChar ? '🧑 ' : isSpot ? '✨ ' : '⚙️ '}${obj.userData.name.replace('史料光點：', '')}`;
    b.onclick = () => {
      interact(obj, 'click');
      focusObject(obj);
    };
    objs.append(b);
  });

  sel.setChapter(
    chapterIdx,
    currentTargets.filter((o) => o.userData.character).map((o) => o.userData.id)
  );
  syncEnvUI();
  dashboards.renderChapterDashboards(chapterIdx);
  showChapterCard(chapterIdx);
  chapterView(chapterIdx);
  audio.playPageTurn();
  if (chapterIdx === 0) setTimeout(() => audio.playOxLow(), 1100);
  if (chapterIdx === 3) setTimeout(() => audio.playTrainWhistle(), 1200);
  if (chapterIdx === 5) setTimeout(() => audio.playBell(98), 900);
}

// 第六幕快速點燈按鈕
$('spawn-lantern-btn').onclick = async () => {
  if (!audio.enabled) {
    await audio.setEnabled(true);
    syncAudioBtn();
  }
  if (world.spawnMemoryLantern()) {
    flyTo(new T.Vector3(6.5, 2.8, 10.2), new T.Vector3(1.5, -0.1, 6.5), 0.9);
    $('info').textContent = '🏮 已在河渠點亮一盞新的 3D 記憶水燈，願每個生命都被溫柔記住。';
  }
};

// --- 建立靜態控制按鈕 ---
CHAPTERS.forEach((ch, i) => {
  const b = document.createElement('button');
  b.textContent = `${i + 1} ${ch.title}`;
  b.onclick = () => showChapter(i, true);
  $('timeline').append(b);
});

TIME_PRESETS.forEach((p) => {
  const b = document.createElement('button');
  b.textContent = p.label;
  b.onclick = () => {
    env.time = p.time;
    syncEnvUI();
  };
  $('time-presets').append(b);
});

Object.entries(SEASONS).forEach(([key, s]) => {
  const b = document.createElement('button');
  b.textContent = s.label;
  b.dataset.season = key;
  b.onclick = () => {
    env.season = key;
    syncEnvUI();
  };
  $('season-btns').append(b);
});

Object.entries(WEATHERS).forEach(([key, w]) => {
  const b = document.createElement('button');
  b.textContent = w.label;
  b.dataset.weather = key;
  b.onclick = () => {
    env.weather = key;
    syncEnvUI();
  };
  $('weather-btns').append(b);
});

// 聲景試聽台按鈕列
function syncAudioBtn() {
  $('sound').textContent = audio.enabled ? '🔇 關閉音訊' : '🔊 開啟音訊 (Tone.js)';
  $('audio-status-label').textContent = audio.enabled ? 'Tone.js 運作中' : '待機';
}

const sbEl = $('soundboard');
if (sbEl) {
  SOUNDBOARD_ITEMS.forEach((item) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = item.label;
    b.onclick = async () => {
      if (!audio.enabled) {
        await audio.setEnabled(true);
        syncAudioBtn();
      }
      audio[item.fn]?.();
    };
    sbEl.append(b);
  });
}

// --- 事件綁定 ---
$('prev').onclick = () => showChapter(chapterIdx - 1, true);
$('next').onclick = () => showChapter(chapterIdx + 1, true);
$('progress').oninput = (e) => showChapter(+e.target.value, true);

[$('reset'), $('reset-top'), $('hud-reset')].forEach((b) => (b.onclick = () => resetPanorama(false)));
$('hud-view').onclick = () => chapterView(chapterIdx, 1.2);
$('hud-walkview').onclick = () => walkView(chapterIdx, 1.2);

$('hud-spot').onclick = () => {
  spotOn = !spotOn;
  world.setSpotlightMode(spotOn);
  $('hud-spot').textContent = `🔦 聚光：${spotOn ? '開' : '關'}`;
  $('hud-spot').classList.toggle('on', spotOn);
  if (spotOn && !activeTargetObj && currentTargets.length) {
    interact(currentTargets[0], 'click');
  }
  audio.playClick();
};

$('hud-fullscreen').onclick = async () => {
  if (!document.fullscreenElement) await viewEl.requestFullscreen?.();
  else await document.exitFullscreen?.();
};

function syncFxBtn() {
  $('hud-fx').textContent = `電影質感：${fxOn ? '開' : '關'}`;
  $('hud-fx').classList.toggle('on', fxOn);
}
$('hud-fx').onclick = () => {
  fxOn = !fxOn;
  syncFxBtn();
};
syncFxBtn();

$('time-slider').oninput = (e) => {
  env.time = parseFloat(e.target.value);
  syncEnvUI();
};

$('time-flow').onclick = () => {
  timeFlowOn = !timeFlowOn;
  $('time-flow').textContent = `⏱ 時間流動：${timeFlowOn ? '開' : '關'}`;
  $('time-flow').classList.toggle('active', timeFlowOn);
};

$('sync-env').onclick = () => {
  env = { ...CHAPTERS[chapterIdx].defaultEnv };
  syncEnvUI();
};

$('play').onclick = () => {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
    $('play').textContent = '▶ 自動播放';
  } else {
    if (chapterIdx === CHAPTERS.length - 1) showChapter(0, true);
    autoPlayTimer = setInterval(() => {
      if (chapterIdx === CHAPTERS.length - 1) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
        $('play').textContent = '▶ 自動播放';
      } else {
        showChapter(chapterIdx + 1, true);
      }
    }, 20000);
    $('play').textContent = 'Ⅱ 暫停播放';
  }
};

// Tone.js 音訊控制
$('sound').onclick = async () => {
  await audio.setEnabled(!audio.enabled);
  syncAudioBtn();
};
$('toggle-ambience').onclick = () => {
  const next = !audio.ambienceOn;
  audio.setLayerToggles({ ambienceOn: next });
  $('toggle-ambience').textContent = `環境聲景：${next ? '開' : '關'}`;
  $('toggle-ambience').classList.toggle('active', next);
};
$('toggle-music').onclick = () => {
  const next = !audio.musicOn;
  audio.setLayerToggles({ musicOn: next });
  $('toggle-music').textContent = `歷史配樂：${next ? '開' : '關'}`;
  $('toggle-music').classList.toggle('active', next);
};
$('toggle-sfx').onclick = () => {
  const next = !audio.sfxOn;
  audio.setLayerToggles({ sfxOn: next });
  $('toggle-sfx').textContent = `器物音效：${next ? '開' : '關'}`;
  $('toggle-sfx').classList.toggle('active', next);
};
$('vol-slider').oninput = (e) => audio.setLayerToggles({ masterVol: parseFloat(e.target.value) });

$('bubble-toggle').onchange = (e) => world.setBubblesVisible(e.target.checked);
$('calm-top').onclick = () => sel.openBreathing();

// 語音朗讀
$('voice').onclick = () => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${CHAPTERS[chapterIdx].title}。${CHAPTERS[chapterIdx].story}`);
  u.lang = 'zh-TW';
  u.rate = 0.88;
  window.speechSynthesis.speak(u);
};

// 思辨紀錄儲存與匯出
$('answer').oninput = (e) => {
  answers[chapterIdx] = e.target.value;
  try {
    localStorage.setItem('henan1942', JSON.stringify(answers));
  } catch {}
};

$('export').onclick = () => {
  const text =
    CHAPTERS.map((c, i) => `【${c.date}｜${c.title}】\n思辨問題：${c.question}\n我的筆記：${answers[i] || '（未填寫）'}`).join('\n\n') +
    '\n' +
    sel.exportText() +
    '\n' +
    illus.exportText();
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '1942-學習紀錄.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// ================= 三引擎地理脈絡（Three.js 精細地球儀 / MapLibre / CesiumJS） =================
let tacticalGlobe = null;
let histMap = null;
let globe = null;

async function ensureTacticalGlobe() {
  if (tacticalGlobe) return tacticalGlobe;
  const { TacticalGlobe, TACTICAL_LOCATIONS } = await import('./tactical-globe.js');
  const locBar = $('tactical-locs');
  tacticalGlobe = new TacticalGlobe({
    container: 'tactical-globe',
    audio,
    onCaption: (text) => {
      $('tactical-caption').textContent = text;
    },
    onSelectLocation: (loc) => {
      locBar?.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.loc === loc.id));
    }
  });
  if (locBar && !locBar.children.length) {
    TACTICAL_LOCATIONS.forEach((loc) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.loc = loc.id;
      b.textContent = `📍 ${loc.name.split('（')[0]}`;
      b.onclick = () => {
        $('tg-spin').classList.remove('active');
        $('tg-spin').textContent = '🔄 自動自轉：關';
        tacticalGlobe.focusLocation(loc.id, true);
      };
      locBar.append(b);
    });
  }
  tacticalGlobe.init();
  return tacticalGlobe;
}

async function ensureHistMap() {
  if (histMap) return histMap;
  const status = (t) => {
    $('map-status').textContent = t;
    $('map-status').classList.toggle('hidden', !t);
  };
  try {
    const { HistoryMap } = await import('./geomap.js');
    histMap = new HistoryMap({
      container: 'hist-map',
      audio,
      onStatus: status,
      onCaption: (caption, label) => {
        $('map-caption').innerHTML = `<strong>${label || ''}</strong>　${caption}`;
      }
    });
    await histMap.init();
  } catch (e) {
    console.error(e);
    status('地圖載入失敗：請確認網路連線（需連線至 jsDelivr 與 OpenFreeMap）。');
  }
  return histMap;
}

async function ensureCesiumGlobe() {
  if (globe) return globe;
  const status = (t) => {
    $('globe-status').textContent = t;
    $('globe-status').classList.toggle('hidden', !t);
  };
  try {
    const { HistoryGlobe } = await import('./globe.js');
    globe = new HistoryGlobe({
      container: 'hist-globe',
      audio,
      onStatus: status,
      onCaption: (c) => ($('globe-caption').textContent = c)
    });
    await globe.init();
  } catch (e) {
    console.error(e);
    status('Cesium 3D 地球載入失敗：請確認網路連線（需連線至 jsDelivr）；離線時可使用「精細 3D 戰略地球儀」。');
  }
  return globe;
}

whenVisible($('map-section'), () => {
  ensureTacticalGlobe();
});

// Three.js 戰略地球儀控制
let tgSpin = false, tgBrass = true, tgClouds = true, tgGrid = true;
$('tg-spin').onclick = () => {
  tgSpin = !tgSpin;
  tacticalGlobe?.setOptions({ autoSpin: tgSpin });
  $('tg-spin').textContent = `🔄 自動自轉：${tgSpin ? '開' : '關'}`;
  $('tg-spin').classList.toggle('active', tgSpin);
  audio.playClick();
};
$('tg-brass').onclick = () => {
  tgBrass = !tgBrass;
  tacticalGlobe?.setOptions({ showBrass: tgBrass });
  $('tg-brass').textContent = `🏛️ 黃銅子午架：${tgBrass ? '開' : '關'}`;
  $('tg-brass').classList.toggle('active', tgBrass);
  audio.playClick();
};
$('tg-clouds').onclick = () => {
  tgClouds = !tgClouds;
  tacticalGlobe?.setOptions({ showClouds: tgClouds });
  $('tg-clouds').textContent = `☁️ 動態雲層：${tgClouds ? '開' : '關'}`;
  $('tg-clouds').classList.toggle('active', tgClouds);
  audio.playClick();
};
$('tg-grid').onclick = () => {
  tgGrid = !tgGrid;
  tacticalGlobe?.setOptions({ showGrid: tgGrid });
  $('tg-grid').textContent = `🌐 經緯格線：${tgGrid ? '開' : '關'}`;
  $('tg-grid').classList.toggle('active', tgGrid);
  audio.playClick();
};
$('tg-sun').oninput = (e) => {
  tacticalGlobe?.setOptions({ daylightAngle: parseFloat(e.target.value) });
  audio.playSliderTick();
};

// MapLibre 控制
document.querySelectorAll('#era-btns button').forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll('#era-btns button').forEach((x) => x.classList.toggle('active', x === b));
    histMap?.setEra(b.dataset.era);
  };
});
document.querySelectorAll('#map-layers input[data-group]').forEach((inp) => {
  inp.onchange = () => histMap?.setLayer(inp.dataset.group, inp.checked);
});
$('map-columns').onchange = (e) => histMap?.setColumns(e.target.checked);
$('map-terrain').onchange = (e) => histMap?.setTerrain(e.target.checked);
$('map-tour-next').onclick = () => {
  const i = histMap?.tour(1);
  if (i !== undefined) {
    const era = ['1942', '1942', '1942', '1942', '1942', '1944'][i];
    document.querySelectorAll('#era-btns button').forEach((x) => x.classList.toggle('active', x.dataset.era === era));
  }
};
$('map-tour-prev').onclick = () => histMap?.tour(-1);

// Cesium 控制
let cTrack = false, cLight = true, cGrid = true, cSpin = false;
document.querySelectorAll('#globe-btns button').forEach((b) => {
  b.onclick = () => {
    cTrack = false;
    cSpin = false;
    $('cesium-track').classList.remove('active');
    $('cesium-track').textContent = '🎥 跟拍列車：關';
    $('cesium-spin').classList.remove('active');
    $('cesium-spin').textContent = '🔄 自轉：關';
    globe?.fly(b.dataset.view);
  };
});
$('cesium-track').onclick = () => {
  cTrack = !cTrack;
  const ok = globe?.trackTrain(cTrack);
  cTrack = !!ok;
  $('cesium-track').textContent = `🎥 跟拍列車：${cTrack ? '開' : '關'}`;
  $('cesium-track').classList.toggle('active', cTrack);
};
$('cesium-light').onclick = () => {
  cLight = !cLight;
  globe?.setLighting(cLight);
  $('cesium-light').textContent = `☀️ 晨昏日照：${cLight ? '開' : '關'}`;
  $('cesium-light').classList.toggle('active', cLight);
  audio.playClick();
};
$('cesium-grid').onclick = () => {
  cGrid = !cGrid;
  globe?.setGraticule(cGrid);
  $('cesium-grid').textContent = `🌐 經緯格網：${cGrid ? '開' : '關'}`;
  $('cesium-grid').classList.toggle('active', cGrid);
  audio.playClick();
};
$('cesium-spin').onclick = () => {
  cSpin = !cSpin;
  if (cSpin) {
    cTrack = false;
    $('cesium-track').classList.remove('active');
    $('cesium-track').textContent = '🎥 跟拍列車：關';
  }
  globe?.setSpin(cSpin);
  $('cesium-spin').textContent = `🔄 自轉：${cSpin ? '開' : '關'}`;
  $('cesium-spin').classList.toggle('active', cSpin);
  audio.playGlobeSpin();
};

// 地理區分頁切換
document.querySelectorAll('#geo-tabs .tab-btn').forEach((btn) => {
  btn.onclick = async () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('#geo-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.geo-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
    audio.playClick();
    if (tab === 'tactical') {
      await ensureTacticalGlobe();
      tacticalGlobe?.resize();
    } else if (tab === 'map') {
      await ensureHistMap();
      histMap?.resize();
    } else if (tab === 'globe') {
      await ensureCesiumGlobe();
      globe?.resize();
    }
  };
});

// ================= Babylon.js 史觀稜鏡 =================
whenVisible($('prism-canvas'), async () => {
  const status = (t) => {
    $('prism-status').textContent = t;
    $('prism-status').classList.toggle('hidden', !t);
  };
  try {
    const { PerspectivePrism } = await import('./prism.js');
    prism = new PerspectivePrism({
      canvas: $('prism-canvas'),
      audio,
      onStatus: status,
      onSelect: (id) => {
        illus.setActiveCard(id);
        illus.highlightLens(id === 'synthesis' ? null : id);
      }
    });
    await prism.init();
  } catch (e) {
    console.error(e);
    status('3D 展廳載入失敗：請確認網路連線（需連線至 jsDelivr）。');
  }
});
$('prism-all').onclick = () => prism?.synthesis();
document.querySelectorAll('[data-pview]').forEach((b) => {
  b.onclick = () => prism?.setViewMode(b.dataset.pview);
});

// 儀表板分頁與展開
let allExpanded = false;
$('dash-tabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-btn');
  if (!btn || allExpanded) return;
  const tab = btn.dataset.tab;
  document.querySelectorAll('#dash-tabs .tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  document.querySelectorAll('#dashboards-panel .tab-pane').forEach((p) => p.classList.toggle('active', p.dataset.pane === tab));
});

$('toggle-all-tabs').onclick = () => {
  allExpanded = !allExpanded;
  $('toggle-all-tabs').textContent = allExpanded ? '分頁檢視' : '全部展開';
  $('dash-tabs').style.display = allExpanded ? 'none' : 'flex';
  const activeTab = document.querySelector('#dash-tabs .tab-btn.active')?.dataset.tab || 'climate';
  document.querySelectorAll('#dashboards-panel .tab-pane').forEach((p) => {
    p.classList.toggle('active', allExpanded || p.dataset.pane === activeTab);
  });
};

// --- Raycasting（懸停提示與點擊互動） ---
const raycaster = new T.Raycaster();
const pointerNdc = new T.Vector2();
let pointerDownXY = null;
const tooltipEl = $('hud-tooltip');

function pickTarget(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((clientX - r.left) / r.width) * 2 - 1;
  pointerNdc.y = -((clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(currentTargets, true);
  if (!hits.length) return null;
  let obj = hits[0].object;
  while (obj && !currentTargets.includes(obj)) obj = obj.parent;
  return obj || null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownXY = [e.clientX, e.clientY];
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const hit = pickTarget(e.clientX, e.clientY);
  if (hit) {
    tooltipEl.textContent = `${hit.userData.name}（${hit.userData.character ? '點擊對話' : '點擊互動'}）`;
    tooltipEl.classList.add('visible');
    renderer.domElement.style.cursor = 'pointer';
  } else {
    tooltipEl.classList.remove('visible');
    renderer.domElement.style.cursor = 'grab';
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!pointerDownXY) return;
  const dist = Math.hypot(e.clientX - pointerDownXY[0], e.clientY - pointerDownXY[1]);
  pointerDownXY = null;
  if (dist > 7) return;
  const hit = pickTarget(e.clientX, e.clientY);
  if (hit) interact(hit, 'click');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('speech-card').classList.contains('hidden')) closeSpeech();
    if (!$('pwa-help-overlay').classList.contains('hidden')) $('pwa-help-overlay').classList.add('hidden');
  }
});

// ================= PWA 註冊、離線狀態與安裝流程 =================
let deferredInstallPrompt = null;
const netBadge = $('net-badge');
const installBtn = $('install-pwa');

function updateNetworkStatus() {
  if (!netBadge) return;
  const online = navigator.onLine;
  netBadge.classList.toggle('offline', !online);
  netBadge.textContent = online ? '🟢 線上・支援離線快取' : '🟠 離線模式（讀取本機快取）';
}
window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);
updateNetworkStatus();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker 註冊略過：', err);
    });
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (installBtn) installBtn.textContent = '📲 立即安裝 App';
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (installBtn) installBtn.classList.add('hidden');
});

if (window.matchMedia?.('(display-mode: standalone)').matches) {
  installBtn?.classList.add('hidden');
}

installBtn.onclick = async () => {
  audio.playClick();
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  } else {
    $('pwa-help-overlay').classList.remove('hidden');
  }
};
$('pwa-help-close').onclick = () => $('pwa-help-overlay').classList.add('hidden');

// --- 視窗尺寸監聽與啟動 ---
new ResizeObserver(() => {
  const w = viewEl.clientWidth || 640;
  const h = viewEl.clientHeight || 400;
  renderer.setSize(w, h);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}).observe(viewEl);

resetPanorama(true);
showChapter(0, true);

// --- 主動畫迴圈 ---
let prevMs = performance.now();
let fpsSmooth = 60;

renderer.setAnimationLoop((nowMs) => {
  const dt = Math.min(0.05, (nowMs - prevMs) / 1000);
  prevMs = nowMs;
  if (dt > 0) fpsSmooth = fpsSmooth * 0.92 + (1 / dt) * 0.08;

  if (timeFlowOn) {
    env.time = (env.time + dt * 0.55) % 24;
    syncEnvUI();
  }

  if (cameraTween) {
    cameraTween.elapsed += dt;
    const t = Math.min(1, cameraTween.elapsed / cameraTween.duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(cameraTween.startPos, cameraTween.endPos, ease);
    controls.target.lerpVectors(cameraTween.startTarget, cameraTween.endTarget, ease);
    if (t >= 1) cameraTween = null;
  }

  controls.autoRotate = !!autoPlayTimer && !cameraTween;
  controls.autoRotateSpeed = 0.45;

  world.update(nowMs / 1000, dt, camera);
  controls.update();

  if (fxOn) {
    filmPass.uniforms.uTime.value = nowMs / 1000;
    const tw = FILM_WARMTH[chapterIdx];
    filmPass.uniforms.uWarmth.value += (tw - filmPass.uniforms.uWarmth.value) * Math.min(1, dt * 1.5);
    composer.render(dt);
  } else {
    renderer.render(scene, camera);
  }
  dashboards.updateLiveTelemetry(nowMs, world, camera, controls, audio, fpsSmooth);
});
