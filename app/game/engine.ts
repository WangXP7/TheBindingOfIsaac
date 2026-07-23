import * as Phaser from "phaser";

import type { GameBridge } from "./bridge";
import type {
  DebugEvent,
  DebugSnapshot,
  Direction,
  DoorSnapshot,
  EnemyKind,
  GameCommand,
  GamePhase,
  GameSnapshot,
  IsaacE2E,
  MapRoomSnapshot,
  PlayerStats,
  RoomKind,
  RunStats,
} from "./types";

const WIDTH = 960;
const HEIGHT = 640;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const LAST_FLOOR = 3;
const FLOOR_NAMES = ["THE CELLAR I", "THE CELLAR II", "THE DEPTHS"];

const BASE_STATS: PlayerStats = {
  maxHealth: 6,
  damage: 3.5,
  fireRate: 3,
  moveSpeed: 205,
  range: 430,
  shotSpeed: 455,
  projectiles: 1,
  spread: 0,
};

const EMPTY_RUN: RunStats = {
  kills: 0,
  roomsCleared: 0,
  bossesDefeated: 0,
  itemsCollected: 0,
  damageTaken: 0,
  shotsFired: 0,
  elapsedMs: 0,
};

const STEPS: ReadonlyArray<{
  direction: Direction;
  dx: number;
  dy: number;
}> = [
  { direction: "north", dx: 0, dy: -1 },
  { direction: "east", dx: 1, dy: 0 },
  { direction: "south", dx: 0, dy: 1 },
  { direction: "west", dx: -1, dy: 0 },
];

const OPPOSITE: Record<Direction, Direction> = {
  north: "south",
  south: "north",
  east: "west",
  west: "east",
};

const APPROACH: Record<
  Direction,
  { x: number; y: number; key: "w" | "a" | "s" | "d" }
> = {
  north: { x: CX, y: 72, key: "w" },
  south: { x: CX, y: HEIGHT - 72, key: "s" },
  west: { x: 72, y: CY, key: "a" },
  east: { x: WIDTH - 72, y: CY, key: "d" },
};

interface Room {
  id: string;
  x: number;
  y: number;
  kind: RoomKind;
  title: string;
  neighbors: Set<string>;
  visited: boolean;
  cleared: boolean;
  spawned: boolean;
  itemId: string | null;
  itemCollected: boolean;
  enemySequence: number;
}

interface Floor {
  rooms: Map<string, Room>;
  startRoomId: string;
  bossRoomId: string;
}

type EnemyState = "idle" | "windup" | "charge" | "cooldown";

interface Enemy {
  id: string;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  alive: boolean;
  isBoss: boolean;
  sprite: Phaser.Physics.Arcade.Sprite;
  state: EnemyState;
  nextAction: number;
  actionEnd: number;
  aimX: number;
  aimY: number;
  phase: number;
  bossCycle: number;
}

interface DoorRuntime {
  direction: Direction;
  visual: Phaser.GameObjects.Graphics;
  blocker?: Phaser.GameObjects.Rectangle;
}

interface Pickup {
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Arc;
  pedestal: Phaser.GameObjects.Graphics;
  baseY: number;
}

interface Item {
  id: string;
  name: string;
  detail: string;
  color: string;
}

interface InputState {
  moveX: number;
  moveY: number;
  shootX: number;
  shootY: number;
  source: "keyboard" | "touch" | null;
}

