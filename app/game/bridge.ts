import { standard } from "./campaign";
import type {
  GameCommand,
  GameSnapshot,
  TouchInputState,
} from "./types";
import type { Effect } from "./sound";

export const initialSnapshot: GameSnapshot = {
  ready: false,
  config: standard,
  magic:{ cooldowns:[0,0,0], maximum:[9000,13000,4000], ranks:[1,1,1], casts:0, shield:false },
  combat:{ combo:0, maximum:8, remainingMs:0, empowered:false },
  phase: "loading",
  seed: "",
  floor: 1,
  floorName: "沉月回廊",
  health: 6,
  stats: {
    maxHealth: 6,
    damage: 3.5,
    fireRate: 3,
    moveSpeed: 205,
    range: 430,
    shotSpeed: 455,
    projectiles: 1,
    spread: 0,
  },
  run: {
    kills: 0,
    roomsCleared: 0,
    bossesDefeated: 0,
    itemsCollected: 0,
    damageTaken: 0,
    shotsFired: 0,
    elapsedMs: 0,
  },
  room: {
    id: "loading",
    kind: "start",
    status: "cleared",
    title: "苏醒之厅",
    hostilesAlive: 0,
    bossHealth: null,
    bossMaxHealth: null,
    doors: [],
  },
  dungeon: {
    rooms: [],
    bossRoomId: "",
  },
  inventory: [],
  toast: null,
};

type SnapshotListener = (snapshot: GameSnapshot) => void;
type CommandHandler = (command: GameCommand) => void | Promise<void>;

export class GameBridge {
  reducedMotion = false;
  combatClarity = true;
  effect: (effect: Effect) => void = () => {};
  configure(reducedMotion: boolean, effect = this.effect, combatClarity = true) {
    this.reducedMotion = reducedMotion;
    this.combatClarity = combatClarity;
    this.effect = effect;
  }

  setStick(x: number, y: number) {
    this.touch.moveX = x;
    this.touch.moveY = y;
    this.updateSource();
  }

  setAim(x: number, y: number) {
    this.touch.shootX = x;
    this.touch.shootY = y;
    this.updateSource();
  }

  private updateSource() {
    const input = this.touch;
    input.source = input.moveX || input.moveY || input.shootX || input.shootY ? "touch" : null;
  }
  readonly touch: TouchInputState = {
    moveX: 0,
    moveY: 0,
    shootX: 0,
    shootY: 0,
    source: null,
  };

  private snapshotValue: GameSnapshot = initialSnapshot;
  private listeners = new Set<SnapshotListener>();
  private commandHandler: CommandHandler | null = null;

  get snapshot() {
    return this.snapshotValue;
  }

  publish(snapshot: GameSnapshot) {
    this.snapshotValue = snapshot;
    this.listeners.forEach((listener) => listener(snapshot));
  }

  subscribe(listener: SnapshotListener) {
    this.listeners.add(listener);
    listener(this.snapshotValue);
    return () => {
      this.listeners.delete(listener);
    };
  }

  attachCommandHandler(handler: CommandHandler) {
    this.commandHandler = handler;
    return () => {
      if (this.commandHandler === handler) this.commandHandler = null;
    };
  }

  command(command: GameCommand) {
    return this.commandHandler?.(command);
  }

  clearTouch() {
    this.touch.moveX = 0;
    this.touch.moveY = 0;
    this.touch.shootX = 0;
    this.touch.shootY = 0;
    this.touch.source = null;
  }
}
