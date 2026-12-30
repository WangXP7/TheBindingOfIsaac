import * as Phaser from "phaser";

import { Casting, type CastContext } from "./casting";
import { FoeDirector, type FoeContext } from "./foes";
import { Weather } from "./weather";
import { Encounter, rocksFor, type Role, type EncounterSnapshot } from "./encounter";
import { ObjectiveVfx } from "./ObjectiveVfx";
import { standard, spells, stationAt, TOTAL, regions, heroes, type Station, type Rule, type Expedition } from "./campaign";
import type { SpellId } from "./art/spells";
import { BASE_STATS, bonuses } from "./profile";
import { extendedStats } from "./voyage";
import { FLOORS, ITEMS, type Item } from "./content";
import { DENSITY, loadAtlas, loadPlate } from "./art/atlas";
import { sconces } from "./art/chambers";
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
const SCALE = 1 / DENSITY;
const FLOOR_NAMES = FLOORS.map(floor => floor.name);
type Image = Phaser.GameObjects.Image;
type Actor = Phaser.Physics.Arcade.Sprite;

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
  role?: Role;
  elite?: boolean;
  armor?: number;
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
  shadow: Image;
  radius: number;
  warning?: Image;
  action?: "charge" | "ring" | "summon";
  vulnerableUntil?: number;
  echo?: { time: number; angle: number; count: number };
  secondWind?: boolean;
  frozenUntil?:number;
  slowUntil?:number;
  chill?:number;
  /** Last atlas frame applied. Avoids re-binding the same texture every tick. */
  textureKey?: string;
  healthBar?: Phaser.GameObjects.Graphics;
  eliteAura?: Image;
}

interface DoorRuntime {
  direction: Direction;
  visual: Image;
  destination: Room;
  blocker?: Phaser.GameObjects.Rectangle;
}

interface Pickup {
  id: string;
  sprite: Phaser.GameObjects.Sprite;
  pedestal: Image;
  baseY: number;
}

