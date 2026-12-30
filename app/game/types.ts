import type { Expedition } from "./campaign";
export type GamePhase =
  | "loading"
  | "title"
  | "playing"
  | "paused"
  | "transitioning"
  | "dead"
  | "won";

export type RoomKind = "start" | "normal" | "treasure" | "boss";
export type Direction = "north" | "south" | "west" | "east";
export type EnemyKind = "fly" | "charger" | "shooter" | "boss" | "summon" | import("./art/bestiary").NewMob;

export interface PlayerStats {
  maxHealth: number;
  damage: number;
  fireRate: number;
  moveSpeed: number;
  range: number;
  shotSpeed: number;
  projectiles: number;
  spread: number;
}

export interface RunStats {
  kills: number;
  roomsCleared: number;
  bossesDefeated: number;
  itemsCollected: number;
  damageTaken: number;
  shotsFired: number;
  elapsedMs: number;
}

export interface MapRoomSnapshot {
  id: string;
  x: number;
  y: number;
  kind: RoomKind;
  visited: boolean;
  cleared: boolean;
  current: boolean;
  hasRelic: boolean;
  neighbors: string[];
}

export interface DoorSnapshot {
  id: string;
  direction: Direction;
  toRoomId: string;
  open: boolean;
  blockerEnabled: boolean;
  triggerEnabled: boolean;
  approach: {
    x: number;
    y: number;
    key: "w" | "a" | "s" | "d";
  };
}

export interface EnemySnapshot {
  role?: import("./encounter").Role;
  elite?: boolean;
  armor?: number;
  frozenUntil?: number;
  id: string;
  x: number;
  y: number;
  state: string;
  vx: number;
  vy: number;
  aimX: number;
  aimY: number;
  action?: string;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  alive: boolean;
  isBoss: boolean;
}

export interface GameSnapshot {
  ready: boolean;
  config: Expedition;
  station?: import("./campaign").Station;
  mission?: import("./encounter").EncounterSnapshot;
  magic: { cooldowns:number[]; maximum:number[]; ranks:number[]; casts:number; shield:boolean; ward?:boolean };
  combat: { combo:number; maximum:number; remainingMs:number; empowered:boolean };
  phase: GamePhase;
  seed: string;
  floor: number;
  floorName: string;
  health: number;
  stats: PlayerStats;
  run: RunStats;
  room: {
    id: string;
    kind: RoomKind;
    status: "active" | "cleared";
    title: string;
    hostilesAlive: number;
    bossHealth: number | null;
    bossMaxHealth: number | null;
    pickup?: string;
    doors: DoorSnapshot[];
    floorExit?: {
      open: boolean;
      approach: { x: number; y: number; key: "w" };
    };
  };
  dungeon: {
    rooms: MapRoomSnapshot[];
    bossRoomId: string;
  };
  inventory: Array<{
    id: string;
    name: string;
    color: string;
  }>;
  toast: {
    id: number;
    title: string;
    detail: string;
  } | null;
}

export interface DebugEvent {
  seq: number;
  type:
    | "run-started"
    | "room-entered"
    | "enemy-died"
    | "room-cleared"
    | "door-opened"
    | "projectile-fired"
    | "boss-defeated"
    | "floor-completed"
    | "floor-started"
    | "player-died"
    | "run-won";
  floor: number;
  roomId?: string;
  entityId?: string;
  direction?: Direction;
  dx?: number;
  dy?: number;
}

export interface DebugSnapshot extends GameSnapshot {
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    hp: number;
    maxHp: number;
    invulnerable: boolean;
    appearance: string[];
    stats: PlayerStats;
  };
  room: GameSnapshot["room"] & {
    enemies: EnemySnapshot[];
  };
  input: {
    moveX: number;
    moveY: number;
    shootX: number;
    shootY: number;
    source: "keyboard" | "touch" | null;
  };
  projectileCount: number;
  bullets: Array<{ x: number; y: number; vx: number; vy: number }>;
  obstacles: Array<{ x: number; y: number }>;
}

export interface TouchInputState {
  moveX: number;
  moveY: number;
  shootX: number;
  shootY: number;
  source: "touch" | null;
}

export type GameCommand =
  | { type: "start"; seed?: string }
  | { type: "restart"; seed?: string; config?: Expedition }
  | { type: "cast"; slot:number }
  | { type: "toggle-pause" }
  | { type: "return-title" };

export interface IsaacE2E {
  version: 1;
  ready: Promise<void>;
  snapshot(): DebugSnapshot;
  events(afterSeq?: number): DebugEvent[];
  reset(options: { seed: string; config?: Expedition }): Promise<void>;
  placePlayer(x: number, y: number): Promise<void>;
  damageEntity(id: string, amount: number): Promise<void>;
  damagePlayer(
    amount: number,
    options?: { bypassIFrames?: boolean },
  ): Promise<void>;
  setPlayerHp(hp: number): Promise<void>;
  setPlayerInvulnerable(value: boolean): Promise<void>;
  forceBossAction(action: "charge" | "ring" | "summon"): Promise<void>;
  settle(): Promise<void>;
}

declare global {
  interface Window {
    __ISAAC_E2E__?: IsaacE2E;
  }
}

