import type { BoonId } from "./art/boons";
import { type Expedition, STATIONS, TOTAL, spells } from "./campaign";
import { validKit } from "./kit";
import { bonuses, battleStats } from "./profile";
import type { GameSnapshot } from "./types";

export const blessings = {
  fury:["烙炎","攻击 +0.55",4],
  tempo:["振羽","每秒射击 +0.45 次",4],
  well:["甘露","额外恢复 4 点生命",1],
  heart:["心火","生命上限与当前生命 +2",3],
  gale:["乘风","移速 +18，射程 +44",3],
  hourglass:["星砂","技能冷却缩短 8%",3],
  twin:["双月","弹道 +1，单发伤害 ×0.78",2],
  bolt:["导雷","命中时有 35% 概率连锁一名敌人",1],
  cinder:["余烬","每三次射击爆燃，溅射附近敌人",1],
  siphon:["赤牙","每击败 8 名敌人回复 1 点生命",1],
  sanctum:["白翼","每 18 秒抵挡一次攻击，入场即生效",1],
  lens:["棱光","法术伤害 +18%",3],
} as const satisfies Record<BoonId,readonly [string,string,number]>;
export const boonIds = Object.keys(blessings) as BoonId[];
export type Cargo = { hp:number; ranks:[number,number,number]; bag:Partial<Record<BoonId,number>> };
export type Ticket = { plan:Expedition; offer?:{ seed:string; luck:boolean } };
export type Choice = {id:BoonId|"spell"; slot:number; name:string; detail:string};
type Slot = "story"|"endless";
const storage = "tearfall.voyage.2.";
export type SaveStatus = "saved" | "memory" | "conflict";
// Compare the exact record that the caller saw, including legacy saves with no
// revision. Replaying the same station still creates a distinct new attempt.
const versions = new WeakMap<Ticket,string>();
const cached = new Map<Slot,string|null>();
const pending = new Map<Slot,{base:string|null; data:string|null}>();
export const countBlessings=(cargo?:Cargo)=>Object.values(cargo?.bag??{}).reduce((a,b)=>a+b,0);
export function extendedStats(config:Expedition, perks=bonuses()) {
  const stats=battleStats(config.hero,config.level,perks);
  const bag=config.cargo?.bag??{};
  // Split shots lower bolt damage, not spell power. Round once for the HUD.
  stats.damage=(stats.damage+.55*(bag.fury??0))*Math.pow(.78,bag.twin??0);
  stats.fireRate=Number((stats.fireRate+.45*(bag.tempo??0)).toFixed(2));
  stats.moveSpeed+=18*(bag.gale??0);
  stats.range+=44*(bag.gale??0);
  stats.projectiles+=bag.twin??0;
  stats.maxHealth+=2*(bag.heart??0);
  return stats;
}
export const isVoyage=(kind:Expedition["kind"]):kind is Slot=>kind==="story"||kind==="endless";
export const hasNext=(p:Expedition)=>p.kind==="endless" || (p.kind==="story" && p.stage<TOTAL-1);
export const crossesChapter=(p:Expedition)=>p.kind==="story" && (p.stage+1)%STATIONS===0;
export function checkpoint(p:Expedition):Ticket {
  const {hero,deck,level,autoAim,kind,stage,cargo}=p;
  return {plan:{hero,deck:[...deck],level,autoAim,kind,stage,cargo}};
}

function decodeTicket(kind:Slot, data:string|null):Ticket|undefined {
  if(!data)return;
  try {
    const t:Ticket=JSON.parse(data);
    const c=t?.plan;
    if(!c || c.kind!==kind || !validKit(c)|| !Number.isSafeInteger(c.stage) || c.stage<0 ||
      (kind==="story" && c.stage>=TOTAL) || c.stage>=Number.MAX_SAFE_INTEGER)return;
    const v=c.cargo;
    if(v!==undefined) {
      if(!v || typeof v!=="object" || Array.isArray(v) ||
        typeof v.bag!=="object" || !v.bag || Array.isArray(v.bag) || !Number.isSafeInteger(v.hp) || v.hp<1 ||v.hp>30 ||
        !Array.isArray(v.ranks) || v.ranks.length!==3 ||
        !v.ranks.every(n=>Number.isInteger(n)&&n>=1&&n<=4))return;
      for(const key of Object.keys(v.bag) as BoonId[]) {
        const n=v.bag[key];
        if(!boonIds.includes(key)||n===undefined|| !Number.isInteger(n)||n<1||n>blessings[key][2]||key==="well")return;
      }
    }
    if(t.offer!==undefined && (!t.offer || !hasNext(c)||crossesChapter(c)||!v||
      typeof t.offer.seed!=="string"||t.offer.seed.length>80||typeof t.offer.luck!=="boolean"))return;
    const ticket={...checkpoint(c),offer:t.offer};
    versions.set(ticket,data);
    return ticket;
  } catch{return;}
}

