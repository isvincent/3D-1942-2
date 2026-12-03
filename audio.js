// Tone.js 程序合成聲景、歷史配樂與互動音效引擎（無外部音檔依賴，支援離線 PWA）
export class SoundEngine {
  constructor() {
    this.started = false;
    this.enabled = false;
    this.ambienceOn = true;
    this.musicOn = true;
    this.sfxOn = true;
    this.masterVol = 0.72;
    this.fftAnalyser = null;
    this.waveAnalyser = null;
    this.nodes = {};
    this.musicLoop = null;
    this.natureLoop = null;
    this.chapterIdx = 0;
    this.env = { time: 14, season: 'spring', weather: 'clear' };
    this.mood = { scale: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33], tempo: 0.9, brightness: 0.7 };
    this._lastTickMs = 0;
  }

  hasTone() {
    return typeof window !== 'undefined' && typeof window.Tone !== 'undefined';
  }

  async init() {
    if (this.started || !this.hasTone()) return;
    const Tone = window.Tone;
    await Tone.start();

    const limiter = new Tone.Limiter(-2).toDestination();
    const masterGain = new Tone.Gain(this.masterVol).connect(limiter);

    this.fftAnalyser = new Tone.Analyser('fft', 64);
    this.waveAnalyser = new Tone.Analyser('waveform', 128);
    masterGain.connect(this.fftAnalyser);
    masterGain.connect(this.waveAnalyser);

    const ambienceGain = new Tone.Gain(0.55).connect(masterGain);
    const musicGain = new Tone.Gain(0.42).connect(masterGain);
    const sfxGain = new Tone.Gain(0.72).connect(masterGain);

    const reverb = new Tone.Reverb({ decay: 4.5, wet: 0.55 }).connect(musicGain);

    // 1. 風聲層（粉紅噪音 + LFO 帶通濾波）
    const windFilter = new Tone.Filter({ type: 'bandpass', frequency: 380, Q: 1.4 }).connect(ambienceGain);
    const windLfo = new Tone.LFO({ frequency: 0.14, min: 190, max: 620 }).start();
    windLfo.connect(windFilter.frequency);
    const windGain = new Tone.Gain(0.18).connect(windFilter);
    new Tone.Noise('pink').connect(windGain).start();

    // 2. 雨聲層（白噪音 + 中高頻帶通）
    const rainFilter = new Tone.Filter({ type: 'bandpass', frequency: 1900, Q: 0.7 }).connect(ambienceGain);
    const rainGain = new Tone.Gain(0.0).connect(rainFilter);
    new Tone.Noise('white').connect(rainGain).start();

    // 3. 蝗群振翅嗡鳴層（AM 調變鋸齒波）
    const locustFilter = new Tone.Filter({ type: 'bandpass', frequency: 920, Q: 2.5 }).connect(ambienceGain);
    const locustGain = new Tone.Gain(0.0).connect(locustFilter);
    const locustOsc = new Tone.AMSynth({
      harmonicity: 2.5,
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.4, decay: 0.1, sustain: 1, release: 0.4 },
      modulation: { type: 'triangle' }
    }).connect(locustGain);
    locustOsc.triggerAttack(118);

    // 4. 遠雷合成器
    const thunder = new Tone.MembraneSynth({
      pitchDecay: 0.35,
      octaves: 3,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.08, decay: 1.8, sustain: 0.05, release: 1.4 }
    }).connect(ambienceGain);

    // 5. 自然蟲鳥鳴合成器
    const natureSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.015, decay: 0.09, sustain: 0.02, release: 0.12 }
    }).connect(reverb);

    // 6. 歷史室內樂生成配樂（撥弦 + 溫暖弦墊）
    const padFilter = new Tone.Filter({ type: 'lowpass', frequency: 950 }).connect(reverb);
    const padSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 1.4, decay: 0.6, sustain: 0.7, release: 2.5 }
    }).connect(padFilter);
    padSynth.volume.value = -16;

    const pluckSynth = new Tone.PluckSynth({
      attackNoise: 0.8,
      dampening: 2600,
      resonance: 0.92
    }).connect(reverb);
    pluckSynth.volume.value = -10;

    // 7. 機械與器物互動合成器
    const sfxReverb = new Tone.Reverb({ decay: 2.4, wet: 0.36 }).connect(sfxGain);

    const sfxSynth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.14, sustain: 0.05, release: 0.15 }
    }).connect(sfxGain);

    const metalSynth = new Tone.MetalSynth({
      frequency: 420,
      envelope: { attack: 0.002, decay: 0.25, release: 0.2 },
      harmonicity: 5.1,
      modulationIndex: 18,
      resonance: 3000,
      octaves: 1.2
    }).connect(sfxGain);
    metalSynth.volume.value = -14;

    const splashFilter = new Tone.Filter({ type: 'bandpass', frequency: 1200, Q: 1.1 }).connect(sfxGain);
    const splashNoise = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.02, decay: 0.35, sustain: 0, release: 0.2 }
    }).connect(splashFilter);
    splashNoise.volume.value = -10;

    const telegraphOsc = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.004, decay: 0.05, sustain: 0.8, release: 0.02 }
    }).connect(sfxGain);
    telegraphOsc.volume.value = -12;

    // 8. 敘事與新增歷史物件合成器（翻頁、呼嘯、火車汽笛與噴氣、古鐘、蓋章、耕牛、收音機、水燈泛音）
    const paperFilter = new Tone.Filter({ type: 'highpass', frequency: 1800, Q: 0.6 }).connect(sfxGain);
    const paperNoise = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.004, decay: 0.16, sustain: 0, release: 0.08 }
    }).connect(paperFilter);
    paperNoise.volume.value = -8;

    const whooshFilter = new Tone.Filter({ type: 'bandpass', frequency: 400, Q: 1.2 }).connect(sfxGain);
    const whooshNoise = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.18, decay: 0.45, sustain: 0, release: 0.2 }
    }).connect(whooshFilter);
    whooshNoise.volume.value = -14;

    const vibrato = new Tone.Vibrato(5.5, 0.06).connect(sfxReverb);
    const whistle = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.12, decay: 0.1, sustain: 0.8, release: 0.6 }
    }).connect(vibrato);
    whistle.volume.value = -17;

    const bell = new Tone.FMSynth({
      harmonicity: 3.01,
      modulationIndex: 11,
      envelope: { attack: 0.001, decay: 3, sustain: 0, release: 2 },
      modulationEnvelope: { attack: 0.002, decay: 1.4, sustain: 0, release: 1 }
    }).connect(sfxReverb);
    bell.volume.value = -14;

    const thump = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.2 }
    }).connect(sfxGain);
    thump.volume.value = -10;

    const softSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.4, sustain: 0.2, release: 1.2 }
    }).connect(sfxReverb);
    softSynth.volume.value = -12;

    // 耕牛低鳴共振器（低頻鋸齒波 + 掃頻低通）
    const hornFilter = new Tone.Filter({ type: 'lowpass', frequency: 240, Q: 3.2 }).connect(sfxReverb);
    const oxSynth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.22, decay: 0.5, sustain: 0.65, release: 0.65 }
    }).connect(hornFilter);
    oxSynth.volume.value = -13;

    // 烏鴉 / 沙啞調頻音色
    const crowSynth = new Tone.FMSynth({
      harmonicity: 1.42,
      modulationIndex: 22,
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.015, decay: 0.18, sustain: 0.1, release: 0.12 },
      modulation: { type: 'square' }
    }).connect(sfxReverb);
    crowSynth.volume.value = -16;

    // 蒸汽火車噴氣與收音機雜訊共用可控帶通噪音
    const steamFilter = new Tone.Filter({ type: 'bandpass', frequency: 650, Q: 1.6 }).connect(sfxGain);
    const steamNoise = new Tone.NoiseSynth({
      noise: { type: 'brown' },
      envelope: { attack: 0.02, decay: 0.18, sustain: 0, release: 0.08 }
    }).connect(steamFilter);
    steamNoise.volume.value = -7;

    this.nodes = {
      paperNoise,
      paperFilter,
      whooshNoise,
      whooshFilter,
      whistle,
      bell,
      thump,
      softSynth,
      oxSynth,
      hornFilter,
      crowSynth,
      steamNoise,
      steamFilter,
      masterGain,
      ambienceGain,
      musicGain,
      sfxGain,
      windGain,
      windLfo,
      rainGain,
      locustGain,
      thunder,
      natureSynth,
      padSynth,
      padFilter,
      pluckSynth,
      sfxSynth,
      metalSynth,
      splashNoise,
      splashFilter,
      telegraphOsc
    };

    // 生成式室內樂循環
    let step = 0;
    this.musicLoop = new Tone.Loop((time) => {
      if (!this.enabled || !this.musicOn) return;
      const sc = this.mood.scale;
      if (step % 4 === 0) {
        const root = sc[0] * 0.5;
        const fifth = sc[2] * 0.5;
        padSynth.triggerAttackRelease([root, fifth], '2n', time, 0.25);
      }
      if (Math.random() < 0.72) {
        const note = sc[Math.floor(Math.random() * sc.length)];
        pluckSynth.triggerAttack(note, time);
      }
      step++;
    }, '1.4s').start(0);

    // 自然與氣象細節循環
    this.natureLoop = new Tone.Loop((time) => {
      if (!this.enabled || !this.ambienceOn) return;
      const h = ((this.env.time % 24) + 24) % 24;
      const isNight = h < 5.5 || h > 19.2;
      const w = this.env.weather;

      if (w === 'rain' && Math.random() < 0.16) {
        thunder.triggerAttackRelease(42 + Math.random() * 14, '1.2s', time, 0.35);
      } else if ((w === 'drought' || w === 'locust') && !isNight && Math.random() < 0.12) {
        // 乾旱時偶爾傳來遠方枯枝烏鴉聲
        crowSynth.triggerAttackRelease(390 + Math.random() * 45, 0.16, time, 0.22);
      } else if (isNight && w !== 'snow' && w !== 'rain' && this.env.season !== 'winter') {
        if (Math.random() < 0.55) {
          const f = 3200 + Math.random() * 400;
          natureSynth.triggerAttackRelease(f, 0.04, time, 0.035);
          natureSynth.triggerAttackRelease(f, 0.04, time + 0.07, 0.035);
        }
      } else if (!isNight && (w === 'clear' || w === 'overcast') && this.env.season !== 'winter') {
        if (Math.random() < 0.42) {
          const base = 1320 + Math.random() * 700;
          natureSynth.triggerAttackRelease(base, 0.06, time, 0.04);
          natureSynth.triggerAttackRelease(base * 1.25, 0.08, time + 0.09, 0.035);
        }
      }
    }, '1.9s').start(0);

    Tone.Transport.start();
    this.started = true;
    this.applyEnvironment(this.env, this.chapterIdx, this.mood);
  }

  async setEnabled(on) {
    this.enabled = on;
    if (on && !this.started) {
      await this.init();
    }
    if (!this.started) return;
    const Tone = window.Tone;
    const target = on ? this.masterVol : 0;
    this.nodes.masterGain.gain.rampTo(target, 0.25);
    if (on && Tone.context.state !== 'running') {
      await Tone.context.resume();
    }
  }

  setLayerToggles({ ambienceOn, musicOn, sfxOn, masterVol }) {
    if (typeof ambienceOn === 'boolean') this.ambienceOn = ambienceOn;
    if (typeof musicOn === 'boolean') this.musicOn = musicOn;
    if (typeof sfxOn === 'boolean') this.sfxOn = sfxOn;
    if (typeof masterVol === 'number') this.masterVol = masterVol;
    if (!this.started) return;
    this.nodes.ambienceGain.gain.rampTo(this.ambienceOn ? 0.55 : 0, 0.2);
    this.nodes.musicGain.gain.rampTo(this.musicOn ? 0.42 : 0, 0.2);
    this.nodes.sfxGain.gain.rampTo(this.sfxOn ? 0.72 : 0, 0.2);
    if (this.enabled) {
      this.nodes.masterGain.gain.rampTo(this.masterVol, 0.15);
    }
  }

  applyEnvironment(env, chapterIdx, mood) {
    this.env = { ...env };
    this.chapterIdx = chapterIdx;
    if (mood) this.mood = mood;
    if (!this.started) return;

    const w = env.weather;
    const windLevel =
      w === 'drought' ? 0.42 :
      w === 'snow' ? 0.38 :
      w === 'rain' ? 0.28 :
      w === 'locust' ? 0.24 :
      w === 'overcast' ? 0.18 : 0.12;

    this.nodes.windGain.gain.rampTo(windLevel, 0.5);
    this.nodes.windLfo.frequency.value = w === 'drought' || w === 'snow' ? 0.32 : 0.14;
    this.nodes.rainGain.gain.rampTo(w === 'rain' ? 0.34 : 0.0, 0.5);
    this.nodes.locustGain.gain.rampTo(w === 'locust' ? 0.14 : 0.0, 0.4);
    this.nodes.padFilter.frequency.rampTo(380 + (this.mood.brightness || 0.5) * 900, 0.6);
  }

  _canSfx() {
    return this.enabled && this.started && this.sfxOn;
  }

  // ---------- 原有與擴充互動音效 ----------
  playChime(freq = 523.25) {
    if (!this._canSfx()) return;
    this.nodes.pluckSynth.triggerAttack(freq);
  }

  playCartCreak() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.sfxSynth.triggerAttackRelease(185, 0.12, now, 0.22);
    this.nodes.sfxSynth.triggerAttackRelease(162, 0.14, now + 0.12, 0.16);
  }

  playWellSplash() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.sfxSynth.triggerAttackRelease(280, 0.04, now, 0.2);
    this.nodes.sfxSynth.triggerAttackRelease(310, 0.04, now + 0.09, 0.2);
    this.nodes.splashNoise.triggerAttackRelease(0.32, now + 0.25);
  }

  playMillGrind() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.sfxSynth.triggerAttackRelease(110, 0.22, now, 0.26);
    this.nodes.steamFilter.frequency.setValueAtTime(340, now);
    this.nodes.steamNoise.triggerAttackRelease(0.24, now + 0.03, 0.45);
  }

  playScaleClink() {
    if (!this._canSfx()) return;
    this.nodes.metalSynth.triggerAttackRelease(0.18, window.Tone.now(), 0.3);
  }

  playCameraFlash() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.metalSynth.triggerAttackRelease(0.06, now, 0.4);
    this.nodes.sfxSynth.triggerAttackRelease(1480, 0.08, now + 0.03, 0.12);
  }

  playTelegraphMorse() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const pattern = [0.06, 0.06, 0.06, 0.16, 0.16, 0.16];
    let t = now;
    for (const d of pattern) {
      this.nodes.telegraphOsc.triggerAttackRelease(820, d, t, 0.35);
      t += d + 0.07;
    }
  }

  playTypewriterKey() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    for (let i = 0; i < 4; i++) {
      this.nodes.metalSynth.triggerAttackRelease(0.035, now + i * 0.09, 0.22);
    }
  }

  playPageTurn() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.paperFilter.frequency.cancelScheduledValues(now);
    this.nodes.paperFilter.frequency.setValueAtTime(900, now);
    this.nodes.paperFilter.frequency.exponentialRampToValueAtTime(4200, now + 0.16);
    this.nodes.paperNoise.triggerAttackRelease(0.14, now);
    this.nodes.paperNoise.triggerAttackRelease(0.08, now + 0.12, 0.5);
  }

  playWhoosh() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const f = this.nodes.whooshFilter.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(260, now);
    f.exponentialRampToValueAtTime(2600, now + 0.45);
    f.exponentialRampToValueAtTime(500, now + 0.8);
    this.nodes.whooshNoise.triggerAttackRelease(0.55, now);
  }

  playTrainWhistle() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.whistle.triggerAttackRelease([466.16, 554.37, 698.46], 0.9, now, 0.5);
    this.nodes.whistle.triggerAttackRelease([466.16, 554.37, 698.46], 1.4, now + 1.05, 0.45);
  }

  playTrainChug() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.steamFilter.frequency.cancelScheduledValues(now);
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.18;
      this.nodes.steamFilter.frequency.setValueAtTime(i % 2 === 0 ? 780 : 540, t);
      this.nodes.steamNoise.triggerAttackRelease(0.12, t, i % 2 === 0 ? 0.75 : 0.45);
      if (i % 2 === 0) this.nodes.thump.triggerAttackRelease(56, 0.08, t, 0.35);
    }
  }

  playOxLow() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const hf = this.nodes.hornFilter.frequency;
    hf.cancelScheduledValues(now);
    hf.setValueAtTime(190, now);
    hf.linearRampToValueAtTime(360, now + 0.35);
    hf.linearRampToValueAtTime(210, now + 1.15);
    this.nodes.oxSynth.triggerAttackRelease(98, 0.95, now, 0.65);
    this.nodes.oxSynth.frequency.setValueAtTime(98, now);
    this.nodes.oxSynth.frequency.linearRampToValueAtTime(112, now + 0.3);
    this.nodes.oxSynth.frequency.linearRampToValueAtTime(87, now + 1.05);
  }

  playWaterwheel() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.13;
      this.nodes.thump.triggerAttackRelease(120 + (i % 2) * 24, 0.07, t, 0.42);
      this.nodes.sfxSynth.triggerAttackRelease(240 + i * 12, 0.04, t + 0.02, 0.14);
    }
  }

  playCrowCaw() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.crowSynth.triggerAttackRelease(415, 0.18, now, 0.55);
    this.nodes.crowSynth.triggerAttackRelease(385, 0.24, now + 0.26, 0.5);
  }

  playPotBubble() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const freqs = [220, 290, 250, 340, 275];
    freqs.forEach((f, i) => {
      this.nodes.sfxSynth.triggerAttackRelease(f, 0.055, now + i * 0.085, 0.22);
    });
    this.nodes.paperFilter.frequency.setValueAtTime(2400, now);
    this.nodes.paperNoise.triggerAttackRelease(0.1, now + 0.05, 0.35);
  }

  playRadioStatic() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const f = this.nodes.whooshFilter.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(1400, now);
    f.linearRampToValueAtTime(2900, now + 0.25);
    f.linearRampToValueAtTime(1100, now + 0.55);
    this.nodes.whooshNoise.triggerAttackRelease(0.5, now, 0.65);
    this.nodes.telegraphOsc.triggerAttackRelease(1046, 0.09, now + 0.18, 0.18);
    this.nodes.telegraphOsc.triggerAttackRelease(1318, 0.12, now + 0.34, 0.16);
  }

  playLanternLit() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const notes = [392.0, 440.0, 523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      this.nodes.softSynth.triggerAttackRelease(n, 0.85, now + i * 0.11, 0.38);
    });
  }

  playGlobeSpin() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const f = this.nodes.whooshFilter.frequency;
    f.cancelScheduledValues(now);
    f.setValueAtTime(320, now);
    f.exponentialRampToValueAtTime(1250, now + 0.28);
    f.exponentialRampToValueAtTime(420, now + 0.52);
    this.nodes.whooshNoise.triggerAttackRelease(0.36, now, 0.45);
    this.nodes.metalSynth.triggerAttackRelease(0.04, now, 0.15);
  }

  playPrismResonance(idx = 0) {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    const base = 330 + idx * 36;
    this.nodes.softSynth.triggerAttackRelease([base, base * 1.5, base * 2], 1.1, now, 0.34);
    this.nodes.pluckSynth.triggerAttack(base * 2, now + 0.04);
  }

  playSliderTick() {
    if (!this._canSfx()) return;
    const ms = performance.now();
    if (ms - this._lastTickMs < 65) return;
    this._lastTickMs = ms;
    this.nodes.sfxSynth.triggerAttackRelease(920, 0.018, window.Tone.now(), 0.06);
  }

  playBell(freq = 110) {
    if (!this._canSfx()) return;
    this.nodes.bell.triggerAttackRelease(freq, 3, window.Tone.now(), 0.8);
  }

  playStamp() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.thump.triggerAttackRelease(90, 0.2, now, 0.9);
    this.nodes.paperNoise.triggerAttackRelease(0.05, now + 0.01, 0.6);
  }

  playEmpathy() {
    if (!this._canSfx()) return;
    const now = window.Tone.now();
    this.nodes.softSynth.triggerAttackRelease(523.25, 0.5, now, 0.5);
    this.nodes.softSynth.triggerAttackRelease(659.25, 0.5, now + 0.14, 0.5);
    this.nodes.softSynth.triggerAttackRelease(783.99, 0.9, now + 0.28, 0.45);
  }

  playSoftThud() {
    if (!this._canSfx()) return;
    this.nodes.thump.triggerAttackRelease(62, 0.3, window.Tone.now(), 0.5);
  }

  playClick() {
    if (!this._canSfx()) return;
    this.nodes.sfxSynth.triggerAttackRelease(1320, 0.025, window.Tone.now(), 0.08);
  }

  playBreathCue(phase) {
    if (!this._canSfx()) return;
    const notes = { in: 392, out: 293.66 };
    if (notes[phase]) this.nodes.softSynth.triggerAttackRelease(notes[phase], 1.2, window.Tone.now(), 0.25);
  }

  getSpectrumData() {
    if (!this.started || !this.fftAnalyser) return null;
    return this.fftAnalyser.getValue();
  }

  getWaveformData() {
    if (!this.started || !this.waveAnalyser) return null;
    return this.waveAnalyser.getValue();
  }
}
