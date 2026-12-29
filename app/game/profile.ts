import { getDaily, goals, heroIds, heroes, stationAt, STATIONS, TOTAL, type Expedition, type Objective } from "./campaign";
import type { HeroId } from "./art/heroes";
import type { PlayerStats, RunStats } from "./types";

const STORAGE = "tearfall.star.2";
export const starPaths = [
  { name: "燃星", motto: "焰照长夜", hue: "#ffaf65", keys: ["damage", "rate", "crit", "pierce"] },
  { name: "潮汐", motto: "月引归舟", hue: "#63eccd", keys: ["hp", "speed", "shield", "heal"] },
  { name: "穹光", motto: "星辉共鸣", hue: "#c8a1ff", keys: ["cooldown", "range", "spell", "luck"] },
] as const;
export type TalentId = typeof starPaths[number]["keys"][number];
export const talents = {
  damage:   ["曦刃", "攻击 +0.45", .45],
  rate:     ["疾火", "每秒射击 +0.5 次", .5],
  crit:     ["碎日", "暴击概率 +15%", .15],
  pierce:   ["贯星", "穿透概率 +25%", .25],
  hp:       ["灯心", "生命上限 +1", 1],
  speed:    ["逐浪", "移动速度 +20", 20],
  shield:   ["潮盾", "开战时获得 1.8 秒无敌", 1800],
  heal:     ["归港", "经典清房、远征续战多回 1 生命", 1],
  cooldown: ["回响", "技能冷却时间 −10%", .1],
  range:    ["望月", "射程 +90", 90],
  spell:    ["辉光", "技能伤害 +20%", .2],
  luck:     ["天眷", "经典掉率 +15%，续战有 15% 额外选项", .15],
} as const satisfies Record<TalentId, readonly [string, string, number]>;

export interface BattleLog {
  attempts: number;
  wins: number;
  kills: number;
  casts: number;
  elapsedMs: number;
  bestMs: number;
}

export interface Profile extends BattleLog {
  version: 2;
  stars: number;
  earned: number;
  talents: TalentId[];
  lastReward: number;
  cleared: number[];
  nextStage: number;
  trials: Objective[];
  daily: number[];
  endless: number[];
  classic: number;
  bosses: number;
  items: number;
  damage: number;
  shots: number;
  flawless: number;
  heroic: number;
  bestStreak: number;
  streak: number;
  heroes: Record<HeroId, BattleLog>;
  goals: Record<Objective, BattleLog>;
  sessionOnly: boolean;
}

const ids = starPaths.flatMap(path => [...path.keys]);
const prev = new Map<TalentId, TalentId | undefined>();
for (const path of starPaths) path.keys.forEach((id, i) => prev.set(id, path.keys[i - 1]));
export const prerequisite = (id: TalentId) => prev.get(id);

// The price of the nth star is 2n−1. Total spent is n² and a reset is lossless.
export const nextCost = (n: number) => n * 2 + 1;
const count = (x: unknown) => typeof x === "number" && Number.isSafeInteger(x) && x >= 0 ? x : 0;
const array = (x: unknown) => Array.isArray(x) ? x : [];
const stages = (x: unknown, max = Number.MAX_SAFE_INTEGER) =>
  [...new Set<number>(array(x).filter(v => v === count(v) && v < max))].sort((a,b) => a-b);
const fields = (x: unknown): Record<string,unknown> => typeof x === "object" && x !== null && !Array.isArray(x)
  ? x as Record<string,unknown> : {};
const ledger = (x: unknown): BattleLog => {
  const a = fields(x);
  const attempts = count(a.attempts);
  return {
    attempts, wins: Math.min(count(a.wins), attempts), kills: count(a.kills),
    casts: count(a.casts), elapsedMs: count(a.elapsedMs), bestMs: count(a.bestMs),
  };
};
function logs<K extends string>(keys: K[], x: unknown) {
  const entries = fields(x);
  return Object.fromEntries(keys.map(k => [k, ledger(entries[k])])) as Record<K, BattleLog>;
}

