// 博物館策展版畫插圖、向量圖示、歷史器物圖鑑與聲景試聽台資料

// 六幕專屬木刻版畫／博物館光影向量插圖（SVG）
export const CHAPTER_ILLUS = [
  // 第 1 幕：風暴之前 — 中原春耕、老槐樹、水井與黃牛
  `<svg viewBox="0 0 420 132" role="img" aria-label="第一幕插圖：中原農村春耕與麥浪">
    <defs>
      <linearGradient id="ci1-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c3e35"/>
        <stop offset="100%" stop-color="#5d4c34"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci1-sky)"/>
    <circle cx="348" cy="36" r="19" fill="#f3c677" opacity="0.88"/>
    <circle cx="348" cy="36" r="28" fill="#f3c677" opacity="0.18"/>
    <path d="M0 92 Q95 76 210 88 T420 82 L420 132 L0 132 Z" fill="#3a4a33"/>
    <path d="M0 104 Q140 94 280 106 T420 98 L420 132 L0 132 Z" fill="#273223"/>
    <!-- 村舍剪影 -->
    <g fill="#1c221d" stroke="#bba276" stroke-width="0.9">
      <polygon points="44,88 74,66 104,88"/>
      <rect x="50" y="88" width="48" height="24"/>
      <rect x="68" y="96" width="12" height="16" fill="#e9a952" opacity="0.7"/>
      <!-- 轆轤井 -->
      <line x1="132" y1="96" x2="138" y2="74" stroke-width="1.5"/>
      <line x1="152" y1="96" x2="146" y2="74" stroke-width="1.5"/>
      <line x1="130" y1="74" x2="154" y2="74" stroke-width="1.8"/>
      <rect x="131" y="94" width="22" height="8" rx="1"/>
    </g>
    <!-- 麥穗群與耕牛 -->
    <g stroke="#e5be6b" stroke-width="1.4" fill="none" opacity="0.88">
      <path d="M250 118 Q254 96 260 84 M266 120 Q270 98 276 85 M282 119 Q286 96 293 84 M298 121 Q303 98 310 86 M316 120 Q320 98 327 86 M334 121 Q338 99 345 87"/>
    </g>
    <!-- 耕牛剪影 -->
    <g transform="translate(186,82)" fill="#1b1a16" stroke="#d9b471" stroke-width="1">
      <ellipse cx="18" cy="14" rx="15" ry="8.5"/>
      <circle cx="34" cy="10" r="5.5"/>
      <path d="M35 5 Q40 0 43 5 M32 5 Q28 0 25 5" fill="none" stroke-width="1.4"/>
      <line x1="8" y1="21" x2="7" y2="31" stroke-width="2"/>
      <line x1="14" y1="21" x2="15" y2="31" stroke-width="2"/>
      <line x1="24" y1="21" x2="23" y2="31" stroke-width="2"/>
      <line x1="29" y1="21" x2="31" y2="31" stroke-width="2"/>
    </g>
    <text x="14" y="22" fill="#f2d6a2" font-size="10.5" font-weight="700" letter-spacing="1.5">壹・春耕與戰時重負</text>
  </svg>`,

  // 第 2 幕：土地失去生機 — 烈日、龜裂大地、乾涸水車與飛蝗
  `<svg viewBox="0 0 420 132" role="img" aria-label="第二幕插圖：烈日旱災與飛蝗蔽日">
    <defs>
      <linearGradient id="ci2-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#613924"/>
        <stop offset="100%" stop-color="#a87442"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci2-sky)"/>
    <circle cx="210" cy="42" r="24" fill="#ffcf6e"/>
    <circle cx="210" cy="42" r="38" fill="#ff9e3d" opacity="0.24"/>
    <path d="M0 92 L420 92 L420 132 L0 132 Z" fill="#4c3522"/>
    <!-- 龜裂紋路 -->
    <g stroke="#24160c" stroke-width="1.6" fill="none">
      <path d="M24 93 L52 108 L40 130 M52 108 L88 114 L110 132"/>
      <path d="M148 93 L168 112 L152 132 M168 112 L208 106 L232 130"/>
      <path d="M278 93 L302 110 L288 132 M302 110 L348 116 L376 132"/>
    </g>
    <!-- 枯樹與烏鴉 -->
    <path d="M72 94 L72 52 M72 68 L54 54 M72 62 L92 46 M72 75 L86 66" stroke="#261911" stroke-width="3" stroke-linecap="round"/>
    <!-- 蝗群剪影 -->
    <g fill="#261910" opacity="0.82">
      <ellipse cx="286" cy="34" rx="5" ry="1.8" transform="rotate(-15 286 34)"/>
      <ellipse cx="304" cy="42" rx="5.5" ry="2" transform="rotate(-12 304 42)"/>
      <ellipse cx="322" cy="30" rx="4.5" ry="1.6" transform="rotate(-18 322 30)"/>
      <ellipse cx="338" cy="48" rx="6" ry="2" transform="rotate(-10 338 48)"/>
      <ellipse cx="356" cy="36" rx="5" ry="1.8" transform="rotate(-15 356 36)"/>
      <ellipse cx="375" cy="52" rx="5" ry="1.8" transform="rotate(-8 375 52)"/>
      <ellipse cx="264" cy="50" rx="4.5" ry="1.7" transform="rotate(-14 264 50)"/>
      <ellipse cx="315" cy="58" rx="5" ry="1.8" transform="rotate(-12 315 58)"/>
    </g>
    <text x="14" y="22" fill="#ffe1ad" font-size="10.5" font-weight="700" letter-spacing="1.5">貳・赤地千里與飛蝗過境</text>
  </svg>`,

  // 第 3 幕：消失的糧食 — 失衡桿秤、剝皮樹幹與賑災粥鍋
  `<svg viewBox="0 0 420 132" role="img" aria-label="第三幕插圖：桿秤徵糧與剝樹皮充飢">
    <defs>
      <linearGradient id="ci3-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2c2623"/>
        <stop offset="100%" stop-color="#574131"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci3-sky)"/>
    <rect y="98" width="420" height="34" fill="#231c17"/>
    <!-- 桿秤剪影 -->
    <g stroke="#e7b963" stroke-width="2" fill="none">
      <line x1="130" y1="18" x2="130" y2="42"/>
      <line x1="72" y1="52" x2="212" y2="32" stroke-width="2.6"/>
      <line x1="84" y1="50" x2="72" y2="82" stroke-width="1.2"/>
      <line x1="84" y1="50" x2="96" y2="82" stroke-width="1.2"/>
      <path d="M66 82 Q84 92 102 82 Z" fill="#9f7842"/>
      <line x1="188" y1="36" x2="188" y2="66" stroke-width="1.3"/>
      <rect x="182" y="66" width="12" height="18" rx="2" fill="#c9963e"/>
    </g>
    <!-- 剝皮老樹與粥鍋 -->
    <g transform="translate(286,44)">
      <path d="M22 54 L24 8 M24 22 L6 8 M24 16 L42 4" stroke="#3b2c20" stroke-width="6" stroke-linecap="round"/>
      <rect x="19" y="28" width="9" height="18" rx="2" fill="#d8c39e"/>
      <path d="M62 54 Q82 72 102 54 Z" fill="#181615" stroke="#8c7b65" stroke-width="1.5"/>
      <path d="M74 46 Q78 36 74 28 M84 44 Q88 34 84 24 M92 47 Q96 38 92 30" stroke="#dfd2bc" stroke-width="1.3" fill="none" opacity="0.6"/>
    </g>
    <text x="14" y="22" fill="#f0c987" font-size="10.5" font-weight="700" letter-spacing="1.5">參・糧權失靈與生存極限</text>
  </svg>`,

  // 第 4 幕：離家的道路 — 風雪潼關、蒸汽火車與西遷人流
  `<svg viewBox="0 0 420 132" role="img" aria-label="第四幕插圖：風雪隴海線與西遷逃荒">
    <defs>
      <linearGradient id="ci4-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1c2733"/>
        <stop offset="100%" stop-color="#455666"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci4-sky)"/>
    <!-- 遠方秦嶺雪山 -->
    <polygon points="0,96 68,52 132,96" fill="#2b3947"/>
    <polygon points="90,96 168,44 248,96" fill="#324354"/>
    <polygon points="150,56 168,44 186,56 176,60 160,58" fill="#dce6ef" opacity="0.7"/>
    <rect y="94" width="420" height="38" fill="#cad5de" opacity="0.85"/>
    <!-- 蒸汽火車剪影 -->
    <g transform="translate(210,68)" fill="#1a2026">
      <rect x="0" y="8" width="54" height="18" rx="2"/>
      <rect x="56" y="10" width="48" height="16" rx="1"/>
      <rect x="106" y="10" width="48" height="16" rx="1"/>
      <rect x="8" y="0" width="7" height="10"/>
      <polygon points="0,26 -10,26 0,16" fill="#d97b38"/>
      <circle cx="12" cy="27" r="4.5" fill="#3a4550"/>
      <circle cx="28" cy="27" r="4.5" fill="#3a4550"/>
      <circle cx="44" cy="27" r="4.5" fill="#3a4550"/>
      <!-- 探照燈光束 -->
      <polygon points="0,14 -88,-2 -88,30" fill="#ffe29a" opacity="0.24"/>
    </g>
    <!-- 蒸汽雲團 -->
    <g fill="#eef4f8" opacity="0.55">
      <circle cx="224" cy="58" r="6"/><circle cx="236" cy="51" r="8"/><circle cx="252" cy="46" r="10"/>
    </g>
    <!-- 推車災民剪影 -->
    <g transform="translate(56,78)" stroke="#182026" stroke-width="2" fill="#182026">
      <circle cx="14" cy="24" r="6" fill="none"/>
      <line x1="4" y1="20" x2="28" y2="18"/>
      <circle cx="34" cy="8" r="3.5"/>
      <line x1="34" y1="12" x2="31" y2="26"/>
    </g>
    <!-- 飄雪 -->
    <g fill="#ffffff" opacity="0.75">
      <circle cx="42" cy="34" r="1.5"/><circle cx="96" cy="26" r="1.8"/><circle cx="145" cy="40" r="1.4"/>
      <circle cx="288" cy="28" r="1.6"/><circle cx="342" cy="36" r="2"/><circle cx="388" cy="22" r="1.5"/>
    </g>
    <text x="14" y="22" fill="#e5eff7" font-size="10.5" font-weight="700" letter-spacing="1.5">肆・風雪隴海線與西越潼關</text>
  </svg>`,

  // 第 5 幕：被世界看見 — 煤油燈、打字機、相機與跨洋電報波
  `<svg viewBox="0 0 420 132" role="img" aria-label="第五幕插圖：戰地打字機與跨洋電報">
    <defs>
      <linearGradient id="ci5-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#192428"/>
        <stop offset="100%" stop-color="#2f3e38"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci5-sky)"/>
    <!-- 電報同心波紋 -->
    <g fill="none" stroke="#f2bc64" opacity="0.35">
      <circle cx="326" cy="46" r="16"/><circle cx="326" cy="46" r="32" stroke-dasharray="4 3"/>
      <circle cx="326" cy="46" r="50" stroke-dasharray="2 4"/>
    </g>
    <path d="M150 74 Q240 16 326 46" fill="none" stroke="#ffd98a" stroke-width="2" stroke-dasharray="5 3"/>
    <!-- 打字機與稿紙 -->
    <g transform="translate(76,58)">
      <rect x="14" y="2" width="32" height="26" rx="2" fill="#efe4c8"/>
      <line x1="19" y1="9" x2="41" y2="9" stroke="#3c3429" stroke-width="1.6"/>
      <line x1="19" y1="15" x2="38" y2="15" stroke="#3c3429" stroke-width="1.6"/>
      <rect x="4" y="24" width="52" height="22" rx="4" fill="#23282a" stroke="#8fa69b" stroke-width="1.2"/>
      <rect x="0" y="20" width="60" height="6" rx="2" fill="#4f595d"/>
    </g>
    <!-- 煤油燈光暈 -->
    <circle cx="178" cy="72" r="24" fill="#ffae42" opacity="0.2"/>
    <path d="M178 62 Q183 72 178 78 Q173 72 178 62 Z" fill="#ffd27d"/>
    <rect x="171" y="78" width="14" height="22" rx="3" fill="#9f7838"/>
    <!-- 摩斯碼點劃 -->
    <text x="230" y="108" fill="#f2bc64" font-family="monospace" font-size="13" letter-spacing="2">··· ——— ···  1943 DISPATCH</text>
    <text x="14" y="22" fill="#cde8dc" font-size="10.5" font-weight="700" letter-spacing="1.5">伍・打破沉默的鏡頭與電報</text>
  </svg>`,

  // 第 6 幕：歷史的回聲 — 紀念石碑、水燈光點與新芽
  `<svg viewBox="0 0 420 132" role="img" aria-label="第六幕插圖：追思石碑、水燈與新芽">
    <defs>
      <linearGradient id="ci6-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1b2220"/>
        <stop offset="100%" stop-color="#364239"/>
      </linearGradient>
    </defs>
    <rect width="420" height="132" rx="10" fill="url(#ci6-sky)"/>
    <path d="M0 98 Q210 90 420 98 L420 132 L0 132 Z" fill="#182628"/>
    <!-- 紀念碑 -->
    <g transform="translate(186,32)">
      <rect x="8" y="8" width="32" height="54" rx="2" fill="#59615c" stroke="#b5ab94" stroke-width="1.2"/>
      <rect x="2" y="62" width="44" height="8" rx="1" fill="#434a46"/>
      <rect x="15" y="18" width="18" height="28" fill="#b88e46" opacity="0.8"/>
    </g>
    <!-- 河面祈願水燈 -->
    <g>
      <circle cx="96" cy="110" r="12" fill="#ffb84d" opacity="0.22"/>
      <polygon points="90,112 96,102 102,112" fill="#ffd98e"/>
      <circle cx="146" cy="116" r="10" fill="#ffb84d" opacity="0.2"/>
      <polygon points="141,118 146,109 151,118" fill="#ffd98e"/>
      <circle cx="282" cy="112" r="13" fill="#ffb84d" opacity="0.24"/>
      <polygon points="276,114 282,103 288,114" fill="#ffd98e"/>
    </g>
    <!-- 破土新芽 -->
    <g transform="translate(338,76)" stroke="#8fc2a8" stroke-width="2" fill="none">
      <path d="M12 32 L12 8"/>
      <path d="M12 18 Q2 12 4 4 Q12 6 12 18 Z" fill="#7fb89a"/>
      <path d="M12 14 Q22 8 20 0 Q12 2 12 14 Z" fill="#9cd3b4"/>
    </g>
    <text x="14" y="22" fill="#e6dcc6" font-size="10.5" font-weight="700" letter-spacing="1.5">陸・記憶長明與生命尊嚴</text>
  </svg>`
];

