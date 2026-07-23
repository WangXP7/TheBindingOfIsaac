/* =========================================================================
 *  以撒的回响 (Isaac's Echo)
 *  A top-down roguelike dungeon crawl inspired by The Binding of Isaac.
 *  All art is drawn in code (dark cartoon / doodle style).
 *  Engine: Phaser 3.90.0 (loaded locally).
 * ========================================================================= */
'use strict';

/* ----------------------------- Config ----------------------------------- */
const GAME_W = 960;
const GAME_H = 600;
const WALL_T = 46;                 // wall thickness around the room
const ROOM_L = WALL_T;
const ROOM_T = 56;                 // a little headroom for the HUD
const ROOM_R = GAME_W - WALL_T;
const ROOM_B = GAME_H - 40;
const ROOM_CX = (ROOM_L + ROOM_R) / 2;
const ROOM_CY = (ROOM_T + ROOM_B) / 2;
const DOOR_W = 92;                 // door opening width
const MAX_FLOOR = 3;

const PAL = {
  floor:   0x2a2230,
  floor2:  0x251d2b,
  grime:   0x1d1622,
  wall:    0x140f1a,
  wallTop: 0x241a2e,
  brick:   0x0c0810,
  outline: 0x070409,
  door:    0x6b4a2b,
  doorDk:  0x4a3119,
  accent:  0x4a3b52,
  tear:    0x8fd3ef,
  ebullet: 0x9b59b6,
};

/* --------------------------- Run state ---------------------------------- */
const RUN = {
  floor: 1,
  kills: 0,
  items: 0,
  startTime: 0,
  dead: false,
  won: false,
};

function resetRun() {
  RUN.floor = 1;
  RUN.kills = 0;
  RUN.items = 0;
  RUN.startTime = performance.now();
  RUN.dead = false;
  RUN.won = false;
}

/* --------------------------- Texture builder ---------------------------- */
function tex(scene, key, w, h, drawFn) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  drawFn(g, w, h);
  g.generateTexture(key, w, h);
  g.destroy();
}