function receipts(p: Pick<Profile, "cleared" | "daily" | "endless" | "trials" | "classic">) {
  return 1 + p.cleared.length + p.daily.length + p.endless.length + p.trials.length + (p.classic ? 3 : 0);
}

function decode(value: unknown): Profile {
  const raw = fields(value);
  const cleared = stages(raw.cleared, TOTAL);
  const daily = stages(raw.daily);
  const endless = stages(raw.endless);
  const trials = goals.filter(key => array(raw.trials).includes(key));
  const classic = count(raw.classic);
  const earned = Math.max(receipts({cleared, daily, endless, trials, classic}), count(raw.earned));
  const learned: TalentId[] = [];
  for (const id of array(raw.talents)) {
    const parent = prerequisite(id);
    if (ids.includes(id) && !learned.includes(id) && (!parent || learned.includes(parent)) &&
        (learned.length + 1) ** 2 <= earned) learned.push(id);
  }
  let nextStage = 0;
  while (nextStage < TOTAL - 1 && cleared[nextStage] === nextStage) nextStage++;
  return {
    ...ledger(raw), version: 2, cleared, daily, endless, trials, classic, nextStage,
    talents: learned, earned, stars: earned - learned.length ** 2, lastReward: count(raw.lastReward),
    bosses: count(raw.bosses), items: count(raw.items), damage: count(raw.damage),
    shots: count(raw.shots), flawless: count(raw.flawless), heroic: count(raw.heroic),
    bestStreak: count(raw.bestStreak), streak: count(raw.streak),
    heroes: logs(heroIds, raw.heroes), goals: logs(goals, raw.goals), sessionOnly: false,
  };
}

// Journal operations, not a stale replacement profile. When storage recovers
// another tab may have completed a different station, or earned the same star.
type Change = (p:Profile) => Profile;
const unpersisted: Change[] = [];
let lastRead: string | null = null;
let inMemory: string | null = null;
function parse(serialized: string | null) {
  if (!serialized) return decode(null);
  try { return decode(JSON.parse(serialized)); }
  catch { return decode(null); }
}

function currentProfile() {
  let readable = false;
  if (typeof window !== "undefined") {
    try {
      const data = window.localStorage.getItem(STORAGE);
      if (data !== lastRead) {
        lastRead = data;
        inMemory = unpersisted.length
          ? JSON.stringify(unpersisted.reduce((p, apply) => apply(p), parse(data)))
          : data;
      }
      readable = true;
    } catch { /* Keep the most recently read profile during a temporary denial. */ }
  }
  return { profile: parse(inMemory), readable };
}

export function readProfile(): Profile {
  if (typeof window === "undefined") return decode(null);
  const {profile, readable} = currentProfile();
  profile.sessionOnly = !readable || unpersisted.length > 0;
  return profile;
}

function persist(change: Change): Profile {
  const current = currentProfile();
  const profile = decode(change(current.profile));
  if (typeof window === "undefined") return profile;
  inMemory = JSON.stringify(profile);
  if (current.readable) {
    try {
      window.localStorage.setItem(STORAGE, inMemory);
      lastRead = inMemory;
      unpersisted.length = 0;
      return profile;
    } catch { /* Retry the journal on the next save. */ }
  }
  unpersisted.push(change);
  profile.sessionOnly = true;
  return profile;
}

export function lightStar(id: TalentId): Profile {
  const requires = prerequisite(id);
  return persist(p => {
    if (ids.includes(id) && !p.talents.includes(id) && (!requires || p.talents.includes(requires)) &&
        nextCost(p.talents.length) <= p.stars) p.talents.push(id);
    return decode(p);
  });
}

export function resetStars(): Profile {
  return persist(p => decode({ ...p, talents: [] }));
}

export function bonuses(): Record<TalentId, number> {
  const lit = readProfile().talents;
  return Object.fromEntries(ids.map(id => [id, lit.includes(id) ? talents[id][2] : 0])) as Record<TalentId, number>;
}

