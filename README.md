# 1942：飢餓之路｜3D 沉浸式歷史・SEL 社會情緒學習・多元史觀互動教材

> **天災、戰爭與人的選擇 — 同一段史實，不同立場，不同解讀**  
> 免建置打包（Zero-Build ES Modules）、支援全尺寸 **RWD 響應式設計** 與 **PWA 離線安裝**，可直接上傳部署至 **GitHub Pages**。

---

## ✨ 專案核心特色與五大引擎架構

本專案在瀏覽器原生環境整合五大 3D 幾何渲染、空間資訊（GIS）與程序音訊合成技術，建立真實的 3D 幾何模型、動態光源、多視角鏡頭與互動教學體驗：

| 技術引擎 | 負責模組 | 核心 3D 幾何、光源、鏡頭與互動亮點 |
| :--- | :--- | :--- |
| **Three.js** (`0.170`) | `world.js`<br>`characters.js`<br>`tactical-globe.js`<br>`textures.js` | **1. 六幕 3D 歷史村落：** 具備太陽／月光軌道平行光、窗紙與煤油燈點光源、蒸汽火車頭體積聚光燈（`SpotLight`）、博物館戲劇追光檢視燈，以及電影級後製（泛光 Bloom、暗角、底片顆粒、歷史色溫）與「電影鏡位／人眼平視漫遊」切換。<br>**2. 豐富 3D 器物與生物：** 虛擬人物骨架表情、中原黃牛與木犁、河溝龍骨水車、枯枝寒鴉、賑災粥廠大鐵鍋、隴海線蒸汽火車頭與悶罐車廂、短波收音機與賑濟糧袋、河面漂流祈願記憶水燈。<br>**3. 精細 3D 戰略地球儀：** 2048×1024 程序山脈凹凸貼圖（`bumpMap`）、海洋鏡面反光、獨立旋轉動態雲層、GLSL 瑞利大氣散射光暈、復古黃銅子午環支架與大圓電訊光球。 |
| **Tone.js** (`15.0`) | `audio.js`<br>`icons.js` | **100% 即時程序合成聲景與音效（無外部音檔依賴，支援離線 PWA）：** 包含四季風雨雷雪、蝗蟲振翅、日夜鳥蟲鳴、五聲室內樂生成配樂、即時 FFT 頻譜與波形儀，以及 12 種歷史器物互動音效（黃牛低鳴、轆轤汲水、龍骨水車、寒鴉、石磨、桿秤、粥鍋沸騰、蒸汽火車噴氣、隴海汽笛、摩斯電報、短波電台、水燈泛音）與內建**聲景試聽台**。 |
| **Babylon.js** (`7.x`) | `prism.js` | **「史觀稜鏡」3D 圓頂列柱展廳：** 14 根古典環廊列柱、穹頂聚光燈、雙層陀螺儀光環、中央多面水晶與七座史觀透鏡柱台；支援點擊投射折射光束、水晶共鳴泛音與三種展廳鏡位（俯瞰圓廳／平視列柱／特寫稜晶）。 |
| **CesiumJS** (`1.123`) | `globe.js` | **全球數位孿生 3D 地球：** 內建 Natural Earth II 影像（免 API 金鑰），具備真實晨昏日照陰影線、15° 經緯度格網與北回歸線、立體地標光柱、戰時占領區擠出區塊、駝峰航線與跨洋新聞弧線，以及 **3D 隨行鏡頭跟拍隴海逃荒列車**。 |
| **MapLibre GL JS** (`4.7`) | `geomap.js` | **詳細中國戰時 3D 地形與數據地圖：** 支援 1937／1938／1942／1944 年代版圖切換、花園口黃泛區、旱蝗核心區、動態逃荒路線、AWS 3D 真實地形起伏，以及 **`fill-extrusion` 3D 災情與糧價壓力立體六角柱**與飛行導覽。 |

---

## 🌱 教學設計三大主軸

1. **沉浸歷史現場與器物考據**
   - 六幕敘事搭配原創**木刻版畫風 SVG 插圖**與 **8 件歷史器物 SVG 互動圖鑑**（獨輪車、田賦徵實糧單、樹皮石磨、木桿秤、隴海列車、《大公報》版面、戰地打字機、花園口防汛樁）。
   - 內建**沈恩（Amartya Sen）「糧食權利（Entitlement）」互動模擬器**：拖曳滑桿模擬旱蝗減產、田賦徵實與通膨折損下「農戶十斗麥子的去向」，直觀理解為何天災會演變為饑荒。