function currentSlot(kind:Slot) {
  let readable=true;
  try { cached.set(kind,localStorage.getItem(storage+kind)); }
  catch { readable=false; }
  const base=cached.get(kind)??null;
  const local=pending.get(kind);
  // A failed write belongs to one specific disk version. A newer save in a
  // different tab must never be replaced by retrying that write or deletion.
  if(local && local.base!==base)pending.delete(kind);
  return {base,readable,data:local && local.base===base ? local.data : base};
}

export function readTicket(kind:Slot) {
  return decodeTicket(kind,currentSlot(kind).data);
}

function commit(kind:Slot,next:Ticket|null,expected?:Ticket|null):SaveStatus {
  const current=currentSlot(kind);
  // null means "only if vacant". Omission is reserved for legacy callers.
  if(expected===null && decodeTicket(kind,current.data))return "conflict";
  if(expected && (expected.plan.kind!==kind || versions.get(expected)!==current.data))return "conflict";
  const data=next ? JSON.stringify({...next,revision:globalThis.crypto?.randomUUID?.() ??
    Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)}) : null;
  if(next && data)versions.set(next,data);
  if(current.readable) {
    try {
      if(data===null)localStorage.removeItem(storage+kind);
      else localStorage.setItem(storage+kind,data);
      cached.set(kind,data);
      pending.delete(kind);
      return "saved";
    } catch { /* Full or restricted storage: continue this tab's run. */ }
  }
  pending.set(kind,{base:current.base,data});
  return "memory";
}

export function storeTicket(next:Ticket,expected?:Ticket|null):SaveStatus {
  const kind=next.plan.kind;
  return isVoyage(kind) ? commit(kind,next,expected) : "conflict";
}

export function discard(kind:Slot,expected?:Ticket|null):SaveStatus {
  return commit(kind,null,expected);
}

export function finishTicket(s:GameSnapshot):Ticket|undefined {
  if(!isVoyage(s.config.kind)||s.phase!=="won"||!hasNext(s.config))return;
  const next=checkpoint(s.config);
  if(crossesChapter(s.config)){
    next.plan.stage++;
    next.plan.cargo=undefined;
    return next;
  }
  const perks=bonuses();
  const luck=!!perks.luck && roll(s.seed+"-luck")<perks.luck;
  // The pack describes the *outgoing* build. Save it before the player
  // chooses so closing the browser never silently discards a level-up.
  next.plan.cargo={
    hp:Math.min(s.stats.maxHealth,Math.max(1,s.health)+1+perks.heal),
    ranks:[s.magic.ranks[0],s.magic.ranks[1],s.magic.ranks[2]],bag:{...s.config.cargo?.bag},
  };
  next.offer={seed:s.seed,luck};
  return next;
}
function roll(s:string) {
  let v=2166136261;
  for(let i=0;i<s.length;i++)v=Math.imul(v^s.charCodeAt(i),16777619);
  v=Math.imul(v^(v>>>16),0x7feb352d);
  return ((v^(v>>>15))>>>0)/4294967296;
}

export function choices(t:Ticket):Choice[] {
  const {offer,plan}=t;
  const cargo=plan.cargo;
  if(!offer||!cargo)return [];
  const seed=offer.seed+"/"+plan.stage;
  const cap=extendedStats(plan).maxHealth;
  const pool=boonIds.filter(id=>id!=="well" && (cargo.bag[id]??0)<blessings[id][2]);
  const offers:Choice[]=[];
  const add=(id:BoonId)=>{
    const [name,detail]=blessings[id];
    offers.push({id,name,detail,slot:-1});
  };
  const ranks=cargo.ranks.map((n,i)=>n<4?i:-1).filter(i=>i>=0);
  if(ranks.length){
    const slot=ranks[Math.floor(roll(seed+"/spells")*ranks.length)];
    const spell=plan.deck[slot];
    const tier=cargo.ranks[slot]+1;
    offers.push({id:"spell",slot,name:spells[spell][0],detail:"升至 "+["","Ⅰ","Ⅱ","Ⅲ","Ⅳ"][tier]+" 级 · 伤害倍率 +25%"});
  }
  if(cargo.hp<cap*.65)add("well");
  const size=offer.luck?4:3;
  for(let i=0;offers.length<size && pool.length;i++){
    const pick=Math.floor(roll(seed+"/"+i)*pool.length);
    add(pool.splice(pick,1)[0]);
  }
  if(offers.length<size && cargo.hp<cap && !offers.some(x=>x.id==="well"))add("well");
  return offers;
}
export function proceed(t:Ticket,choice?:Choice):Expedition {
  if(!t.offer)return t.plan;
  const p=t.plan,c=p.cargo!;
  const cargo:Cargo={...c,bag:{...c.bag},ranks:[...c.ranks]};
  if(choice?.id==="spell")cargo.ranks[choice.slot]++;
  else if(choice?.id==="well")cargo.hp+=4;
  else if(choice){
    const id=choice.id;
    cargo.bag[id]=(cargo.bag[id]??0)+1;
    if(id==="heart")cargo.hp+=2;
  }
  const next={...p,stage:p.stage+1,cargo};
  cargo.hp=Math.min(cargo.hp,extendedStats(next).maxHealth);
  return next;
}