// 八件 1942 歷史器物與史料圖鑑（SVG 插圖 + 互動音效）
export const ARTIFACT_GALLERY = [
  {
    id: 'wheelbarrow',
    title: '北方獨輪手推車（二把手）',
    era: '農家運輸・西遷載具',
    sfx: 'playCartCreak',
    desc: '河南農村常見的木製手推車，平時運糧送肥；1942 年冬逃荒潮中，一輛木車往往綁著全家僅存的棉被、鐵鍋，甚至一邊坐著幼子、一邊捆著柴草，吱呀作響推向潼關。',
    svg: `<svg viewBox="0 0 96 72"><circle cx="52" cy="48" r="15" fill="none" stroke="#d49a4a" stroke-width="3"/><circle cx="52" cy="48" r="3" fill="#f2bc64"/><line x1="37" y1="48" x2="67" y2="48" stroke="#d49a4a" stroke-width="1.5"/><line x1="52" y1="33" x2="52" y2="63" stroke="#d49a4a" stroke-width="1.5"/><path d="M12 36 L74 36 L66 46 L26 46 Z" fill="#6f5034" stroke="#e6dcc6" stroke-width="1.2"/><line x1="26" y1="46" x2="22" y2="62" stroke="#b5a991" stroke-width="2.5"/><ellipse cx="50" cy="28" rx="14" ry="8" fill="#a8926d"/></svg>`
  },
  {
    id: 'tax-slip',
    title: '戰時「田賦徵實」催徵糧單',
    era: '1941–1943 財政與軍糧制度',
    sfx: 'playStamp',
    desc: '1941 年下半年起，國民政府為因應嚴重通膨與前線龐大軍糧需求，將田賦改徵實物（小麥、稻穀），並隨賦強制徵購。大旱歉收之年若配額未及時減免，便直接擠壓農戶活命口糧。',
    svg: `<svg viewBox="0 0 96 72"><rect x="20" y="8" width="56" height="56" rx="3" fill="#e6d7b8" stroke="#8a7450" stroke-width="1.5"/><line x1="28" y1="20" x2="68" y2="20" stroke="#3b3124" stroke-width="2"/><line x1="28" y1="29" x2="64" y2="29" stroke="#5c4e3b" stroke-width="1.4"/><line x1="28" y1="37" x2="60" y2="37" stroke="#5c4e3b" stroke-width="1.4"/><line x1="28" y1="45" x2="56" y2="45" stroke="#5c4e3b" stroke-width="1.4"/><rect x="50" y="40" width="18" height="18" rx="2" fill="none" stroke="#b5382a" stroke-width="2" transform="rotate(-8 59 49)"/><text x="59" y="53" text-anchor="middle" fill="#b5382a" font-size="9" font-weight="900">徵實</text></svg>`
  },
  {
    id: 'elm-bark',
    title: '剝皮老榆樹與石磨草根粉',
    era: '1942 秋冬・極限充飢物',
    sfx: 'playMillGrind',
    desc: '當存糧耗盡，災民先採榆錢、紅薯葉，繼而剝下榆樹皮、槐樹皮曬乾以石磨碾粉充飢；更絕望者甚至吞食「觀音土」（白泥）止餓，卻常因無法消化而致命。',
    svg: `<svg viewBox="0 0 96 72"><ellipse cx="48" cy="54" rx="26" ry="9" fill="#6b675e" stroke="#b5a991" stroke-width="1.2"/><ellipse cx="48" cy="44" rx="20" ry="7" fill="#8d887d" stroke="#e6dcc6" stroke-width="1.2"/><line x1="64" y1="44" x2="82" y2="38" stroke="#6f5034" stroke-width="3" stroke-linecap="round"/><path d="M32 16 Q48 10 62 18 L58 32 Q46 26 35 30 Z" fill="#b89d72" stroke="#5a4328" stroke-width="1.3"/></svg>`
  },
  {
    id: 'steelyard',
    title: '傳統木桿秤與銅秤砣',
    era: '糧行交易・通膨縮影',
    sfx: 'playScaleClink',
    desc: '戰時物價飛漲與交通阻斷，使河南災區糧價在半年內暴漲數倍。農家賣盡耕牛、農具甚至房地，換來的銅板在桿秤前卻只能稱回幾捧雜糧。',
    svg: `<svg viewBox="0 0 96 72"><line x1="46" y1="10" x2="46" y2="24" stroke="#e6dcc6" stroke-width="1.8"/><line x1="14" y1="30" x2="82" y2="20" stroke="#d49a4a" stroke-width="3" stroke-linecap="round"/><path d="M16 52 L24 30 L32 52 Z" fill="none" stroke="#b5a991" stroke-width="1.2"/><path d="M13 52 Q24 60 35 52 Z" fill="#8b6c4a"/><line x1="68" y1="22" x2="68" y2="42" stroke="#b5a991" stroke-width="1.4"/><rect x="63" y="42" width="10" height="14" rx="2" fill="#d9a648"/></svg>`
  },
  {
    id: 'longhai-train',
    title: '隴海鐵路西行蒸汽列車',
    era: '1942 冬–1943 春・逃荒生命線',
    sfx: 'playTrainWhistle',
    desc: '連接開封、鄭州、洛陽、潼關至西安寶雞的隴海線，是災民西逃最重要的動脈。嚴寒中車廂頂部與連結器擠滿難民，成為 1942 最震撼的歷史記憶畫面之一。',
    svg: `<svg viewBox="0 0 96 72"><line x1="8" y1="58" x2="88" y2="58" stroke="#8c9398" stroke-width="2.5"/><rect x="18" y="30" width="46" height="20" rx="3" fill="#2d353b" stroke="#9fb1bd" stroke-width="1.3"/><rect x="64" y="24" width="18" height="26" rx="2" fill="#3a444c" stroke="#9fb1bd" stroke-width="1.3"/><rect x="25" y="18" width="8" height="12" fill="#2d353b"/><polygon points="18,50 10,56 18,40" fill="#d96b43"/><circle cx="28" cy="53" r="5" fill="#d49a4a"/><circle cx="44" cy="53" r="5" fill="#d49a4a"/><circle cx="60" cy="53" r="5" fill="#d49a4a"/></svg>`
  },
  {
    id: 'dagongbao',
    title: '《大公報》〈看重慶，念中原！〉',
    era: '1943 年 2 月・本土新聞見證',
    sfx: 'playPageTurn',
    desc: '青年記者張高峰自河南葉縣發回〈豫災實錄〉，總編輯王芸生撰寫社評〈看重慶，念中原！〉痛陳催糧與災情，報紙隨後遭勒令停刊三天，引發中外震動。',
    svg: `<svg viewBox="0 0 96 72"><rect x="14" y="10" width="68" height="52" rx="3" fill="#dfd1b2" stroke="#7a684b" stroke-width="1.5"/><rect x="20" y="16" width="56" height="10" fill="#2c251d"/><text x="48" y="24" text-anchor="middle" fill="#f2bc64" font-size="7.5" font-weight="700">大 公 報 · 1943</text><line x1="20" y1="33" x2="52" y2="33" stroke="#3b3124" stroke-width="2"/><line x1="20" y1="40" x2="52" y2="40" stroke="#5c4e3b" stroke-width="1.3"/><line x1="20" y1="47" x2="52" y2="47" stroke="#5c4e3b" stroke-width="1.3"/><line x1="20" y1="54" x2="46" y2="54" stroke="#5c4e3b" stroke-width="1.3"/><rect x="56" y="32" width="20" height="23" fill="#5c4e3b" opacity="0.45"/></svg>`
  },
  {
    id: 'typewriter-telegraph',
    title: '戰地記者打字機與摩斯電鍵',
    era: '1943 年 3 月・國際報導突破',
    sfx: 'playTelegraphMorse',
    desc: '美國《時代》雜誌記者白修德（Theodore H. White）與攝影記者哈里森・福爾曼深入河南災區，將目擊電文發往紐約並面見宋慶齡與蔣介石，促成賑災糧款加速撥付。',
    svg: `<svg viewBox="0 0 96 72"><rect x="24" y="10" width="34" height="22" rx="2" fill="#efe4c8"/><rect x="16" y="30" width="50" height="22" rx="4" fill="#2a3134" stroke="#7fb89a" stroke-width="1.3"/><line x1="12" y1="28" x2="70" y2="28" stroke="#9fb1bd" stroke-width="3"/><circle cx="76" cy="52" r="7" fill="#c9963e"/><line x1="62" y1="52" x2="78" y2="52" stroke="#e6dcc6" stroke-width="2.2"/></svg>`
  },
  {
    id: 'huayuankou',
    title: '1938 花園口決堤與黃泛區記憶',
    era: '1938–1947・戰爭生態長時段',
    sfx: 'playWellSplash',
    desc: '1938 年 6 月國軍掘開鄭州花園口黃河大堤以水代兵阻日，河水向東南漫流九年，淤塞淮河水系、鹽鹼化與沙荒交錯，使豫東農業面對 1942 旱蝗時格外脆弱。',
    svg: `<svg viewBox="0 0 96 72"><path d="M10 30 L34 30 L38 42 L10 42 Z" fill="#7a6448"/><path d="M58 30 L86 30 L86 42 L54 42 Z" fill="#7a6448"/><path d="M36 28 Q46 46 56 28 Q68 54 84 56 L12 56 Q28 50 36 28 Z" fill="#3e82b5" opacity="0.88"/><path d="M24 50 Q48 42 72 50" fill="none" stroke="#bfe3f7" stroke-width="1.6"/></svg>`
  }
];

// Tone.js 歷史聲景試聽台設定
export const SOUNDBOARD_ITEMS = [
  { id: 'ox', label: '🐂 春耕黃牛', fn: 'playOxLow' },
  { id: 'well', label: '🪣 轆轤汲水', fn: 'playWellSplash' },
  { id: 'wheel', label: '⚙️ 龍骨水車', fn: 'playWaterwheel' },
  { id: 'crow', label: '🐦‍⬛ 旱地寒鴉', fn: 'playCrowCaw' },
  { id: 'mill', label: '🪨 石磨碾粉', fn: 'playMillGrind' },
  { id: 'scale', label: '⚖️ 桿秤銅砣', fn: 'playScaleClink' },
  { id: 'pot', label: '🍲 粥廠沸鍋', fn: 'playPotBubble' },
  { id: 'train', label: '🚂 蒸汽火車', fn: 'playTrainChug' },
  { id: 'whistle', label: '📯 隴海汽笛', fn: 'playTrainWhistle' },
  { id: 'morse', label: '📡 摩斯急電', fn: 'playTelegraphMorse' },
  { id: 'radio', label: '📻 短波電台', fn: 'playRadioStatic' },
  { id: 'lantern', label: '🏮 祈願水燈', fn: 'playLanternLit' }
];