2. **SEL 社會情緒學習（CASEL 五大核心能力）**
   - 每幕聚焦一項能力：情緒溫度計（Mood Meter）、3D 人物同理對話（不同回應會即時改變人物骨架姿態、表情與愛心回饋）、歷史倫理兩難抉擇、**方塊呼吸法（4-4-4-4）安定練習**與 SEL 成長雷達圖。
3. **多元史觀思辨與史料判讀**
   - 對照電影《一九四二》、Rana Mitter《被遺忘的盟友》、當年報刊、檔案考證、環境史、人口統計爭議與口述史等七種視角，搭配「史實／詮釋／有爭議」互動判讀測驗，所有學習筆記可一鍵匯出為 `.txt` 學習歷程檔案。

---

## 📱 RWD 響應式設計與 PWA 漸進式網路應用

- **全尺寸 RWD 適配**：針對超寬桌機（`1620px+`）、筆電、平板橫直向（`960px`）、手機直向（`640px`）與手機橫向低螢幕最佳化；行動裝置自動啟用底部懸浮快速導覽列（支援 iOS `safe-area-inset-bottom`）、底部抽屜式對話卡與降載流暢渲染。
- **完整 PWA 架構**：內建 `manifest.webmanifest`、多尺寸圓角與 Android Maskable 圖示、iOS `apple-touch-icon`、`offline.html` 與 `sw.js` Service Worker（App Shell 預快取 + 跨網域 CDN 函式庫動態快取），支援一鍵安裝至電腦桌面、iOS 與 Android 主畫面。

---

## 📂 GitHub 專案完整檔案架構

請將以下所有檔案與 `icons/` 資料夾完整上傳至 GitHub 儲存庫根目錄（首頁為 `index.html`）：

```text
.
├── index.html               # 專案首頁（整合 3D 舞台、SEL、雙地球儀、互動圖解、史觀稜鏡與 PWA 介面）
├── styles.css               # 博物館策展深色主題、動畫與全尺寸 RWD 響應式樣式表
├── app.js                   # 主控制器：鏡頭運動、電影後製、音訊與三套地理引擎延遲載入、PWA 安裝管理
├── world.js                 # Three.js 六幕 3D 村落、動態氣候晝夜、耕牛、水車、粥鍋、蒸汽火車、祈願水燈與聚光燈
├── characters.js            # Three.js 虛擬人物骨架關節、臉部表情、情緒泡泡與同理互動回饋
├── tactical-globe.js        # Three.js 精細 3D 實體戰略地球儀（2K 程序凹凸地形、雲層、大氣 Shader、黃銅子午架）
├── globe.js                 # CesiumJS 全球 3D 數位地球（晨昏日照線、經緯網格、立體光柱、駝峰航線、列車跟拍）
├── geomap.js                # MapLibre GL JS 戰時中國地圖（四年代版圖、3D 地形、3D 災情立體六角柱、飛行導覽）
├── prism.js                 # Babylon.js 史觀稜鏡 3D 圓頂列柱展廳與多鏡位切換
├── audio.js                 # Tone.js 即時程序合成自然聲景、室內樂配樂與 12+ 種歷史器物互動音效
├── icons.js                 # 六幕木刻版畫風 SVG 插圖、8 件歷史器物 SVG 圖鑑與聲景試聽台設定
├── illustrations.js         # 成因網絡、時間軸、氣候糧價圖、沈恩「糧食權利」模擬器、對照表與史料判讀遊戲
├── dashboards.js            # 氣象儀表、太陽軌道、Tone.js 即時頻譜／波形圖、歷史壓力折線與遙測面板
├── sel.js                   # SEL 社會情緒學習控制器、方塊呼吸法計時器與成長雷達圖
├── sel-data.js              # CASEL 五大能力、情緒溫度計、兩難抉擇與角色同理對話資料庫
├── history-data.js          # 七種史觀論述、史料光點、成因節點、時間軸與历史地理 GeoJSON 座標
├── data.js                  # 六幕劇本、四季與災害參數、太陽仰角與微氣候計算公式
├── textures.js              # Canvas 程序生成材質（夯土磚、灰瓦、茅草、龜裂旱地、水紋、鍛鐵、1943 賑濟麻袋）
├── loader.js                # 外部重量級 3D/GIS 函式庫與 IntersectionObserver 隨選延遲載入工具
├── manifest.webmanifest     # PWA 應用程式安裝描述檔（含捷徑 Shortcuts 與 Maskable 圖示設定）
├── sw.js                    # PWA Service Worker（App Shell 離線預快取與 CDN 動態快取策略）
├── offline.html             # 斷網離線備援提示頁面
├── favicon.svg              # 向量網站圖示
├── .nojekyll                # 停用 GitHub Pages 預設 Jekyll 處理，確保靜態模組原樣部署
├── .gitignore               # Git 忽略規則設定檔
├── LICENSE                  # MIT 開源授權條款
├── README.md                # 專案架構、技術說明與部署指南（本檔案）
└── icons/                   # PWA 標準多尺寸圖示目錄
    ├── icon-192.png         # 192×192 標準應用程式圖示
    ├── icon-512.png         # 512×512 高解析度應用程式圖示
    ├── icon-maskable-512.png# 512×512 Android 自動裁切安全區圖示
    └── apple-touch-icon.png # 180×180 iOS / iPadOS 主畫面圖示
```