const ITEMS: readonly Item[] = [
  {
    id: "brine-bulb",
    name: "BRINE BULB",
    detail: "TEARS UP",
    color: "#8fc9e8",
  },
  {
    id: "gravecap",
    name: "GRAVECAP",
    detail: "ALL STATS UP",
    color: "#d9524d",
  },
  {
    id: "thorn-crown",
    name: "THORN CROWN",
    detail: "DAMAGE UP",
    color: "#8c8586",
  },
  {
    id: "cracked-ampoule",
    name: "CRACKED AMPOULE",
    detail: "TEARS UP · RANGE DOWN",
    color: "#e4c33e",
  },
  {
    id: "marrow-serum",
    name: "MARROW SERUM",
    detail: "SPEED + DAMAGE UP",
    color: "#50a459",
  },
  {
    id: "mourning-rag",
    name: "MOURNING RAG",
    detail: "TEARS UP · SOUL HEART",
    color: "#64b7db",
  },
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

class Random {
  private state: number;

  constructor(seed: string) {
    this.state = hashString(seed) || 0x6d2b79f5;
  }

  next(): number {
    let value = (this.state += 0x6d2b79f5);
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(values: readonly T[]): T {
    return values[Math.floor(this.next() * values.length)]!;
  }

  shuffle<T>(values: readonly T[]): T[] {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = this.int(0, index);
      [result[index], result[other]] = [result[other]!, result[index]!];
    }
    return result;
  }
}

function normalized(x: number, y: number): { x: number; y: number } {
  const length = Math.hypot(x, y);
  return length > 0.0001
    ? { x: x / length, y: y / length }
    : { x: 0, y: 0 };
}

function coord(x: number, y: number): string {
  return `${x},${y}`;
}

function color(value: string): number {
  return Number.parseInt(value.replace("#", ""), 16);
}

function directionBetween(from: Room, to: Room): Direction {
  if (to.x > from.x) return "east";
  if (to.x < from.x) return "west";
  if (to.y > from.y) return "south";
  return "north";
}

class DungeonScene extends Phaser.Scene {
  private readonly bridge: GameBridge;
  private readonly readyCallback: (scene: DungeonScene) => void;

  private phase: GamePhase = "loading";
  private seed = "";
  private floorNumber = 1;
  private floor: Floor | null = null;
  private room: Room | null = null;
  private stats: PlayerStats = { ...BASE_STATS };
  private run: RunStats = { ...EMPTY_RUN };
  private health = BASE_STATS.maxHealth;
  private inventory: Array<{ id: string; name: string; color: string }> = [];
  private appearance: string[] = [];
  private startedAt = 0;
  private endedAt = 0;
  private invulnerable = false;
  private invulnerableUntil = 0;

  private player!: Phaser.Physics.Arcade.Sprite;
  private enemies!: Phaser.Physics.Arcade.Group;
  private tears!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private solids!: Phaser.Physics.Arcade.StaticGroup;

  /**
   * The only authoritative collection of living hostiles. Phaser groups are
   * render/physics helpers and are never used to decide if a room is clear.
   */
  private readonly hostiles = new Map<string, Enemy>();
  private readonly enemyArchive = new Map<string, Enemy>();
  private readonly doors = new Map<Direction, DoorRuntime>();
  private roomObjects: Phaser.GameObjects.GameObject[] = [];
  private appearanceObjects: Phaser.GameObjects.GameObject[] = [];
  private overlayObjects: Phaser.GameObjects.GameObject[] = [];
  private titleObjects: Phaser.GameObjects.GameObject[] = [];
  private pickup: Pickup | null = null;
  private hatchPresent = false;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;
  private inputState: InputState = {
    moveX: 0,
    moveY: 0,
    shootX: 0,
    shootY: 0,
    source: null,
  };
  private nextShot = 0;
  private nextDoor = 0;
  private nextContact = 0;
  private lastPublish = 0;
  private toast: GameSnapshot["toast"] = null;
  private toastSequence = 0;
  private toastEnd = 0;
  private eventSequence = 0;
  private readonly eventLog: DebugEvent[] = [];
  private detachBridge: (() => void) | null = null;

  constructor(bridge: GameBridge, ready: (scene: DungeonScene) => void) {
    super({ key: "DungeonScene" });
    this.bridge = bridge;
    this.readyCallback = ready;
  }

  create(): void {
    this.generateTextures();
    this.solids = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group();
    this.tears = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.player = this.physics.add
      .sprite(CX, CY, "player")
      .setDepth(30)
      .setVisible(false)
      .setActive(false)
      .setCollideWorldBounds(true);
    (this.player.body as Phaser.Physics.Arcade.Body).setCircle(17, 9, 18);

    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.enemies, this.solids);
    this.physics.add.collider(this.enemies, this.enemies);
    this.physics.add.collider(
      this.tears,
      this.solids,
      (tear) => (tear as Phaser.Physics.Arcade.Sprite).destroy(),
    );
    this.physics.add.collider(
      this.enemyBullets,
      this.solids,
      (bullet) => (bullet as Phaser.Physics.Arcade.Sprite).destroy(),
    );
    this.physics.add.overlap(
      this.tears,
      this.enemies,
      (tearObject, enemyObject) => {
        const tear = tearObject as Phaser.Physics.Arcade.Sprite;
        const enemy = enemyObject as Phaser.Physics.Arcade.Sprite;
        if (!tear.active || !enemy.active) return;
        const id = enemy.getData("enemyId") as string | undefined;
        const damage = (tear.getData("damage") as number | undefined) ?? 0;
        tear.destroy();
        if (id) this.damageEntity(id, damage);
      },
    );
    this.physics.add.overlap(
      this.player,
      this.enemyBullets,
      (_player, bulletObject) => {
        const bullet = bulletObject as Phaser.Physics.Arcade.Sprite;
        if (!bullet.active) return;
        const damage = (bullet.getData("damage") as number | undefined) ?? 1;
        bullet.destroy();
        this.damagePlayer(damage);
      },
    );

    const keyboard = this.input.keyboard;
    if (keyboard) {
      this.cursors = keyboard.createCursorKeys();
      this.wasd = keyboard.addKeys("W,A,S,D") as Record<
        "W" | "A" | "S" | "D",
        Phaser.Input.Keyboard.Key
      >;
      keyboard.on("keydown-ENTER", () => {
        if (this.phase === "title") this.startRun();
      });
      keyboard.on("keydown-SPACE", () => {
        if (this.phase === "title") this.startRun();
      });
    }

    this.detachBridge = this.bridge.attachCommandHandler((command) =>
      this.command(command),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.detachBridge?.();
      this.detachBridge = null;
    });

    this.phase = "title";
    this.drawTitle();
    this.publish(true);
    this.readyCallback(this);
  }

  update(time: number): void {
    if (this.phase !== "playing") {
      this.publish(false);
      return;
    }
    this.inputState = this.readInput();
    this.updatePlayer(time);
    this.updateEnemies(time);
    this.updateProjectiles();
    this.updatePickup(time);
    this.updateAppearance(time);
    this.checkDoors(time);
    this.checkHatch();
    if (this.toast && time >= this.toastEnd) {
      this.toast = null;
      this.publish(true);
    } else {
      this.publish(false);
    }
  }

  private command(command: GameCommand): void {
    if (command.type === "start") {
      if (["title", "dead", "won"].includes(this.phase)) {
        this.startRun(command.seed);
      }
    } else if (command.type === "restart") {
      this.startRun(command.seed);
    } else if (command.type === "toggle-pause") {
      this.togglePause();
    } else if (command.type === "set-muted") {
      this.sound.mute = command.muted;
    }
  }

  startRun(requestedSeed?: string): void {
    this.physics.resume();
    this.clearRuntime();
    this.clearOverlay();
    this.titleObjects.forEach((object) => object.destroy());
    this.titleObjects = [];
    this.seed =
      requestedSeed?.trim() ||
      `CELLAR-${Date.now().toString(36).toUpperCase()}`;
    this.floorNumber = 1;
    this.stats = { ...BASE_STATS };
    this.run = { ...EMPTY_RUN };
    this.health = this.stats.maxHealth;
    this.inventory = [];
    this.appearance = [];
    this.startedAt = performance.now();
    this.endedAt = 0;
    this.invulnerable = false;
    this.invulnerableUntil = 0;
    this.nextShot = 0;
    this.nextDoor = 0;
    this.nextContact = 0;
    this.toast = null;
    this.eventSequence = 0;
    this.eventLog.length = 0;
    this.player
      .setActive(true)
      .setVisible(true)
      .setPosition(CX, CY)
      .setVelocity(0, 0)
      .setAlpha(1)
      .clearTint();
    this.refreshAppearance();
    this.phase = "transitioning";
    this.emit("run-started");
    this.beginFloor(1);
  }

  private beginFloor(number: number): void {
    this.floorNumber = number;
    this.phase = "transitioning";
    this.clearRoom();
    this.floor = this.generateFloor(number);
    this.room = null;
    if (number > 1) this.health = Math.min(this.stats.maxHealth, this.health + 1);
    this.emit("floor-started", { roomId: this.floor.startRoomId });
    this.enterRoom(this.floor.startRoomId, undefined, true);
    this.cameras.main.flash(180, 231, 218, 183, false);
  }

  private generateFloor(number: number): Floor {
    const random = new Random(`${this.seed}:floor:${number}:layout`);
    const rooms = new Map<string, Room>();
    const occupied = new Map<string, Room>();
    const start: Room = {
      id: `F${number}-START`,
      x: 0,
      y: 0,
      kind: "start",
      title: "AWAKENING ROOM",
      neighbors: new Set(),
      visited: false,
      cleared: true,
      spawned: true,
      itemId: null,
      itemCollected: false,
      enemySequence: 0,
    };
    rooms.set(start.id, start);
    occupied.set(coord(0, 0), start);

    const neighborCount = (x: number, y: number): number =>
      STEPS.reduce(
        (total, step) =>
          total + (occupied.has(coord(x + step.dx, y + step.dy)) ? 1 : 0),
        0,
      );
    const connect = (a: Room, b: Room): void => {
      a.neighbors.add(b.id);
      b.neighbors.add(a.id);
    };
    const add = (room: Room, parent: Room): void => {
      rooms.set(room.id, room);
      occupied.set(coord(room.x, room.y), room);
      connect(room, parent);
    };
    const candidates = (): Array<{
      parent: Room;
      x: number;
      y: number;
      distance: number;
    }> => {
      const result: Array<{
        parent: Room;
        x: number;
        y: number;
        distance: number;
      }> = [];
      for (const parent of rooms.values()) {
        if (parent.kind === "boss" || parent.kind === "treasure") continue;
        for (const step of STEPS) {
          const x = parent.x + step.dx;
          const y = parent.y + step.dy;
          if (!occupied.has(coord(x, y)) && neighborCount(x, y) === 1) {
            result.push({
              parent,
              x,
              y,
              distance: Math.abs(x) + Math.abs(y),
            });
          }
        }
      }
      return result;
    };

    const normalCount = 4 + number * 2;
    for (let index = 0; index < normalCount; index += 1) {
      const candidate = random.pick(candidates());
      add(
        {
          id: `F${number}-ROOM-${index + 1}`,
          x: candidate.x,
          y: candidate.y,
          kind: "normal",
          title: `INFESTED CHAMBER ${index + 1}`,
          neighbors: new Set(),
          visited: false,
          cleared: false,
          spawned: false,
          itemId: null,
          itemCollected: false,
          enemySequence: 0,
        },
        candidate.parent,
      );
    }

    const bossSpot = candidates().sort(
      (a, b) =>
        b.distance - a.distance ||
        hashString(`${this.seed}:${b.x}:${b.y}`) -
          hashString(`${this.seed}:${a.x}:${a.y}`),
    )[0]!;
    const boss: Room = {
      id: `F${number}-BOSS`,
      x: bossSpot.x,
      y: bossSpot.y,
      kind: "boss",
      title: number === LAST_FLOOR ? "THE HEART BELOW" : "ABOMINATION'S DEN",
      neighbors: new Set(),
      visited: false,
      cleared: false,
      spawned: false,
      itemId: null,
      itemCollected: false,
      enemySequence: 0,
    };
    add(boss, bossSpot.parent);

    const treasureChoices = candidates();
    const nonStart = treasureChoices.filter(
      (candidate) => candidate.parent.id !== start.id,
    );
    const treasureSpot = random.pick(nonStart.length ? nonStart : treasureChoices);
    add(
      {
        id: `F${number}-TREASURE`,
        x: treasureSpot.x,
        y: treasureSpot.y,
        kind: "treasure",
        title: "GILDED RELIC ROOM",
        neighbors: new Set(),
        visited: false,
        cleared: true,
        spawned: true,
        itemId: ITEMS[(number - 1) % ITEMS.length]!.id,
        itemCollected: false,
        enemySequence: 0,
      },
      treasureSpot.parent,
    );
    return { rooms, startRoomId: start.id, bossRoomId: boss.id };
  }

  private enterRoom(
    id: string,
    travel?: Direction,
    initial = false,
  ): void {
    const room = this.floor?.rooms.get(id);
    if (!room) return;
    this.clearRoom();
    this.room = room;
    room.visited = true;
    this.drawRoom(room);

    if (travel) {
      const side = OPPOSITE[travel];
      const entry = APPROACH[side];
      const step = STEPS.find((value) => value.direction === travel)!;
      this.player.setPosition(
        entry.x + step.dx * 38,
        entry.y + step.dy * 38,
      );
    } else {
      this.player.setPosition(CX, CY);
    }
    this.player.setVelocity(0, 0);

    if (!room.spawned) {
      room.spawned = true;
      if (room.kind === "boss") {
        this.spawnEnemy("boss", CX, 205);
      } else if (room.kind === "normal") {
        this.spawnWave(room);
      }
    }
    if (room.itemId && !room.itemCollected) this.spawnPickup(room.itemId);
    if (room.kind === "boss" && room.cleared && this.floorNumber < LAST_FLOOR) {
      this.spawnHatch();
    }
    this.phase = "playing";
    this.nextDoor = this.time.now + (initial ? 220 : 420);
    this.emit("room-entered", { roomId: room.id });
    this.publish(true);
  }

  private spawnWave(room: Room): void {
    const random = new Random(`${this.seed}:${room.id}:wave`);
    const positions = random.shuffle([
      { x: 220, y: 180 },
      { x: 480, y: 165 },
      { x: 740, y: 180 },
      { x: 225, y: 445 },
      { x: 480, y: 460 },
      { x: 735, y: 445 },
      { x: 315, y: 320 },
      { x: 645, y: 320 },
    ]);
    const kinds: EnemyKind[] = ["fly", "charger", "shooter"];
    const count = 2 + this.floorNumber + random.int(0, 2);
    const offset = hashString(room.id) % kinds.length;
    for (let index = 0; index < count; index += 1) {
      const position = positions[index % positions.length]!;
      this.spawnEnemy(
        kinds[(offset + index) % kinds.length]!,
        position.x + random.int(-15, 15),
        position.y + random.int(-15, 15),
      );
    }
  }

  private spawnEnemy(kind: EnemyKind, x: number, y: number): Enemy {
    if (!this.room) throw new Error("No active room for enemy spawn.");
    const id = `${this.room.id}-E${++this.room.enemySequence}`;
    const hpTable: Record<EnemyKind, number> = {
      fly: 4.5 + this.floorNumber * 1.4,
      charger: 9 + this.floorNumber * 2.5,
      shooter: 7 + this.floorNumber * 2,
      boss: 48 + this.floorNumber * 24,
      summon: 3.5 + this.floorNumber,
    };
    const texture: Record<EnemyKind, string> = {
      fly: "enemy-fly",
      charger: "enemy-charger",
      shooter: "enemy-shooter",
      boss: "enemy-boss",
      summon: "enemy-summon",
    };
    const hp = hpTable[kind];
    const sprite = this.enemies
      .create(x, y, texture[kind])
      .setDepth(kind === "boss" ? 22 : 20)
      .setData("enemyId", id)
      .setCollideWorldBounds(true) as Phaser.Physics.Arcade.Sprite;
    sprite.setBounce(kind === "boss" || kind === "charger" ? 0.45 : 0.2);
    const radius =
      kind === "boss" ? 39 : kind === "charger" ? 22 : kind === "shooter" ? 19 : 15;
    (sprite.body as Phaser.Physics.Arcade.Body).setCircle(
      radius,
      Math.max(0, sprite.width / 2 - radius),
      Math.max(0, sprite.height / 2 - radius),
    );
    const enemy: Enemy = {
      id,
      kind,
      hp,
      maxHp: hp,
      alive: true,
      isBoss: kind === "boss",
      sprite,
      state: "idle",
      nextAction: this.time.now + 550 + (hashString(id) % 650),
      actionEnd: 0,
      aimX: 0,
      aimY: 0,
      phase: (hashString(`${id}:phase`) % 628) / 100,
      bossCycle: hashString(`${this.seed}:${this.floorNumber}:boss`) % 3,
    };
    this.hostiles.set(id, enemy);
    this.enemyArchive.set(id, enemy);
    return enemy;
  }

  damageEntity(id: string, amount: number): void {
    const enemy = this.hostiles.get(id);
    if (!enemy || !enemy.alive || amount <= 0) return;
    const damage = Number.isFinite(amount) ? amount : enemy.hp;
    enemy.hp = Math.max(0, enemy.hp - damage);
    enemy.sprite.setTintFill(0xffffff);
    this.time.delayedCall(65, () => {
      if (enemy.alive && enemy.sprite.active) enemy.sprite.clearTint();
    });
    if (enemy.hp <= 0) this.killEnemy(enemy);
    this.publish(true);
  }

  private killEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    enemy.hp = 0;
    this.hostiles.delete(enemy.id);
    this.run.kills += 1;
    this.emit("enemy-died", {
      roomId: this.room?.id,
      entityId: enemy.id,
    });
    if (enemy.isBoss) {
      this.run.bossesDefeated += 1;
      this.emit("boss-defeated", {
        roomId: this.room?.id,
        entityId: enemy.id,
      });
      this.cameras.main.shake(260, 0.012);
    }
    const x = enemy.sprite.x;
    const y = enemy.sprite.y;
    enemy.sprite.disableBody(true, true);
    this.deathEffect(x, y, enemy.isBoss);

    // Summons use the same authoritative set as their boss. Therefore the
    // room cannot clear when the boss dies while one of its summons remains.
    if (this.hostiles.size === 0) this.clearCurrentRoom();
  }

  private clearCurrentRoom(): void {
    const room = this.room;
    if (!room || room.cleared || this.hostiles.size !== 0) return;
    room.cleared = true;
    this.run.roomsCleared += 1;
    this.emit("room-cleared", { roomId: room.id });
    for (const door of this.doors.values()) {
      if (door.blocker) {
        const body = door.blocker.body as
          | Phaser.Physics.Arcade.StaticBody
          | null;
        if (body) body.enable = false;
        door.blocker.destroy();
        door.blocker = undefined;
      }
      this.paintDoor(door, true);
      this.emit("door-opened", {
        roomId: room.id,
        direction: door.direction,
      });
    }
    if (room.kind === "normal" && !room.itemId) {
      if (hashString(`${this.seed}:${room.id}:drop`) % 100 < 38) {
        room.itemId = this.chooseItem(room.id).id;
        this.spawnPickup(room.itemId);
      }
    }
    if (room.kind === "boss") {
      if (this.floorNumber < LAST_FLOOR) this.spawnHatch();
      else this.win();
    }
    this.publish(true);
  }

  private updateEnemies(time: number): void {
    for (const enemy of [...this.hostiles.values()]) {
      if (!enemy.alive || !enemy.sprite.active) continue;
      const sprite = enemy.sprite;
      const vector = normalized(this.player.x - sprite.x, this.player.y - sprite.y);
      const distance = Phaser.Math.Distance.Between(
        sprite.x,
        sprite.y,
        this.player.x,
        this.player.y,
      );
      if (enemy.kind === "fly" || enemy.kind === "summon") {
        const speed = enemy.kind === "summon" ? 128 : 82 + this.floorNumber * 8;
        const wobble = Math.sin(time * 0.006 + enemy.phase) * 0.42;
        sprite.setVelocity(
          (vector.x - vector.y * wobble) * speed,
          (vector.y + vector.x * wobble) * speed,
        );
        sprite.rotation += enemy.kind === "summon" ? 0.045 : 0.018;
      } else if (enemy.kind === "charger") {
        this.updateCharger(enemy, vector, time);
      } else if (enemy.kind === "shooter") {
        this.updateShooter(enemy, vector, distance, time);
      } else {
        this.updateBoss(enemy, vector, time);
      }
      const hitRadius =
        enemy.kind === "boss" ? 57 : enemy.kind === "charger" ? 37 : 31;
      if (distance <= 17 + hitRadius && time >= this.nextContact) {
        this.nextContact = time + 420;
        this.damagePlayer(enemy.isBoss ? 2 : 1);
      }
    }
  }

  private updateCharger(
    enemy: Enemy,
    aim: { x: number; y: number },
    time: number,
  ): void {
    const sprite = enemy.sprite;
    if (enemy.state === "idle" && time >= enemy.nextAction) {
      enemy.state = "windup";
      enemy.actionEnd = time + 380;
      enemy.aimX = aim.x;
      enemy.aimY = aim.y;
      sprite.setVelocity(0, 0).setTint(0xff8b77);
    } else if (enemy.state === "windup" && time >= enemy.actionEnd) {
      enemy.state = "charge";
      enemy.actionEnd = time + 620;
      sprite
        .clearTint()
        .setVelocity(enemy.aimX * 315, enemy.aimY * 315);
    } else if (enemy.state === "charge" && time >= enemy.actionEnd) {
      enemy.state = "cooldown";
      enemy.nextAction = time + 780;
      sprite.setVelocity(0, 0);
    } else if (enemy.state === "cooldown" && time >= enemy.nextAction) {
      enemy.state = "idle";
      enemy.nextAction = time + 420;
    } else if (enemy.state === "idle") {
      sprite.setVelocity(aim.x * 48, aim.y * 48);
    }
  }

  private updateShooter(
    enemy: Enemy,
    aim: { x: number; y: number },
    distance: number,
    time: number,
  ): void {
    let radial = 0;
    if (distance > 330) radial = 55;
    if (distance < 230) radial = -68;
    const strafe = Math.sin(time * 0.0025 + enemy.phase) * 36;
    enemy.sprite.setVelocity(
      aim.x * radial - aim.y * strafe,
      aim.y * radial + aim.x * strafe,
    );
    if (time >= enemy.nextAction) {
      enemy.nextAction = time + Math.max(760, 1450 - this.floorNumber * 130);
      this.fireEnemyBullet(enemy.sprite.x, enemy.sprite.y, aim.x, aim.y, 235, 1);
      enemy.sprite.setTintFill(0xffdfb0);
      this.time.delayedCall(85, () => {
        if (enemy.alive && enemy.sprite.active) enemy.sprite.clearTint();
      });
    }
  }

  private updateBoss(
    boss: Enemy,
    aim: { x: number; y: number },
    time: number,
  ): void {
    if (boss.state === "charge") {
      if (time >= boss.actionEnd) {
        boss.state = "cooldown";
        boss.nextAction = time + 850;
        boss.sprite.setVelocity(0, 0).clearTint();
      }
      return;
    }
    if (boss.state === "cooldown") {
      if (time < boss.nextAction) return;
      boss.state = "idle";
    }
    boss.sprite.setVelocity(aim.x * 42, aim.y * 42);
    boss.sprite.rotation = Math.sin(time * 0.002 + boss.phase) * 0.055;
    if (time >= boss.nextAction) {
      const actions: Array<"charge" | "ring" | "summon"> = [
        "charge",
        "ring",
        "summon",
      ];
      const action = actions[boss.bossCycle % actions.length]!;
      boss.bossCycle += 1;
      this.bossAction(boss, action);
    }
  }

  private bossAction(
    boss: Enemy,
    action: "charge" | "ring" | "summon",
  ): void {
    if (!boss.alive || !boss.sprite.active) return;
    const sprite = boss.sprite;
    const aim = normalized(this.player.x - sprite.x, this.player.y - sprite.y);
    if (action === "charge") {
      boss.state = "charge";
      boss.actionEnd = this.time.now + 610;
      boss.nextAction = boss.actionEnd + 820;
      boss.aimX = aim.x;
      boss.aimY = aim.y;
      sprite.setTint(0xff5448).setVelocity(aim.x * 365, aim.y * 365);
      this.cameras.main.shake(100, 0.004);
    } else if (action === "ring") {
      boss.state = "cooldown";
      boss.nextAction = this.time.now + 1150;
      sprite.setVelocity(0, 0);
      const count = 12 + this.floorNumber * 2;
      const offset =
        (hashString(`${boss.id}:${boss.bossCycle}`) % 628) / 100;
      for (let index = 0; index < count; index += 1) {
        const angle = offset + (index / count) * Math.PI * 2;
        this.fireEnemyBullet(
          sprite.x,
          sprite.y,
          Math.cos(angle),
          Math.sin(angle),
          170 + this.floorNumber * 13,
          1,
        );
      }
      this.cameras.main.shake(130, 0.006);
    } else {
      boss.state = "cooldown";
      boss.nextAction = this.time.now + 1350;
      sprite.setVelocity(0, 0);
      const existing = [...this.hostiles.values()].filter(
        (enemy) => enemy.kind === "summon",
      ).length;
      const count = Math.max(
        0,
        Math.min(2 + (this.floorNumber === 3 ? 1 : 0), 6 - existing),
      );
      for (let index = 0; index < count; index += 1) {
        const angle = (index / Math.max(1, count)) * Math.PI * 2;
        this.spawnEnemy(
          "summon",
          Phaser.Math.Clamp(sprite.x + Math.cos(angle) * 88, 100, 860),
          Phaser.Math.Clamp(sprite.y + Math.sin(angle) * 88, 100, 540),
        );
      }
      sprite.setTintFill(0xf0a6ff);
      this.time.delayedCall(110, () => {
        if (boss.alive && sprite.active) sprite.clearTint();
      });
    }
    this.publish(true);
  }

  forceBossAction(action: "charge" | "ring" | "summon"): void {
    const boss = [...this.hostiles.values()].find((enemy) => enemy.isBoss);
    if (boss) this.bossAction(boss, action);
  }

  private fireEnemyBullet(
    x: number,
    y: number,
    dx: number,
    dy: number,
    speed: number,
    damage: number,
  ): void {
    const aim = normalized(dx, dy);
    const bullet = this.enemyBullets
      .create(x + aim.x * 28, y + aim.y * 28, "enemy-projectile")
      .setDepth(24)
      .setData("born", this.time.now)
      .setData("damage", damage)
      .setVelocity(aim.x * speed, aim.y * speed) as Phaser.Physics.Arcade.Sprite;
    (bullet.body as Phaser.Physics.Arcade.Body).setCircle(7, 2, 2);
  }

  damagePlayer(
    amount: number,
    options?: { bypassIFrames?: boolean },
  ): void {
    if (this.phase !== "playing" || amount <= 0) return;
    const protectedNow =
      this.invulnerable || this.time.now < this.invulnerableUntil;
    if (protectedNow && !options?.bypassIFrames) return;
    this.health = Math.max(0, this.health - amount);
    this.run.damageTaken += amount;
    if (!options?.bypassIFrames) this.invulnerableUntil = this.time.now + 850;
    this.cameras.main.shake(100, 0.007);
    this.player.setTintFill(0xff5c53);
    this.time.delayedCall(110, () => {
      if (this.player.active) this.player.clearTint();
    });
    if (this.health <= 0) this.lose();
    this.publish(true);
  }

  setPlayerHp(hp: number): void {
    const alive = this.health > 0;
    this.health = Phaser.Math.Clamp(hp, 0, this.stats.maxHealth);
    if (alive && this.health <= 0 && this.phase === "playing") this.lose();
    this.publish(true);
  }

  setPlayerInvulnerable(value: boolean): void {
    this.invulnerable = value;
    this.player.setAlpha(value ? 0.72 : 1);
    this.publish(true);
  }

  private lose(): void {
    if (this.phase === "dead") return;
    this.endedAt = performance.now();
    this.run.elapsedMs = this.elapsed();
    this.phase = "dead";
    this.player.setVelocity(0, 0);
    this.physics.pause();
    this.emit("player-died", { roomId: this.room?.id });
    this.endOverlay("YOU DIED", "THE CELLAR CLAIMED ANOTHER CHILD");
  }

  private win(): void {
    if (this.phase === "won") return;
    this.endedAt = performance.now();
    this.run.elapsedMs = this.elapsed();
    this.phase = "won";
    this.player.setVelocity(0, 0);
    this.physics.pause();
    this.emit("run-won", { roomId: this.room?.id });
    this.endOverlay("THE DARKNESS BREAKS", "THREE FLOORS CONQUERED");
  }

  private togglePause(): void {
    if (this.phase === "playing") {
      this.phase = "paused";
      this.player.setVelocity(0, 0);
      this.physics.pause();
    } else if (this.phase === "paused") {
      this.phase = "playing";
      this.physics.resume();
    }
    this.publish(true);
  }

  private readInput(): InputState {
    let moveX = 0;
    let moveY = 0;
    let shootX = 0;
    let shootY = 0;
    let source: InputState["source"] = null;
    if (this.wasd && this.cursors) {
      moveX = (this.wasd.D.isDown ? 1 : 0) - (this.wasd.A.isDown ? 1 : 0);
      moveY = (this.wasd.S.isDown ? 1 : 0) - (this.wasd.W.isDown ? 1 : 0);
      shootX =
        (this.cursors.right.isDown ? 1 : 0) -
        (this.cursors.left.isDown ? 1 : 0);
      shootY =
        (this.cursors.down.isDown ? 1 : 0) -
        (this.cursors.up.isDown ? 1 : 0);
      if (moveX || moveY || shootX || shootY) source = "keyboard";
    }
    const touch = this.bridge.touch;
    if (
      touch.source === "touch" ||
      Math.hypot(touch.moveX, touch.moveY) > 0.05 ||
      Math.hypot(touch.shootX, touch.shootY) > 0.05
    ) {
      moveX = touch.moveX;
      moveY = touch.moveY;
      shootX = touch.shootX;
      shootY = touch.shootY;
      source = "touch";
    }
    const move = normalized(moveX, moveY);
    const shoot = normalized(shootX, shootY);
    return {
      moveX: move.x,
      moveY: move.y,
      shootX: shoot.x,
      shootY: shoot.y,
      source,
    };
  }

  private updatePlayer(time: number): void {
    const input = this.inputState;
    this.player.setVelocity(
      input.moveX * this.stats.moveSpeed,
      input.moveY * this.stats.moveSpeed,
    );
    if (Math.abs(input.moveX) > 0.05) this.player.setFlipX(input.moveX < 0);
    this.player.rotation =
      Math.sin(time * 0.014) *
      0.018 *
      Math.hypot(input.moveX, input.moveY);
    if (
      Math.hypot(input.shootX, input.shootY) > 0.1 &&
      time >= this.nextShot
    ) {
      this.fireVolley(input.shootX, input.shootY);
      this.nextShot = time + 1000 / Math.max(0.2, this.stats.fireRate);
    }
  }

  private fireVolley(dx: number, dy: number): void {
    const direction = normalized(dx, dy);
    const base = Math.atan2(direction.y, direction.x);
    const count = Math.max(1, Math.round(this.stats.projectiles));
    const spread =
      count > 1 ? Math.max(this.stats.spread, (count - 1) * 0.16) : 0;
    this.run.shotsFired += 1;
    for (let index = 0; index < count; index += 1) {
      const angle =
        base +
        (count === 1
          ? 0
          : -spread / 2 + (index / (count - 1)) * spread);
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      const tear = this.tears
        .create(this.player.x + x * 31, this.player.y + y * 31, "tear")
        .setDepth(25)
        .setVelocity(x * this.stats.shotSpeed, y * this.stats.shotSpeed)
        .setData("startX", this.player.x)
        .setData("startY", this.player.y)
        .setData("damage", this.stats.damage) as Phaser.Physics.Arcade.Sprite;
      (tear.body as Phaser.Physics.Arcade.Body).setCircle(8, 2, 2);
      if (this.appearance.includes("cracked-ampoule")) tear.setTint(0xffe85c);
      if (this.appearance.includes("mourning-rag")) tear.setScale(1.18);
      this.emit("projectile-fired", {
        roomId: this.room?.id,
        dx: x,
        dy: y,
      });
    }
    this.publish(true);
  }

  private updateProjectiles(): void {
    for (const object of this.tears.getChildren()) {
      const tear = object as Phaser.Physics.Arcade.Sprite;
      if (!tear.active) continue;
      const x = (tear.getData("startX") as number | undefined) ?? tear.x;
      const y = (tear.getData("startY") as number | undefined) ?? tear.y;
      if (Phaser.Math.Distance.Between(x, y, tear.x, tear.y) >= this.stats.range) {
        tear.destroy();
      }
    }
    for (const object of this.enemyBullets.getChildren()) {
      const bullet = object as Phaser.Physics.Arcade.Sprite;
      const born = (bullet.getData("born") as number | undefined) ?? this.time.now;
      if (bullet.active && this.time.now - born > 5200) bullet.destroy();
    }
  }

  private checkDoors(time: number): void {
    if (!this.room?.cleared || !this.floor || time < this.nextDoor) return;
    for (const id of this.room.neighbors) {
      const neighbor = this.floor.rooms.get(id);
      if (!neighbor) continue;
      const direction = directionBetween(this.room, neighbor);
      const outward =
        direction === "north"
          ? this.inputState.moveY < -0.25
          : direction === "south"
            ? this.inputState.moveY > 0.25
            : direction === "west"
              ? this.inputState.moveX < -0.25
              : this.inputState.moveX > 0.25;
      const near =
        direction === "north"
          ? this.player.y <= 82 && Math.abs(this.player.x - CX) < 72
          : direction === "south"
            ? this.player.y >= HEIGHT - 82 && Math.abs(this.player.x - CX) < 72
            : direction === "west"
              ? this.player.x <= 82 && Math.abs(this.player.y - CY) < 72
              : this.player.x >= WIDTH - 82 &&
                Math.abs(this.player.y - CY) < 72;
      if (outward && near) {
        this.phase = "transitioning";
        this.nextDoor = time + 450;
        this.cameras.main.fadeOut(75, 22, 13, 13);
        this.enterRoom(neighbor.id, direction);
        this.cameras.main.fadeIn(110, 22, 13, 13);
        return;
      }
    }
  }

  private checkHatch(): void {
    if (
      !this.hatchPresent ||
      !this.room ||
      this.room.kind !== "boss" ||
      !this.room.cleared ||
      this.floorNumber >= LAST_FLOOR ||
      this.inputState.moveY >= -0.25
    ) {
      return;
    }
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, CX, CY) > 48) {
      return;
    }
    this.phase = "transitioning";
    this.emit("floor-completed", { roomId: this.room.id });
    this.beginFloor(this.floorNumber + 1);
  }

  private drawRoom(room: Room): void {
    const random = new Random(`${this.seed}:${room.id}:art`);
    const palettes = [
      { floor: 0x594239, line: 0x6d5144, wall: 0x251918, trim: 0x3d2925 },
      { floor: 0x4f3a36, line: 0x684945, wall: 0x211619, trim: 0x392327 },
      { floor: 0x45363a, line: 0x60444d, wall: 0x1c151b, trim: 0x32212c },
    ];
    const palette = palettes[this.floorNumber - 1]!;
    const g = this.add.graphics().setDepth(-20);
    g.fillStyle(0x100b0b, 1).fillRect(0, 0, WIDTH, HEIGHT);
    g.fillStyle(palette.floor, 1).fillRoundedRect(51, 51, 858, 538, 24);
    for (let x = 75; x < WIDTH - 55; x += 82) {
      for (let y = 74; y < HEIGHT - 55; y += 70) {
        g.lineStyle(1, palette.line, random.next() > 0.5 ? 0.1 : 0.055)
          .strokeRoundedRect(x, y, 71, 59, 7);
      }
    }
    for (let index = 0; index < 17; index += 1) {
      const x = random.int(90, 870);
      const y = random.int(90, 550);
      const length = random.int(10, 32);
      g.lineStyle(random.next() > 0.75 ? 2 : 1, 0x26191a, 0.48)
        .beginPath()
        .moveTo(x, y)
        .lineTo(x + length, y + random.int(-8, 8))
        .lineTo(x + length + random.int(-5, 8), y + random.int(3, 15))
        .strokePath();
    }
    for (let index = 0; index < 8; index += 1) {
      g.fillStyle(0x2a171a, random.next() * 0.13 + 0.04).fillEllipse(
        random.int(90, 870),
        random.int(90, 550),
        random.int(20, 68),
        random.int(9, 29),
      );
    }
    g.fillStyle(palette.wall, 1)
      .fillRect(0, 0, WIDTH, 48)
      .fillRect(0, HEIGHT - 48, WIDTH, 48)
      .fillRect(0, 0, 48, HEIGHT)
      .fillRect(WIDTH - 48, 0, 48, HEIGHT);
    g.fillStyle(palette.trim, 1)
      .fillRect(0, 42, WIDTH, 16)
      .fillRect(0, HEIGHT - 58, WIDTH, 16)
      .fillRect(42, 0, 16, HEIGHT)
      .fillRect(WIDTH - 58, 0, 16, HEIGHT);
    g.lineStyle(3, 0x0d090a, 0.65).strokeRoundedRect(49, 49, 862, 542, 20);
    this.roomObjects.push(g);

    const title = this.add
      .text(CX, 25, room.title, {
        fontFamily: "Georgia, serif",
        fontSize: "12px",
        color: room.kind === "boss" ? "#e8a69e" : "#bda99b",
        letterSpacing: 2,
        stroke: "#130b0c",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(50);
    this.roomObjects.push(title);
    this.createSolids(room, random);
    this.createDoors(room);
  }

  private addSolid(
    x: number,
    y: number,
    width: number,
    height: number,
  ): Phaser.GameObjects.Rectangle {
    const rectangle = this.add
      .rectangle(x, y, width, height, 0, 0)
      .setVisible(false);
    this.physics.add.existing(rectangle, true);
    this.solids.add(rectangle);
    return rectangle;
  }

  private createSolids(room: Room, random: Random): void {
    const directions = new Set<Direction>();
    for (const id of room.neighbors) {
      const neighbor = this.floor?.rooms.get(id);
      if (neighbor) directions.add(directionBetween(room, neighbor));
    }
    const gap = 150;
    const horizontal = (WIDTH - gap) / 2;
    const vertical = (HEIGHT - gap) / 2;
    this.addSolid(horizontal / 2, 27, horizontal, 54);
    this.addSolid(WIDTH - horizontal / 2, 27, horizontal, 54);
    this.addSolid(horizontal / 2, HEIGHT - 27, horizontal, 54);
    this.addSolid(WIDTH - horizontal / 2, HEIGHT - 27, horizontal, 54);
    this.addSolid(27, vertical / 2, 54, vertical);
    this.addSolid(27, HEIGHT - vertical / 2, 54, vertical);
    this.addSolid(WIDTH - 27, vertical / 2, 54, vertical);
    this.addSolid(WIDTH - 27, HEIGHT - vertical / 2, 54, vertical);
    for (const step of STEPS) {
      if (directions.has(step.direction)) continue;
      if (step.direction === "north") this.addSolid(CX, 27, gap, 54);
      if (step.direction === "south") this.addSolid(CX, HEIGHT - 27, gap, 54);
      if (step.direction === "west") this.addSolid(27, CY, 54, gap);
      if (step.direction === "east") this.addSolid(WIDTH - 27, CY, 54, gap);
    }
    if (room.kind === "normal") {
      const positions = random.shuffle([
        { x: 310, y: 225 },
        { x: 650, y: 225 },
        { x: 310, y: 415 },
        { x: 650, y: 415 },
        { x: 480, y: 205 },
        { x: 480, y: 435 },
      ]);
      for (let index = 0; index < random.int(1, 3); index += 1) {
        const position = positions[index]!;
        const rock = this.solids
          .create(position.x, position.y, "rock")
          .setDepth(8) as Phaser.Physics.Arcade.Sprite;
        rock.refreshBody();
      }
    }
  }

  private createDoors(room: Room): void {
    for (const id of room.neighbors) {
      const neighbor = this.floor?.rooms.get(id);
      if (!neighbor) continue;
      const direction = directionBetween(room, neighbor);
      const visual = this.add.graphics().setDepth(12);
      const runtime: DoorRuntime = { direction, visual };
      this.roomObjects.push(visual);
      if (!room.cleared) {
        const horizontal = direction === "north" || direction === "south";
        const point = APPROACH[direction];
        const blocker = this.add
          .rectangle(
            direction === "west"
              ? 50
              : direction === "east"
                ? WIDTH - 50
                : point.x,
            direction === "north"
              ? 50
              : direction === "south"
                ? HEIGHT - 50
                : point.y,
            horizontal ? 142 : 42,
            horizontal ? 42 : 142,
            0,
            0,
          )
          .setVisible(false);
        this.physics.add.existing(blocker, true);
        this.solids.add(blocker);
        runtime.blocker = blocker;
      }
      this.paintDoor(runtime, room.cleared);
      this.doors.set(direction, runtime);
    }
  }

  private paintDoor(door: DoorRuntime, open: boolean): void {
    const g = door.visual;
    g.clear();
    const horizontal =
      door.direction === "north" || door.direction === "south";
    const x =
      door.direction === "west"
        ? 35
        : door.direction === "east"
          ? WIDTH - 35
          : CX;
    const y =
      door.direction === "north"
        ? 35
        : door.direction === "south"
          ? HEIGHT - 35
          : CY;
    const width = horizontal ? 132 : 62;
    const height = horizontal ? 62 : 132;
    g.fillStyle(0x10090b, 1)
      .fillRoundedRect(x - width / 2, y - height / 2, width, height, 14)
      .lineStyle(5, 0x5b3a30, 1)
      .strokeRoundedRect(x - width / 2, y - height / 2, width, height, 14);
    if (open) {
      g.lineStyle(3, 0x9a6d47, 0.45).strokeRoundedRect(
        x - width / 2 + 8,
        y - height / 2 + 8,
        width - 16,
        height - 16,
        10,
      );
    } else {
      g.fillStyle(0x3b211e, 1);
      if (horizontal) {
        for (let offset = -44; offset <= 44; offset += 22) {
          g.fillRoundedRect(x + offset - 6, y - 28, 12, 56, 4);
        }
        g.fillRect(x - 58, y - 6, 116, 12);
      } else {
        for (let offset = -44; offset <= 44; offset += 22) {
          g.fillRoundedRect(x - 28, y + offset - 6, 56, 12, 4);
        }
        g.fillRect(x - 6, y - 58, 12, 116);
      }
    }
  }

  private chooseItem(salt: string): Item {
    const start = hashString(`${this.seed}:${salt}:item`) % ITEMS.length;
    for (let offset = 0; offset < ITEMS.length; offset += 1) {
      const item = ITEMS[(start + offset) % ITEMS.length]!;
      if (!this.inventory.some((owned) => owned.id === item.id)) return item;
    }
    return ITEMS[start]!;
  }

  private spawnPickup(id: string): void {
    this.destroyPickup();
    const item = ITEMS.find((candidate) => candidate.id === id);
    if (!item) return;
    const glow = this.add
      .circle(CX, CY - 15, 30, color(item.color), 0.16)
      .setStrokeStyle(2, color(item.color), 0.34)
      .setDepth(10);
    const pedestal = this.add.graphics().setDepth(9);
    pedestal
      .fillStyle(0x2b2020, 1)
      .fillEllipse(CX, CY + 19, 68, 24)
      .fillStyle(0x756059, 1)
      .fillRoundedRect(CX - 23, CY + 2, 46, 23, 7)
      .lineStyle(3, 0x241819, 1)
      .strokeRoundedRect(CX - 23, CY + 2, 46, 23, 7);
    const sprite = this.add
      .sprite(CX, CY - 17, `item-${id}`)
      .setDepth(11)
      .setScale(1.05);
    this.pickup = { id, sprite, glow, pedestal, baseY: CY - 17 };
  }

  private updatePickup(time: number): void {
    if (!this.pickup || !this.room) return;
    this.pickup.sprite.y = this.pickup.baseY + Math.sin(time * 0.0045) * 5;
    this.pickup.sprite.rotation = Math.sin(time * 0.002) * 0.08;
    this.pickup.glow.setScale(1 + Math.sin(time * 0.003) * 0.07);
    if (
      Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.pickup.sprite.x,
        this.pickup.sprite.y,
      ) <= 43
    ) {
      this.collectItem(this.pickup.id);
    }
  }

  private collectItem(id: string): void {
    const item = ITEMS.find((candidate) => candidate.id === id);
    if (!item || !this.room || this.room.itemCollected) return;
    this.room.itemCollected = true;
    this.inventory.push({ id: item.id, name: item.name, color: item.color });
    if (!this.appearance.includes(id)) this.appearance.push(id);
    this.run.itemsCollected += 1;
    if (id === "brine-bulb") this.stats.fireRate += 0.9;
    if (id === "gravecap") {
      this.stats.maxHealth += 2;
      this.health += 2;
      this.stats.damage += 1.25;
      this.stats.moveSpeed += 14;
      this.stats.range += 35;
    }
    if (id === "thorn-crown") this.stats.damage += 1.05;
    if (id === "cracked-ampoule") {
      this.stats.fireRate += 1.3;
      this.stats.range = Math.max(230, this.stats.range - 75);
    }
    if (id === "marrow-serum") {
      this.stats.moveSpeed += 34;
      this.stats.damage += 0.75;
    }
    if (id === "mourning-rag") {
      this.stats.fireRate += 0.65;
      this.stats.maxHealth += 1;
      this.health += 1;
    }
    this.health = Math.min(this.health, this.stats.maxHealth);
    this.toastSequence += 1;
    this.toast = {
      id: this.toastSequence,
      title: item.name,
      detail: item.detail,
    };
    this.toastEnd = this.time.now + 2400;
    this.destroyPickup();
    this.refreshAppearance();
    this.cameras.main.flash(120, 234, 212, 157, false);
    this.publish(true);
  }

  private spawnHatch(): void {
    if (this.hatchPresent) return;
    this.hatchPresent = true;
    const glow = this.add
      .ellipse(CX, CY + 3, 112, 58, 0xe6bb74, 0.1)
      .setDepth(6);
    const hatch = this.add.graphics().setDepth(7);
    hatch
      .fillStyle(0x100b0d, 1)
      .fillEllipse(CX, CY + 5, 76, 38)
      .lineStyle(5, 0x6e4c32, 1)
      .strokeEllipse(CX, CY + 5, 76, 38)
      .lineStyle(2, 0xc89f64, 0.45)
      .strokeEllipse(CX, CY + 5, 58, 27);
    const hint = this.add
      .text(CX, CY + 46, "HOLD W TO DESCEND", {
        fontFamily: "Georgia, serif",
        fontSize: "11px",
        color: "#cfb082",
        stroke: "#150c0d",
        strokeThickness: 3,
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(8);
    this.roomObjects.push(glow, hatch, hint);
  }

  private refreshAppearance(): void {
    this.appearanceObjects.forEach((object) => object.destroy());
    this.appearanceObjects = [];
    if (!this.player) return;
    this.player.clearTint();
    const g = this.add.graphics().setDepth(31);
    if (this.appearance.includes("thorn-crown")) {
      g.fillStyle(0x2a2021, 1)
        .beginPath()
        .moveTo(-20, -20)
        .lineTo(-9, -39)
        .lineTo(-2, -18)
        .fillPath()
        .beginPath()
        .moveTo(20, -20)
        .lineTo(9, -39)
        .lineTo(2, -18)
        .fillPath();
    }
    if (this.appearance.includes("brine-bulb")) {
      g.lineStyle(3, 0x95cbe8, 0.8).strokeEllipse(0, -30, 52, 14);
    }
    if (this.appearance.includes("gravecap")) {
      g.fillStyle(0xe6ded0, 1)
        .fillRect(-4, -37, 8, 12)
        .fillStyle(0xb63c37, 1)
        .fillEllipse(0, -40, 32, 15)
        .fillStyle(0xf1d9bc, 1)
        .fillCircle(-7, -42, 3)
        .fillCircle(8, -38, 3);
      this.player.setTint(0xffe6d4);
    }
    if (this.appearance.includes("marrow-serum")) {
      g.fillStyle(0x7ca63d, 0.85)
        .fillCircle(-23, 10, 6)
        .fillCircle(23, 10, 6);
    }
    if (this.appearance.includes("mourning-rag")) {
      g.fillStyle(0x7bc5ee, 0.75)
        .fillEllipse(-17, -5, 7, 17)
        .fillEllipse(17, -5, 7, 17);
    }
    g.setPosition(this.player.x, this.player.y);
    this.appearanceObjects.push(g);
  }

  private updateAppearance(time: number): void {
    for (const object of this.appearanceObjects) {
      const g = object as Phaser.GameObjects.Graphics;
      g.setPosition(this.player.x, this.player.y - Math.sin(time * 0.012) * 1.3);
    }
  }

  private deathEffect(x: number, y: number, boss: boolean): void {
    const count = boss ? 18 : 7;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const distance = boss ? 35 + (index % 4) * 12 : 17 + (index % 3) * 7;
      const drop = this.add
        .circle(
          x,
          y,
          boss ? 5 + (index % 4) * 1.5 : 3 + (index % 3),
          index % 3 === 0 ? 0x4b1018 : 0x7e1c20,
          0.82,
        )
        .setDepth(7);
      this.roomObjects.push(drop);
      this.tweens.add({
        targets: drop,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: boss ? 0.46 : 0.34,
        scale: boss ? 1.6 : 1.25,
        duration: 260 + index * 9,
        ease: "Cubic.Out",
      });
    }
  }

  private endOverlay(title: string, subtitle: string): void {
    this.clearOverlay();
    const shade = this.add
      .rectangle(CX, CY, WIDTH, HEIGHT, 0x090608, 0.74)
      .setDepth(100);
    const heading = this.add
      .text(CX, CY - 35, title, {
        fontFamily: "Georgia, serif",
        fontStyle: "bold",
        fontSize: "38px",
        color: this.phase === "won" ? "#e7cf91" : "#c44745",
        stroke: "#12090b",
        strokeThickness: 8,
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setDepth(101);
    const detail = this.add
      .text(CX, CY + 27, subtitle, {
        fontFamily: "Georgia, serif",
        fontSize: "13px",
        color: "#c0aaa0",
        stroke: "#12090b",
        strokeThickness: 4,
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setDepth(101);
    this.overlayObjects = [shade, heading, detail];
    this.publish(true);
  }

  private drawTitle(): void {
    const background = this.add.graphics().setDepth(-30);
    background.fillStyle(0x100a0c, 1).fillRect(0, 0, WIDTH, HEIGHT);
    for (let index = 0; index < 17; index += 1) {
      background
        .lineStyle(2, index % 2 ? 0x2f1d20 : 0x231619, 0.35)
        .strokeCircle(CX, CY, 420 - index * 20);
    }
    const sigil = this.add.graphics().setDepth(-25);
    sigil
      .lineStyle(5, 0x542b30, 0.42)
      .strokeCircle(CX, CY + 14, 148)
      .beginPath()
      .moveTo(CX, CY - 125)
      .lineTo(CX - 128, CY + 88)
      .lineTo(CX + 128, CY + 88)
      .closePath()
      .strokePath();
    const title = this.add
      .text(CX, CY - 48, "TEARFALL", {
        fontFamily: "Georgia, serif",
        fontStyle: "bold",
        fontSize: "58px",
        color: "#d3b6a6",
        stroke: "#2b1216",
        strokeThickness: 10,
        letterSpacing: 7,
      })
      .setOrigin(0.5)
      .setDepth(2);
    const subtitle = this.add
      .text(CX, CY + 27, "A CELLAR DESCENT", {
        fontFamily: "Georgia, serif",
        fontSize: "16px",
        color: "#8d6663",
        stroke: "#160b0d",
        strokeThickness: 5,
        letterSpacing: 5,
      })
      .setOrigin(0.5)
      .setDepth(2);
    const prompt = this.add
      .text(CX, CY + 102, "PRESS ENTER OR START", {
        fontFamily: "Georgia, serif",
        fontSize: "12px",
        color: "#c79f78",
        stroke: "#160b0d",
        strokeThickness: 4,
        letterSpacing: 2,
      })
      .setOrigin(0.5)
      .setDepth(2);
    this.tweens.add({
      targets: prompt,
      alpha: 0.35,
      duration: 850,
      yoyo: true,
      repeat: -1,
    });
    this.titleObjects = [background, sigil, title, subtitle, prompt];
  }

  private clearRoom(): void {
    this.hostiles.clear();
    this.enemyArchive.clear();
    this.enemies?.clear(true, true);
    this.tears?.clear(true, true);
    this.enemyBullets?.clear(true, true);
    this.solids?.clear(true, true);
    this.doors.clear();
    this.destroyPickup();
    for (const object of this.roomObjects) {
      if (object.active) object.destroy();
    }
    this.roomObjects = [];
    this.hatchPresent = false;
  }

  private clearRuntime(): void {
    if (this.enemies) this.clearRoom();
    this.room = null;
    this.floor = null;
    this.bridge.clearTouch();
  }

  private clearOverlay(): void {
    this.overlayObjects.forEach((object) => object.destroy());
    this.overlayObjects = [];
  }

  private destroyPickup(): void {
    if (!this.pickup) return;
    this.pickup.sprite.destroy();
    this.pickup.glow.destroy();
    this.pickup.pedestal.destroy();
    this.pickup = null;
  }

  private emit(
    type: DebugEvent["type"],
    values: Partial<Omit<DebugEvent, "seq" | "type" | "floor">> = {},
  ): void {
    this.eventSequence += 1;
    this.eventLog.push({
      seq: this.eventSequence,
      type,
      floor: this.floorNumber,
      ...values,
    });
  }

  getEvents(after = 0): DebugEvent[] {
    return this.eventLog
      .filter((event) => event.seq > after)
      .map((event) => ({ ...event }));
  }

  placePlayer(x: number, y: number): void {
    this.player.setPosition(
      Phaser.Math.Clamp(x, 17, WIDTH - 17),
      Phaser.Math.Clamp(y, 17, HEIGHT - 17),
    );
    this.player.setVelocity(0, 0);
    this.publish(true);
  }

  private elapsed(): number {
    if (!this.startedAt) return 0;
    return Math.max(
      0,
      Math.round((this.endedAt || performance.now()) - this.startedAt),
    );
  }

  private doorSnapshots(): DoorSnapshot[] {
    if (!this.room || !this.floor) return [];
    const order: Record<Direction, number> = {
      north: 0,
      east: 1,
      south: 2,
      west: 3,
    };
    return [...this.room.neighbors]
      .map((id): DoorSnapshot | null => {
        const neighbor = this.floor?.rooms.get(id);
        if (!neighbor || !this.room) return null;
        const direction = directionBetween(this.room, neighbor);
        const open = this.room.cleared;
        return {
          id: `${this.room.id}:${direction}:${neighbor.id}`,
          direction,
          toRoomId: neighbor.id,
          open,
          blockerEnabled: !open,
          triggerEnabled: open,
          approach: { ...APPROACH[direction] },
        };
      })
      .filter((door): door is DoorSnapshot => door !== null)
      .sort((a, b) => order[a.direction] - order[b.direction]);
  }

  private mapSnapshots(): MapRoomSnapshot[] {
    if (!this.floor) return [];
    return [...this.floor.rooms.values()].map((room) => ({
      id: room.id,
      x: room.x,
      y: room.y,
      kind: room.kind,
      visited: room.visited,
      cleared: room.cleared,
      current: room.id === this.room?.id,
      neighbors: [...room.neighbors],
    }));
  }

  makeSnapshot(): GameSnapshot {
    const boss = [...this.enemyArchive.values()].find((enemy) => enemy.isBoss);
    const run = { ...this.run, elapsedMs: this.elapsed() };
    const roomSnapshot: GameSnapshot["room"] = this.room
      ? {
          id: this.room.id,
          kind: this.room.kind,
          status: this.room.cleared ? "cleared" : "active",
          title: this.room.title,
          hostilesAlive: this.hostiles.size,
          bossHealth: boss ? Math.max(0, boss.hp) : null,
          bossMaxHealth: boss?.maxHp ?? null,
          doors: this.doorSnapshots(),
        }
      : {
          id: this.phase === "title" ? "title" : "loading",
          kind: "start",
          status: "cleared",
          title: this.phase === "title" ? "TEARFALL" : "WAKING UP...",
          hostilesAlive: 0,
          bossHealth: null,
          bossMaxHealth: null,
          doors: [],
        };
    if (
      this.room?.kind === "boss" &&
      this.room.cleared &&
      this.floorNumber < LAST_FLOOR
    ) {
      roomSnapshot.floorExit = {
        open: true,
        approach: { x: CX, y: CY, key: "w" },
      };
    }
    return {
      ready: this.phase !== "loading",
      phase: this.phase,
      seed: this.seed,
      floor: this.floorNumber,
      floorName: FLOOR_NAMES[this.floorNumber - 1] ?? FLOOR_NAMES[0]!,
      health: this.health,
      stats: { ...this.stats },
      run,
      room: roomSnapshot,
      dungeon: {
        rooms: this.mapSnapshots(),
        bossRoomId: this.floor?.bossRoomId ?? "",
      },
      inventory: this.inventory.map((item) => ({ ...item })),
      toast: this.toast ? { ...this.toast } : null,
    };
  }

  makeDebugSnapshot(): DebugSnapshot {
    const snapshot = this.makeSnapshot();
    const body = this.player?.body as Phaser.Physics.Arcade.Body | null;
    return {
      ...snapshot,
      player: {
        x: this.player?.x ?? CX,
        y: this.player?.y ?? CY,
        vx: body?.velocity.x ?? 0,
        vy: body?.velocity.y ?? 0,
        hp: this.health,
        maxHp: this.stats.maxHealth,
        invulnerable:
          this.invulnerable ||
          (this.time?.now ?? 0) < this.invulnerableUntil,
        appearance: [...this.appearance],
        stats: { ...this.stats },
      },
      room: {
        ...snapshot.room,
        enemies: [...this.enemyArchive.values()].map((enemy) => ({
          id: enemy.id,
          kind: enemy.kind,
          hp: enemy.hp,
          maxHp: enemy.maxHp,
          alive: enemy.alive,
          isBoss: enemy.isBoss,
        })),
      },
      input: { ...this.inputState },
      projectileCount:
        (this.tears?.countActive(true) ?? 0) +
        (this.enemyBullets?.countActive(true) ?? 0),
    };
  }

  private publish(force: boolean): void {
    const now = this.time?.now ?? 0;
    if (!force && now - this.lastPublish < 90) return;
    this.lastPublish = now;
    this.bridge.publish(this.makeSnapshot());
  }

  async settle(): Promise<void> {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 45));
    this.publish(true);
  }

  private generateTextures(): void {
    if (this.textures.exists("player")) return;
    const make = (
      key: string,
      width: number,
      height: number,
      draw: (g: Phaser.GameObjects.Graphics) => void,
    ): void => {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      draw(g);
      g.generateTexture(key, width, height);
      g.destroy();
    };

    make("player", 52, 66, (g) => {
      g.fillStyle(0x130d0e, 0.45).fillEllipse(26, 61, 35, 9);
      g.lineStyle(4, 0x2b1a1a, 1)
        .fillStyle(0xc88f79, 1)
        .fillRoundedRect(15, 38, 22, 22, 8)
        .strokeRoundedRect(15, 38, 22, 22, 8)
        .fillStyle(0xe5b39b, 1)
        .fillCircle(26, 27, 22)
        .strokeCircle(26, 27, 22)
        .fillStyle(0x171113, 1)
        .fillCircle(18, 25, 4)
        .fillCircle(34, 25, 4)
        .fillStyle(0x96d3ef, 0.92)
        .fillEllipse(17, 34, 5, 14)
        .fillEllipse(35, 34, 5, 14)
        .lineStyle(2, 0x6c433e, 1)
        .strokeEllipse(26, 39, 9, 5);
    });

    make("enemy-fly", 42, 42, (g) => {
      g.fillStyle(0x110b0d, 0.35).fillEllipse(21, 36, 28, 7);
      g.lineStyle(3, 0x26151a, 1)
        .fillStyle(0xc6b2a1, 0.75)
        .fillEllipse(9, 17, 18, 12)
        .fillEllipse(33, 17, 18, 12)
        .strokeEllipse(9, 17, 18, 12)
        .strokeEllipse(33, 17, 18, 12)
        .fillStyle(0x5f2025, 1)
        .fillCircle(21, 23, 12)
        .strokeCircle(21, 23, 12)
        .fillStyle(0xef4e48, 1)
        .fillCircle(17, 20, 3)
        .fillCircle(25, 20, 3);
    });

    make("enemy-summon", 34, 34, (g) => {
      g.lineStyle(3, 0x241219, 1)
        .fillStyle(0x92516b, 0.72)
        .fillEllipse(7, 13, 14, 10)
        .fillEllipse(27, 13, 14, 10)
        .fillStyle(0x491827, 1)
        .fillCircle(17, 19, 10)
        .strokeCircle(17, 19, 10)
        .fillStyle(0xf49aba, 1)
        .fillCircle(14, 17, 2.5)
        .fillCircle(20, 17, 2.5);
    });

    make("enemy-charger", 54, 54, (g) => {
      g.fillStyle(0x100a0b, 0.4).fillEllipse(27, 48, 42, 10);
      g.lineStyle(4, 0x31191c, 1)
        .fillStyle(0x9a413d, 1)
        .fillRoundedRect(7, 9, 40, 39, 15)
        .strokeRoundedRect(7, 9, 40, 39, 15)
        .fillStyle(0xc9685d, 1)
        .fillEllipse(27, 21, 34, 22)
        .fillStyle(0x211115, 1)
        .fillCircle(18, 22, 4)
        .fillCircle(36, 22, 4)
        .fillStyle(0xd9bd9b, 1)
        .fillRoundedRect(11, 3, 8, 15, 3)
        .fillRoundedRect(35, 3, 8, 15, 3);
    });

    make("enemy-shooter", 50, 50, (g) => {
      g.fillStyle(0x100b0b, 0.38).fillEllipse(25, 45, 38, 9);
      g.lineStyle(4, 0x20201a, 1)
        .fillStyle(0x6f7550, 1)
        .fillCircle(25, 27, 20)
        .strokeCircle(25, 27, 20)
        .fillStyle(0x303723, 1)
        .fillEllipse(25, 18, 20, 13)
        .fillStyle(0xc6cc90, 1)
        .fillCircle(18, 27, 3)
        .fillCircle(32, 27, 3)
        .fillStyle(0x171511, 1)
        .fillCircle(18, 27, 1.5)
        .fillCircle(32, 27, 1.5)
        .fillStyle(0x2b1717, 1)
        .fillEllipse(25, 38, 11, 7);
    });

    make("enemy-boss", 106, 106, (g) => {
      g.fillStyle(0x0e080a, 0.48).fillEllipse(53, 96, 82, 18);
      g.lineStyle(6, 0x260f15, 1)
        .fillStyle(0x782b37, 1)
        .fillEllipse(53, 57, 82, 76)
        .strokeEllipse(53, 57, 82, 76)
        .fillStyle(0xaa4650, 1)
        .fillEllipse(53, 39, 65, 51)
        .fillStyle(0x1c0d11, 1)
        .fillCircle(38, 43, 8)
        .fillCircle(68, 43, 8)
        .fillStyle(0xf0aaa2, 1)
        .fillCircle(38, 42, 2.5)
        .fillCircle(68, 42, 2.5)
        .fillStyle(0x180b0f, 1)
        .fillEllipse(53, 69, 28, 17)
        .fillStyle(0xdfc3a4, 1)
        .fillRoundedRect(35, 70, 7, 14, 2)
        .fillRoundedRect(64, 70, 7, 14, 2);
      g.fillStyle(0x4e1d29, 1)
        .beginPath()
        .moveTo(25, 25)
        .lineTo(10, 2)
        .lineTo(39, 18)
        .fillPath()
        .beginPath()
        .moveTo(81, 25)
        .lineTo(96, 2)
        .lineTo(67, 18)
        .fillPath();
    });

    make("tear", 20, 20, (g) => {
      g.fillStyle(0x0d1118, 0.5)
        .fillCircle(11, 12, 8)
        .lineStyle(2, 0x2e607a, 1)
        .fillStyle(0x75c8ee, 1)
        .fillCircle(10, 9, 8)
        .strokeCircle(10, 9, 8)
        .fillStyle(0xc9edff, 0.7)
        .fillCircle(7, 6, 2.5);
    });

    make("enemy-projectile", 18, 18, (g) => {
      g.lineStyle(2, 0x3a111a, 1)
        .fillStyle(0xb53646, 1)
        .fillCircle(9, 9, 7)
        .strokeCircle(9, 9, 7)
        .fillStyle(0xf08b86, 0.65)
        .fillCircle(7, 6, 2);
    });

    make("rock", 62, 52, (g) => {
      g.fillStyle(0x100b0b, 0.35).fillEllipse(31, 46, 48, 10);
      g.lineStyle(4, 0x2c2423, 1)
        .fillStyle(0x625852, 1)
        .fillRoundedRect(6, 8, 50, 38, 13)
        .strokeRoundedRect(6, 8, 50, 38, 13)
        .fillStyle(0x82736b, 0.7)
        .fillEllipse(24, 18, 23, 11)
        .fillEllipse(43, 28, 13, 16);
    });

    for (const item of ITEMS) {
      make(`item-${item.id}`, 44, 44, (g) => {
        const itemColor = color(item.color);
        g.fillStyle(0x100b0d, 0.5).fillEllipse(22, 39, 32, 7);
        g.lineStyle(3, 0x241419, 1);
        if (item.id === "brine-bulb") {
          g.fillStyle(itemColor, 1).fillCircle(22, 23, 14).strokeCircle(22, 23, 14);
          g.fillStyle(0x8caf62, 1)
            .beginPath()
            .moveTo(22, 10)
            .lineTo(15, 1)
            .lineTo(26, 7)
            .lineTo(31, 0)
            .lineTo(29, 12)
            .fillPath();
        } else if (item.id === "gravecap") {
          g.fillStyle(0xe7d9bd, 1)
            .fillRoundedRect(17, 21, 10, 18, 4)
            .fillStyle(itemColor, 1)
            .fillEllipse(22, 18, 35, 22)
            .strokeEllipse(22, 18, 35, 22)
            .fillStyle(0xf2d7b7, 1)
            .fillCircle(14, 15, 3)
            .fillCircle(27, 11, 3);
        } else if (item.id === "thorn-crown") {
          g.lineStyle(5, itemColor, 1)
            .beginPath()
            .moveTo(22, 5)
            .lineTo(22, 14)
            .lineTo(6, 34)
            .lineTo(38, 34)
            .lineTo(22, 14)
            .strokePath();
        } else if (item.id === "cracked-ampoule") {
          g.fillStyle(itemColor, 1)
            .fillCircle(22, 22, 16)
            .strokeCircle(22, 22, 16)
            .fillStyle(0x442612, 1)
            .fillRoundedRect(19, 8, 7, 25, 3);
        } else if (item.id === "marrow-serum") {
          g.fillStyle(itemColor, 1)
            .fillRoundedRect(7, 17, 30, 12, 5)
            .strokeRoundedRect(7, 17, 30, 12, 5)
            .fillStyle(0xd7d0bd, 1)
            .fillRoundedRect(33, 12, 6, 22, 2);
        } else {
          g.fillStyle(itemColor, 1)
            .fillRoundedRect(8, 10, 28, 26, 10)
            .strokeRoundedRect(8, 10, 28, 26, 10)
            .fillStyle(0xc8e9f5, 0.75)
            .fillCircle(16, 18, 4)
            .fillCircle(28, 17, 3);
        }
      });
    }
  }
}

/**
 * Build a Phaser 3.90 game and wait until its scene and bridge are ready.
 * GameClient imports this module only in a browser effect.
 */
export async function createDungeonGame(
  parent: HTMLElement | string,
  bridge: GameBridge,
): Promise<Phaser.Game> {
  let resolveScene!: (scene: DungeonScene) => void;
  const sceneReady = new Promise<DungeonScene>((resolve) => {
    resolveScene = resolve;
  });
  const scene = new DungeonScene(bridge, resolveScene);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WIDTH,
    height: HEIGHT,
    backgroundColor: "#100a0c",
    scene,
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    render: {
      antialias: true,
      roundPixels: true,
      powerPreference: "high-performance",
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: { activePointers: 3 },
    fps: { target: 60, min: 30 },
    audio: { noAudio: true },
  });
  const activeScene = await sceneReady;
  const e2e =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("e2e") === "1";
  if (e2e) {
    const api: IsaacE2E = {
      version: 1,
      ready: Promise.resolve(),
      snapshot: () => activeScene.makeDebugSnapshot(),
      events: (after = 0) => activeScene.getEvents(after),
      reset: async ({ seed }) => {
        activeScene.startRun(seed);
        await activeScene.settle();
      },
      placePlayer: async (x, y) => {
        activeScene.placePlayer(x, y);
        await activeScene.settle();
      },
      damageEntity: async (id, amount) => {
        activeScene.damageEntity(id, amount);
        await activeScene.settle();
      },
      damagePlayer: async (amount, options) => {
        activeScene.damagePlayer(amount, options);
        await activeScene.settle();
      },
      setPlayerHp: async (hp) => {
        activeScene.setPlayerHp(hp);
        await activeScene.settle();
      },
      setPlayerInvulnerable: async (value) => {
        activeScene.setPlayerInvulnerable(value);
        await activeScene.settle();
      },
      forceBossAction: async (action) => {
        activeScene.forceBossAction(action);
        await activeScene.settle();
      },
      settle: () => activeScene.settle(),
    };
    window.__ISAAC_E2E__ = api;
  }
  game.events.once(Phaser.Core.Events.DESTROY, () => {
    if (e2e && typeof window !== "undefined") delete window.__ISAAC_E2E__;
  });
  return game;
}

export default createDungeonGame;