function credit(log: BattleLog, stats: RunStats, won: boolean, casts: number) {
  log.attempts++;
  log.kills += count(stats.kills);
  log.casts += count(casts);
  const ms = count(Math.round(stats.elapsedMs));
  log.elapsedMs += ms;
  if (won) {
    log.wins++;
    if (ms > 0 && (!log.bestMs || ms < log.bestMs)) log.bestMs = ms;
  }
}

export function recordStation(config: Expedition, stats: RunStats, won: boolean, casts: number): Profile {
  const plan = { ...config, day: config.day ?? getDaily() };
  const run = { ...stats };
  return persist(p => applyResult(p, plan, run, won, casts));
}

function applyResult(p: Profile, config: Expedition, stats: RunStats, won: boolean, casts: number): Profile {
  const previous = receipts(p);
  const stage = count(config.stage);
  credit(p, stats, won, casts);
  credit(p.heroes[config.hero], stats, won, casts);
  p.bosses += count(stats.bossesDefeated);
  p.items += count(stats.itemsCollected);
  p.damage += count(stats.damageTaken);
  p.shots += count(stats.shotsFired);
  p.streak = won ? p.streak + 1 : 0;
  p.bestStreak = Math.max(p.streak, p.bestStreak);
  if (won && stats.damageTaken === 0) p.flawless++;
  if (won && config.level === "heroic") p.heroic++;
  // Classic runs are whole dungeons, not a sample of campaign objective #0.
  if (config.kind === "classic") {
    if (won) p.classic++;
  } else {
    const goal = stationAt(stage % TOTAL, config.trial).goal;
    credit(p.goals[goal], stats, won, casts);
    if (won) {
      switch (config.kind) {
        case "story": if (stage < TOTAL && stage === config.stage) p.cleared.push(stage); break;
        case "daily": p.daily.push(config.day??getDaily()); break;
        case "endless": p.endless.push(stage); break;
        case "trial": p.trials.push(goal); break;
      }
    }
  }
  const next = decode(p);
  // An older save may have earned stars not itemised in its station ledger.
  next.lastReward = receipts(next) - previous;
  next.earned = p.earned + next.lastReward;
  return decode(next);
}

export function honors(p: Profile) {
  const heroesWon = heroIds.filter(id => p.heroes[id].wins).length;
  const goalsWon = goals.filter(id => p.goals[id].wins).length;
  return [
    ["初燃", "首次获胜", p.wins, 1, "damage"],
    ["无瑕", "无伤胜利", p.flawless, 3, "shield"],
    ["同盟", "不同英雄获胜", heroesWon, heroIds.length, "hp"],
    ["守夜人", "击败守卫", p.bosses, 12, "crit"],
    ["十二相", "不同目标获胜", goalsWon, goals.length, "luck"],
    ["星术师", "累计施法", p.casts, 300, "spell"],
    ["越过长夜", "最长连胜", p.bestStreak, 10, "rate"],
    ["破晓之剑", "英雄难度获胜", p.heroic, 12, "pierce"],
    ["拾光者", "收集遗物", p.items, 80, "range"],
    ["一岛之光", "远征首通", p.cleared.length, STATIONS, "heal"],
    ["群星归位", "累计星辉", p.earned, ids.length ** 2, "cooldown"],
    ["永恒航迹", "远征全通", p.cleared.length, TOTAL, "speed"],
  ] as const;
}

export const BASE_STATS: PlayerStats = {
  maxHealth: 6,
  damage: 3.5,
  fireRate: 3,
  moveSpeed: 205,
  range: 430,
  shotSpeed: 455,
  projectiles: 1,
  spread: 0,
};

export function battleStats(hero: HeroId, level: Expedition["level"], perks=bonuses()): PlayerStats {
  const stats:PlayerStats = { ...BASE_STATS, ...heroes[hero].stats };
  stats.maxHealth+=perks.hp+(level==="relaxed"?4:0);
  stats.damage=Number((stats.damage+perks.damage).toFixed(2));
  stats.moveSpeed+=perks.speed;
  stats.fireRate+=perks.rate;
  stats.range+=perks.range;
  return stats;
}