---

## 🚀 上傳 GitHub 與部署 GitHub Pages 步驟

### 方法一：網頁直接上傳
1. 在 GitHub 建立一個新的公開儲存庫（例如 `henan-1942-3d`）。
2. 點擊 **Add file → Upload files**，將本資料夾內**所有檔案與 `icons` 資料夾**拖曳上傳並點擊 **Commit changes**。
3. 前往儲存庫的 **Settings → Pages**，在 **Build and deployment → Source** 選擇 `Deploy from a branch`，分支選擇 `main`（或 `master`）、目錄選擇 `/ (root)`，點擊 **Save**。
4. 等待約 1 分鐘，即可透過 `https://<你的帳號>.github.io/<儲存庫名稱>/` 開啟並安裝 PWA！

### 方法二：Git 指令推送
```bash
git init
git add .
git commit -m "feat: 升級五大 3D/GIS/音訊引擎、精細地球儀、互動圖解、RWD 與 PWA 架構"
git branch -M main
git remote add origin https://github.com/<你的帳號>/<儲存庫名稱>.git
git push -u origin main
```

### 本機開發測試
由於採用標準 ES Modules（`<script type="module">`）與 Service Worker，請透過本機 HTTP 伺服器開啟（請勿直接雙擊 `file://`）：
```bash
# 使用 Python 內建伺服器
python -m http.server 8080
# 接著在瀏覽器開啟 http://localhost:8080
```

---

## 📚 教學與史料嚴謹聲明

- 本作品之 3D 建築、虛擬人物、器物模型、對話、抉擇情境、口糧模擬器、地圖疆界與程序聲景均為**歷史教學重建與定性示意**，非原始史料或精確統計數據。
- 1942–1943 年河南饑荒死亡人數在學界與史料中估計差距甚大（約 70 萬至 300 萬不等），本教材並陳各方研究脈絡，引導學習者進行史料批判與生命關懷。
- 學生填寫之思辨筆記、SEL 心情與史觀判讀紀錄僅儲存於本機瀏覽器 `localStorage`，不收集或上傳任何個人資料。

### 主要參考文獻
- Rana Mitter, *Forgotten Ally: China’s World War II, 1937–1945*（2013；中譯《被遺忘的盟友》）
- Micah S. Muscolino, *The Ecology of War in China: Henan Province, the Yellow River, and Beyond, 1938–1950*（2014）
- Theodore H. White & Annalee Jacoby, *Thunder Out of China*（1946）
- Amartya Sen, *Poverty and Famines: An Essay on Entitlement and Deprivation*（1981）
- 劉震雲《溫故一九四二》（1993）；馮小剛導演電影《一九四二》（2012）
- Anthony Garnaut, “A Quantitative Description of the Henan Famine of 1942”, *Modern Asian Studies*