interface InputState {
  moveX: number;
  moveY: number;
  shootX: number;
  shootY: number;
  source: "keyboard" | "touch" | null;
}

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
  private station?: Station;
  private encounter?: Encounter;
  private mission?: EncounterSnapshot;
  private objectives!: ObjectiveVfx;
  private weather!: Weather;
  private echoes:Array<{at:number;slot:number}>=[];
  private wardMarks?: Phaser.GameObjects.Graphics;
  private config: Expedition = standard;
  private perks=bonuses();
  private casting!:Casting;
  private director!:FoeDirector;
  private cooldowns=[0,0,0];
  private ranks=[1,1,1];
  private castCount=0;
  private volley=0;
  private wardReady=0;
  private cocoons:{x:number;y:number}[]=[];
  private dirtyCombat=false;
  private get ward(){return !!this.config.cargo?.bag.sanctum && this.clock>=this.wardReady;}
  private combatRandom=new Random("init");
  private readonly bridge: GameBridge;
  private readonly readyCallback: (scene: DungeonScene) => void;

  private phase: GamePhase = "loading";
  private seed = "";
  private floorNumber = 1;
  private floor: Floor | null = null;
  private room: Room | null = null;
  private stats: PlayerStats = { ...BASE_STATS };
  private splitPenalty = 0;
  private run: RunStats = { ...EMPTY_RUN };
  private health = BASE_STATS.maxHealth;
  private inventory: Array<{ id: string; name: string; color: string }> = [];
  private appearance: string[] = [];
  private clock = 0;
  private frame = 0;
  private nextWake = 0;
  private hatchReady = 0;
  private obstacles: Array<{ x: number; y: number }> = [];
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
  // Reused views for hot combat paths. Phaser's group/map iterators are cheap,
  // while spreading them every frame creates avoidable garbage during swarms.
  private readonly hostileView: Enemy[] = [];
  private readonly enemyArchive = new Map<string, Enemy>();
  private readonly doors = new Map<Direction, DoorRuntime>();
  private roomObjects: Phaser.GameObjects.GameObject[] = [];
  private ornaments: Image[] = [];
  private braziers: Image[] = [];
  private particles: Image[] = [];
  private transient = new Set<Image>();
  private combatLabels = new Set<Phaser.GameObjects.Text>();
  private shadow!: Image;
  private candle!: Image;
  private hatch?: Image;
  private plate?: Image;
  private shafts:Image[]=[];
  private aura!:Image;
  private heroOutline?:Image;
  private heroAttackUntil = 0;
  private readonly backdrops = ["tidehall","amethyst","crucible","verdant"];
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
  private comboPulseUntil = 0;
  private hitStreak = 0;
  private comboCount = 0;
  private comboUntil = 0;
  private comboTriggered = false;
  private frameBudget = 1;
  private frameTimeEma = 16.7;
  private lastPublish = 0;
  private toast: GameSnapshot["toast"] = null;
  private toastSequence = 0;
  private toastEnd = 0;
  private eventSequence = 0;
  private readonly eventLog: DebugEvent[] = [];
  private detachBridge: (() => void) | null = null;

  constructor(
    bridge: GameBridge,
    ready: (scene: DungeonScene) => void,
    private readonly atlas: Map<string, HTMLCanvasElement>,
    private readonly resolution: number,
    private readonly testing: boolean,
  ) {
    super({ key: "DungeonScene" });
    this.bridge = bridge;
    this.readyCallback = ready;
  }

  create(): void {
    for (const [key, canvas] of this.atlas) this.textures.addCanvas(key, canvas);
    this.atlas.clear();
    this.weather = new Weather(this,()=>this.bridge.reducedMotion);
    this.objectives = new ObjectiveVfx(this,()=>this.bridge.reducedMotion);
    this.casting = new Casting(this,()=>this.bridge.reducedMotion,()=>this.bridge.combatClarity);
    this.director = new FoeDirector(this,()=>this.bridge.reducedMotion);
    for (const key of this.backdrops) {
      void loadPlate(key).then(image=>{
        if (!this.sys?.settings?.active || !this.textures) return;
        this.textures.addImage("plate-"+key,image);
        if (this.plate?.active && this.plate.getData("backdrop")===key) {
          this.plate.setTexture("plate-"+key).setDisplaySize(WIDTH,HEIGHT);
        }
      }).catch(()=>{ /* The SVG background is a complete playable fallback. */ });
    }
    this.cameras.main.setZoom(this.resolution).centerOn(CX, CY);
    this.physics.world.setBounds(0, 0, WIDTH, HEIGHT);
    this.shadow = this.image(CX, CY, "shadow", 16).setVisible(false);
    this.aura=this.image(CX,CY,"halo",14).setVisible(false).setBlendMode(Phaser.BlendModes.ADD);
    this.heroOutline=this.image(CX,CY,"halo",29).setVisible(false).setBlendMode(Phaser.BlendModes.ADD);
    this.candle = this.image(CX, CY, "candle", 17).setVisible(false);
    this.solids = this.physics.add.staticGroup();
    this.enemies = this.physics.add.group();
    this.tears = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.player = this.physics.add
      .sprite(CX, CY, "hero-ember-0")
      .setDepth(30)
      .setVisible(false)
      .setActive(false)
      .setCollideWorldBounds(true);
    this.sizeBody(this.player, 15);

    this.physics.add.collider(this.player, this.solids);
    this.physics.add.collider(this.enemies, this.solids);
    this.physics.add.collider(this.enemies, this.enemies);
    this.physics.add.collider(
      this.tears,
      this.solids,
      (target) => {
        const tear=target as Actor;
        if (!tear.active) return;
        if (tear.getData("mirror")) {
          tear.setData("mirror",false).setTint(0xa1fff4);
          this.burst(tear.x,tear.y,0xadffea,6);
        } else this.impact(tear);
      },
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
        if(id)this.hitTarget(tear,id,damage);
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
      keyboard.removeCapture([32, 37, 38, 39, 40]);
    }

    this.detachBridge = this.bridge.attachCommandHandler((command) =>
      this.command(command),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.detachBridge?.();
      this.detachBridge = null;
    });

    this.phase = "title";
    this.physics.pause();
    this.publish(true);
    this.readyCallback(this);
  }

  update(_now: number, delta: number): void {
    if (this.phase !== "playing") return;
    // Keep the battlefield responsive on integrated GPUs. The simulation is
    // unchanged, while decorative particles adapt to the measured frame time.
    this.frameTimeEma = this.frameTimeEma * .94 + Math.min(delta, 80) * .06;
    this.frameBudget = this.frameTimeEma > 28 ? .48 : this.frameTimeEma > 21 ? .72 : 1;
    this.clock += Math.min(delta, 80);
    const time = this.clock;
    this.frame = Math.floor(time / 112) % 4;
    this.inputState = this.readInput();
    this.cooldowns=this.cooldowns.map(ms=>Math.max(0,ms - Math.min(delta,80)*this.weather.recharge));
    this.updatePlayer(time);
    this.updateEnemies(time);
    if (this.phase !== "playing") return;
    this.director.field(this.foeContext());
    if (this.phase!=="playing")return;
    while (this.echoes.length && this.echoes[0].at<=time) {
      const { slot }=this.echoes.shift()!;
      this.casting.cast(this.config.deck[slot],this.ranks[slot],this.castContext());
    }
    this.casting.update(this.castContext());
    if (this.phase==="playing" && this.encounter) this.updateEncounter(Math.min(delta,80));
    if (this.phase!=="playing")return;
    this.updateProjectiles();
    this.updatePickup(time);
    this.updateAppearance(time);
    if (this.comboCount && time >= this.comboUntil) {
      this.comboCount = 0;
      this.comboTriggered = false;
    }
    this.checkDoors(time);
    this.checkHatch();
    if (this.toast && time >= this.toastEnd) {
      this.toast = null;
      this.publish(true);
    } else {
      this.publish(this.dirtyCombat);
    }
    this.dirtyCombat=false;
  }


  private castContext(): CastContext {
    const { shootX, shootY, moveX, moveY } = this.inputState;
    this.hostileView.length = 0;
    for (const enemy of this.hostiles.values()) this.hostileView.push(enemy);
    return {
      time:this.clock, player:this.player,
      enemies:this.hostileView,
      bullets:this.enemyBullets.getChildren() as Actor[],
      aim:{x:shootX,y:shootY}, move:{x:moveX,y:moveY},
      damage:(id,n)=>this.damageEntity(id,n),
      freeze:(id,ms)=>{
        const e=this.hostiles.get(id);
        if (e) e.frozenUntil=Math.max(e.frozenUntil??0,this.clock+ms);
      },
      guard:ms=>{ this.invulnerableUntil=Math.max(this.invulnerableUntil,this.clock+ms); },
      obstacle:(x,y)=>this.obstacles.some(o=>Math.hypot(
        Math.max(0,Math.abs(o.x-x)-31),Math.max(0,Math.abs(o.y-y)-26))<15),
      power: Math.min(3,1 + Math.max(0,this.stats.damage+this.splitPenalty-3.5)*.09 + this.perks.spell + .18*(this.config.cargo?.bag.lens??0)),
      cue:id=>this.bridge.effect(id==="comet"?"step":id==="aegis"?"relic":id==="void"||id==="ghost"?"summon":"ring"),
    };
  }

  private cast(slot:number) {
    if(this.phase!=="playing" || ![0,1,2].includes(slot) || this.cooldowns[slot]>0) return;
    const id=this.config.deck[slot];
    // A dash directed straight into a wall is not an activation.
    this.castCount++;
    if(this.rule("echo") && this.castCount%3===0)this.echoes.push({at:this.clock+510,slot});
    this.cooldowns[slot]=this.cooldown(id);
    if(!this.casting.cast(id,this.ranks[slot],this.castContext())){
      this.cooldowns[slot]=0;
      if(this.rule("echo") && this.castCount%3===0)this.echoes.pop();
      this.castCount--;
      return;
    }
    if (this.inventory.some(i=>i.id==="echo-lens") && this.combatRandom.next()<.22) {
      const target=[...this.hostiles.values()].find(e=>e.alive);
      if(target) {
        this.burst(target.sprite.x,target.sprite.y,0xcdb5ff,8);
        this.damageEntity(target.id,this.stats.damage*.38);
      }
    }
    this.publish(true);
  }

  private cooldown(id:SpellId) {
    return spells[id][2]*1000*(1-this.perks.cooldown-.08*(this.config.cargo?.bag.hourglass??0));
  }

  private foeContext():FoeContext {
    return {player:this.player,time:this.clock,level:this.station ? 1+this.station.tier : this.floorNumber,boss:this.station?.boss??0,
      fire:(x,y,dx,dy,speed,n)=>this.fireEnemyBullet(x,y,dx,dy,speed,n),
      hurt:n=>this.damagePlayer(n),
      summon:(x,y)=>{ if(this.hostiles.size<12 && this.phase==="playing")this.spawnEnemy("summon",x,y); },
      cue:effect=>this.bridge.effect(effect),
    };
  }

  private hitTarget(tear:Actor, id:string, amount:number) {
    const e=this.hostiles.get(id);
    if (!e || tear.getData("pierced")===id) return;
    const {x,y}=e.sprite;
    const flare=tear.getData("flare");
    if(tear.getData("pierce") && !tear.getData("pierced")) {
      tear.setData("pierced",id);
      this.burst(x,y,0xfffaaa,4);
    } else this.impact(tear);
    if(this.config.hero==="frost") {
      e.chill=(e.chill??0)+1;
      e.slowUntil=this.clock+840;
      if(e.chill%4===0)e.frozenUntil=Math.max(e.frozenUntil??0,this.clock+(e.isBoss?180:700));
      if(e.chill%4===0 && (this.config.deck.includes("chain") || this.config.deck.includes("rift"))) {
        this.comboPulseUntil=this.clock+420;
        this.burst(x,y,this.config.deck.includes("rift")?0xffa7e9:0x89efff,10);
        for(const other of [...this.hostiles.values()]) {
          if(other!==e && Math.hypot(other.sprite.x-x,other.sprite.y-y)<138) this.damageEntity(other.id,amount*(this.config.deck.includes("rift")?.5:.42));
        }
      }
    }
    if(flare) {
      this.burst(x,y,0xff9433,12);
      for (const other of [...this.hostiles.values()]) {
        if(other!==e && Math.hypot(other.sprite.x-x,other.sprite.y-y)<116) this.damageEntity(other.id,amount*.82);
      }
      amount*=1.45;
    }
    if(this.config.hero==="storm" && Math.hypot(this.player.x-x,this.player.y-y)<210 ||
      this.config.cargo?.bag.bolt && this.combatRandom.next()<.35) {
      const target=[...this.hostiles.values()].find(o=>o!==e && Math.hypot(o.sprite.x-x,o.sprite.y-y)<240);
      if (target) {
        this.burst(target.sprite.x,target.sprite.y,0xbb8bff,8);
        this.damageEntity(target.id,amount*.7);
      }
    }
    this.damageEntity(id,amount);
    this.hitStreak += 1;
    this.comboCount = Math.min(8, this.clock <= this.comboUntil ? this.comboCount + 1 : 1);
    this.comboUntil = this.clock + 1180;
    if (this.comboCount >= 8 && !this.comboTriggered) {
      this.comboTriggered = true;
      this.comboPulseUntil = this.clock + 720;
      this.bridge.effect("ring");
      this.burst(x, y, 0xffd36e, 16);
      for (const other of [...this.hostiles.values()]) {
        if (other !== e && Math.hypot(other.sprite.x - x, other.sprite.y - y) < 128) {
          this.damageEntity(other.id, Math.max(1, amount * .24));
        }
      }
    }
    if (this.inventory.some(i=>i.id==="ember-seed") && this.hitStreak % 4 === 0) {
      this.burst(x,y,0xffb34c,12);
      for (const other of [...this.hostiles.values()]) {
        if (Math.hypot(other.sprite.x-x,other.sprite.y-y)<96) this.damageEntity(other.id,amount*.33);
      }
    }
  }

  private command(command: GameCommand): void {
    if (command.type === "start") {
      if (["title", "dead", "won"].includes(this.phase)) {
        this.startRun(command.seed);
      }
    } else if (command.type === "restart") {
      this.startRun(command.seed, command.config??this.config);
    } else if (command.type === "cast") {
      this.cast(command.slot);
    } else if (command.type === "toggle-pause") {
      this.togglePause();
    } else if (command.type === "return-title") {
      this.physics.pause();
      this.clearRuntime();
      this.player.setVisible(false).setActive(false);
      this.shadow.setVisible(false);
      this.candle.setVisible(false);
      this.aura.setVisible(false);
      this.phase = "title";
      this.publish(true);
    }
  }

  startRun(requestedSeed?: string, config: Expedition = standard): void {
    this.config={...config,deck:[...config.deck]};
    this.cooldowns=[0,0,0];this.ranks=config.cargo?[...config.cargo.ranks]:[1,1,1];this.castCount=0;this.volley=0;this.wardReady=0;
    this.perks=bonuses();
    this.physics.resume();
    this.clearRuntime();
    this.tweens.resumeAll();
    this.seed =
      requestedSeed?.trim() ||
      `LUNA-${Date.now().toString(36).toUpperCase()}`;
    this.floorNumber = 1;
    this.combatRandom=new Random(this.seed+":combat");
    this.stats = extendedStats(this.config,this.perks);
    this.splitPenalty=this.stats.damage*(Math.pow(.78,-(this.config.cargo?.bag.twin??0))-1);
    this.run = { ...EMPTY_RUN };
    this.health = Math.min(config.cargo?.hp??this.stats.maxHealth,this.stats.maxHealth);
    this.inventory = [];
    this.appearance = [];
    this.clock = 0;
    this.nextWake = 0;
    this.lastPublish = 0;
    this.shadow.setVisible(true);
    this.candle.setVisible(true);
    this.aura.setVisible(true);
    this.invulnerable = false;
    this.invulnerableUntil = this.perks.shield;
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
    this.player.setTexture("hero-"+this.config.hero+"-0");
    this.player.setScale(SCALE * 1.12);
    this.refreshAppearance();
    this.phase = "transitioning";
    this.emit("run-started");
    if(config.kind==="classic") this.beginFloor(1);
    else this.beginEncounter(config);
  }


  private beginEncounter(config: Expedition) {
    const station = stationAt(config.stage%TOTAL, config.kind==="trial" ? config.trial : undefined);
    if(config.kind==="endless") station.tier=Math.min(7,station.tier+Math.floor(config.stage/12));
    this.station=station;
    this.encounter=new Encounter(station);
    this.mission=this.encounter.snapshot();
    this.floorNumber=1+station.region%3;
    const id=config.kind+"-"+config.stage+"-"+station.goal;
    const room:Room = {
      id, x:0,y:0, kind:station.goal==="duel"?"boss":"normal",title:this.mission.title,
      visited:false,cleared:false,spawned:true,neighbors:new Set(),itemId:null,itemCollected:false,enemySequence:0,
    };
    this.floor={rooms:new Map([[id,room]]),startRoomId:id,bossRoomId:room.kind==="boss"?id:""};
    this.emit("floor-started",{roomId:id});
    this.enterRoom(id,undefined,true);
    this.weather.enter(station.secondary?[station.hazard,station.secondary]:[station.hazard],station.stage);
    this.wardMarks=this.add.graphics().setDepth(27);
    if (!this.bridge.reducedMotion) this.cameras.main.fadeIn(320,4,9,21);
  }

  private rule(id:Rule) {
    return this.station?.hazard===id||this.station?.secondary===id;
  }

  private encounterEnemy(e:Enemy) {
    return {id:e.id,role:e.role,x:e.sprite.x,y:e.sprite.y,alive:e.alive};
  }

  private updateEncounter(dt:number) {
    if(!this.encounter||!this.room||!this.station) return;
    // Add offshoots outside of the collision iterator and before testing for
    // an empty wave. Delaying them until POST_UPDATE can grant a false win.
    for(const at of this.cocoons)this.spawnEnemy("summon",at.x,at.y,"mob");
    this.cocoons.length=0;
    const living=[...this.hostiles.values()];
    this.weather.update({
      player:this.player,time:this.clock,obstacles:this.obstacles,
      enemies:living.filter(e=>e.role!=="pylon").map(e=>e.sprite),
      bullets:[...this.enemyBullets.getChildren(),...this.tears.getChildren()] as Actor[],
      hurt:n=>this.damagePlayer(n),heal:n=>{this.health=Math.min(this.stats.maxHealth,this.health+n);},
      cue:()=>this.bridge.effect("relic"),
    });
    if(this.phase!=="playing") return;
    this.encounter.update({
      player:this.player,enemies:living.map(e=>this.encounterEnemy(e)),
      spawn:(kind,x,y,role)=>this.spawnEnemy(kind,x,y,role).id,
      hurt:n=>this.damagePlayer(n),
      fire:(x,y,dx,dy,speed)=>this.fireEnemyBullet(x,y,dx,dy,speed,1),
      pulse:(x,y,color)=>this.burst(x,y,color,9),
      remove:id=>{
        const e=this.hostiles.get(id);
        if(!e)return;
        this.hostiles.delete(id);
        e.alive=false;e.hp=0;
        e.sprite.disableBody(true,true);
        e.shadow.destroy();
        e.warning?.destroy();
        if(!this.testing)e.sprite.destroy();
      },
    },dt);
    this.mission=this.encounter.snapshot();
    if(this.phase!=="playing")return;
    this.objectives.update(this.mission.markers,this.clock);
    this.drawHostileVitals();
    if(this.mission.outcome==="lost")this.lose();
    else if(this.mission.outcome==="won"){
      this.room.cleared=true;
      this.run.roomsCleared++;
      this.emit("room-cleared",{roomId:this.room.id});
      this.enemyBullets.clear(true,true);
      this.win();
    }
  }

  private drawHostileVitals() {
    const ink=this.wardMarks;
    if(!ink)return;
    ink.clear();
    if(this.ward) {
      const r=this.bridge.reducedMotion?35:35+Math.sin(this.clock*.004)*2;
      ink.lineStyle(2,0xfff0b8,.93).strokeCircle(this.player.x,this.player.y,r);
      ink.lineStyle(4,0x9ce5ff,.3).strokeCircle(this.player.x,this.player.y,r+2);
    }
    for (const e of this.hostiles.values()) {
      const {x,y}=e.sprite;
      if(e.armor) {
        const r=e.radius+9;
        ink.lineStyle(3,0x93fcff,.9).strokeCircle(x,y,r);
        ink.lineStyle(1,0xe9ffff,.75).strokeCircle(x,y,r+3);
        ink.fillStyle(0x8be6ff,.08).fillCircle(x,y,r);
      }
      if(e.elite) {
        ink.lineStyle(2,0xffd66e,.95).strokeCircle(x,y,e.radius+14);
        ink.fillStyle(0xffd66e,.95).fillTriangle(x,y-e.radius-20,x-5,y-e.radius-12,x+5,y-e.radius-12);
      }
      if(e.isBoss||e.hp>=e.maxHp&&e.role!=="mark"&&e.role!=="pylon")continue;
      const w=e.role==="mark"||e.role==="pylon"?48:30;
      const top=y+e.radius+12;
      ink.fillStyle(0x060b1a,.98).fillRoundedRect(x-w/2-3,top-3,w+6,10,4);
      ink.lineStyle(1,0xf8dfbd,.72).strokeRoundedRect(x-w/2-3,top-3,w+6,10,4);
      ink.fillStyle(e.role==="mark"||e.role==="pylon"?0xffd35f:0xfc7564,.96).fillRect(x-w/2,top,w*e.hp/e.maxHp,4);
      ink.fillStyle(0xffffff,.7).fillRect(x-w/2,top+4,w*e.hp/e.maxHp,1);
    }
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
    if (!this.bridge.reducedMotion) this.cameras.main.fadeIn(320, 4, 9, 21);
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
      title: "苏醒之厅",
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
          title: `失落殿堂 · ${index + 1}`,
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
      title: FLOORS[number - 1].guardian,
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
        title: "遗物圣所",
        neighbors: new Set(),
        visited: false,
        cleared: true,
        spawned: true,
        itemId: null,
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
    this.toast = null;
    if (travel) this.bridge.effect("step");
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
    this.player.body!.reset(this.player.x, this.player.y);
    this.invulnerableUntil = Math.max(this.invulnerableUntil, this.clock + (room.cleared ? 0 : 620));
    this.updateAppearance(this.clock);

    if (!room.spawned) {
      room.spawned = true;
      if (room.kind === "boss") {
        this.spawnEnemy("boss", CX, this.player.y < 250 ? 416 : 233);
      } else if (room.kind === "normal") {
        this.spawnWave(room);
      }
    }
    if (room.kind === "treasure" && !room.itemId) {
      room.itemId = this.chooseItem("sanctuary-" + this.floorNumber).id;
    }
    if (room.itemId && !room.itemCollected) this.spawnPickup(room.itemId);
    if (room.kind === "boss" && room.cleared && this.floorNumber < LAST_FLOOR) {
      this.spawnHatch();
    }
    this.phase = "playing";
    this.nextDoor = this.clock + (initial ? 220 : 420);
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
      { x: 164, y: 320 },
      { x: 796, y: 320 },
      { x: 365, y: 151 },
      { x: 595, y: 485 },
    ]).filter(p => Math.hypot(p.x - this.player.x, p.y - this.player.y) > 180 &&
      this.obstacles.every(o => Math.hypot(o.x - p.x, o.y - p.y) > 79));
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

  private spawnEnemy(kind: EnemyKind, x: number, y: number, role?:Role): Enemy {
    if (!this.room) throw new Error("No active room for enemy spawn.");
    const id = `${this.room.id}-E${++this.room.enemySequence}`;
    const hpTable: Record<EnemyKind, number> = {
      warden: 16 + this.floorNumber * 3,
      spider: 5 + this.floorNumber * 1.1,
      drake: 11 + this.floorNumber * 2,
      witch: 9 + this.floorNumber * 1.8,
      fly: 4.5 + this.floorNumber * 1.4,
      charger: 9 + this.floorNumber * 2.5,
      shooter: 7 + this.floorNumber * 2,
      boss: [115, 245, 435][this.floorNumber - 1]!,
      summon: 3.5 + this.floorNumber,
    };
    const bossKey=this.station?"titan-"+this.station.boss:"boss-"+this.floorNumber;
    const texture = kind === "boss" ? bossKey : kind;
    const tier=this.station?.tier??0;
    const base=!this.station?hpTable[kind]:
      role==="runner"?6:role==="mark"?48+tier*5:role==="pylon"?58+tier*6:
      kind==="boss"?410+tier*58:hpTable[kind]*(1+.09*tier);
    const depth=this.config.kind==="endless"?1+Math.min(4,this.config.stage*.041):1;
    const elite = !!this.station && kind !== "boss" && kind !== "summon" && tier >= 3 && this.room.enemySequence % 5 === 0;
    const hp = base * depth * (elite ? 1.52 : 1) * (this.config.level==="relaxed"?.74:this.config.level==="heroic"?1.33:1);
    const sprite = this.enemies
      .create(x, y, texture + "-0")
      .setDepth(kind === "boss" ? 22 : 20)
      .setData("enemyId", id)
      .setCollideWorldBounds(true) as Phaser.Physics.Arcade.Sprite;
    sprite.setBounce(kind === "boss" || kind === "charger" ? 0.45 : 0.2);
    const radius =
      kind === "boss" ? 39 : (kind === "charger" || kind==="warden") ? 22 : kind === "shooter" ? 19 : kind==="spider"?17: kind==="drake"||kind==="witch"?18:15;
    this.sizeBody(sprite, radius);
    if(role==="pylon")sprite.setVisible(false).setImmovable(true).setPushable(false);
    const enemy: Enemy = {
      id,role,elite, armor:(elite ? 10 + tier * 2 : 0) + (this.station?.route===3 && (role==="mark" || role==="boss" || role==="pylon" || this.room.enemySequence%4===1) ? 9+tier : 0),
      kind,
      hp,
      maxHp: hp,
      alive: true,
      isBoss: kind === "boss",
      sprite,
      radius,
      shadow: this.image(x, y + radius, "shadow", 15, radius / 21),
      state: "idle",
      nextAction: this.clock + 550 + (hashString(id) % 650),
      actionEnd: 0,
      aimX: 0,
      aimY: 0,
      phase: (hashString(`${id}:phase`) % 628) / 100,
      bossCycle: this.floorNumber - 1,
    };
    if (enemy.elite || enemy.isBoss) {
      enemy.healthBar = this.add.graphics().setDepth(34);
      if (enemy.elite) enemy.eliteAura = this.image(x, y, "halo", 19, .66)
        .setTint(0xffd36e).setAlpha(.26).setBlendMode(Phaser.BlendModes.ADD);
    }
    this.hostiles.set(id, enemy);
    if (this.testing || enemy.isBoss) this.enemyArchive.set(id, enemy);
    return enemy;
  }

  damageEntity(id: string, amount: number): void {
    if (this.phase !== "playing") return;
    const enemy = this.hostiles.get(id);
    if (!enemy || !enemy.alive || amount <= 0) return;
    let damage = Number.isFinite(amount) ? amount : enemy.hp+(enemy.armor??0);
    if (enemy.isBoss && this.clock <= (enemy.vulnerableUntil ?? 0)) {
      damage *= 1.45;
      this.burst(enemy.sprite.x, enemy.sprite.y, 0xfff0a6, 4);
    }
    if(enemy.armor){
      const blocked=Math.min(damage,enemy.armor);
      enemy.armor-=blocked;
      damage-=blocked;
      this.burst(enemy.sprite.x,enemy.sprite.y,0x8affff,enemy.armor?3:12);
    }
    enemy.hp = Math.max(0, enemy.hp - damage);
    this.damageLabel(enemy.sprite.x, enemy.sprite.y - enemy.radius - 8, damage, enemy.armor !== undefined && enemy.armor > 0);
    this.bridge.effect("hit");
    enemy.sprite.setTint(0xffcda5,0xffe4bb,0xffb88f,0xffced1);
    if(!this.bridge.reducedMotion && this.transient.size<144){
      const flare=this.image(enemy.sprite.x,enemy.sprite.y-4,"impact-flare",34,.48)
        .setAlpha(.83).setTint(0xffdda6).setRotation((this.clock%300)/100);
      this.transient.add(flare);
      this.tweens.add({targets:flare,alpha:0,scale:SCALE*(enemy.isBoss?1.65:1.22),duration:142,
        onComplete:()=>this.releaseParticle(flare)});
    }
    this.time.delayedCall(65, () => {
      if (enemy.alive && enemy.sprite.active) enemy.sprite.clearTint();
    });
    if (enemy.hp <= 0) this.killEnemy(enemy);
    this.dirtyCombat=true;
  }

  private killEnemy(enemy: Enemy): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    enemy.hp = 0;
    this.hostiles.delete(enemy.id);
    this.run.kills += 1;
    if(this.config.cargo?.bag.siphon && this.run.kills%8===0){
      this.health=Math.min(this.stats.maxHealth,this.health+1);
      this.burst(this.player.x,this.player.y,0xff93a1,8);
    }
    if(this.config.hero==="bloom" && this.run.kills%12===0)this.health=Math.min(this.stats.maxHealth,this.health+1);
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
      if (!this.bridge.reducedMotion) this.cameras.main.shake(260, 0.012);
    }
    const x = enemy.sprite.x;
    const y = enemy.sprite.y;
    enemy.shadow.destroy();
    enemy.warning?.destroy();
    enemy.healthBar?.destroy();
    enemy.eliteAura?.destroy();
    enemy.sprite.disableBody(true, true);
    if (!this.testing && !enemy.isBoss) {
      // Mutating an Arcade group while its overlaps are being iterated can
      // skip the next entity. Dispose after the physics step instead.
      this.events.once(Phaser.Scenes.Events.POST_UPDATE, () => {
        if (enemy.sprite.scene) enemy.sprite.destroy();
      });
    }
    this.bridge.effect("break");
    this.deathEffect(x, y, enemy.isBoss);

    if(this.encounter){
      this.encounter.fall(this.encounterEnemy(enemy));
      this.weather.fall(x,y,this.clock);
      if(this.rule("blight") && enemy.kind!=="summon" && !enemy.isBoss && this.run.kills%3===0 && this.hostiles.size<12){
        this.cocoons.push({x,y});
      }
      return;
    }
    // Summons use the same authoritative set as their boss. Therefore the
    // room cannot clear when the boss dies while one of its summons remains.
    if (this.hostiles.size === 0) this.clearCurrentRoom();
  }

  private clearCurrentRoom(): void {
    const room = this.room;
    if (!room || room.cleared || this.hostiles.size !== 0) return;
    room.cleared = true;
    this.enemyBullets.clear(true, true);
    this.nextDoor = this.clock + 210;
    this.bridge.effect("unlock");
    this.run.roomsCleared += 1;
    if(this.perks.heal) this.health=Math.min(this.stats.maxHealth,this.health+this.perks.heal);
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
      if (this.run.roomsCleared === 1 || hashString(`${this.seed}:${room.id}:drop`) % 100 < 34+100*this.perks.luck) {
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
    for (const enemy of this.hostiles.values()) {
      if (!enemy.alive || !enemy.sprite.active) continue;
      if(enemy.kind==="charger" && enemy.state==="charge" && (enemy.slowUntil??0)>0 && time>=(enemy.slowUntil??0)){
        enemy.sprite.setVelocity(enemy.aimX*315,enemy.aimY*315);
        enemy.slowUntil=undefined;
      }
      const sprite = enemy.sprite;
      const frame = (this.frame + Math.floor(enemy.phase)) % 4;
      const name = enemy.isBoss ? (this.station?"titan-"+this.station.boss:"boss-"+this.floorNumber) : enemy.kind;
      const textureKey = name + "-" + (this.bridge.reducedMotion ? 0 : frame);
      if (enemy.textureKey !== textureKey) {
        sprite.setTexture(textureKey);
        enemy.textureKey = textureKey;
      }
      enemy.shadow.setPosition(sprite.x, sprite.y + enemy.radius * 1.12);
      if (enemy.warning) {
        enemy.warning.setPosition(sprite.x, sprite.y);
        enemy.warning.alpha = this.bridge.reducedMotion ? .86 : .75 + Math.sin(time * .023) * .21;
      }
      if (enemy.eliteAura) {
        const pulse = this.bridge.reducedMotion ? 1 : 1 + Math.sin(time * .008 + enemy.phase) * .08;
        enemy.eliteAura.setPosition(sprite.x, sprite.y + 2).setScale(SCALE * pulse);
        enemy.eliteAura.setAlpha(.2 + (enemy.state === "windup" ? .18 : 0) + Math.sin(time * .006 + enemy.phase) * .04);
      }
      if (enemy.healthBar) this.paintEnemyHealth(enemy, time);
      const vector = normalized(this.player.x - sprite.x, this.player.y - sprite.y);
      const distance = Phaser.Math.Distance.Between(
        sprite.x,
        sprite.y,
        this.player.x,
        this.player.y,
      );
      if((enemy.frozenUntil??0)>time){
        sprite.setTint(0x88edff).setVelocity(0,0);
        continue;
      } else if(enemy.frozenUntil){sprite.clearTint();enemy.frozenUntil=undefined;}
      if (this.comboPulseUntil > time && enemy.chill && enemy.chill % 4 === 0) {
        sprite.setTint(0xe9fbff);
      }
      if (enemy.elite && this.comboPulseUntil <= time) sprite.setTint(0xffd66e);
      if(enemy.role==="runner") {
        const heading=normalized(CX-sprite.x,CY-sprite.y);
        const speed=42+(this.station?.tier??0)*2;
        sprite.setVelocity(heading.x*speed,heading.y*speed);
      } else if(enemy.role==="pylon"){
        sprite.setVelocity(0,0);
      } else if((enemy.isBoss&&this.station)||["warden","witch","drake","spider"].includes(enemy.kind)) {
        this.director.tick(enemy,this.foeContext());
      } else if (enemy.kind === "fly" || enemy.kind === "summon") {
        const speed = enemy.kind === "summon" ? 128 : 82 + this.floorNumber * 8;
        const wobble = Math.sin(time * 0.006 + enemy.phase) * 0.42;
        sprite.setVelocity(
          (vector.x - vector.y * wobble) * speed,
          (vector.y + vector.x * wobble) * speed,
        );
        sprite.rotation = Phaser.Math.Clamp(vector.x * .18, -.18, .18);
      } else if (enemy.kind === "charger") {
        this.updateCharger(enemy, vector, time);
      } else if (enemy.kind === "shooter") {
        this.updateShooter(enemy, vector, distance, time);
      } else {
        this.updateBoss(enemy, vector, time);
      }
      if ((enemy.slowUntil??0)>time && !enemy.isBoss && enemy.role!=="pylon") {
        // Chargers set dash velocity just once: never multiply a previously slowed
        // vector every frame (the dash would decay to zero almost instantly).
        if(enemy.kind==="charger" && enemy.state==="charge"){
          sprite.setVelocity(enemy.aimX*189,enemy.aimY*189);
        }else sprite.setVelocity((sprite.body?.velocity.x??0)*.6,(sprite.body?.velocity.y??0)*.6);
      }
      if (distance <= 15 + enemy.radius && time >= this.nextContact) {
        this.nextContact = time + 420;
        this.damagePlayer(enemy.isBoss ? 2 : 1);
        if (this.phase !== "playing") break;
      }
    }
  }

  private paintEnemyHealth(enemy: Enemy, time: number): void {
    const bar = enemy.healthBar;
    if (!bar || !enemy.sprite.active) return;
    const width = enemy.isBoss ? 86 : 48;
    const ratio = Math.max(0, Math.min(1, enemy.hp / Math.max(1, enemy.maxHp)));
    bar.clear();
    bar.fillStyle(0x07101b, .82).fillRoundedRect(enemy.sprite.x - width / 2 - 1, enemy.sprite.y - enemy.radius - 12, width + 2, 6, 2);
    bar.fillStyle(enemy.isBoss ? 0xff705f : 0xffc65f, .94).fillRoundedRect(enemy.sprite.x - width / 2, enemy.sprite.y - enemy.radius - 11, width * ratio, 4, 1);
    if (enemy.elite && !this.bridge.reducedMotion) {
      bar.lineStyle(1, 0xffe3a0, .45 + Math.sin(time * .01 + enemy.phase) * .2)
        .strokeRoundedRect(enemy.sprite.x - width / 2 - 2, enemy.sprite.y - enemy.radius - 13, width + 4, 8, 3);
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
      enemy.actionEnd = time + 575;
      this.telegraph(enemy, "charge", aim);
      enemy.aimX = aim.x;
      enemy.aimY = aim.y;
      sprite.setVelocity(0, 0).setTint(0xffad80);
    } else if (enemy.state === "windup" && time >= enemy.actionEnd) {
      enemy.warning?.destroy();
      enemy.warning = undefined;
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
    // Once cornered, sidestep back into the arena instead of spending the
    // rest of the fight pushing against a wall.
    const { x, y } = enemy.sprite;
    const steerX = x < 103 ? 83 : x > WIDTH - 103 ? -83 : 0;
    const steerY = y < 103 ? 83 : y > HEIGHT - 103 ? -83 : 0;
    enemy.sprite.setVelocity(
      steerX || aim.x * radial - aim.y * strafe,
      steerY || aim.y * radial + aim.x * strafe,
    );
    if (time + 300 >= enemy.nextAction && !enemy.warning) {
      enemy.warning = this.image(enemy.sprite.x, enemy.sprite.y, "ring-tip", 18, .46);
    }
    if (time >= enemy.nextAction) {
      enemy.warning?.destroy();
      enemy.warning = undefined;
      enemy.nextAction = time + Math.max(760, 1450 - this.floorNumber * 130);
      this.fireEnemyBullet(enemy.sprite.x, enemy.sprite.y, aim.x, aim.y, 235, 1);
      enemy.sprite.setTint(0xffdfb0);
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
    if (!boss.secondWind && boss.hp <= boss.maxHp * .5) {
      boss.secondWind = true;
      this.burst(boss.sprite.x, boss.sprite.y, color(FLOORS[this.floorNumber - 1].light), 24);
      this.bridge.effect("ring");
      // The phase transition changes the room's rhythm: the next action is
      // immediate, so the player must react to the new pattern instead of
      // receiving a long free cooldown after the second wind.
      boss.nextAction = time + 180;
      if ((this.station?.boss ?? this.floorNumber - 1) === 2) {
        for (const side of [-1, 1]) {
          this.fireEnemyBullet(boss.sprite.x, boss.sprite.y, side, .32 * side, 245, 1);
        }
      }
    }
    if (boss.echo && time >= boss.echo.time) {
      this.fireRing(boss, boss.echo.count, boss.echo.angle, 154);
      boss.echo = undefined;
    }
    if (boss.state === "windup") {
      if (time >= boss.actionEnd && boss.action) this.bossAction(boss, boss.action);
      return;
    }
    if (boss.state === "charge") {
      if (time >= boss.actionEnd) {
        boss.state = "cooldown";
        boss.nextAction = time + (boss.secondWind ? 630 : 870);
        boss.sprite.setVelocity(0, 0).clearTint();
        if (this.floorNumber === 3) {
          this.fireRing(boss, 8, Math.atan2(boss.aimY, boss.aimX), 168);
        }
      }
      return;
    }
    if (boss.state === "cooldown") {
      if (time < boss.nextAction) return;
      boss.state = "idle";
    }
    const speed = boss.secondWind ? 64 : 42;
    boss.sprite.setVelocity(aim.x * speed, aim.y * speed);
    boss.sprite.rotation = Math.sin(time * 0.002 + boss.phase) * 0.055;
    if (time >= boss.nextAction) {
      const actions: Array<"charge" | "ring" | "summon"> = [
        "charge",
        "ring",
        "summon",
      ];
      const action = actions[boss.bossCycle % actions.length]!;
      boss.bossCycle += 1;
      boss.action = action;
      boss.state = "windup";
      boss.sprite.setVelocity(0, 0);
      boss.actionEnd = time + (action === "charge" ? 690 : 560) - (boss.secondWind ? 65 : 0);
      boss.vulnerableUntil = boss.actionEnd;
      this.telegraph(boss, action, aim);
    }
  }

  private fireRing(boss: Enemy, count: number, offset: number, speed: number) {
    for (let i = 0; i < count; i++) {
      const angle = offset + i * Math.PI * 2 / count;
      this.fireEnemyBullet(boss.sprite.x, boss.sprite.y, Math.cos(angle), Math.sin(angle), speed, 1);
    }
  }

  private telegraph(enemy: Enemy, action: "charge" | "ring" | "summon", aim: { x: number; y: number }) {
    const { x, y } = enemy.sprite;
    enemy.aimX = aim.x;
    enemy.aimY = aim.y;
    enemy.warning?.destroy();
    // Each boss action gets a distinct silhouette: wedge for charge, halo for
    // ring, and a shroud with a bright core for summon. This communicates the
    // response before the first projectile appears.
    enemy.warning = action === "charge"
      ? this.image(x, y, "charge-tip", 18, enemy.isBoss ? .83 : .65)
        .setOrigin(0, .5).setRotation(Math.atan2(aim.y, aim.x))
      : this.image(x, y, action === "ring" ? "ring-tip" : "shroud", 18, action === "ring" ? 1.42 : 1.1)
        .setTint(action === "ring" ? 0x7fe7ff : 0xffd16b);
    if (enemy.isBoss) this.bridge.effect(action);
  }

  private bossAction(
    boss: Enemy,
    action: "charge" | "ring" | "summon",
  ): void {
    if (!boss.alive || !boss.sprite.active) return;
    const sprite = boss.sprite;
    const aim = boss.action === "charge" && action === "charge"
      ? { x: boss.aimX, y: boss.aimY }
      : normalized(this.player.x - sprite.x, this.player.y - sprite.y);
    boss.warning?.destroy();
    boss.warning = undefined;
    boss.action = undefined;
    if (action === "charge") {
      boss.state = "charge";
      boss.actionEnd = this.clock + 610;
      boss.nextAction = boss.actionEnd + 820;
      boss.aimX = aim.x;
      boss.aimY = aim.y;
      sprite.setTint(0xff5448).setVelocity(aim.x * 365, aim.y * 365);
      if (!this.bridge.reducedMotion) this.cameras.main.shake(100, 0.004);
    } else if (action === "ring") {
      boss.state = "cooldown";
      boss.nextAction = this.clock + 1150;
      sprite.setVelocity(0, 0);
      const bossId = this.station?.boss ?? (this.floorNumber - 1);
      const count = bossId === 1 ? 12 + this.floorNumber * 2 : bossId === 3 ? 6 + this.floorNumber * 3 : 8 + this.floorNumber * 2;
      const offset =
        (hashString(`${boss.id}:${boss.bossCycle}`) % 628) / 100;
      this.fireRing(boss, count, offset, 170 + this.floorNumber * 13);
      if (bossId === 2) {
        // Wyrm: the ring is followed by two slow cross-lanes, creating a
        // readable safe wedge instead of another radial wall of bullets.
        this.fireRing(boss, 4, offset + Math.PI / 4, 108);
      }
      if (bossId === 3) {
        // Seraph: a second, faster halo is deliberately offset by half a gap.
        this.fireRing(boss, count, offset + Math.PI / count, 235);
      }
      if (this.floorNumber === 2 || (this.floorNumber === 3 && boss.secondWind)) {
        boss.echo = { time: this.clock + 480, angle: offset + Math.PI / count, count };
      }
      if (!this.bridge.reducedMotion) this.cameras.main.shake(130, 0.006);
    } else {
      boss.state = "cooldown";
      boss.nextAction = this.clock + 1350;
      sprite.setVelocity(0, 0);
      const existing = [...this.hostiles.values()].filter(
        (enemy) => enemy.kind === "summon",
      ).length;
      const count = Math.max(
        0,
        Math.min(2 + (this.floorNumber === 3 ? 1 : 0) + ((this.station?.boss ?? 0) === 2 ? 1 : 0), 6 - existing),
      );
      for (let index = 0; index < count; index += 1) {
        const angle = (index / Math.max(1, count)) * Math.PI * 2;
        let x = Phaser.Math.Clamp(sprite.x + Math.cos(angle) * 108, 100, 860);
        const y = Phaser.Math.Clamp(sprite.y + Math.sin(angle) * 108, 100, 540);
        if (Math.hypot(x - this.player.x, y - this.player.y) < 110) {
          x = Phaser.Math.Clamp(this.player.x + (this.player.x < CX ? 160 : -160), 100, 860);
        }
        this.spawnEnemy("summon", x, y);
      }
      sprite.setTint(0xf0a6ff);
      if ((this.station?.boss ?? 0) === 1) {
        // Serpent summons arrive from the arena edge, forcing a reposition
        // rather than dropping directly on the boss' feet.
        for (const minion of [...this.hostiles.values()].filter(e=>e.kind === "summon")) {
          minion.sprite.setVelocity(normalized(CX-minion.sprite.x,CY-minion.sprite.y).x*120,
            normalized(CX-minion.sprite.x,CY-minion.sprite.y).y*120);
        }
      }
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
      .setData("born", this.clock)
      .setData("damage", damage)
      .setVelocity(aim.x * speed, aim.y * speed) as Phaser.Physics.Arcade.Sprite;
    this.sizeBody(bullet, 7);
  }

  damagePlayer(
    amount: number,
    options?: { bypassIFrames?: boolean },
  ): void {
    if (this.phase !== "playing" || amount <= 0) return;
    const protectedNow =
      this.invulnerable || this.clock < this.invulnerableUntil;
    if (protectedNow && !options?.bypassIFrames) return;
    if(this.ward&&!options?.bypassIFrames){
      this.wardReady=this.clock+18000;
      this.invulnerableUntil=this.clock+850;
      this.burst(this.player.x,this.player.y,0xffee99,16);
      this.bridge.effect("unlock");
      return;
    }
    const lost = Math.min(this.health, amount);
    this.health -= lost;
    this.run.damageTaken += lost;
    this.bridge.effect("hurt");
    this.burst(this.player.x, this.player.y, 0xff7657, 8);
    if (!options?.bypassIFrames) this.invulnerableUntil = this.clock + 850;
    if (!this.bridge.reducedMotion) this.cameras.main.shake(100, 0.007);
    this.player.setTint(0xff5c53);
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
    this.run.elapsedMs = this.elapsed();
    this.phase = "dead";
    this.player.setVelocity(0, 0);
    this.physics.pause();
    this.emit("player-died", { roomId: this.room?.id });
    this.bridge.effect("fall");
    this.publish(true);
  }

  private win(): void {
    if (this.phase === "won") return;
    this.run.elapsedMs = this.elapsed();
    this.phase = "won";
    this.player.setVelocity(0, 0);
    this.physics.pause();
    this.emit("run-won", { roomId: this.room?.id });
    this.bridge.effect("win");
    this.publish(true);
  }

  private togglePause(): void {
    if (this.phase === "playing") {
      this.phase = "paused";
      this.bridge.clearTouch();
      this.input.keyboard?.resetKeys();
      this.tweens.pauseAll();
      this.player.setVelocity(0, 0);
      this.physics.pause();
    } else if (this.phase === "paused") {
      this.phase = "playing";
      this.tweens.resumeAll();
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
    const speed = Math.hypot(moveX, moveY);
    const move = source === "touch" && speed < 1
      ? speed < .13 ? { x: 0, y: 0 } : { x: moveX, y: moveY }
      : normalized(moveX, moveY);
    if(!shootX&&!shootY&&this.config.autoAim&&this.hostiles.size){
      const near=[...this.hostiles.values()].sort((a,b)=>
        Math.hypot(a.sprite.x-this.player.x,a.sprite.y-this.player.y)-Math.hypot(b.sprite.x-this.player.x,b.sprite.y-this.player.y))[0].sprite;
      shootX=near.x-this.player.x;shootY=near.y-this.player.y;
    }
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
      input.moveX * this.stats.moveSpeed * this.weather.speed,
      input.moveY * this.stats.moveSpeed * this.weather.speed,
    );
    const walking = Math.hypot(input.moveX, input.moveY) > .05;
    const look = input.shootX || input.moveX;
    if (look) this.player.setFlipX(look < 0);
    const away = input.shootY < -.25 || (!input.shootX && !input.shootY && input.moveY < -.25);
    const movingFrame = walking && !this.bridge.reducedMotion ? Math.floor(time / 94) % 4 : 0;
    this.player.setTexture((away ? "away-" : "hero-") + this.config.hero + "-" + movingFrame);
    const attackPose = time < this.heroAttackUntil && !this.bridge.reducedMotion;
    this.player.setScale(SCALE * (1.12 + (attackPose ? .06 : 0)));
    this.heroOutline?.setVisible(this.player.active).setPosition(this.player.x, this.player.y + 2)
      .setScale(SCALE * (1.18 + (walking ? .025 : 0) + (attackPose ? .04 : 0)))
      .setTint(color(heroes[this.config.hero].color)).setAlpha(.22 + (walking ? .08 : 0));
    this.player.rotation = attackPose ? (this.inputState.shootX < 0 ? -.11 : .11) : walking && !this.bridge.reducedMotion ? Math.sin(time * .021) * .052 : 0;
    this.player.alpha = this.invulnerable || time < this.invulnerableUntil
      ? this.bridge.reducedMotion ? .7 : .72 + Math.sin(time * .024) * .2 : 1;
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
    const spread = count > 2 ? Math.max(this.stats.spread, (count - 1) * .09) : 0;
    this.volley++;
    const flare=!!(this.config.hero==="ember"&&this.volley%4===0||this.config.cargo?.bag.cinder&&this.volley%3===0);
    this.run.shotsFired += count;
    this.bridge.effect("shot");
    this.heroAttackUntil = this.clock + 105;
    for (let index = 0; index < count; index += 1) {
      const angle =
        base +
        (count === 1
          ? 0
          : -spread / 2 + (index / (count - 1)) * spread);
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      // Keep the first pair parallel so a distant, centered moth is hittable.
      const side = count === 2 ? (index ? 8 : -8) : 0;
      const tear = this.tears
        .create(this.player.x + x * 20 - y * side, this.player.y + y * 20 + x * side,
          this.appearance.includes("cracked-ampoule") ? "sunburst" : "bolt-"+this.config.hero)
        .setRotation(angle)
        .setDepth(25)
        .setVelocity(x * this.stats.shotSpeed, y * this.stats.shotSpeed)
        .setData("startX", this.player.x)
        .setData("startY", this.player.y)
        .setData("pierce",this.combatRandom.next()<this.perks.pierce)
        .setData("flare",flare)
        .setData("damage", this.stats.damage*(this.combatRandom.next()<this.perks.crit?2:1)) as Phaser.Physics.Arcade.Sprite;
      if(this.rule("mirror"))tear.setBounce(1).setData("mirror",true);
      tear.setData("born",this.clock);
      if(flare)tear.setTint(0xffad47);

      this.sizeBody(tear, 8);
      this.emit("projectile-fired", {
        roomId: this.room?.id,
        dx: x,
        dy: y,
      });
    }
    this.publish(true);
  }

  private updateProjectiles(): void {
    const trail = !this.bridge.reducedMotion && this.clock >= this.nextWake;
    if (trail) this.nextWake = this.clock + 36;
    for (const object of this.tears.getChildren()) {
      const tear = object as Phaser.Physics.Arcade.Sprite;
      if (!tear.active) continue;
      if (trail) this.wake(tear, this.appearance.includes("cracked-ampoule") ? 0xffc765 :
        {ember:0xffb361,frost:0x80fdff,bloom:0x93ffbd,storm:0xbc89ff}[this.config.hero]);
      if(tear.body)tear.rotation=Math.atan2(tear.body.velocity.y,tear.body.velocity.x);
      const x = (tear.getData("startX") as number | undefined) ?? tear.x;
      const y = (tear.getData("startY") as number | undefined) ?? tear.y;
      if (this.clock - tear.getData("born") > Math.max(1600, this.stats.range/this.stats.shotSpeed*1800) ||
          Phaser.Math.Distance.Between(x, y, tear.x, tear.y) >= this.stats.range) {
        this.impact(tear);
      }
    }
    for (const object of this.enemyBullets.getChildren()) {
      const bullet = object as Phaser.Physics.Arcade.Sprite;
      if (trail && bullet.active) this.wake(bullet, 0xff434e);
      const born = (bullet.getData("born") as number | undefined) ?? this.clock;
      if (bullet.active && this.clock - born > 5200) bullet.destroy();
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
        this.enterRoom(neighbor.id, direction);
        if (!this.bridge.reducedMotion) this.cameras.main.fadeIn(155, 4, 9, 21);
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
      this.clock < this.hatchReady ||
      Math.hypot(this.inputState.moveX, this.inputState.moveY) < .25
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

  private image(x: number, y: number, key: string, depth: number, scale = 1): Image {
    return this.add.image(x, y, key).setDepth(depth).setScale(SCALE * scale);
  }

  private sizeBody(sprite: Actor, radius: number) {
    sprite.setScale(SCALE);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.updateFromGameObject();
    const r = radius * DENSITY;
    body.setCircle(r, sprite.width / 2 - r, sprite.height / 2 - r);
    body.updateFromGameObject();
    // Arcade postUpdate also runs for bodies added after the physics step.
    // The scale and circle offset must not become the sprite's first movement.
    body.prev.copy(body.position);
    body.prevFrame.copy(body.position);
  }

  private get biome(){
    return this.station ? this.station.region%4 : [0,2,3][this.floorNumber-1];
  }

  private drawRoom(room: Room): void {
    const random = new Random(`${this.seed}:${room.id}:decor`);
    const key = this.station?regions[this.station.region][3]:this.backdrops[this.floorNumber-1];
    const bg = this.textures.exists("plate-"+key) ? "plate-"+key : "room-"+this.floorNumber;
    this.plate = this.image(CX,CY,bg,0).setDisplaySize(WIDTH,HEIGHT).setData("backdrop",key);
    this.roomObjects.push(this.plate);
    if(this.station){
      const terrain=this.image(CX,CY,"terrain-"+regions[this.station.region][4],1);
      this.roomObjects.push(terrain.setDisplaySize(WIDTH,HEIGHT).setAlpha(.61));
      const {region,route}=this.station;
      // The stone inlay stays below props and objective markers. It never
      // shares their pulsing light, so it cannot look like a usable portal.
      const stamp=this.image(CX,CY,"province-"+region,2);
      const isBoss=room.kind==="boss";
      const scale=isBoss?.62:1;
      this.roomObjects.push(stamp.setDisplaySize(368*scale,200*scale).setAlpha(isBoss?.28:.39));
      if(route>0){
        const glass=[0,0x912c1d,0x174c72,0x250e4c][route];
        const veil=this.add.rectangle(CX,CY,WIDTH,HEIGHT,glass,route===3?.2:.115);
        this.roomObjects.push(veil.setDepth(1));
      }
    }
    const shaftHue=this.station&&this.station.route!==0?
      [0,0xff8b6d,0x72ffe5,0xdd84ff][this.station.route]:
      [0x7acbff,0xffdf81,0xce8aff,0xff8b3c][this.biome];
    this.shafts=[205,749].map((x,i)=>{
      const beam=this.image(x,i?HEIGHT-153:153,"sun-shaft",3).setTint(shaftHue);
      return beam.setFlip(false,i===1).setFlipX(i===1).setAlpha(.34).setBlendMode(Phaser.BlendModes.ADD);
    });
    this.roomObjects.push(...this.shafts);
    const occupied=new Set(Array.from(room.neighbors,id=>directionBetween(room,this.floor!.rooms.get(id)!)));
    const rotation=hashString(room.id)%2;
    STEPS.forEach((step,i)=>{
      if(occupied.has(step.direction))return;
      const band=this.image(CX+step.dx*453,CY+step.dy*293,"frieze-"+this.biome+"-"+((rotation+i)%2),5);
      this.roomObjects.push(band.setAngle(i*90).setAlpha(.89));
    });
    this.braziers = sconces.map(([x, y]) => this.image(x, y - 14, "fire-" + this.floorNumber, 7));
    this.roomObjects.push(...this.braziers);
    if (room.kind !== "normal") {
      const isBoss = room.kind === "boss";
      this.roomObjects.push(this.image(CX, CY, "dais-" + room.kind, 2).setAlpha(isBoss ? .47 : .69));
      for (const sign of [-1, 1]) {
        const runner = this.image(CX + sign * 218, 150, "carpet-" + this.floorNumber, 1, .76);
        runner.setAlpha(isBoss ? .88 : .6);
        this.roomObjects.push(runner);
        if (room.kind === "treasure") {
          for (const side of [-1, 1]) {
            this.roomObjects.push(this.image(CX + sign * 169, CY + side * 121, "offering", 3, .86));
          }
        }
      }
    } else {
      const offset = hashString(room.id + this.seed) % 4;
      for (let i = 0; i < 2; i++) {
        const corner = (offset + 2 * i) % 4;
        const chain = this.image(corner === 1 || corner === 2 ? 865 : 95,
          corner >= 2 ? 550 : 90, "charm-" + this.floorNumber, 2).setAngle(corner * 90);
        this.roomObjects.push(chain);
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = random.int(64, WIDTH - 64);
      const y = random.int(73, HEIGHT - 73);
      const petal=i%4===0;
      const light=this.image(x,y,petal?"petal-"+this.biome:i%5===0?"shine":"wake",4,random.int(petal?37:16,65)/100);
      if(!petal)light.setTint(i%3?0xffd588:shaftHue);
      light.setAlpha(.42).setData("y",y).setData("x",x);
      this.particles.push(light);
      this.roomObjects.push(light);
    }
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
    if(this.station){
      for(const p of rocksFor(this.station)){
        this.obstacles.push(p);
        this.addSolid(p.x,p.y,62,52);
        this.roomObjects.push(this.image(p.x,p.y,"cover-"+this.biome+"-"+((this.station.formation+this.obstacles.length)%3),8));
      }
      // Late routes alter the room's physical grammar, not only its tint:
      // tide adds staggered breakwater cover, mirror adds a central split, and
      // tempest creates offset pylons that make diagonal dodges meaningful.
      if (this.station.route === 1) {
        for (const p of [{x:390,y:190},{x:570,y:450}]) {
          this.obstacles.push(p); this.addSolid(p.x,p.y,54,108);
          this.roomObjects.push(this.image(p.x,p.y,"cover-"+this.biome+"-1",8).setAngle(90));
        }
      } else if (this.station.route === 2) {
        for (const p of [{x:480,y:178},{x:480,y:462}]) {
          this.obstacles.push(p); this.addSolid(p.x,p.y,92,42);
          this.roomObjects.push(this.image(p.x,p.y,"cover-"+this.biome+"-2",8));
        }
      } else if (this.station.route === 3) {
        for (const p of [{x:280,y:320},{x:680,y:320}]) {
          this.obstacles.push(p); this.addSolid(p.x,p.y,42,126);
          this.roomObjects.push(this.image(p.x,p.y,"cover-"+this.biome+"-0",8).setAngle(90));
        }
      }
    } else if (room.kind === "normal") {
      const rotationSeed=hashString(room.id);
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
        this.obstacles.push(position);
        this.addSolid(position.x, position.y, 62, 52);
        this.roomObjects.push(this.image(position.x,position.y,"cover-"+this.biome+"-"+((rotationSeed+index)%3),8));
      }
    }
  }

  private createDoors(room: Room): void {
    for (const id of room.neighbors) {
      const neighbor = this.floor?.rooms.get(id);
      if (!neighbor) continue;
      const direction = directionBetween(room, neighbor);
      const point = APPROACH[direction];
      const turn = STEPS.findIndex(step => step.direction === direction);
      const visual = this.image(point.x, point.y, "door-sealed", 6).setAngle(turn * 90);
      const runtime: DoorRuntime = { direction, visual, destination: neighbor };
      this.roomObjects.push(visual);
      if (!room.cleared) {
        const horizontal = direction === "north" || direction === "south";
        const step = STEPS[turn];
        runtime.blocker = this.addSolid(
          point.x + step.dx * 22, point.y + step.dy * 22,
          horizontal ? 150 : 40, horizontal ? 40 : 150,
        );
      }
      this.paintDoor(runtime, room.cleared);
      this.doors.set(direction, runtime);
    }
  }

  private paintDoor(door: DoorRuntime, open: boolean): void {
    const next = door.destination;
    const kind = !open ? "sealed" : next.kind === "treasure" && !next.itemCollected
      ? "treasure" : next.visited ? "visited" : next.kind === "boss" ? "boss" : "normal";
    door.visual.setTexture("door-" + kind);
  }

  private chooseItem(salt: string): Item {
    const start = hashString(`${this.seed}:${salt}:item`) % ITEMS.length;
    const pool = [...ITEMS.slice(start), ...ITEMS.slice(0, start)].filter(item =>
      item.id !== "twin-moon" || this.stats.projectiles < 4);
    const reserved = new Set([...this.floor!.rooms.values()].filter(r => !r.itemCollected).map(r => r.itemId));
    const owned = new Set(this.inventory.map(item => item.id));
    return pool.find(item => !reserved.has(item.id) && !owned.has(item.id))
      ?? pool.find(item => !reserved.has(item.id)) ?? pool[0]!;
  }

  private spawnPickup(id: string): void {
    this.destroyPickup();
    const pedestal = this.image(CX, CY + 16, "altar-" + id, 9);
    const sprite = this.add.sprite(CX, CY - 17, "item-" + id).setDepth(11).setScale(SCALE);
    this.pickup = { id, sprite, pedestal, baseY: CY - 17 };
  }

  private updatePickup(time: number): void {
    if (!this.pickup || !this.room) return;
    if (!this.bridge.reducedMotion) {
      this.pickup.sprite.y = this.pickup.baseY + Math.sin(time * .0045) * 5;
      this.pickup.sprite.rotation = Math.sin(time * .002) * .08;
    }
    if (Math.hypot(this.player.x - CX, this.player.y - CY) <= 46) {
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
    if (id === "twin-moon" && this.stats.projectiles < 4) {
      this.stats.projectiles += 1;
      this.splitPenalty+=this.stats.damage*.2;
      this.stats.damage *= .8;
    }
    if (id === "north-star") {
      this.stats.range += 95;
      this.stats.shotSpeed += 85;
    }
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
    this.toastEnd = this.clock + 2400;
    this.destroyPickup();
    this.refreshAppearance();
    this.bridge.effect("relic");
    this.burst(CX, CY, color(item.color), 23);
    this.publish(true);
  }

  private spawnHatch(): void {
    if (this.hatchPresent) return;
    this.hatchPresent = true;
    this.hatchReady = this.clock + 840;
    this.hatch = this.image(CX, CY, "seal", 9);
    this.roomObjects.push(this.hatch);
  }

  private refreshAppearance(): void {
    this.ornaments.forEach(part => part.destroy());
    this.ornaments = this.appearance.map(id =>
      this.image(this.player.x, this.player.y, "gear-" + id, id === "thorn-crown" ? 33 : 32));
  }

  private updateAppearance(time: number): void {
    const { x, y } = this.player;
    const calm = this.bridge.reducedMotion;
    const pulse = calm ? 0 : Math.sin(time * .005);
    const hue={ember:0xff9d42,frost:0x51ddff,storm:0xca71ff,bloom:0x7ceb87}[this.config.hero];
    this.aura.setPosition(x,y+9).setTint(hue).setAlpha(.215+.043*pulse);
    this.shadow.setPosition(x, y + 27).setScale(SCALE * .87);
    this.candle.setVisible(this.config.hero==='ember').setPosition(x + (this.player.flipX ? -21 : 21), y + 14).setAlpha(.27 + pulse * .04);
    const nod = this.player.texture.key.endsWith("-1") || this.player.texture.key.endsWith("-3") ? -2 : 0;
    for (const part of this.ornaments) {
      part.setPosition(x, y + nod).setFlipX(this.player.flipX)
        .setRotation(this.player.rotation).setAlpha(this.player.alpha);
    }
    if (calm) return;
    this.shafts.forEach((obj,i)=>{obj.alpha=.32+.12*Math.sin(time*.00097+i*2.6);obj.x=(i?749:205)+Math.cos(time*.00045+i)*13;});
    this.braziers.forEach((obj, i) => {
      const phase = time * .009 + i * 3.16;
      const scale = .96 + .05 * Math.sin(phase) + .073 * Math.cos(phase * 1.6);
      obj.setScale(SCALE, SCALE * scale).setRotation(Math.sin(phase) * .07);
    });
    this.particles.forEach((obj, i) => {
      const phase = (time * (.00017+.000025*(i%6)) + i * 1.736) % 1;
      const petal=i%4===0;
      const bob=phase*Math.PI;
      obj.alpha=Math.sin(bob)*(petal?.49:.59);
      if(petal && this.biome===0){obj.setScale(SCALE*(.22+phase*.74));return;}
      const leaf=petal && this.biome===1;
      obj.y=obj.getData("y")+(phase-.5)*(leaf?97:petal?-110:-60);
      obj.x=obj.getData("x")+Math.sin(bob*2+i)*(leaf?34:10);
      if(petal)obj.rotation=leaf?bob*2:this.biome===2?bob:.28*Math.sin(i+bob);
    });
    this.hatch?.setScale(SCALE * (1 + pulse * .04));
  }

  private wake(sprite: Actor, tint: number) {
    if(this.transient.size>158)return;
    const light = this.image(sprite.x, sprite.y, "wake", 23).setTint(tint).setAlpha(.72);
    this.transient.add(light);
    this.tweens.add({ targets: light, scale: .08, alpha: 0, duration: 170,
      onComplete: () => this.releaseParticle(light) });
  }

  private releaseParticle(obj: Image) {
    this.transient.delete(obj);
    obj.destroy();
  }

  private damageLabel(x:number, y:number, amount:number, armored:boolean) {
    if (this.bridge.reducedMotion || this.combatLabels.size >= 48 * this.frameBudget) return;
    const label = this.add.text(x, y, Math.max(1, Math.round(amount)).toString(), {
      color: armored ? "#9eeaff" : "#ffe3a1",
      fontFamily: "Georgia, serif",
      fontSize: armored ? "13px" : "15px",
      fontStyle: "bold",
      stroke: "#111827",
      strokeThickness: 3,
    }).setOrigin(.5, 1).setDepth(45).setScale(SCALE);
    this.combatLabels.add(label);
    this.tweens.add({ targets: label, y: y - 25, alpha: 0, duration: 520, ease: "Cubic.easeOut",
      onComplete: () => { this.combatLabels.delete(label); label.destroy(); } });
  }

  private impact(tear: Actor) {
    if (!tear.active) return;
    this.burst(tear.x, tear.y, 0x91fff3, 3);
    tear.destroy();
  }

  private burst(x: number, y: number, tint: number, count: number) {
    if (this.bridge.reducedMotion) return;
    const cap = Math.max(48, Math.floor(205 * this.frameBudget));
    for (let i = 0; i < count && this.transient.size<cap; i++) {
      const angle = i * 2.4 + (x + y) * .01;
      const radius = Phaser.Math.Between(12, 30 + count);
      const fleck = this.image(x, y, i % 3 === 0 ? "shine" : "shard", 34, .84);
      this.transient.add(fleck);
      fleck.setTint(tint).setRotation(angle + Math.PI / 2);
      this.tweens.add({
        targets: fleck,
        x: x + Math.cos(angle) * radius,
        y: y + Math.sin(angle) * radius,
        alpha: 0, scale: .05, duration: 180 + 14 * count,
        ease: "Quad.easeOut",
        onComplete: () => this.releaseParticle(fleck),
      });
    }
  }

  private deathEffect(x: number, y: number, boss: boolean): void {
    this.burst(x, y, boss ? 0xffca76 : 0xff7a68, boss ? 28 : 12);
    this.burst(x, y, 0xfff1ca, boss ? 16 : 4);
  }

  private clearRoom(): void {
    this.weather.clear();
    this.objectives.clear();
    this.wardMarks?.destroy();
    this.wardMarks=undefined;
    this.echoes=[];
    this.cocoons.length=0;
    this.dirtyCombat=false;
    this.casting.clear();
    this.director.clear();
    for (const fx of this.transient) {
      this.tweens.killTweensOf(fx);
      fx.destroy();
    }
    this.transient.clear();
    for (const label of this.combatLabels) { this.tweens.killTweensOf(label); label.destroy(); }
    this.combatLabels.clear();
    for (const enemy of this.hostiles.values()) {
      enemy.warning?.destroy();
      enemy.shadow.destroy();
      enemy.healthBar?.destroy();
      enemy.eliteAura?.destroy();
    }
    this.hatch = undefined;
    this.braziers = [];
    this.shafts = [];
    this.obstacles = [];
    this.particles = [];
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
    this.station=undefined;
    this.encounter=undefined;
    this.mission=undefined;
    this.room = null;
    this.floor = null;
    this.ornaments.forEach(part => part.destroy());
    this.ornaments = [];
    this.bridge.clearTouch();
  }

  private destroyPickup(): void {
    if (!this.pickup) return;
    this.pickup.sprite.destroy();
    this.pickup.pedestal.destroy();
    this.pickup = null;
  }

  private emit(
    type: DebugEvent["type"],
    values: Partial<Omit<DebugEvent, "seq" | "type" | "floor">> = {},
  ): void {
    if (!this.testing) return;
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
    return Math.round(this.clock);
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
      hasRelic: !room.itemCollected && (room.kind === "treasure" || !!room.itemId),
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
          pickup: this.pickup?.id,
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
      !this.station && this.room?.kind === "boss" &&
      this.room.cleared &&
      this.floorNumber < LAST_FLOOR
    ) {
      roomSnapshot.floorExit = {
        open: true,
        approach: { x: CX, y: CY, key: "w" },
      };
    }
    return {
      config:this.config,station:this.station,mission:this.mission,
        magic:{cooldowns:[...this.cooldowns],maximum:this.config.deck.map(id=>this.cooldown(id)),
        ranks:[...this.ranks],casts:this.castCount,ward:this.ward,shield:this.clock<this.casting.shieldUntil},
      combat:{combo:this.comboCount,maximum:8,remainingMs:Math.max(0,this.comboUntil-this.clock),empowered:this.comboTriggered},
      ready: this.phase !== "loading",
      phase: this.phase,
      seed: this.seed,
      floor: this.floorNumber,
      floorName: this.station ? regions[this.station.region][0] : FLOOR_NAMES[this.floorNumber - 1] ?? FLOOR_NAMES[0]!,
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
          this.clock < this.invulnerableUntil,
        appearance: [...this.appearance],
        stats: { ...this.stats },
      },
      room: {
        ...snapshot.room,
        enemies: [...this.enemyArchive.values()].map((enemy) => ({
          id: enemy.id,
          kind: enemy.kind,role:enemy.role,elite:enemy.elite,armor:enemy.armor,frozenUntil:enemy.frozenUntil,
          x: enemy.sprite.x,
          y: enemy.sprite.y,
          state: enemy.state,
          vx: enemy.sprite.body?.velocity.x ?? 0,
          vy: enemy.sprite.body?.velocity.y ?? 0,
          aimX: enemy.aimX,
          aimY: enemy.aimY,
          action: enemy.action,
          hp: enemy.hp,
          maxHp: enemy.maxHp,
          alive: enemy.alive,
          isBoss: enemy.isBoss,
        })),
      },
      input: { ...this.inputState },
      obstacles: this.obstacles.map(p => ({ ...p })),
      bullets: this.enemyBullets.getChildren().map(obj => {
        const sprite = obj as Actor;
        const v = sprite.body!.velocity;
        return { x: sprite.x, y: sprite.y, vx: v.x, vy: v.y };
      }),
      projectileCount:
        (this.tears?.countActive(true) ?? 0) +
        (this.enemyBullets?.countActive(true) ?? 0),
    };
  }

  private publish(force: boolean): void {
    const now = this.time?.now ?? 0;
    if (!force && now - this.lastPublish < 200) return;
    this.lastPublish = now;
    this.bridge.publish(this.makeSnapshot());
  }

  async settle(): Promise<void> {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 45));
    this.publish(true);
  }

}

export async function createDungeonGame(
  parent: HTMLElement | string,
  bridge: GameBridge,
): Promise<Phaser.Game> {
  let resolveScene!: (scene: DungeonScene) => void;
  const sceneReady = new Promise<DungeonScene>((resolve) => {
    resolveScene = resolve;
  });
  const e2e = ["localhost", "127.0.0.1", "[::1]", ""].includes(window.location.hostname) &&
    new URLSearchParams(window.location.search).get("e2e") === "1";
  const target = typeof parent === "string" ? document.getElementById(parent) : parent;
  const visiblePixels = (target?.clientWidth || WIDTH) * Math.min(2, window.devicePixelRatio || 1);
  const resolution = visiblePixels > 1550 ? 2 : visiblePixels > 1100 ? 1.5 : 1;
  const atlas = await loadAtlas();
  const scene = new DungeonScene(bridge, resolveScene, atlas, resolution, e2e);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: WIDTH * resolution,
    height: HEIGHT * resolution,
    backgroundColor: "#050b17",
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
      roundPixels: false,
      powerPreference: "high-performance",
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: { activePointers: 3 },
    fps: { target: 60, min: 12 },
    banner: false,
    audio: { noAudio: true },
  });
  const activeScene = await sceneReady;
  if (e2e) {
    const api: IsaacE2E = {
      version: 1,
      ready: Promise.resolve(),
      snapshot: () => activeScene.makeDebugSnapshot(),
      events: (after = 0) => activeScene.getEvents(after),
      reset: async ({ seed, config }) => {
        activeScene.startRun(seed,config);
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
