(() => {
  'use strict';

  // =========================================================
  // ÁUDIO & MÚSICA ORIGINAL ACONCHEGANTE (Web Audio API pura)
  // Composição procedural 100% original e livre de direitos
  // =========================================================
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.musicTimer = null;
      this.musicPlaying = false;
      this.musicStep = 0;
      this.nextNoteTime = 0;

      // Melodia suave estilo caixinha de música / RPG aconchegante (Dó maior / Lá menor)
      // 32 tempos em colcheias lentas (~96 BPM -> 0.31s por passo)
      this.melody = [
        // Compasso 1 (Cmaj7)
        523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 523.25, 0,
        // Compasso 2 (Am7)
        440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 440.00, 0,
        // Compasso 3 (Fmaj7)
        349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 523.25, 0,
        // Compasso 4 (G6 -> G)
        392.00, 493.88, 587.33, 659.25, 587.33, 493.88, 392.00, 0,
      ];

      // Baixo quente de acompanhamento a cada 4 passos
      this.bass = {
        0: 130.81,  // C3
        4: 196.00,  // G3
        8: 110.00,  // A2
        12: 164.81, // E3
        16: 87.31,  // F2
        20: 130.81, // C3
        24: 98.00,  // G2
        28: 146.83, // D3
      };
    }

    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.ctx && !this._unlocked) {
        try {
          const buf = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = buf;
          src.connect(this.ctx.destination);
          src.start(0);
          this._unlocked = true;
        } catch (_) {}
      }
      return this.ctx;
    }

    tone(freq, duration, type = 'triangle', gainVal = 0.08, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      this.scheduleVoice(ctx, freq, now, duration, type, gainVal);
    }

    scheduleVoice(ctx, freq, startTime, duration, type, peakGain) {
      if (!freq || !this.enabled) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    }

    startMusic() {
      if (!this.enabled || this.musicPlaying) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;

      this.musicPlaying = true;
      this.nextNoteTime = ctx.currentTime + 0.08;

      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.musicPlaying || !this.ctx) return;
        if (this.ctx.state === 'suspended') return;

        const stepDur = 0.31;
        while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
          const idx = this.musicStep % this.melody.length;
          const note = this.melody[idx];
          const bassNote = this.bass[idx];

          if (note > 0) {
            // Caixinha de música suave (senoide + harmônico leve)
            this.scheduleVoice(this.ctx, note, this.nextNoteTime, 0.52, 'sine', 0.028);
            this.scheduleVoice(this.ctx, note * 2, this.nextNoteTime, 0.25, 'sine', 0.006);
          }
          if (bassNote) {
            // Acompanhamento grave acolhedor
            this.scheduleVoice(this.ctx, bassNote, this.nextNoteTime, 1.05, 'triangle', 0.022);
          }

          this.nextNoteTime += stepDur;
          this.musicStep = (this.musicStep + 1) % this.melody.length;
        }
      }, 90);
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    playPickup() {
      this.tone(587.33, 0.1, 'triangle', 0.07, 0);
      this.tone(783.99, 0.1, 'triangle', 0.07, 0.08);
      this.tone(1046.5, 0.24, 'sine', 0.09, 0.16);
    }

    playChestEmpty() {
      this.tone(330, 0.09, 'triangle', 0.06, 0);
      this.tone(277.18, 0.14, 'triangle', 0.05, 0.09);
    }

    playDoorLocked() {
      this.tone(180, 0.1, 'triangle', 0.06, 0);
      this.tone(150, 0.12, 'triangle', 0.06, 0.09);
    }

    playDoorOpen() {
      this.tone(440, 0.1, 'triangle', 0.07, 0);
      this.tone(554.37, 0.1, 'triangle', 0.07, 0.09);
      this.tone(659.25, 0.14, 'triangle', 0.07, 0.18);
      this.tone(880, 0.25, 'sine', 0.08, 0.28);
    }

    playSwitch() {
      this.tone(523.25, 0.1, 'triangle', 0.07, 0);
      this.tone(659.25, 0.2, 'sine', 0.08, 0.08);
    }

    playPush() {
      this.tone(155, 0.07, 'triangle', 0.055, 0);
    }

    playTrapHit() {
      this.tone(240, 0.12, 'sawtooth', 0.04, 0);
      this.tone(165, 0.2, 'triangle', 0.06, 0.1);
    }

    playDodge() {
      this.tone(480, 0.06, 'sine', 0.055, 0);
      this.tone(640, 0.08, 'sine', 0.045, 0.05);
    }

    playCelebrate() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      notes.forEach((n, idx) => {
        this.tone(n, idx === notes.length - 1 ? 0.42 : 0.14, 'sine', 0.08, idx * 0.1);
      });
    }
  }

  const sfx = new SoundFX();

  // =========================================================
  // CONSTANTES E DEFINIÇÕES DAS 3 FASES
  // =========================================================
  const TILE = 32;
  const COLS = 16;
  const ROWS = 12;
  const CANVAS_W = COLS * TILE; // 512
  const CANVAS_H = ROWS * TILE; // 384

  const LEVELS = [
    {
      id: 1,
      stageLabel: 'FASE 1',
      name: 'Jardim Iluminado',
      desc: 'Explore o jardim e encontre a chave escondida atrás de um elemento do cenário.',
      theme: 'garden',
      map: [
        '#######D########',
        '#F..L..p..L...F#',
        '#.BB...p...B.K.#',
        '#.B..F.p.F.B.T.#',
        '#....B.pppp....#',
        '#L.B.B....p.B.L#',
        '#..B...T..p.B..#',
        '#.F..B....p..F.#',
        '#......pppp.B..#',
        '#.BB.F.p....B..#',
        '#F...L.S.L.F..F#',
        '################',
      ],
      chests: [],
      traps: [],
    },
    {
      id: 2,
      stageLabel: 'FASE 2',
      name: 'Mini-Labirinto',
      desc: 'Abra os 3 baús do labirinto para descobrir qual deles guarda a chave.',
      theme: 'maze',
      map: [
        '#############D##',
        '#C..#.....#....#',
        '###.#.###.#.##.#',
        '#.....#C....#..#',
        '#.#########.#.##',
        '#...#.....#....#',
        '###.#.###.###.##',
        '#.....#........#',
        '#.#####.####.#.#',
        '#.#.....#C...#.#',
        '#S.L###...####L#',
        '################',
      ],
      chests: [
        {
          col: 1,
          row: 1,
          hasKey: false,
          opened: false,
          message: 'Baú vazio! Só havia uma folhinha seca e um bilhete: "Tente outro caminho do labirinto!"',
        },
        {
          col: 7,
          row: 3,
          hasKey: false,
          opened: false,
          message: 'Nada de chave aqui! Apenas um sapinho aconchegado tirando uma soneca 🐸.',
        },
        {
          col: 9,
          row: 9,
          hasKey: true,
          opened: false,
          message: 'Você encontrou a Chave do Labirinto dentro do baú! Agora siga até a porta de saída!',
        },
      ],
      traps: [],
    },
    {
      id: 3,
      stageLabel: 'FASE 3',
      name: 'Sala Final',
      desc: 'Empurre o bloco até a placa dourada e desvie das armadilhas lentas para pegar a chave.',
      theme: 'temple',
      map: [
        '#######D########',
        '#L.###...####LL#',
        '#.K.X....X..X.##',
        '#############.##',
        '#...........#G##',
        '#.....#.....#..#',
        '#..M..#........#',
        '#.........P...L#',
        '#....###.......#',
        '#.S............#',
        '#L............L#',
        '################',
      ],
      chests: [],
      traps: [
        { col: 12, row: 2, offset: 0.0 },
        { col: 9, row: 2, offset: 0.55 },
        { col: 4, row: 2, offset: 0.15 },
      ],
      trapSafeRespawn: { col: 13, row: 5 },
    },
  ];

  // =========================================================
  // REFERÊNCIAS DO DOM
  // =========================================================
  const startScreen = document.getElementById('start-screen');
  const gameScreen = document.getElementById('game-screen');
  const btnPlay = document.getElementById('btn-play');
  const previewCanvas = document.getElementById('preview-canvas');
  const gameCanvas = document.getElementById('game-canvas');
  const ctx = gameCanvas.getContext('2d');

  const hudLevel = document.getElementById('hud-level');
  const hudLevelName = document.getElementById('hud-level-name');
  const hudKey = document.getElementById('hud-key');
  const hudKeyText = document.getElementById('hud-key-text');
  const objectiveText = document.getElementById('objective-text');
  const btnResetLevel = document.getElementById('btn-reset-level');
  const btnTouchReset = document.getElementById('btn-touch-reset');
  const btnTouchToggle = document.getElementById('btn-touch-toggle');
  const resetKeyHint = document.getElementById('reset-key-hint');
  const touchControls = document.getElementById('touch-controls');
  const btnHelp = document.getElementById('btn-help');
  const btnCloseHelp = document.getElementById('btn-close-help');
  const helpOverlay = document.getElementById('help-overlay');
  const btnSound = document.getElementById('btn-sound');

  const levelBanner = document.getElementById('level-banner');
  const bannerStage = document.getElementById('banner-stage');
  const bannerTitle = document.getElementById('banner-title');
  const bannerDesc = document.getElementById('banner-desc');

  const dialogBox = document.getElementById('dialog-box');
  const dialogText = document.getElementById('dialog-text');

  const dpad = document.getElementById('dpad');
  const btnTouchAction = document.getElementById('btn-touch-action');

  const finalModal = document.getElementById('final-modal');
  const finalActions = document.getElementById('final-actions');
  const btnAccept = document.getElementById('btn-accept');
  const btnDecline = document.getElementById('btn-decline');
  const galleryItems = document.querySelectorAll('.gallery-item');

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  const celebrationScreen = document.getElementById('celebration-screen');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const btnReplay = document.getElementById('btn-replay');

  // =========================================================
  // ESTADO DO JOGO
  // =========================================================
  let currentLevelIdx = 0;
  let running = false;
  let helpOpen = false;
  let lastTime = 0;
  let elapsed = 0;
  let dialogOpen = false;
  let dialogTimeout = null;
  let bannerTimeout = null;
  let shakeTimer = 0;

  let levelState = null;

  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
  };

  // =========================================================
  // UTILITÁRIOS DE PIXEL ART PROCEDURAL
  // =========================================================
  function makeCanvas(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    drawFn(g, w, h);
    return c;
  }

  function px(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }

  const sprites = {
    grass1: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#5a9449');
      px(g, 4, 6, 2, 4, '#4d823e');
      px(g, 6, 8, 2, 2, '#6ead58');
      px(g, 20, 18, 2, 4, '#4d823e');
      px(g, 22, 20, 2, 2, '#6ead58');
      px(g, 12, 26, 2, 2, '#6ead58');
    }),
    grass2: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#568f46');
      px(g, 24, 6, 2, 4, '#487a3a');
      px(g, 8, 22, 2, 4, '#6aa954');
      px(g, 16, 12, 2, 2, '#6aa954');
    }),
    cobble: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#b99c75');
      px(g, 2, 2, 12, 10, '#cbb08a');
      px(g, 16, 4, 14, 10, '#c2a47d');
      px(g, 4, 16, 14, 12, '#c6a982');
      px(g, 20, 18, 10, 12, '#d2b791');
      px(g, 0, 14, 32, 2, '#9a7e5c');
      px(g, 14, 0, 2, 32, '#9a7e5c');
    }),
    templeFloor: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#473e57');
      px(g, 2, 2, 28, 28, '#534966');
      px(g, 4, 4, 24, 24, '#4d4360');
      px(g, 0, 0, 32, 2, '#383047');
      px(g, 0, 0, 2, 32, '#383047');
    }),
    hedge: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#2d5c32');
      px(g, 2, 2, 28, 24, '#3a753f');
      px(g, 4, 4, 10, 10, '#4d914e');
      px(g, 18, 6, 10, 10, '#4d914e');
      px(g, 8, 16, 14, 8, '#468748');
      px(g, 2, 26, 28, 6, '#234a28');
    }),
    stoneWall: makeCanvas(32, 32, (g) => {
      px(g, 0, 0, 32, 32, '#352b42');
      px(g, 2, 2, 28, 12, '#625478');
      px(g, 2, 16, 12, 12, '#574a6b');
      px(g, 16, 16, 14, 12, '#6b5c82');
      px(g, 2, 2, 28, 3, '#7d6d96');
    }),
    bush: makeCanvas(32, 32, (g) => {
      px(g, 4, 10, 24, 18, '#2b5d33');
      px(g, 6, 6, 20, 18, '#3f8446');
      px(g, 8, 8, 16, 10, '#57a158');
      px(g, 10, 12, 4, 4, '#f28fa8');
      px(g, 20, 16, 4, 4, '#ffe169');
      px(g, 14, 20, 4, 4, '#f28fa8');
    }),
    flowers: makeCanvas(32, 32, (g) => {
      px(g, 6, 8, 4, 4, '#ff8fb1');
      px(g, 7, 9, 2, 2, '#ffe875');
      px(g, 20, 12, 4, 4, '#ffe875');
      px(g, 21, 13, 2, 2, '#ff9f43');
      px(g, 12, 22, 4, 4, '#8be0ff');
      px(g, 13, 23, 2, 2, '#fff');
    }),
    lantern: makeCanvas(32, 32, (g) => {
      px(g, 12, 22, 8, 8, '#5b4b49');
      px(g, 14, 14, 4, 10, '#3e3230');
      px(g, 10, 8, 12, 10, '#2e2423');
      px(g, 12, 10, 8, 6, '#ffd86b');
      px(g, 14, 11, 4, 4, '#fff8d4');
      px(g, 8, 6, 16, 3, '#4e3f3d');
    }),
    treeTrunk: makeCanvas(32, 32, (g) => {
      px(g, 10, 26, 12, 4, 'rgba(0,0,0,0.28)');
      px(g, 11, 8, 10, 20, '#6e4730');
      px(g, 13, 10, 4, 16, '#87593d');
    }),
    treeCanopy: makeCanvas(64, 56, (g) => {
      px(g, 8, 16, 48, 32, '#2d6335');
      px(g, 12, 8, 40, 34, '#3d8244');
      px(g, 16, 4, 32, 24, '#4fa353');
      px(g, 20, 8, 24, 14, '#65bc66');
      px(g, 18, 14, 4, 4, '#ffb6c9');
      px(g, 40, 18, 4, 4, '#ffb6c9');
      px(g, 28, 28, 4, 4, '#ffd4df');
      px(g, 14, 30, 4, 4, '#ffd4df');
    }),
    chestClosed: makeCanvas(32, 32, (g) => {
      px(g, 4, 24, 24, 4, 'rgba(0,0,0,0.28)');
      px(g, 4, 8, 24, 18, '#6e4124');
      px(g, 6, 10, 20, 14, '#9a5b32');
      px(g, 4, 15, 24, 3, '#4f2c15');
      px(g, 8, 8, 3, 18, '#e8b948');
      px(g, 21, 8, 3, 18, '#e8b948');
      px(g, 13, 13, 6, 6, '#ffe173');
      px(g, 15, 15, 2, 3, '#4a2b13');
    }),
    chestOpen: makeCanvas(32, 32, (g) => {
      px(g, 4, 24, 24, 4, 'rgba(0,0,0,0.28)');
      px(g, 4, 4, 24, 10, '#5c341a');
      px(g, 6, 6, 20, 6, '#7a4726');
      px(g, 4, 14, 24, 12, '#8b512c');
      px(g, 6, 14, 20, 6, '#26150b');
      px(g, 8, 14, 3, 12, '#e8b948');
      px(g, 21, 14, 3, 12, '#e8b948');
    }),
    key: makeCanvas(32, 32, (g) => {
      px(g, 10, 6, 12, 10, '#e5a928');
      px(g, 12, 8, 8, 6, '#ffe57f');
      px(g, 14, 10, 4, 2, '#5c3c09');
      px(g, 14, 16, 4, 11, '#f4c443');
      px(g, 18, 20, 5, 3, '#f4c443');
      px(g, 18, 24, 4, 3, '#e5a928');
    }),
    doorLocked: makeCanvas(32, 32, (g) => {
      px(g, 2, 0, 28, 32, '#4a352a');
      px(g, 5, 3, 22, 29, '#7a4b32');
      px(g, 7, 5, 18, 25, '#8f5b3e');
      px(g, 14, 3, 4, 29, '#5c3622');
      px(g, 11, 13, 10, 10, '#d8a63c');
      px(g, 14, 16, 4, 5, '#331d10');
    }),
    doorUnlocked: makeCanvas(32, 32, (g) => {
      px(g, 2, 0, 28, 32, '#f2c14e');
      px(g, 5, 3, 22, 29, '#2b2038');
      px(g, 8, 6, 16, 24, '#ffe89c');
      px(g, 11, 9, 10, 18, '#fff9df');
    }),
    crate: makeCanvas(32, 32, (g) => {
      px(g, 3, 4, 26, 26, '#573621');
      px(g, 5, 6, 22, 22, '#9c6239');
      px(g, 7, 8, 18, 18, '#b57647');
      px(g, 7, 8, 18, 3, '#cf905d');
      px(g, 13, 8, 6, 18, '#8a522c');
      px(g, 7, 14, 18, 4, '#8a522c');
      px(g, 13, 14, 6, 4, '#f2c14e');
    }),
    crateLocked: makeCanvas(32, 32, (g) => {
      px(g, 3, 4, 26, 26, '#235c3b');
      px(g, 5, 6, 22, 22, '#38965d');
      px(g, 7, 8, 18, 18, '#4db876');
      px(g, 12, 13, 8, 8, '#ffe89c');
    }),
  };

  function drawPlayer(g, x, y, dir, frame, hasKey) {
    const bob = frame === 1 ? -1 : 0;
    px(g, x + 7, y + 25, 18, 5, 'rgba(0,0,0,0.32)');
    const footOffset = frame === 1 ? 2 : 0;
    px(g, x + 9, y + 23 + (dir === 'left' ? -footOffset : 0), 5, 4, '#3d2820');
    px(g, x + 18, y + 23 + (dir === 'right' ? -footOffset : 0), 5, 4, '#3d2820');
    px(g, x + 8, y + 14 + bob, 16, 11, '#2f7a53');
    px(g, x + 10, y + 15 + bob, 12, 8, '#419c6b');
    px(g, x + 8, y + 21 + bob, 16, 2, '#d8a63c');
    px(g, x + 8, y + 4 + bob, 16, 11, '#fbd3b0');
    px(g, x + 7, y + 2 + bob, 18, 5, '#6b3e2e');
    px(g, x + 7, y + 5 + bob, 3, 6, '#6b3e2e');
    px(g, x + 22, y + 5 + bob, 3, 6, '#6b3e2e');
    if (dir === 'up') {
      px(g, x + 8, y + 4 + bob, 16, 10, '#6b3e2e');
    } else {
      const eyeShift = dir === 'left' ? -2 : dir === 'right' ? 2 : 0;
      px(g, x + 11 + eyeShift, y + 9 + bob, 2, 3, '#2b1b17');
      px(g, x + 19 + eyeShift, y + 9 + bob, 2, 3, '#2b1b17');
      px(g, x + 9 + eyeShift, y + 12 + bob, 2, 2, '#f4978e');
      px(g, x + 21 + eyeShift, y + 12 + bob, 2, 2, '#f4978e');
    }
    if (hasKey) {
      px(g, x + 24, y + 14 + bob, 4, 4, '#ffe57f');
    }
  }

  // =========================================================
  // INICIALIZAÇÃO DE FASE E OBJETIVO DINÂMICO
  // =========================================================
  function loadLevel(idx) {
    currentLevelIdx = idx;
    const def = LEVELS[idx];
    const grid = def.map.map((row) => row.split(''));

    let spawn = { col: 1, row: 1 };
    let keyPos = null;
    let doorPos = null;
    let crate = null;
    let plate = null;
    let gate = null;

    const lanterns = [];
    const trees = [];

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = grid[r][c];
        if (ch === 'S') {
          spawn = { col: c, row: r };
          grid[r][c] = def.theme === 'garden' ? 'p' : '.';
        } else if (ch === 'K') {
          keyPos = { col: c, row: r, collected: false };
          grid[r][c] = '.';
        } else if (ch === 'D') {
          doorPos = { col: c, row: r };
        } else if (ch === 'M') {
          crate = {
            col: c,
            row: r,
            x: c * TILE,
            y: r * TILE,
            targetX: c * TILE,
            targetY: r * TILE,
            moving: false,
            locked: false,
            startCol: c,
            startRow: r,
          };
          grid[r][c] = '.';
        } else if (ch === 'P') {
          plate = { col: c, row: r, pressed: false };
          grid[r][c] = '.';
        } else if (ch === 'G') {
          gate = { col: c, row: r, open: false };
        } else if (ch === 'L') {
          lanterns.push({ col: c, row: r });
        } else if (ch === 'T') {
          trees.push({ col: c, row: r });
        }
      }
    }

    const chests = def.chests.map((c) => ({ ...c, opened: false }));
    const traps = def.traps.map((t) => ({ ...t }));

    const particles = Array.from({ length: 16 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 10,
      size: Math.random() > 0.5 ? 3 : 2,
      alpha: 0.4 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    levelState = {
      def,
      grid,
      spawn,
      player: {
        x: spawn.col * TILE + 2,
        y: spawn.row * TILE + 2,
        w: 28,
        h: 28,
        dir: 'down',
        walkTimer: 0,
        frame: 0,
        speed: 132,
      },
      hasKey: false,
      keyPos,
      doorPos,
      crate,
      plate,
      gate,
      chests,
      traps,
      lanterns,
      trees,
      particles,
      bursts: [],
      pushCooldown: 0,
      trapCooldown: 0,
      chestBumpCooldown: 0,
    };

    hudLevel.textContent = `Fase ${def.id}/3`;
    hudLevelName.textContent = def.name;
    updateKeyHud(false);
    updateObjectiveText();

    const isPhase3 = def.id === 3;
    btnResetLevel.classList.toggle('hidden', !isPhase3);
    btnTouchReset.classList.toggle('hidden', !isPhase3);
    resetKeyHint.classList.toggle('hidden', !isPhase3);

    closeDialog();
    showLevelBanner(def.stageLabel, def.name, def.desc);
  }

  function updateObjectiveText() {
    if (!levelState) return;
    const id = levelState.def.id;
    if (levelState.hasKey) {
      objectiveText.textContent = 'Chave obtida! Vá até a porta dourada no topo para avançar.';
      return;
    }
    if (id === 1) {
      objectiveText.textContent = 'Procure a chave escondida atrás de um elemento do jardim (dica: veja os brilhos atrás da árvore!).';
    } else if (id === 2) {
      const openedCount = levelState.chests.filter((c) => c.opened).length;
      objectiveText.textContent = `Explore o labirinto e abra os baús para achar a chave (${openedCount}/3 abertos).`;
    } else if (id === 3) {
      if (!levelState.gate || !levelState.gate.open) {
        objectiveText.textContent = 'Empurre o bloco de madeira até a placa dourada para abrir o portão (R ou ↺ reinicia o bloco).';
      } else {
        objectiveText.textContent = 'Portão aberto! Passe pelas armadilhas quando estiverem apagadas e pegue a chave.';
      }
    }
  }

  function updateKeyHud(collected) {
    if (collected) {
      hudKey.classList.remove('missing');
      hudKey.classList.add('collected');
      hudKeyText.textContent = 'Chave obtida!';
    } else {
      hudKey.classList.remove('collected');
      hudKey.classList.add('missing');
      hudKeyText.textContent = 'Sem chave';
    }
  }

  function showLevelBanner(stage, title, desc) {
    clearTimeout(bannerTimeout);
    bannerStage.textContent = stage;
    bannerTitle.textContent = title;
    bannerDesc.textContent = desc;
    levelBanner.classList.remove('hidden');
    levelBanner.style.animation = 'none';
    void levelBanner.offsetWidth;
    levelBanner.style.animation = '';
    bannerTimeout = setTimeout(() => {
      levelBanner.classList.add('hidden');
    }, 2300);
  }

  function showDialog(message, autoCloseMs = 0) {
    clearTimeout(dialogTimeout);
    dialogText.textContent = message;
    dialogBox.classList.remove('hidden');
    dialogOpen = true;
    if (autoCloseMs > 0) {
      dialogTimeout = setTimeout(closeDialog, autoCloseMs);
    }
  }

  function closeDialog() {
    clearTimeout(dialogTimeout);
    dialogBox.classList.add('hidden');
    dialogOpen = false;
  }

  function spawnBurst(cx, cy, color = '#ffe57f', count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 35 + Math.random() * 55;
      levelState.bursts.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.55,
        maxLife: 0.55,
        color,
        size: 3 + Math.floor(Math.random() * 2),
      });
    }
  }

  // =========================================================
  // COLISÃO E INTERAÇÕES
  // =========================================================
  function isTileSolid(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
    const ch = levelState.grid[row][col];
    if (ch === '#' || ch === 'B' || ch === 'T' || ch === 'L' || ch === 'C') return true;
    if (ch === 'G' && levelState.gate && !levelState.gate.open) return true;
    if (ch === 'D' && !levelState.hasKey) return true;
    if (levelState.crate && levelState.crate.col === col && levelState.crate.row === row) return true;
    return false;
  }

  function isCrateObstacle(col, row) {
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
    const ch = levelState.grid[row][col];
    if (ch === '#' || ch === 'B' || ch === 'T' || ch === 'L' || ch === 'C' || ch === 'D' || ch === 'G') return true;
    if (levelState.traps.some((t) => t.col === col && t.row === row)) return true;
    return false;
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function boxCollides(x, y, w, h) {
    const minC = Math.floor(x / TILE);
    const maxC = Math.floor((x + w - 0.01) / TILE);
    const minR = Math.floor(y / TILE);
    const maxR = Math.floor((y + h - 0.01) / TILE);

    for (let r = minR; r <= maxR; r++) {
      for (let c = minC; c <= maxC; c++) {
        if (isTileSolid(c, r)) return true;
      }
    }
    return false;
  }

  function getFacingTile() {
    const p = levelState.player;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);
    const offset = {
      up: [0, -1],
      down: [0, 1],
      left: [-1, 0],
      right: [1, 0],
    }[p.dir];
    return { col: col + offset[0], row: row + offset[1] };
  }

  function interact() {
    if (!running || !levelState || helpOpen) return;
    if (dialogOpen) {
      closeDialog();
      return;
    }

    const p = levelState.player;
    const pCenterCol = Math.floor((p.x + p.w / 2) / TILE);
    const pCenterRow = Math.floor((p.y + p.h / 2) / TILE);
    const facing = getFacingTile();

    for (const chest of levelState.chests) {
      const dist = Math.abs(chest.col - pCenterCol) + Math.abs(chest.row - pCenterRow);
      if ((chest.col === facing.col && chest.row === facing.row) || dist <= 1) {
        openChest(chest);
        return;
      }
    }

    const door = levelState.doorPos;
    if (door) {
      const dist = Math.abs(door.col - pCenterCol) + Math.abs(door.row - pCenterRow);
      if (dist <= 1) {
        if (!levelState.hasKey) {
          sfx.playDoorLocked();
          showDialog('A porta está trancada! Encontre a chave desta fase primeiro.', 2400);
        } else {
          enterDoor();
        }
      }
    }
  }

  function openChest(chest) {
    if (chest.opened) {
      showDialog(
        chest.hasKey
          ? 'Este baú já foi aberto — você já pegou a chave dele!'
          : 'Este baú continua vazio!',
        2200
      );
      return;
    }
    chest.opened = true;
    if (chest.hasKey) {
      levelState.hasKey = true;
      updateKeyHud(true);
      sfx.playPickup();
      spawnBurst(chest.col * TILE + 16, chest.row * TILE + 12, '#ffe57f', 20);
      showDialog(chest.message);
    } else {
      sfx.playChestEmpty();
      spawnBurst(chest.col * TILE + 16, chest.row * TILE + 12, '#c8d6e5', 10);
      showDialog(chest.message);
    }
    updateObjectiveText();
  }

  function enterDoor() {
    sfx.playDoorOpen();
    if (currentLevelIdx < LEVELS.length - 1) {
      loadLevel(currentLevelIdx + 1);
    } else {
      running = false;
      showFinalModal();
    }
  }

  function resetPhase3Crate() {
    if (!levelState || levelState.def.id !== 3 || !levelState.crate) return;
    const c = levelState.crate;
    if (c.locked) {
      showDialog('A placa dourada já foi ativada e o portão está aberto!', 2000);
      return;
    }

    c.col = c.startCol;
    c.row = c.startRow;
    c.x = c.col * TILE;
    c.y = c.row * TILE;
    c.targetX = c.x;
    c.targetY = c.y;
    c.moving = false;

    // Se o jogador estiver em cima do ponto inicial do bloco, move o jogador para o início seguro
    const p = levelState.player;
    if (rectsOverlap(p.x, p.y, p.w, p.h, c.x, c.y, TILE, TILE)) {
      p.x = levelState.spawn.col * TILE + 2;
      p.y = levelState.spawn.row * TILE + 2;
    }

    sfx.playPush();
    spawnBurst(c.x + 16, c.y + 16, '#f2c14e', 10);
  }

  function getTrapPhase(trap) {
    const period = 3.0;
    const t = (elapsed + trap.offset) % period;
    if (t < 1.55) return 'safe';
    if (t < 2.25) return 'warning';
    return 'active';
  }

  // =========================================================
  // LOOP DE ATUALIZAÇÃO
  // =========================================================
  function update(dt) {
    elapsed += dt;
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (!levelState) return;

    for (const pt of levelState.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.y < -4) pt.y = CANVAS_H + 4;
      if (pt.x < -4) pt.x = CANVAS_W + 4;
      if (pt.x > CANVAS_W + 4) pt.x = -4;
    }

    for (let i = levelState.bursts.length - 1; i >= 0; i--) {
      const b = levelState.bursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) levelState.bursts.splice(i, 1);
    }

    if (levelState.crate && levelState.crate.moving) {
      const c = levelState.crate;
      const speed = 220 * dt;
      const dx = c.targetX - c.x;
      const dy = c.targetY - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= speed) {
        c.x = c.targetX;
        c.y = c.targetY;
        c.moving = false;
        if (levelState.plate && c.col === levelState.plate.col && c.row === levelState.plate.row) {
          levelState.plate.pressed = true;
          c.locked = true;
          if (levelState.gate && !levelState.gate.open) {
            levelState.gate.open = true;
            updateObjectiveText();
            sfx.playSwitch();
            spawnBurst(levelState.gate.col * TILE + 16, levelState.gate.row * TILE + 16, '#4db876', 18);
            showDialog('Click! A placa foi ativada e o portão mágico se abriu!', 2500);
          }
        }
      } else {
        c.x += (dx / dist) * speed;
        c.y += (dy / dist) * speed;
      }
    }

    if (levelState.pushCooldown > 0) levelState.pushCooldown -= dt;
    if (levelState.trapCooldown > 0) levelState.trapCooldown -= dt;
    if (levelState.chestBumpCooldown > 0) levelState.chestBumpCooldown -= dt;

    if (dialogOpen || helpOpen) return;

    const p = levelState.player;
    let mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    let my = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

    if (mx !== 0 || my !== 0) {
      if (Math.abs(mx) >= Math.abs(my)) {
        p.dir = mx > 0 ? 'right' : 'left';
      } else {
        p.dir = my > 0 ? 'down' : 'up';
      }

      if (mx !== 0 && my !== 0) {
        const inv = 1 / Math.SQRT2;
        mx *= inv;
        my *= inv;
      }

      const stepX = mx * p.speed * dt;
      const stepY = my * p.speed * dt;

      if (stepX !== 0) {
        if (!boxCollides(p.x + stepX, p.y, p.w, p.h)) {
          p.x += stepX;
        } else {
          const pushed = checkBumpInteractions(Math.sign(stepX), 0);
          if (!pushed) trySlideCorner('x', stepX);
        }
      }

      if (stepY !== 0) {
        if (!boxCollides(p.x, p.y + stepY, p.w, p.h)) {
          p.y += stepY;
        } else {
          const pushed = checkBumpInteractions(0, Math.sign(stepY));
          if (!pushed) trySlideCorner('y', stepY);
        }
      }

      p.walkTimer += dt;
      if (p.walkTimer > 0.16) {
        p.walkTimer = 0;
        p.frame = p.frame === 0 ? 1 : 0;
      }
    } else {
      p.frame = 0;
      p.walkTimer = 0;
    }

    if (levelState.keyPos && !levelState.keyPos.collected) {
      const kx = levelState.keyPos.col * TILE + 6;
      const ky = levelState.keyPos.row * TILE + 6;
      if (rectsOverlap(p.x, p.y, p.w, p.h, kx, ky, 20, 20)) {
        levelState.keyPos.collected = true;
        levelState.hasKey = true;
        updateKeyHud(true);
        updateObjectiveText();
        sfx.playPickup();
        spawnBurst(kx + 10, ky + 10, '#ffe57f', 20);
        const msg =
          levelState.def.id === 1
            ? 'Você achou a Chave escondida atrás da árvore! Siga até a porta de saída.'
            : 'Você pegou a Chave Final! Agora atravesse a porta no topo da sala!';
        showDialog(msg, 2800);
      }
    }

    if (levelState.trapCooldown <= 0 && levelState.traps.length > 0) {
      for (const trap of levelState.traps) {
        if (getTrapPhase(trap) === 'active') {
          const tx = trap.col * TILE + 5;
          const ty = trap.row * TILE + 5;
          if (rectsOverlap(p.x, p.y, p.w, p.h, tx, ty, 22, 22)) {
            sfx.playTrapHit();
            shakeTimer = 0.25;
            levelState.trapCooldown = 0.8;
            const safe = levelState.def.trapSafeRespawn || levelState.spawn;
            p.x = safe.col * TILE + 2;
            p.y = safe.row * TILE + 2;
            spawnBurst(p.x + 14, p.y + 14, '#ff7675', 14);
            showDialog('Ops! A armadilha estava ativa. Espere as runas apagarem para passar!', 2200);
            break;
          }
        }
      }
    }

    if (levelState.hasKey && levelState.doorPos) {
      const dx = levelState.doorPos.col * TILE + 4;
      const dy = levelState.doorPos.row * TILE + 4;
      if (rectsOverlap(p.x, p.y, p.w, p.h, dx, dy, 24, 26)) {
        enterDoor();
      }
    }
  }

  function trySlideCorner(axis, delta) {
    const p = levelState.player;
    const nudge = 2.2;
    if (axis === 'x') {
      if (!boxCollides(p.x + delta, p.y - nudge * 3, p.w, p.h)) {
        p.y -= nudge;
      } else if (!boxCollides(p.x + delta, p.y + nudge * 3, p.w, p.h)) {
        p.y += nudge;
      }
    } else {
      if (!boxCollides(p.x - nudge * 3, p.y + delta, p.w, p.h)) {
        p.x -= nudge;
      } else if (!boxCollides(p.x + nudge * 3, p.y + delta, p.w, p.h)) {
        p.x += nudge;
      }
    }
  }

  function checkBumpInteractions(dirX, dirY) {
    const p = levelState.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    const pc = Math.floor(pcx / TILE);
    const pr = Math.floor(pcy / TILE);
    const targetCol = pc + dirX;
    const targetRow = pr + dirY;

    // Empurrar bloco na Fase 3 com detecção precisa por sobreposição + alinhamento
    const crate = levelState.crate;
    if (crate && !crate.moving && !crate.locked && levelState.pushCooldown <= 0) {
      const probeX = p.x + dirX * 5;
      const probeY = p.y + dirY * 5;
      if (rectsOverlap(probeX, probeY, p.w, p.h, crate.x, crate.y, TILE, TILE)) {
        const crateCenterX = crate.x + TILE / 2;
        const crateCenterY = crate.y + TILE / 2;
        const aligned =
          dirX !== 0
            ? Math.abs(pcy - crateCenterY) < 22
            : Math.abs(pcx - crateCenterX) < 22;

        if (aligned) {
          const nextC = crate.col + dirX;
          const nextR = crate.row + dirY;
          if (!isCrateObstacle(nextC, nextR)) {
            crate.col = nextC;
            crate.row = nextR;
            crate.targetX = nextC * TILE;
            crate.targetY = nextR * TILE;
            crate.moving = true;
            levelState.pushCooldown = 0.16;
            sfx.playPush();
            return true;
          }
        }
      }
    }

    if (levelState.chestBumpCooldown <= 0) {
      for (const chest of levelState.chests) {
        if (!chest.opened && chest.col === targetCol && chest.row === targetRow) {
          levelState.chestBumpCooldown = 0.5;
          openChest(chest);
          return true;
        }
      }
    }

    if (!levelState.hasKey && levelState.doorPos && levelState.chestBumpCooldown <= 0) {
      if (levelState.doorPos.col === targetCol && levelState.doorPos.row === targetRow) {
        levelState.chestBumpCooldown = 0.9;
        sfx.playDoorLocked();
        showDialog('Porta trancada! Ache a chave antes de tentar sair.', 2000);
        return true;
      }
    }

    return false;
  }

  // =========================================================
  // RENDERIZAÇÃO
  // =========================================================
  function render() {
    if (!levelState) return;

    ctx.save();
    if (shakeTimer > 0) {
      const mag = 4;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const theme = levelState.def.theme;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const ch = levelState.grid[r][c];

        if (theme === 'temple') {
          ctx.drawImage(sprites.templeFloor, x, y);
        } else if (ch === 'p') {
          ctx.drawImage(sprites.cobble, x, y);
        } else {
          ctx.drawImage((r + c) % 2 === 0 ? sprites.grass1 : sprites.grass2, x, y);
        }

        if (ch === 'F') {
          ctx.drawImage(sprites.flowers, x, y);
        }
      }
    }

    if (levelState.plate) {
      const pl = levelState.plate;
      const x = pl.col * TILE;
      const y = pl.row * TILE;
      px(ctx, x + 3, y + 3, 26, 26, '#383047');
      px(ctx, x + 6, y + 6, 20, 20, pl.pressed ? '#4db876' : '#d8a63c');
      px(ctx, x + 10, y + 10, 12, 12, pl.pressed ? '#b7f5cf' : '#fff0b3');
    }

    for (const trap of levelState.traps) {
      const x = trap.col * TILE;
      const y = trap.row * TILE;
      const phase = getTrapPhase(trap);
      px(ctx, x + 2, y + 2, 28, 28, '#2b2436');
      if (phase === 'safe') {
        px(ctx, x + 6, y + 6, 20, 20, '#3e354d');
        px(ctx, x + 12, y + 12, 8, 8, '#5b4f6e');
      } else if (phase === 'warning') {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 18);
        px(ctx, x + 4, y + 4, 24, 24, `rgba(242, 175, 58, ${0.4 + pulse * 0.45})`);
        px(ctx, x + 11, y + 11, 10, 10, '#ffe27a');
      } else {
        px(ctx, x + 3, y + 3, 26, 26, '#c94040');
        px(ctx, x + 6, y + 6, 20, 20, '#ff7657');
        const pts = [
          [7, 7], [19, 7], [13, 13], [7, 19], [19, 19],
        ];
        for (const [ox, oy] of pts) {
          px(ctx, x + ox, y + oy, 5, 5, '#fff0c4');
        }
      }
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        const ch = levelState.grid[r][c];
        if (ch === '#') {
          ctx.drawImage(theme === 'temple' ? sprites.stoneWall : sprites.hedge, x, y);
        } else if (ch === 'B') {
          ctx.drawImage(sprites.bush, x, y);
        } else if (ch === 'L') {
          ctx.drawImage(sprites.lantern, x, y);
        } else if (ch === 'T') {
          ctx.drawImage(sprites.treeTrunk, x, y);
        } else if (ch === 'G' && levelState.gate) {
          if (!levelState.gate.open) {
            px(ctx, x + 2, y + 2, 28, 28, '#281d38');
            px(ctx, x + 6, y + 0, 4, 32, '#f2c14e');
            px(ctx, x + 14, y + 0, 4, 32, '#ffe89c');
            px(ctx, x + 22, y + 0, 4, 32, '#f2c14e');
          } else {
            px(ctx, x + 4, y + 26, 24, 4, 'rgba(77, 184, 118, 0.45)');
          }
        } else if (ch === 'D') {
          ctx.drawImage(levelState.hasKey ? sprites.doorUnlocked : sprites.doorLocked, x, y);
        }
      }
    }

    for (const chest of levelState.chests) {
      ctx.drawImage(chest.opened ? sprites.chestOpen : sprites.chestClosed, chest.col * TILE, chest.row * TILE);
    }

    if (levelState.keyPos && !levelState.keyPos.collected) {
      const kx = levelState.keyPos.col * TILE;
      const ky = levelState.keyPos.row * TILE + Math.sin(elapsed * 4) * 3;
      ctx.drawImage(sprites.key, kx, ky);
    }

    if (levelState.crate) {
      ctx.drawImage(
        levelState.crate.locked ? sprites.crateLocked : sprites.crate,
        levelState.crate.x,
        levelState.crate.y
      );
    }

    const p = levelState.player;
    drawPlayer(ctx, Math.round(p.x - 2), Math.round(p.y - 2), p.dir, p.frame, levelState.hasKey);

    for (const tree of levelState.trees) {
      const cx = tree.col * TILE - 16;
      const cy = tree.row * TILE - 34;
      const behindTree =
        p.x + p.w > cx + 4 &&
        p.x < cx + 60 &&
        p.y + p.h > cy + 4 &&
        p.y < tree.row * TILE + 8;

      ctx.save();
      ctx.globalAlpha = behindTree ? 0.38 : 1;
      ctx.drawImage(sprites.treeCanopy, cx, cy);
      ctx.restore();
    }

    if (levelState.def.id === 1 && levelState.keyPos && !levelState.keyPos.collected) {
      const glint = 0.35 + 0.55 * Math.abs(Math.sin(elapsed * 3.2));
      ctx.save();
      ctx.fillStyle = `rgba(255, 232, 128, ${glint})`;
      const gx = levelState.keyPos.col * TILE + 15 + Math.cos(elapsed * 2) * 5;
      const gy = levelState.keyPos.row * TILE + 6 + Math.sin(elapsed * 3) * 4;
      ctx.fillRect(gx, gy, 3, 3);
      ctx.restore();
    }

    ctx.save();
    for (const lan of levelState.lanterns) {
      const lx = lan.col * TILE + 16;
      const ly = lan.row * TILE + 14;
      const r = 44 + Math.sin(elapsed * 4 + lan.col) * 3;
      const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, r);
      grad.addColorStop(0, 'rgba(255, 224, 125, 0.28)');
      grad.addColorStop(1, 'rgba(255, 224, 125, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (levelState.hasKey && levelState.doorPos) {
      const dx = levelState.doorPos.col * TILE + 16;
      const dy = levelState.doorPos.row * TILE + 16;
      const dr = 38 + Math.sin(elapsed * 5) * 6;
      const dgrad = ctx.createRadialGradient(dx, dy, 4, dx, dy, dr);
      dgrad.addColorStop(0, 'rgba(255, 235, 145, 0.35)');
      dgrad.addColorStop(1, 'rgba(255, 235, 145, 0)');
      ctx.fillStyle = dgrad;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    for (const pt of levelState.particles) {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3 + pt.phase);
      ctx.fillStyle = `rgba(255, 236, 150, ${pt.alpha * pulse})`;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }

    for (const b of levelState.bursts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life / b.maxLife);
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
      ctx.restore();
    }

    if (!dialogOpen && !helpOpen) {
      const pCenterCol = Math.floor((p.x + p.w / 2) / TILE);
      const pCenterRow = Math.floor((p.y + p.h / 2) / TILE);
      const nearChest = levelState.chests.find(
        (ch) => !ch.opened && Math.abs(ch.col - pCenterCol) + Math.abs(ch.row - pCenterRow) <= 1
      );
      if (nearChest) {
        drawFloatingHint(nearChest.col * TILE + 16, nearChest.row * TILE - 4, 'Abrir');
      }

      if (levelState.doorPos) {
        const distDoor =
          Math.abs(levelState.doorPos.col - pCenterCol) + Math.abs(levelState.doorPos.row - pCenterRow);
        if (levelState.hasKey && distDoor <= 3) {
          drawFloatingHint(levelState.doorPos.col * TILE + 16, levelState.doorPos.row * TILE + 26, 'Saída!');
        }
      }
    }

    ctx.restore();
  }

  function drawFloatingHint(cx, y, label) {
    ctx.save();
    ctx.font = 'bold 11px "Courier New", monospace';
    const w = ctx.measureText(label).width + 12;
    const x = Math.round(cx - w / 2);
    const py = Math.round(y + Math.sin(elapsed * 5) * 2);
    ctx.fillStyle = 'rgba(20, 14, 28, 0.88)';
    ctx.fillRect(x, py - 14, w, 16);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, py - 14, w, 16);
    ctx.fillStyle = '#ffe57f';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, py - 3);
    ctx.restore();
  }

  function loop(ts) {
    if (!running) return;
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // =========================================================
  // MINI-CENA ANIMADA DA TELA INICIAL
  // =========================================================
  function startPreviewAnimation() {
    const pctx = previewCanvas.getContext('2d');
    pctx.imageSmoothingEnabled = false;
    let t = 0;
    function drawPreview() {
      if (!startScreen.classList.contains('active')) return;
      t += 0.03;
      pctx.clearRect(0, 0, 160, 96);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          pctx.drawImage(r === 1 ? sprites.cobble : sprites.grass1, c * 32, r * 32);
        }
      }
      pctx.drawImage(sprites.lantern, 16, 4);
      pctx.drawImage(sprites.doorUnlocked, 64, 0);
      pctx.drawImage(sprites.lantern, 112, 4);
      pctx.drawImage(sprites.key, 118, 42 + Math.sin(t * 2.5) * 3);
      const pxPos = 64 + Math.sin(t) * 16;
      drawPlayer(pctx, Math.round(pxPos), 46, Math.cos(t) >= 0 ? 'right' : 'left', Math.floor(t * 4) % 2, false);
      requestAnimationFrame(drawPreview);
    }
    requestAnimationFrame(drawPreview);
  }

  // =========================================================
  // AJUDA RÁPIDA E CONTROLES DE TECLADO / TOUCH
  // =========================================================
  function toggleHelp(forceState) {
    helpOpen = typeof forceState === 'boolean' ? forceState : !helpOpen;
    helpOverlay.classList.toggle('hidden', !helpOpen);
    keys.up = keys.down = keys.left = keys.right = false;
  }

  btnHelp.addEventListener('click', () => toggleHelp());
  btnCloseHelp.addEventListener('click', () => toggleHelp(false));

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (!lightbox.classList.contains('hidden')) {
        closeLightbox();
        return;
      }
      if (helpOpen) {
        toggleHelp(false);
        return;
      }
    }

    if (!running) return;

    if (k === 'h') {
      e.preventDefault();
      toggleHelp();
      return;
    }

    if (helpOpen) return;

    if (k === 'arrowup' || k === 'w') {
      keys.up = true;
      e.preventDefault();
    } else if (k === 'arrowdown' || k === 's') {
      keys.down = true;
      e.preventDefault();
    } else if (k === 'arrowleft' || k === 'a') {
      keys.left = true;
      e.preventDefault();
    } else if (k === 'arrowright' || k === 'd') {
      keys.right = true;
      e.preventDefault();
    } else if (k === ' ' || k === 'e' || k === 'enter') {
      e.preventDefault();
      interact();
    } else if (k === 'r') {
      resetPhase3Crate();
    }
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowup' || k === 'w') keys.up = false;
    else if (k === 'arrowdown' || k === 's') keys.down = false;
    else if (k === 'arrowleft' || k === 'a') keys.left = false;
    else if (k === 'arrowright' || k === 'd') keys.right = false;
  });

  window.addEventListener('blur', () => {
    keys.up = keys.down = keys.left = keys.right = false;
  });

  const dirButtons = dpad.querySelectorAll('.dpad-btn');

  function clearDpad() {
    keys.up = keys.down = keys.left = keys.right = false;
    dirButtons.forEach((b) => b.classList.remove('active'));
  }

  function updateDpadFromPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    const btn = el && el.closest ? el.closest('.dpad-btn') : null;
    clearDpad();
    if (btn) {
      const dir = btn.dataset.dir;
      keys[dir] = true;
      btn.classList.add('active');
    }
  }

  dpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.ensureCtx();
    if (sfx.enabled && !sfx.musicPlaying && running) sfx.startMusic();
    if (dpad.setPointerCapture) {
      try { dpad.setPointerCapture(e.pointerId); } catch (_) {}
    }
    updateDpadFromPoint(e.clientX, e.clientY);
  });

  dpad.addEventListener('pointermove', (e) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    updateDpadFromPoint(e.clientX, e.clientY);
  });

  dpad.addEventListener('pointerup', clearDpad);
  dpad.addEventListener('pointercancel', clearDpad);
  dpad.addEventListener('lostpointercapture', clearDpad);

  // Evita rolagem/zoom acidental em navegadores internos (WhatsApp/Instagram no iOS e Android)
  touchControls.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  gameCanvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  btnTouchAction.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    sfx.ensureCtx();
    interact();
  });

  btnTouchToggle.addEventListener('click', () => {
    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 819;
    if (isTouchDevice) {
      document.body.classList.toggle('hide-touch');
    } else {
      document.body.classList.toggle('force-touch');
    }
  });

  // Desbloqueio de áudio no iOS Safari / Android ao primeiro toque e ao voltar para a aba
  ['touchstart', 'touchend'].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (sfx.enabled) sfx.ensureCtx();
      },
      { passive: true }
    );
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      clearDpad();
    } else if (sfx.enabled && sfx.ctx && sfx.ctx.state === 'suspended') {
      sfx.ctx.resume().catch(() => {});
    }
  });

  btnTouchReset.addEventListener('click', resetPhase3Crate);
  btnResetLevel.addEventListener('click', resetPhase3Crate);
  dialogBox.addEventListener('click', closeDialog);

  btnSound.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    btnSound.textContent = sfx.enabled ? '🔊' : '🔇';
    if (sfx.enabled) {
      sfx.ensureCtx();
      sfx.startMusic();
    } else {
      sfx.stopMusic();
    }
  });

  // =========================================================
  // TELA INICIAL, MODAL FINAL, LIGHTBOX, BOTÃO FUJÃO E CONFETES
  // =========================================================
  function startGame() {
    sfx.ensureCtx();
    sfx.startMusic();
    toggleHelp(false);
    startScreen.classList.remove('active');
    celebrationScreen.classList.add('hidden');
    celebrationScreen.classList.remove('active');
    finalModal.classList.add('hidden');
    gameScreen.classList.add('active');

    resetDeclineButtonPosition();
    loadLevel(0);
    running = true;
    lastTime = 0;
    requestAnimationFrame(loop);
  }

  btnPlay.addEventListener('click', startGame);

  function showFinalModal() {
    keys.up = keys.down = keys.left = keys.right = false;
    resetDeclineButtonPosition();
    finalModal.classList.remove('hidden');
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCaption.textContent = caption;
    lightbox.classList.remove('hidden');
  }

  function closeLightbox() {
    lightbox.classList.add('hidden');
    lightboxImg.src = '';
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      openLightbox(item.dataset.src, item.dataset.caption);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item.dataset.src, item.dataset.caption);
      }
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  function resetDeclineButtonPosition() {
    btnDecline.classList.remove('fleeing');
    btnDecline.style.left = '';
    btnDecline.style.top = '';
    if (btnDecline.parentElement !== finalActions) {
      finalActions.appendChild(btnDecline);
    }
  }

  function fleeDeclineButton(e) {
    if (e) e.preventDefault();
    sfx.playDodge();

    const rect = btnDecline.getBoundingClientRect();
    const bw = rect.width || 220;
    const bh = rect.height || 46;
    const pad = 16;
    const maxX = Math.max(pad, window.innerWidth - bw - pad);
    const maxY = Math.max(pad, window.innerHeight - bh - pad);

    let nextX = pad + Math.random() * (maxX - pad);
    let nextY = pad + Math.random() * (maxY - pad);

    for (let attempt = 0; attempt < 8; attempt++) {
      const dist = Math.hypot(nextX - rect.left, nextY - rect.top);
      if (dist > 95) break;
      nextX = pad + Math.random() * (maxX - pad);
      nextY = pad + Math.random() * (maxY - pad);
    }

    if (btnDecline.parentElement !== document.body) {
      document.body.appendChild(btnDecline);
    }
    btnDecline.classList.add('fleeing');
    btnDecline.style.left = `${Math.round(nextX)}px`;
    btnDecline.style.top = `${Math.round(nextY)}px`;
  }

  btnDecline.addEventListener('mouseenter', fleeDeclineButton);
  btnDecline.addEventListener('touchstart', fleeDeclineButton, { passive: false });
  btnDecline.addEventListener('click', fleeDeclineButton);

  let confettiRunning = false;
  let confettiPieces = [];

  function startConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    const colors = ['#f2c14e', '#4db876', '#ff8fb1', '#8be0ff', '#fff3c4', '#ff9f43'];
    confettiPieces = Array.from({ length: 130 }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * -confettiCanvas.height,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      vy: 95 + Math.random() * 140,
      vx: (Math.random() - 0.5) * 70,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    confettiRunning = true;
    const cctx = confettiCanvas.getContext('2d');
    let prev = performance.now();

    function frame(now) {
      if (!confettiRunning) return;
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      for (const p of confettiPieces) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > confettiCanvas.height + 16) {
          p.y = -12;
          p.x = Math.random() * confettiCanvas.width;
        }
        cctx.save();
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        cctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  btnAccept.addEventListener('click', () => {
    sfx.playCelebrate();
    finalModal.classList.add('hidden');
    resetDeclineButtonPosition();
    gameScreen.classList.remove('active');
    celebrationScreen.classList.remove('hidden');
    celebrationScreen.classList.add('active');
    startConfetti();
  });

  btnReplay.addEventListener('click', () => {
    confettiRunning = false;
    startGame();
  });

  window.addEventListener('resize', () => {
    if (confettiRunning) {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    }
    if (btnDecline.classList.contains('fleeing')) {
      fleeDeclineButton();
    }
  });

  startPreviewAnimation();
})();