function buildAllTextures(scene) {
  // --- Player: crying boy (Isaac) -------------------------------------
  tex(scene, 'player', 40, 42, (g) => {
    // body / head
    g.fillStyle(0xf3c9a2, 1); g.fillCircle(20, 22, 14);
    g.fillStyle(0xe9b98e, 1); g.fillEllipse(20, 30, 22, 12); // chin shade
    g.lineStyle(3, PAL.outline, 1); g.strokeCircle(20, 22, 14);
    // eyes
    g.fillStyle(0x000000, 1); g.fillCircle(15, 19, 2.3); g.fillCircle(25, 19, 2.3);
    // crying tears
    g.fillStyle(0x69c0e0, 1);
    g.fillCircle(14, 25, 2.2); g.fillTriangle(12, 27, 16, 27, 14, 33);
    g.fillStyle(0xffffff, 0.6); g.fillCircle(13.3, 24.3, 0.9);
    // mouth (worried)
    g.lineStyle(2, PAL.outline, 1); g.beginPath(); g.moveTo(16, 29); g.lineTo(24, 29); g.strokePath();
  });

  // --- Player overlays (appearance changes) --------------------------
  const ov = (key, drawFn) => tex(scene, key, 40, 42, drawFn);
  ov('ov_dmg',  (g) => { // red horns
    g.fillStyle(0xe23b3b, 1); g.lineStyle(2, PAL.outline, 1);
    g.fillTriangle(8, 10, 14, 10, 9, 1); g.strokeTriangle(8, 10, 14, 10, 9, 1);
    g.fillTriangle(32, 10, 26, 10, 31, 1); g.strokeTriangle(32, 10, 26, 10, 31, 1);
  });
  ov('ov_spd',  (g) => { // blue boots
    g.fillStyle(0x4b8de2, 1); g.lineStyle(2, PAL.outline, 1);
    g.fillRoundedRect(10, 34, 8, 7, 2); g.strokeRoundedRect(10, 34, 8, 7, 2);
    g.fillRoundedRect(22, 34, 8, 7, 2); g.strokeRoundedRect(22, 34, 8, 7, 2);
  });
  ov('ov_fire', (g) => { // yellow crown
    g.fillStyle(0xecc94b, 1); g.lineStyle(2, PAL.outline, 1);
    g.beginPath(); g.moveTo(11, 8); g.lineTo(13, 2); g.lineTo(16, 8); g.lineTo(20, 2);
    g.lineTo(24, 8); g.lineTo(27, 2); g.lineTo(29, 8); g.closePath();
    g.fillPath(); g.strokePath();
  });
  ov('ov_range',(g) => { // green goggles
    g.lineStyle(3, 0x3fae6b, 1);
    g.strokeCircle(15, 19, 4.5); g.strokeCircle(25, 19, 4.5);
    g.lineBetween(19.5, 19, 20.5, 19);
  });
  ov('ov_hp',   (g) => { // pink halo
    g.lineStyle(3, 0xe24b9b, 0.9); g.strokeCircle(20, 16, 17);
  });
  ov('ov_multi',(g) => { // third eye
    g.fillStyle(0xffffff, 1); g.lineStyle(2, PAL.outline, 1);
    g.fillCircle(20, 10, 3.2); g.strokeCircle(20, 10, 3.2);
    g.fillStyle(0x000000, 1); g.fillCircle(20, 10, 1.4);
  });

  // --- Player tear ----------------------------------------------------
  tex(scene, 'tear', 14, 14, (g) => {
    g.fillStyle(PAL.tear, 1); g.fillCircle(7, 7, 5);
    g.lineStyle(1.5, PAL.outline, 1); g.strokeCircle(7, 7, 5);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(5, 5, 1.6);
  });

  // --- Enemy bullets --------------------------------------------------
  tex(scene, 'ebullet', 16, 16, (g) => {
    g.fillStyle(PAL.ebullet, 1); g.fillCircle(8, 8, 6);
    g.lineStyle(1.5, PAL.outline, 1); g.strokeCircle(8, 8, 6);
    g.fillStyle(0xd8a8ee, 0.9); g.fillCircle(6, 6, 1.8);
  });

  // --- Fly ------------------------------------------------------------
  tex(scene, 'fly', 30, 26, (g) => {
    g.fillStyle(0xb0a0c0, 1);
    g.fillEllipse(8, 12, 12, 9); g.fillEllipse(22, 12, 12, 9); // wings
    g.fillStyle(0x46304a, 1); g.fillCircle(15, 13, 7);         // body
    g.lineStyle(2, PAL.outline, 1); g.strokeCircle(15, 13, 7);
    g.fillStyle(0xff4444, 1); g.fillCircle(12.5, 11, 1.8); g.fillCircle(17.5, 11, 1.8);
  });

  // --- Charger --------------------------------------------------------
  tex(scene, 'charger', 36, 34, (g) => {
    g.fillStyle(0xc64b33, 1); g.fillRoundedRect(6, 8, 24, 22, 9);
    g.lineStyle(3, PAL.outline, 1); g.strokeRoundedRect(6, 8, 24, 22, 9);
    // angry eyes
    g.fillStyle(0xffe08a, 1); g.fillCircle(14, 17, 3.2); g.fillCircle(23, 17, 3.2);
    g.fillStyle(0x000000, 1); g.fillCircle(14, 17, 1.5); g.fillCircle(23, 17, 1.5);
    // brows
    g.lineStyle(2, PAL.outline, 1);
    g.lineBetween(10, 12, 17, 15); g.lineBetween(27, 12, 20, 15);
    // feet
    g.fillStyle(0x8a2f20, 1); g.fillRect(10, 29, 5, 4); g.fillRect(21, 29, 5, 4);
  });

  // --- Shooter --------------------------------------------------------
  tex(scene, 'shooter', 34, 34, (g) => {
    g.fillStyle(0x7e4fb0, 1); g.fillCircle(17, 16, 13);
    g.lineStyle(3, PAL.outline, 1); g.strokeCircle(17, 16, 13);
    g.fillStyle(0xffffff, 1); g.fillCircle(17, 12, 5);          // big eye
    g.fillStyle(0x000000, 1); g.fillCircle(17, 12, 2.4);
    g.fillStyle(0x3a1f55, 1); g.fillEllipse(17, 25, 16, 9);     // mouth
    g.fillStyle(0xffffff, 0.8); g.fillRect(11, 24, 3, 3); g.fillRect(20, 24, 3, 3); // teeth
  });

  // --- Boss -----------------------------------------------------------
  tex(scene, 'boss', 110, 104, (g) => {
    g.fillStyle(0x8e2b2b, 1); g.fillCircle(55, 56, 42);
    g.lineStyle(4, PAL.outline, 1); g.strokeCircle(55, 56, 42);
    // crown of spikes
    g.fillStyle(0x5e1818, 1);
    for (let i = -2; i <= 2; i++) {
      const x = 55 + i * 16;
      g.fillTriangle(x - 7, 20, x + 7, 20, x, 4);
    }
    // eyes
    g.fillStyle(0xffd84a, 1);
    g.fillCircle(40, 50, 9); g.fillCircle(70, 50, 9);
    g.fillStyle(0x000000, 1); g.fillCircle(40, 50, 4); g.fillCircle(70, 50, 4);
    g.fillStyle(0xffd84a, 1); g.fillCircle(55, 70, 6); g.fillStyle(0x000000, 1); g.fillCircle(55, 70, 2.6);
    // maw
    g.fillStyle(0x2a0d0d, 1); g.fillEllipse(55, 84, 40, 18);
    g.fillStyle(0xffffff, 0.9);
    g.fillTriangle(40, 80, 46, 80, 43, 88); g.fillTriangle(52, 80, 58, 80, 55, 88); g.fillTriangle(64, 80, 70, 80, 67, 88);
  });

  // --- Item pickups ---------------------------------------------------
  const itemDraw = {
    dmg:   (g) => { g.fillStyle(0xe23b3b, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.fillStyle(0xffffff, 1); for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; g.fillTriangle(17 + Math.cos(an) * 12, 17 + Math.sin(an) * 12, 17 + Math.cos(an + 0.3) * 8, 17 + Math.sin(an + 0.3) * 8, 17 + Math.cos(an - 0.3) * 8, 17 + Math.sin(an - 0.3) * 8); } },
    spd:   (g) => { g.fillStyle(0x4b8de2, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.fillStyle(0xffffff, 1); g.fillTriangle(10, 22, 10, 12, 24, 17); g.fillRect(8, 19, 8, 4); },
    fire:  (g) => { g.fillStyle(0xecc94b, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.fillStyle(0xffffff, 1); g.fillTriangle(17, 7, 20, 15, 14, 15); g.fillTriangle(17, 27, 20, 19, 14, 19); g.fillTriangle(7, 17, 15, 14, 15, 20); g.fillTriangle(27, 17, 19, 14, 19, 20); },
    range: (g) => { g.fillStyle(0x4bbe8b, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.lineStyle(2, 0xffffff, 1); g.strokeCircle(17, 17, 5); g.strokeCircle(17, 17, 9); },
    hp:    (g) => { g.fillStyle(0xe24b9b, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.fillStyle(0xffffff, 1); g.fillCircle(13, 15, 4); g.fillCircle(21, 15, 4); g.fillTriangle(8, 17, 26, 17, 17, 28); },
    multi: (g) => { g.fillStyle(0xe29b4b, 1); g.fillCircle(17, 17, 13); g.lineStyle(2, PAL.outline, 1); g.strokeCircle(17, 17, 13);
                   g.fillStyle(0xffffff, 1); g.fillCircle(11, 17, 3.2); g.fillCircle(17, 13, 3.2); g.fillCircle(23, 17, 3.2); },
  };
  for (const k in itemDraw) tex(scene, 'item_' + k, 34, 34, itemDraw[k]);

  // --- Trapdoor (descend) --------------------------------------------
  tex(scene, 'trapdoor', 56, 56, (g) => {
    g.fillStyle(0x140f1a, 1); g.fillEllipse(28, 28, 50, 50);
    g.lineStyle(4, 0x3a2a44, 1); g.strokeEllipse(28, 28, 50, 50);
    g.fillStyle(0x05030a, 1); g.fillEllipse(28, 28, 40, 40);
    g.lineStyle(2, 0x6b4a8b, 1); g.lineBetween(28, 10, 28, 46); g.lineBetween(12, 28, 44, 28);
  });

  // --- Closed door ----------------------------------------------------
  tex(scene, 'door', DOOR_W, WALL_T + 8, (g, w, h) => {
    g.fillStyle(PAL.door, 1); g.fillRect(4, 4, w - 8, h - 8);
    g.lineStyle(3, PAL.outline, 1); g.strokeRect(4, 4, w - 8, h - 8);
    g.lineStyle(2, PAL.doorDk, 1);
    g.strokeRect(10, 10, w / 2 - 14, h - 20);
    g.strokeRect(w / 2 + 4, 10, w / 2 - 14, h - 20);
    g.fillStyle(0x2a1c0e, 1); g.fillCircle(w / 2 - 6, h / 2, 2.5); g.fillCircle(w / 2 + 6, h / 2, 2.5);
  });
}

/* --------------------------- HUD helpers -------------------------------- */
function drawHeart(g, cx, cy, s, state) {
  const r = s * 0.5;
  const topY = cy - r * 0.35;
  const botY = cy + r;
  if (state === 'empty') g.fillStyle(0x3a2a33, 1);
  else g.fillStyle(0xe23b3b, 1);
  g.fillCircle(cx - r * 0.5, topY, r * 0.55);
  g.fillCircle(cx + r * 0.5, topY, r * 0.55);
  g.fillTriangle(cx - r, topY + r * 0.2, cx + r, topY + r * 0.2, cx, botY);
  if (state === 'half') {
    g.fillStyle(0x3a2a33, 1);
    g.fillCircle(cx + r * 0.5, topY, r * 0.55);
    g.fillTriangle(cx, topY + r * 0.2, cx + r, topY + r * 0.2, cx + r * 0.5, botY);
  }
  g.lineStyle(2, 0x1a0e12, 1);
  g.strokeCircle(cx - r * 0.5, topY, r * 0.55);
  g.strokeCircle(cx + r * 0.5, topY, r * 0.55);
  g.strokeTriangle(cx - r, topY + r * 0.2, cx + r, topY + r * 0.2, cx, botY);
}

/* ============================ Boot Scene ================================ */
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    buildAllTextures(this);
    const ld = document.getElementById('loading'); if (ld) ld.style.display = 'none';
    this.scene.start('Menu');
  }
}

/* ============================ Menu Scene ================================ */
class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.cameras.main.setBackgroundColor('#0b0910');
    const g = this.add.graphics();
    // backdrop doodles
    g.fillStyle(0x140f1a, 1); g.fillRect(0, 0, GAME_W, GAME_H);
    for (let i = 0; i < 40; i++) {
      g.fillStyle(0x1d1622, 1);
      g.fillCircle(Math.random() * GAME_W, Math.random() * GAME_H, 20 + Math.random() * 60);
    }
    g.fillStyle(0x0c0810, 1); g.fillRect(0, 0, GAME_W, 8); g.fillRect(0, GAME_H - 8, GAME_W, 8);

    this.add.text(GAME_W / 2, 150, '以撒的回响', {
      fontFamily: 'Trebuchet MS', fontSize: '64px', color: '#f3c9a2',
      stroke: '#070409', strokeThickness: 8,
    }).setOrigin(0.5);
    this.add.text(GAME_W / 2, 212, "ISAAC'S ECHO", {
      fontFamily: 'Trebuchet MS', fontSize: '22px', color: '#b9a7cf', letterSpacing: 6,
    }).setOrigin(0.5);

    this.add.text(GAME_W / 2, 300,
      'WASD 移动   ·   方向键 / 空格 射击\n清光房间后门会打开 · 击败 Boss 下楼\n手机：左摇杆移动，右摇杆瞄准射击',
      { fontFamily: 'Trebuchet MS', fontSize: '18px', color: '#d8c8ea', align: 'center', lineSpacing: 8 }
    ).setOrigin(0.5);

    const start = this.add.text(GAME_W / 2, 430, '▶  开始游戏  (空格 / 点击)', {
      fontFamily: 'Trebuchet MS', fontSize: '26px', color: '#0b0910',
      backgroundColor: '#ecc94b', padding: { x: 18, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    this.tweens.add({ targets: start, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const begin = () => { initAudio(); resetRun(); this.scene.start('Game'); };
    start.on('pointerdown', begin);
    this.input.keyboard.on('keydown-SPACE', begin);
    this.input.keyboard.on('keydown-ENTER', begin);
  }
}

/* ============================ Game Scene ================================ */
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.cameras.main.setBackgroundColor('#0b0910');
    this.isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 ||
                   (new URLSearchParams(location.search).get('touch') === '1');

    // layers
    this.roomGfx = this.add.graphics().setDepth(0);
    this.fxGfx = this.add.graphics().setDepth(50);
    this.doorImgs = [];

    // input
    this.wasd = this.input.keyboard.addKeys({ up: 'W', left: 'A', down: 'S', right: 'D' });
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyMute = this.input.keyboard.addKey('M');

    // entity arrays
    this.enemies = [];
    this.tears = [];
    this.ebullets = [];
    this.pickups = [];
    this.puffs = [];

    // player
    this.player = {
      x: ROOM_CX, y: ROOM_CY, r: 14,
      hp: 6, maxHp: 6,
      damage: 1.0, fireDelay: 330, moveSpeed: 175, range: 320, shotSpeed: 540,
      tears: 1,
      iframes: 0, lastShot: 0,
      aimX: 0, aimY: -1, lastAimX: 0, lastAimY: -1,
      sprite: this.add.sprite(ROOM_CX, ROOM_CY, 'player').setDepth(10),
      overlays: {},
      owned: new Set(),
    };

    // HUD
    this.hud = this.add.graphics().setDepth(1000).setScrollFactor(0);
    this.floorText = this.add.text(GAME_W / 2, 16, '', {
      fontFamily: 'Trebuchet MS', fontSize: '20px', color: '#f3c9a2', stroke: '#070409', strokeThickness: 4,
    }).setOrigin(0.5, 0).setDepth(1001);
    this.statText = this.add.text(GAME_W - 12, 14, '', {
      fontFamily: 'Trebuchet MS', fontSize: '15px', color: '#c9b8df', align: 'right',
    }).setOrigin(1, 0).setDepth(1001);
    this.bossBarBg = this.add.graphics().setDepth(1001);
    this.bossBar = this.add.graphics().setDepth(1002);
    this.bossName = this.add.text(GAME_W / 2, 44, '', {
      fontFamily: 'Trebuchet MS', fontSize: '16px', color: '#ff9a9a',
    }).setOrigin(0.5, 0).setDepth(1002);

    // floor banner
    this.banner = this.add.text(GAME_W / 2, GAME_H / 2 - 40, '', {
      fontFamily: 'Trebuchet MS', fontSize: '44px', color: '#f3c9a2', stroke: '#070409', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(1200).setAlpha(0);

    // joysticks (touch)
    this.joyGfx = this.add.graphics().setDepth(900);
    this.joy = {
      left:  { id: -1, bx: 96, by: GAME_H - 96, dx: 0, dy: 0 },
      right: { id: -1, bx: GAME_W - 96, by: GAME_H - 96, dx: 0, dy: 0 },
    };
    if (this.isTouch) this.setupJoysticks();

    // build first floor
    this.trapdoorSprite = null;
    this.trapdoorPos = null;
    this.startFloor(RUN.floor);

    this.keyMute.on('down', () => { SFX_MUTE = !SFX_MUTE; });
  }

  /* ----------------------- Floor / dungeon ----------------------- */
  startFloor(n) {
    this.floor = n;
    RUN.floor = n;
    this.trapdoorSprite = null;
    this.trapdoorPos = null;
    this.floorData = generateFloor(n);
    // clear entities
    this.clearEntities();
    this.inBossRoom = false;
    this.bossRef = null;

    // place player in start room
    this.enterRoom(this.floorData.startKey, null);

    // banner
    this.banner.setText('第 ' + n + ' 层').setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.banner, alpha: 0, scale: 1.4, duration: 1400, delay: 500, ease: 'Quad.out' });

    this.floorText.setText('第 ' + n + ' 层');
  }

  clearEntities() {
    this.enemies.forEach(e => e.sprite.destroy());
    this.tears.forEach(t => t.sprite.destroy());
    this.ebullets.forEach(b => b.sprite.destroy());
    this.pickups.forEach(p => p.sprite.destroy());
    this.puffs.forEach(p => p.circle && p.circle.destroy());
    this.enemies = []; this.tears = []; this.ebullets = []; this.pickups = []; this.puffs = [];
    if (this.bossRef) { /* will be recreated */ }
  }

  key(x, y) { return x + ',' + y; }

  enterRoom(key, fromDir) {
    this.currentKey = key;
    const room = this.floorData.rooms.get(key);
    this.currentRoom = room;
    room.visited = true;

    // clear leftover entities from previous room
    this.clearEntities();

    // center player; if came through a door, place at opposite door
    const p = this.player;
    if (fromDir) {
      if (fromDir === 'W') { p.x = ROOM_R - p.r - 8; p.y = ROOM_CY; }
      else if (fromDir === 'E') { p.x = ROOM_L + p.r + 8; p.y = ROOM_CY; }
      else if (fromDir === 'N') { p.x = ROOM_CX; p.y = ROOM_B - p.r - 8; }
      else if (fromDir === 'S') { p.x = ROOM_CX; p.y = ROOM_T + p.r + 8; }
    } else {
      p.x = ROOM_CX; p.y = ROOM_B - 60;
    }
    p.sprite.setPosition(p.x, p.y); p.sprite.setAlpha(1);

    this.redrawRoom();

    // recreate uncollected pickups / trapdoor
    room.items.forEach((it, i) => {
      if (!it.collected) this.spawnPickup(it.type, it.x, it.y);
    });
    if (room.trapdoor && !room.trapdoor.collected) this.spawnTrapdoor(room.trapdoor.x, room.trapdoor.y);

    // spawn enemies if not cleared
    this.inBossRoom = (room.type === 'boss');
    if (!room.cleared) {
      if (room.type === 'boss') this.spawnBoss();
      else this.spawnEnemies(room);
    } else {
      this.inBossRoom = false;
      this.bossBar.clear(); this.bossBarBg.clear(); this.bossName.setText('');
    }
  }

  redrawRoom() {
    const g = this.roomGfx;
    g.clear();
    this.doorImgs.forEach(d => d.destroy());
    this.doorImgs = [];
    const room = this.currentRoom;
    // wall fill
    g.fillStyle(PAL.wall, 1); g.fillRect(0, 0, GAME_W, GAME_H);
    // floor
    g.fillStyle(PAL.floor, 1); g.fillRect(ROOM_L, ROOM_T, ROOM_R - ROOM_L, ROOM_B - ROOM_T);
    // subtle checker / grime
    g.fillStyle(PAL.floor2, 1);
    for (let yy = ROOM_T; yy < ROOM_B; yy += 46)
      for (let xx = ROOM_L; xx < ROOM_R; xx += 46)
        if (((xx + yy) / 46) % 2 < 1) g.fillRect(xx, yy, 46, 46);
    g.fillStyle(PAL.grime, 0.6);
    for (let i = 0; i < 26; i++)
      g.fillCircle(ROOM_L + Math.random() * (ROOM_R - ROOM_L), ROOM_T + Math.random() * (ROOM_B - ROOM_T), 2 + Math.random() * 4);
    // wall top highlight
    g.fillStyle(PAL.wallTop, 1);
    g.fillRect(0, 0, GAME_W, ROOM_T); g.fillRect(0, ROOM_B, GAME_W, GAME_H - ROOM_B);
    g.fillRect(0, 0, ROOM_L, GAME_H); g.fillRect(ROOM_R, 0, GAME_W - ROOM_R, GAME_H);
    // brick lines on walls
    g.lineStyle(1, PAL.brick, 0.7);
    for (let x = 0; x < GAME_W; x += 40) { g.lineBetween(x, 0, x, ROOM_T); g.lineBetween(x, ROOM_B, x, GAME_H); }
    for (let y = 0; y < ROOM_T; y += 22) g.lineBetween(0, y, GAME_W, y);
    for (let y = ROOM_B; y < GAME_H; y += 22) g.lineBetween(0, y, GAME_W, y);
    g.lineStyle(2, PAL.outline, 1); g.strokeRect(ROOM_L, ROOM_T, ROOM_R - ROOM_L, ROOM_B - ROOM_T);

    // doors
    const dirs = ['N', 'S', 'E', 'W'];
    dirs.forEach(d => {
      const present = room.doors[d];
      const open = room.cleared;
      if (!present) return;
      if (d === 'N') this.drawDoor(g, ROOM_CX, ROOM_T, 'H', open);
      if (d === 'S') this.drawDoor(g, ROOM_CX, ROOM_B, 'H', open);
      if (d === 'W') this.drawDoor(g, ROOM_L, ROOM_CY, 'V', open);
      if (d === 'E') this.drawDoor(g, ROOM_R, ROOM_CY, 'V', open);
    });
  }

  drawDoor(g, cx, cy, orient, open) {
    if (orient === 'H') {
      const x0 = cx - DOOR_W / 2, y0 = cy - (WALL_T + 8) / 2;
      if (open) {
        g.fillStyle(PAL.floor, 1); g.fillRect(x0, cy - WALL_T / 2, DOOR_W, WALL_T);
        g.lineStyle(3, 0x3a2a44, 1); g.strokeRect(x0, cy - WALL_T / 2, DOOR_W, WALL_T);
      } else {
        g.fillStyle(PAL.wall, 1); g.fillRect(x0, cy - WALL_T / 2, DOOR_W, WALL_T);
        this.doorImgs.push(this.add.image(cx, cy, 'door').setDepth(1));
      }
    } else {
      const y0 = cy - DOOR_W / 2, x0 = cx - (WALL_T + 8) / 2;
      if (open) {
        g.fillStyle(PAL.floor, 1); g.fillRect(cx - WALL_T / 2, y0, WALL_T, DOOR_W);
        g.lineStyle(3, 0x3a2a44, 1); g.strokeRect(cx - WALL_T / 2, y0, WALL_T, DOOR_W);
      } else {
        g.fillStyle(PAL.wall, 1); g.fillRect(cx - WALL_T / 2, y0, WALL_T, DOOR_W);
        const d = this.add.image(cx, cy, 'door').setDepth(1);
        d.setRotation(Math.PI / 2);
        this.doorImgs.push(d);
      }
    }
  }

  /* ----------------------- Spawning ------------------------------ */
  spawnEnemies(room) {
    const plan = room.enemyPlan || [];
    plan.forEach(type => {
      let x, y, tries = 0;
      do {
        x = ROOM_L + 50 + Math.random() * (ROOM_R - ROOM_L - 100);
        y = ROOM_T + 50 + Math.random() * (ROOM_B - ROOM_T - 100);
        tries++;
      } while (Math.hypot(x - this.player.x, y - this.player.y) < 150 && tries < 20);
      this.makeEnemy(type, x, y);
    });
  }

  makeEnemy(type, x, y) {
    const f = this.floor;
    let e = { type, x, y, t: 0, state: 'idle', timer: 0, vx: 0, vy: 0 };
    if (type === 'fly') { e.r = 11; e.hp = 3 + f; e.speed = 95 + f * 8; e.touch = 1; e.sprite = this.add.sprite(x, y, 'fly').setDepth(8); }
    else if (type === 'charger') { e.r = 15; e.hp = 6 + f * 2; e.speed = 60; e.dashSpeed = 360 + f * 20; e.touch = 1; e.sprite = this.add.sprite(x, y, 'charger').setDepth(8); }
    else if (type === 'shooter') { e.r = 14; e.hp = 5 + f * 2; e.speed = 70; e.touch = 1; e.shootCd = 1200; e.sprite = this.add.sprite(x, y, 'shooter').setDepth(8); }
    this.enemies.push(e);
    return e;
  }

  spawnBoss() {
    const f = this.floor;
    const e = {
      type: 'boss', x: ROOM_CX, y: ROOM_T + 90, r: 40,
      hp: 30 + (f - 1) * 18, maxHp: 30 + (f - 1) * 18,
      speed: 55, touch: 1, vx: 0, vy: 0, t: 0, state: 'idle', timer: 1200, atkIndex: 0,
      sprite: this.add.sprite(ROOM_CX, ROOM_T + 90, 'boss').setDepth(9),
    };
    this.enemies.push(e);
    this.bossRef = e;
    this.bossName.setText('层主 · 大眼怪' + (f > 1 ? ' +' + (f - 1) : ''));
    sfx('boss');
  }

  spawnPickup(type, x, y) {
    const s = this.add.sprite(x, y, 'item_' + type).setDepth(5);
    this.tweens.add({ targets: s, y: y - 6, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.pickups.push({ type, x, y, sprite: s, collected: false });
  }

  spawnTrapdoor(x, y) {
    const s = this.add.sprite(x, y, 'trapdoor').setDepth(5);
    this.tweens.add({ targets: s, angle: 360, duration: 6000, repeat: -1 });
    this.trapdoorSprite = s;
    this.trapdoorPos = { x, y };
  }

  /* ----------------------- Combat -------------------------------- */
  tryShoot(time) {
    const p = this.player;
    if (time - p.lastShot < p.fireDelay) return;
    let ax = p.aimX, ay = p.aimY;
    if (ax === 0 && ay === 0) { ax = p.lastAimX; ay = p.lastAimY; }
    if (ax === 0 && ay === 0) return;
    const ang = Math.atan2(ay, ax);
    const n = p.tears;
    const spread = n === 1 ? [0] : (n === 2 ? [-0.13, 0.13] : [-0.22, 0, 0.22]);
    spread.forEach(off => {
      const a = ang + off;
      const sp = this.add.sprite(p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, 'tear').setDepth(6);
      this.tears.push({ x: sp.x, y: sp.y, vx: Math.cos(a) * p.shotSpeed, vy: Math.sin(a) * p.shotSpeed, dmg: p.damage, dist: 0, range: p.range, sprite: sp });
    });
    p.lastShot = time;
    p.lastAimX = ax; p.lastAimY = ay;
    sfx('shoot');
  }

  fireEBullet(x, y, vx, vy) {
    const sp = this.add.sprite(x, y, 'ebullet').setDepth(7);
    this.ebullets.push({ x, y, vx, vy, dmg: 1, sprite: sp, life: 6000 });
  }

  spawnPuff(x, y, color) {
    const c = this.add.circle(x, y, 6, color, 0.9).setDepth(20);
    this.puffs.push({ circle: c, t: 0, max: 280 });
    this.tweens.add({ targets: c, scale: 2.2, alpha: 0, duration: 280, onComplete: () => c.destroy() });
  }

  damagePlayer(amount) {
    const p = this.player;
    if (p.iframes > 0) return;
    p.hp -= amount;
    p.iframes = 1000;
    if (this.cameras && this.cameras.main) this.cameras.main.shake(140, 0.006);
    sfx('hurt');
    this.spawnPuff(p.x, p.y, 0xff5a5a);
    if (p.hp <= 0) { p.hp = 0; this.die(); }
  }

  die() {
    if (RUN.dead) return;
    RUN.dead = true;
    this.time.delayedCall(400, () => {
      this.scene.start('GameOver', {
        floor: RUN.floor, kills: RUN.kills, items: RUN.items,
        time: Math.floor((performance.now() - RUN.startTime) / 1000),
      });
    });
  }

  clearRoom() {
    const room = this.currentRoom;
    room.cleared = true;
    this.redrawRoom();
    sfx('clear');
    if (room.type === 'boss') {
      // drop trapdoor + a reward item
      const tx = ROOM_CX, ty = ROOM_CY + 40;
      room.trapdoor = { x: tx, y: ty, collected: false };
      this.spawnTrapdoor(tx, ty);
      const types = ['dmg', 'spd', 'fire', 'range', 'hp', 'multi'];
      const t = types[Math.floor(Math.random() * types.length)];
      room.items.push({ type: t, x: ROOM_CX, y: ROOM_CY - 40, collected: false });
      this.spawnPickup(t, ROOM_CX, ROOM_CY - 40);
      this.inBossRoom = false;
      this.bossBar.clear(); this.bossBarBg.clear(); this.bossName.setText('');
    } else {
      // drop an item
      const types = ['dmg', 'spd', 'fire', 'range', 'hp', 'multi'];
      const t = types[Math.floor(Math.random() * types.length)];
      room.items.push({ type: t, x: ROOM_CX, y: ROOM_CY, collected: false });
      this.spawnPickup(t, ROOM_CX, ROOM_CY);
    }
  }

  collectItem(type) {
    const p = this.player;
    switch (type) {
      case 'dmg':   p.damage += 0.6; break;
      case 'spd':   p.moveSpeed = Math.min(p.moveSpeed + 34, 300); break;
      case 'fire':  p.fireDelay = Math.max(p.fireDelay * 0.82, 110); break;
      case 'range': p.range += 46; p.shotSpeed += 24; break;
      case 'hp':    p.maxHp += 2; p.hp = Math.min(p.hp + 2, p.maxHp); break;
      case 'multi': p.tears = Math.min(p.tears + 1, 3); break;
    }
    if (!p.owned.has(type)) {
      p.owned.add(type);
      const ov = this.add.sprite(p.x, p.y, 'ov_' + type).setDepth(11);
      p.overlays[type] = ov;
    }
    RUN.items++;
    sfx('item');
    this.spawnPuff(p.x, p.y, 0xffe08a);
  }

  /* ----------------------- Touch joysticks ----------------------- */
  setupJoysticks() {
    this.input.addPointer(2);
    const setFromPointer = (j, pointer) => {
      let dx = pointer.x - j.bx, dy = pointer.y - j.by;
      const len = Math.hypot(dx, dy);
      const max = 52;
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      j.dx = dx; j.dy = dy;
    };
    this.input.on('pointerdown', (pointer) => {
      if (pointer.x < GAME_W / 2 && this.joy.left.id === -1) {
        this.joy.left.id = pointer.id; setFromPointer(this.joy.left, pointer);
      } else if (pointer.x >= GAME_W / 2 && this.joy.right.id === -1) {
        this.joy.right.id = pointer.id; setFromPointer(this.joy.right, pointer);
      }
    });
    this.input.on('pointermove', (pointer) => {
      if (pointer.id === this.joy.left.id) setFromPointer(this.joy.left, pointer);
      if (pointer.id === this.joy.right.id) setFromPointer(this.joy.right, pointer);
    });
    const release = (pointer) => {
      if (pointer.id === this.joy.left.id) { this.joy.left.id = -1; this.joy.left.dx = 0; this.joy.left.dy = 0; }
      if (pointer.id === this.joy.right.id) { this.joy.right.id = -1; this.joy.right.dx = 0; this.joy.right.dy = 0; }
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
  }

  /* ----------------------- Update loop -------------------------- */
  update(time, delta) {
    if (RUN.dead) return;
    const dt = delta / 1000;
    const p = this.player;

    // ---- read input ----
    let mvx = 0, mvy = 0, ax = 0, ay = 0, firing = false;
    if (this.isTouch) {
      const L = this.joy.left, R = this.joy.right;
      if (L.id !== -1) { const l = Math.hypot(L.dx, L.dy); if (l > 6) { mvx = L.dx / 52; mvy = L.dy / 52; } }
      if (R.id !== -1) { const l = Math.hypot(R.dx, R.dy); if (l > 10) { ax = R.dx; ay = R.dy; firing = true; } }
    } else {
      if (this.wasd.left.isDown) mvx -= 1;
      if (this.wasd.right.isDown) mvx += 1;
      if (this.wasd.up.isDown) mvy -= 1;
      if (this.wasd.down.isDown) mvy += 1;
      if (this.cursors.left.isDown) ax -= 1;
      if (this.cursors.right.isDown) ax += 1;
      if (this.cursors.up.isDown) ay -= 1;
      if (this.cursors.down.isDown) ay += 1;
      if (ax === 0 && ay === 0 && this.cursors.space.isDown) firing = true;
      else if (ax !== 0 || ay !== 0) firing = true;
    }

    // ---- player movement ----
    const ml = Math.hypot(mvx, mvy);
    if (ml > 0) { mvx /= ml; mvy /= ml; }
    p.x += mvx * p.moveSpeed * dt;
    p.y += mvy * p.moveSpeed * dt;

    // ---- aim ----
    if (ax !== 0 || ay !== 0) { p.aimX = ax; p.aimY = ay; }
    else { p.aimX = 0; p.aimY = 0; }

    // ---- shooting ----
    if (firing) this.tryShoot(time);

    // ---- i-frames blink ----
    if (p.iframes > 0) {
      p.iframes -= delta;
      p.sprite.setAlpha(Math.floor(time / 80) % 2 === 0 ? 0.35 : 1);
      if (p.iframes <= 0) p.sprite.setAlpha(1);
    }

    // ---- clamp to room + door transitions ----
    this.handleBoundsAndDoors(p);

    // ---- tears ----
    for (let i = this.tears.length - 1; i >= 0; i--) {
      const t = this.tears[i];
      if (!t) continue;
      t.x += t.vx * dt; t.y += t.vy * dt; t.dist += Math.hypot(t.vx, t.vy) * dt;
      t.sprite.setPosition(t.x, t.y);
      if (t.dist > t.range || t.x < ROOM_L || t.x > ROOM_R || t.y < ROOM_T || t.y > ROOM_B) {
        t.sprite.destroy(); this.tears.splice(i, 1); continue;
      }
      // hit enemies
      let hit = false;
      for (const e of this.enemies) {
        if (Math.hypot(t.x - e.x, t.y - e.y) < e.r + 6) {
          e.hp -= t.dmg; this.spawnPuff(t.x, t.y, 0xbfe9ff);
          if (e.type === 'boss') sfx('hit'); else sfx('hit');
          if (e.hp <= 0) this.killEnemy(e);
          hit = true; break;
        }
      }
      if (hit) { t.sprite.destroy(); this.tears.splice(i, 1); }
    }

    // ---- enemies ----
    for (const e of this.enemies) this.updateEnemy(e, dt, time);

    // ---- enemy bullets ----
    for (let i = this.ebullets.length - 1; i >= 0; i--) {
      const b = this.ebullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= delta;
      b.sprite.setPosition(b.x, b.y);
      if (b.life <= 0 || b.x < ROOM_L || b.x > ROOM_R || b.y < ROOM_T || b.y > ROOM_B) {
        b.sprite.destroy(); this.ebullets.splice(i, 1); continue;
      }
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.r + 6) {
        this.damagePlayer(b.dmg); b.sprite.destroy(); this.ebullets.splice(i, 1);
      }
    }

    // ---- pickups ----
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      if (Math.hypot(pk.x - p.x, pk.y - p.y) < p.r + 16) {
        this.collectItem(pk.type);
        pk.collected = true;
        // mark room item collected
        this.currentRoom.items.forEach(it => { if (it.type === pk.type && !it.collected && Math.abs(it.x - pk.x) < 4) it.collected = true; });
        pk.sprite.destroy(); this.pickups.splice(i, 1);
      }
    }
    // ---- trapdoor ----
    if (this.trapdoorSprite && this.trapdoorPos && Math.hypot(this.trapdoorPos.x - p.x, this.trapdoorPos.y - p.y) < p.r + 22) {
      this.currentRoom.trapdoor.collected = true;
      this.trapdoorSprite.destroy(); this.trapdoorSprite = null;
      if (this.floor >= MAX_FLOOR) {
        RUN.won = true;
        this.scene.start('Victory', { floor: RUN.floor, kills: RUN.kills, items: RUN.items, time: Math.floor((performance.now() - RUN.startTime) / 1000) });
      } else {
        this.startFloor(this.floor + 1);
      }
    }

    // ---- overlays follow ----
    for (const k in p.overlays) p.overlays[k].setPosition(p.x, p.y);
    p.sprite.setPosition(p.x, p.y);

    // ---- boss bar ----
    if (this.inBossRoom && this.bossRef) this.drawBossBar();

    // ---- HUD ----
    this.drawHUD(time);
    if (this.isTouch) this.drawJoysticks();
  }

  handleBoundsAndDoors(p) {
    const room = this.currentRoom;
    const r = p.r;
    // door gap ranges
    const vertGap = Math.abs(p.y - ROOM_CY) < DOOR_W / 2;
    const horzGap = Math.abs(p.x - ROOM_CX) < DOOR_W / 2;

    // Left door
    if (room.doors.W) {
      if (room.cleared && vertGap && p.x < ROOM_L - 6) { this.enterRoom(this.neighborKey('W'), 'E'); return; }
      p.x = Math.max(p.x, room.cleared && vertGap ? ROOM_L - 26 : ROOM_L + r);
    } else p.x = Math.max(p.x, ROOM_L + r);
    // Right door
    if (room.doors.E) {
      if (room.cleared && vertGap && p.x > ROOM_R + 6) { this.enterRoom(this.neighborKey('E'), 'W'); return; }
      p.x = Math.min(p.x, room.cleared && vertGap ? ROOM_R + 26 : ROOM_R - r);
    } else p.x = Math.min(p.x, ROOM_R - r);
    // Top door
    if (room.doors.N) {
      if (room.cleared && horzGap && p.y < ROOM_T - 6) { this.enterRoom(this.neighborKey('N'), 'S'); return; }
      p.y = Math.max(p.y, room.cleared && horzGap ? ROOM_T - 26 : ROOM_T + r);
    } else p.y = Math.max(p.y, ROOM_T + r);
    // Bottom door
    if (room.doors.S) {
      if (room.cleared && horzGap && p.y > ROOM_B + 6) { this.enterRoom(this.neighborKey('S'), 'N'); return; }
      p.y = Math.min(p.y, room.cleared && horzGap ? ROOM_B + 26 : ROOM_B - r);
    } else p.y = Math.min(p.y, ROOM_B - r);
  }

  neighborKey(dir) {
    const room = this.currentRoom;
    const gx = room.gx, gy = room.gy;
    if (dir === 'N') return this.key(gx, gy - 1);
    if (dir === 'S') return this.key(gx, gy + 1);
    if (dir === 'W') return this.key(gx - 1, gy);
    if (dir === 'E') return this.key(gx + 1, gy);
  }

  updateEnemy(e, dt, time) {
    const p = this.player;
    e.t += dt;
    if (e.type === 'fly') {
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      e.x += Math.cos(a) * e.speed * dt + Math.sin(e.t * 8) * 12 * dt;
      e.y += Math.sin(a) * e.speed * dt + Math.cos(e.t * 8) * 12 * dt;
      e.sprite.setRotation(Math.sin(e.t * 12) * 0.3);
    } else if (e.type === 'charger') {
      e.timer -= dt * 1000;
      if (e.state === 'idle') {
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        e.x += Math.cos(a) * e.speed * dt; e.y += Math.sin(a) * e.speed * dt;
        if (e.timer <= 0) { e.state = 'tele'; e.timer = 500; e.sprite.setTint(0xffaaaa); }
      } else if (e.state === 'tele') {
        if (e.timer <= 0) {
          const a = Math.atan2(p.y - e.y, p.x - e.x);
          e.vx = Math.cos(a) * e.dashSpeed; e.vy = Math.sin(a) * e.dashSpeed;
          e.state = 'dash'; e.timer = 600; e.sprite.clearTint();
        }
      } else if (e.state === 'dash') {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.timer <= 0) { e.state = 'idle'; e.timer = 1200 + Math.random() * 600; }
      }
      // bounce off walls
      e.x = Phaser.Math.Clamp(e.x, ROOM_L + e.r, ROOM_R - e.r);
      e.y = Phaser.Math.Clamp(e.y, ROOM_T + e.r, ROOM_B - e.r);
    } else if (e.type === 'shooter') {
      const d = Math.hypot(p.x - e.x, p.y - e.y);
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      if (d < 200) { e.x -= Math.cos(a) * e.speed * dt; e.y -= Math.sin(a) * e.speed * dt; }
      else if (d > 280) { e.x += Math.cos(a) * e.speed * dt; e.y += Math.sin(a) * e.speed * dt; }
      e.x = Phaser.Math.Clamp(e.x, ROOM_L + e.r, ROOM_R - e.r);
      e.y = Phaser.Math.Clamp(e.y, ROOM_T + e.r, ROOM_B - e.r);
      e.timer -= dt * 1000;
      if (e.timer <= 0) {
        e.timer = e.shootCd;
        const sp = 200;
        this.fireEBullet(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp);
      }
    } else if (e.type === 'boss') {
      this.updateBoss(e, dt, time);
    }
    e.sprite.setPosition(e.x, e.y);

    // contact damage
    if (Math.hypot(p.x - e.x, p.y - e.y) < p.r + e.r) this.damagePlayer(e.touch);
  }

  updateBoss(e, dt, time) {
    const p = this.player;
    e.timer -= dt * 1000;
    if (e.state === 'idle') {
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      e.x += Math.cos(a) * e.speed * dt; e.y += Math.sin(a) * e.speed * dt;
      if (e.timer <= 0) {
        const atk = e.atkIndex % 3;
        e.atkIndex++;
        if (atk === 0) { e.state = 'tele'; e.timer = 600; e.sprite.setTint(0xffbbbb); }
        else if (atk === 1) { e.state = 'ring'; e.timer = 0; this.bossRing(e); e.state = 'idle'; e.timer = 1400; }
        else { e.state = 'summon'; this.bossSummon(e); e.state = 'idle'; e.timer = 1400; }
      }
    } else if (e.state === 'tele') {
      if (e.timer <= 0) {
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        e.vx = Math.cos(a) * (320 + this.floor * 18); e.vy = Math.sin(a) * (320 + this.floor * 18);
        e.state = 'dash'; e.timer = 700; e.sprite.clearTint();
      }
    } else if (e.state === 'dash') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.x < ROOM_L + e.r || e.x > ROOM_R - e.r) e.vx *= -1;
      if (e.y < ROOM_T + e.r || e.y > ROOM_B - e.r) e.vy *= -1;
      e.x = Phaser.Math.Clamp(e.x, ROOM_L + e.r, ROOM_R - e.r);
      e.y = Phaser.Math.Clamp(e.y, ROOM_T + e.r, ROOM_B - e.r);
      if (e.timer <= 0) { e.state = 'idle'; e.timer = 1200; }
    }
  }

  bossRing(e) {
    const n = 12 + this.floor * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.fireEBullet(e.x, e.y, Math.cos(a) * 170, Math.sin(a) * 170);
    }
    sfx('boss');
  }

  bossSummon(e) {
    this.makeEnemy('fly', e.x - 40, e.y);
    this.makeEnemy('fly', e.x + 40, e.y);
    sfx('boss');
  }

  killEnemy(e) {
    RUN.kills++;
    this.spawnPuff(e.x, e.y, e.type === 'boss' ? 0xffd84a : 0xc9a0e0);
    e.sprite.destroy();
    this.enemies = this.enemies.filter(x => x !== e);
    if (e.type === 'boss') { if (this.cameras && this.cameras.main) this.cameras.main.shake(300, 0.01); this.bossRef = null; }
    // room cleared?
    if (this.enemies.length === 0 && !this.currentRoom.cleared) this.clearRoom();
  }

  /* ----------------------- HUD / bars ---------------------------- */
  drawHUD(time) {
    const g = this.hud; g.clear();
    const p = this.player;
    // hearts
    const hs = 18, gap = 22;
    for (let i = 0; i < Math.ceil(p.maxHp / 2); i++) {
      let state = 'full';
      const remaining = p.hp - i * 2;
      if (remaining <= 0) state = 'empty';
      else if (remaining === 1) state = 'half';
      drawHeart(g, 26 + i * gap, 26, hs, state);
    }
    // stats text
    const secs = Math.floor((performance.now() - RUN.startTime) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    this.statText.setText('时间 ' + mm + ':' + ss + '\n击杀 ' + RUN.kills + '\n道具 ' + RUN.items);
  }

  drawBossBar() {
    const e = this.bossRef; if (!e) return;
    const w = 520, x = (GAME_W - w) / 2, y = 70, h = 14;
    this.bossBarBg.clear();
    this.bossBarBg.fillStyle(0x000000, 0.6); this.bossBarBg.fillRect(x - 2, y - 2, w + 4, h + 4);
    this.bossBarBg.fillStyle(0x3a0d0d, 1); this.bossBarBg.fillRect(x, y, w, h);
    this.bossBar.clear();
    const f = Math.max(0, e.hp / e.maxHp);
    this.bossBar.fillStyle(0xe23b3b, 1); this.bossBar.fillRect(x, y, w * f, h);
    this.bossBar.lineStyle(2, 0x000000, 1); this.bossBar.strokeRect(x, y, w, h);
  }

  drawJoysticks() {
    const g = this.joyGfx; g.clear();
    const drawOne = (j, col) => {
      g.fillStyle(col, 0.18); g.fillCircle(j.bx, j.by, 56);
      g.lineStyle(3, col, 0.5); g.strokeCircle(j.bx, j.by, 56);
      const kx = j.bx + (j.id !== -1 ? j.dx : 0), ky = j.by + (j.id !== -1 ? j.dy : 0);
      g.fillStyle(col, 0.6); g.fillCircle(kx, ky, 26);
    };
    if (this.joy.left.id !== -1 || true) drawOne(this.joy.left, 0x8fd3ef);
    if (this.joy.right.id !== -1 || true) drawOne(this.joy.right, 0xecc94b);
  }
}

/* ======================== Game Over / Victory ========================== */
class EndScene extends Phaser.Scene {
  constructor(key) { super(key); this.title = key === 'Victory' ? '通关！' : '你死了'; this.sub = key === 'Victory' ? '你击败了地牢之主' : '地牢吞没了以撒'; this.color = key === 'Victory' ? '#ecc94b' : '#e23b3b'; }
  create(data) {
    this.cameras.main.setBackgroundColor('#0b0910');
    const g = this.add.graphics();
    g.fillStyle(0x140f1a, 1); g.fillRect(0, 0, GAME_W, GAME_H);
    for (let i = 0; i < 40; i++) { g.fillStyle(0x1d1622, 1); g.fillCircle(Math.random() * GAME_W, Math.random() * GAME_H, 20 + Math.random() * 60); }

    this.add.text(GAME_W / 2, 140, this.title, {
      fontFamily: 'Trebuchet MS', fontSize: '72px', color: this.color, stroke: '#070409', strokeThickness: 8,
    }).setOrigin(0.5);
    this.add.text(GAME_W / 2, 210, this.sub, {
      fontFamily: 'Trebuchet MS', fontSize: '22px', color: '#c9b8df',
    }).setOrigin(0.5);

    const mm = String(Math.floor((data.time || 0) / 60)).padStart(2, '0');
    const ss = String((data.time || 0) % 60).padStart(2, '0');
    this.add.text(GAME_W / 2, 300,
      '到达层数   ' + (data.floor || 1) + ' / ' + MAX_FLOOR + '\n击杀敌人   ' + (data.kills || 0) + '\n收集道具   ' + (data.items || 0) + '\n存活时间   ' + mm + ':' + ss,
      { fontFamily: 'Trebuchet MS', fontSize: '24px', color: '#f3c9a2', align: 'center', lineSpacing: 12 }
    ).setOrigin(0.5);

    const btn = this.add.text(GAME_W / 2, 470, '↻  再来一局  (R / 点击)', {
      fontFamily: 'Trebuchet MS', fontSize: '24px', color: '#0b0910', backgroundColor: '#ecc94b', padding: { x: 16, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.tweens.add({ targets: btn, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const restart = () => { resetRun(); this.scene.start('Game'); };
    btn.on('pointerdown', restart);
    this.input.keyboard.on('keydown-R', restart);
  }
}
class GameOverScene extends EndScene { constructor() { super('GameOver'); } }
class VictoryScene extends EndScene { constructor() { super('Victory'); } }

/* ======================== Dungeon generation =========================== */
function generateFloor(n) {
  const rooms = new Map();
  const key = (x, y) => x + ',' + y;
  const newRoom = (x, y, type) => ({
    gx: x, gy: y, type, doors: { N: false, S: false, E: false, W: false },
    cleared: type === 'start', visited: false, enemyPlan: null, items: [], trapdoor: null,
  });
  const target = Math.min(13, 8 + n);
  rooms.set(key(0, 0), newRoom(0, 0, 'start'));
  let cx = 0, cy = 0;
  const dirs = [['N', 0, -1], ['S', 0, 1], ['W', -1, 0], ['E', 1, 0]];
  let guard = 0;
  while (rooms.size < target && guard < 500) {
    guard++;
    const d = dirs[Math.floor(Math.random() * 4)];
    const nx = cx + d[1], ny = cy + d[2];
    if (!rooms.has(key(nx, ny))) rooms.set(key(nx, ny), newRoom(nx, ny, 'normal'));
    cx = nx; cy = ny;
  }
  // BFS distances from start
  const dist = new Map(); dist.set(key(0, 0), 0);
  const q = [[0, 0]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const d of dirs) {
      const nx = x + d[1], ny = y + d[2];
      if (rooms.has(key(nx, ny)) && !dist.has(key(nx, ny))) {
        dist.set(key(nx, ny), dist.get(key(x, y)) + 1);
        q.push([nx, ny]);
      }
    }
  }
  // boss = farthest room (min distance 3)
  let bossKey = key(0, 0), best = -1;
  rooms.forEach((r, k) => {
    const dd = dist.get(k) || 0;
    if (dd > best && dd >= 3) { best = dd; bossKey = k; }
  });
  if (best < 3) { // fallback: pick max
    best = -1; rooms.forEach((r, k) => { const dd = dist.get(k) || 0; if (dd > best) { best = dd; bossKey = k; } });
  }
  rooms.get(bossKey).type = 'boss';

  // doors between adjacent existing rooms
  rooms.forEach((r, k) => {
    const [x, y] = k.split(',').map(Number);
    for (const d of dirs) {
      if (rooms.has(key(x + d[1], y + d[2]))) r.doors[d[0]] = true;
    }
  });

  // enemy plans
  rooms.forEach((r, k) => {
    if (r.type === 'normal') r.enemyPlan = planEnemies(dist.get(k) || 1, n);
  });

  return { rooms, startKey: key(0, 0), bossKey, currentKey: key(0, 0), n };
}

function planEnemies(dist, floor) {
  const count = 2 + floor + Math.min(dist, 3) + Math.floor(Math.random() * 2);
  let pool;
  if (floor === 1) pool = ['fly', 'fly', 'charger'];
  else if (floor === 2) pool = ['fly', 'charger', 'shooter', 'charger'];
  else pool = ['charger', 'shooter', 'fly', 'shooter', 'charger'];
  const plan = [];
  for (let i = 0; i < count; i++) plan.push(pool[Math.floor(Math.random() * pool.length)]);
  return plan;
}

/* ============================ Tiny SFX ================================= */
let actx = null;
let SFX_MUTE = false;
function initAudio() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { }
}
function sfx(type) {
  if (SFX_MUTE || !actx) return;
  try {
    const o = actx.createOscillator(), g = actx.createGain();
    o.connect(g); g.connect(actx.destination);
    const now = actx.currentTime;
    let f = 440, dur = 0.08, vol = 0.05, wave = 'square';
    if (type === 'shoot') { f = 660; dur = 0.06; vol = 0.04; }
    else if (type === 'hit') { f = 220; dur = 0.05; vol = 0.05; }
    else if (type === 'hurt') { f = 120; dur = 0.18; vol = 0.09; wave = 'sawtooth'; }
    else if (type === 'item') { f = 880; dur = 0.16; vol = 0.07; wave = 'triangle'; }
    else if (type === 'clear') { f = 520; dur = 0.18; vol = 0.06; wave = 'triangle'; }
    else if (type === 'boss') { f = 90; dur = 0.3; vol = 0.1; wave = 'sawtooth'; }
    o.type = wave; o.frequency.setValueAtTime(f, now);
    if (type === 'item' || type === 'clear') o.frequency.exponentialRampToValueAtTime(f * 1.6, now + dur);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.start(now); o.stop(now + dur);
  } catch (e) { }
}

/* ============================ Boot game ================================ */
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: '#0b0910',
  pixelArt: false,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, GameScene, GameOverScene, VictoryScene],
};
window.addEventListener('load', () => { window.__game = new Phaser.Game(config); });
