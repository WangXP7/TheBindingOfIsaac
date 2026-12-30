import type { HeroId } from "./art/heroes";
import type { SpellId } from "./art/spells";
import type { EnemyKind, PlayerStats } from "./types";

export const heroes = {
  ember: { name: "莱娅", title: "绯灯骑士", color: "#ffab67", passive: "灼痕", gift: "第 4 次射击爆燃，溅射附近敌人。", stats: {}, spells: ["meteor", "blade", "comet"] },
  frost: { name: "希尔", title: "霜弦猎手", color: "#86e7ff", passive: "凝霜", gift: "冰箭减速目标，连续命中可冻结。", stats: { maxHealth: 5, range: 585, shotSpeed: 640, fireRate: 3.8, moveSpeed: 223, damage: 3.1 }, spells: ["frost", "prism", "ghost"] },
  storm: { name: "凯恩", title: "雷霆执政", color: "#cca3ff", passive: "鸣雷", gift: "近距离重击弹射闪电，生命较高。", stats: { maxHealth: 8, damage: 5.4, range: 345, fireRate: 2.65, moveSpeed: 186 }, spells: ["chain", "void", "nova"] },
  bloom: { name: "芙萝", title: "森祷灵使", color: "#84efb2", passive: "新芽", gift: "击败 12 个敌人回复 1 点生命。", stats: { maxHealth: 7, damage: 2.8, fireRate: 4.2, shotSpeed: 510, moveSpeed: 211 }, spells: ["vine", "aegis", "phoenix"] },
} as const satisfies Record<HeroId, {name:string; title:string; color:string; passive:string; gift:string; spells:readonly SpellId[]; stats:Partial<PlayerStats>}>;
export const heroIds = Object.keys(heroes) as HeroId[];

export const spells = {
  meteor: ["天陨群星", "追踪目标，陨石依次砸落，引爆周边敌人。", 9],
  frost: ["霜镜冰环", "冰封周围敌人，击碎附近弹幕。", 8],
  chain: ["霹雳连锁", "在最多 8 名敌人间跳跃，附带短暂麻痹。", 6],
  vine: ["荆棘庭院", "在敌群脚下生长荆棘，束缚并持续伤害。", 9],
  blade: ["日冕剑轮", "召唤随身旋转的黄金飞剑，持续 6 秒。", 13],
  nova: ["曙光星爆", "清除全屏敌弹，同时发出一圈星芒。", 12],
  void: ["逆星暗涡", "生成持续 4 秒的引力场，吸入敌人和弹幕。", 11],
  phoenix: ["不死绯凰", "沿射击方向放出穿透战场的火鸟，留下一道火径。", 8],
  aegis: ["镜海圣盾", "获得短暂无敌，反弹近身弹幕。", 14],
  prism: ["折光三棱", "放射三道分光射线，对路径上的敌人造成伤害。", 7],
  ghost: ["月下双影", "召出两个镜像，持续跟随并自动攻击。", 15],
  comet: ["逐月闪", "沿移动方向突进，斩击穿过的目标并短暂无敌。", 4],
  rift: ["裂脉爆发", "先埋下裂脉，再用第二次命中折射爆发；冰冻目标会扩大裂口。", 10],
  hourglass: ["时砂停钟", "敌人和敌弹减速 1.8 秒，玩家保持正常移动。", 12],
} as const satisfies Record<SpellId, readonly [string, string, number]>;
export const spellIds = Object.keys(spells) as SpellId[];
export type Loadout = [SpellId, SpellId, SpellId];

export const objectives = {
  purge: ["逐潮讨伐","消灭全部波次。新一波从不同阵线抵达。","剑"],
  beacon: ["星火守城","守住中央灯塔，优先击退逼近灯芯的猎手。","灯"],
  runes: ["星轨点灯","按亮起的次序踩过符文，点亮完整星链。","阵"],
  capture: ["净化裂隙","站入发光的法阵积累净化值，完成所有阵眼。","印"],
  courier: ["拾光归航","拾取散落的光种，每次携带一枚，运回中央。","运"],
  hunt: ["悬赏猎杀","击倒带金色猎印的精英。其余敌人只会拖慢你。","猎"],
  escort: ["引渡灵舟","靠近灵舟使其前进，护送它抵达彼岸。","舟"],
  dodge: ["星雨穿行","躲避连续弹幕和陨落星雨，存活到倒计时结束。","闪"],
  siege: ["摧毁祭坛","摧毁带护环的召唤祭坛，阻止它们持续召来援军。","破"],
  harvest: ["萤魂收割","击倒敌人，赶在萤魂消散前靠近收集。","萤"],
  eclipse: ["追月之境","跟随移动的月光，暴露在黑夜中太久会受伤。","月"],
  duel: ["王庭试炼","迎战守卫，清除召唤物后才能获胜。","王"],
} as const;
export type Objective = keyof typeof objectives;
export const goals = Object.keys(objectives) as Objective[];
export const rules = {
  plain: ["潮眠","没有额外机关，熟悉敌人的攻击。"],
  rift: ["碎星","脚下出现红圈，两秒内离开落点。"],
  surge: ["潮汐","站在蓝色水脉时，法术恢复加速。"],
  thorns: ["刺藤","敌人倒下时留下短暂的荆棘陷阱。"],
  waltz: ["双星","两颗灼热星体环绕战场，注意轨迹。"],
  frost: ["寒潮","霜池减缓移动，也能拖慢敌军。"],
  mirror: ["镜花","泪弹碰到墙壁会反弹一次。"],
  greed: ["星屑","随机出现疗伤星屑，靠近即可吸收。"],
  tempest: ["天罚","预警线闪烁后，雷霆扫过整行或整列。"],
  echo: ["余响","每第三次施法在短暂延迟后免费重复。"],
  blight: ["破茧","部分亡者化为更弱的追踪灵体。"],
  gust: ["逆风","有规律的阵风让子弹和玩家偏移。"],
} as const;
export type Rule = keyof typeof rules;
export const ruleIds = Object.keys(rules) as Rule[];
export const titanNames = ["铜石神像 · 阿塔", "潮冠海蛇 · 塞林", "暗焰巨龙 · 烬牙", "落天使 · 乌列"];

// Every region has its own narrative, wildlife, palette and boss. A different
// route changes the order, shape, weather, enemy formation and contract.
export const regions = [
  ["沉钟港","铜钟在海底敲响了第十三次。去找那艘没有桨手的船。","落潮后，钟舌里藏着半张写给莱娅的信。","tidehall",1,"fly","charger",0],
  ["荧木回廊","鹿群在树根旁守着石化的人。把灯放回他们的掌心。","每一棵树醒来，都喊出了一个失踪者的名字。","verdant",3,"spider","warden",1],
  ["碎镜修院","修女们把灾变当天的每一秒都刻进了水晶。","镜面碎裂，映出月亮背后另一座倒悬的城。","amethyst",0,"witch","shooter",2],
  ["熔金哨塔","有人在把船锚熔成锁链，试图把月亮拖进海里。","第一根锁链落进海里。你听见远方的狼长声呼号。","crucible",2,"drake","warden",3],
  ["千帆墓地","旧舰队凭空升起，水手们却不知道战争早已结束。","舰长放下船舵，把他的星盘交给了你。","tidehall",0,"shooter","drake",1],
  ["白鹿庭院","树的影子指向西方。沿着反方向走，别惊醒鹿王。","梦境褪去，井底开出一朵白色的火。","verdant",1,"fly","witch",0],
  ["星尘禁库","书架上的句子开始消失。每张空白页都是一段被夺走的记忆。","最后一段记录里，灯塔的守卫亲手吹熄了火焰。","amethyst",3,"warden","witch",3],
  ["灰烬王畿","凯恩认出了城门上的家徽。那是他当年亲手封死的门。","熔岩之下没有王座。这里曾经是一所学校。","crucible",2,"charger","drake",2],
  ["逆流灯海","无数盏灯一路逆流，仿佛都记得回家的方向。","船夫留下空船。渡河的代价是一个不再害怕的梦。","tidehall",1,"spider","shooter",2],
  ["琥珀神谕","树脂中封存着第一个预言。火与水，哪一个才是敌人？","芙萝抚平琥珀。所谓的诅咒原来是一份逃生计划。","verdant",2,"charger","spider",3],
  ["无声天穹","最后一段天梯通往月心，沿途没有任何人听得见自己的声音。","希尔收起弓。那轮高悬的月亮正微微搏动。","amethyst",3,"drake","witch",1],
  ["黎明熔炉","把提灯放上祭坛。别急着献出它，先问这座城想要什么。","潮水退去，晨曦照过屋脊。第一艘渔船正从港口启程。","crucible",0,"warden","charger",0],
] as const;

export const routes = [
  ["巡礼", "复燃沿岸的引路灯。敌军逐批抵达。"],
  ["猎影", "猎杀藏身在队伍中的精英。敌方会有一名额外追兵。"],
  ["幻潮", "每个战场会有第二道共鸣法则。"],
  ["永夜", "精英持有星盾，复合法则与密集攻势一同降临。"],
] as const;
export const STATIONS = 12;
export const CHAPTERS = regions.length * routes.length;
export const TOTAL = STATIONS * CHAPTERS;
export type ExpeditionKind = "classic" | "story" | "trial" | "daily" | "endless";
export interface Expedition {
  kind: ExpeditionKind;
  stage: number;
  hero: HeroId;
  deck: Loadout;
  level: "relaxed" | "normal" | "heroic";
  trial?: Objective;
  autoAim?: boolean;
  day?: number;
  cargo?: import("./voyage").Cargo;
}
export const standard: Expedition = {
  kind: "classic", stage: 0, hero: "ember", deck: ["meteor","blade","comet"], level: "normal", autoAim:false,
};
export interface Station {
  stage: number;
  chapter: number;
  region: number;
  route: number;
  goal: Objective;
  hazard: Rule;
  secondary?: Rule;
  layout: number;
  formation: number;
  time: number;
  quota: number;
  foes: EnemyKind[];
  boss: number;
  tier: number;
  title: string;
}
export const stageName = (n:number) => `${String(Math.floor(n / STATIONS) + 1).padStart(2,"0")} · ${String(n % STATIONS + 1).padStart(2,"0")}`;
export function getDaily(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
}

export function stationAt(stage: number, goalOverride?: Objective): Station {
  const chapter = Math.floor(stage / STATIONS);
  const region = chapter % regions.length;
  const route = Math.floor(chapter / regions.length) % routes.length;
  const step = stage % STATIONS;
  const tier = Math.floor(region / 4) + route;
  const goalIndex = step === 11 ? 11 : (step * [1,3,5,7][route] + chapter * 4) % 11;
  const goal = goalOverride ?? goals[goalIndex];
  const zone=regions[region];
  const hazard = ruleIds[(step * 5 + chapter * 7 + route) % ruleIds.length];
  const alternate = ruleIds[(step + region * 3 + route * 5 + 2) % ruleIds.length];
  const secondary = route>=2 ? (alternate!=="plain" && alternate!==hazard ? alternate : hazard!=="rift" ? "rift" : "waltz") : undefined;
  const pack: EnemyKind[]=["fly","charger","shooter","spider","witch","drake","warden"];
  const foes: EnemyKind[]=[zone[5], zone[6], pack[(step+region+route)%7], pack[(chapter*3+step*4+1)%7]];
  return {
    stage, chapter, region, route, goal, hazard, secondary,
    layout: (step + region*5 + route*3) % 12,
    formation: (chapter * 7 + step*5 + route) % 12,
    time: 42 + 4*tier + (step%3)*4, quota: 3 + Math.min(3,tier), foes,
    boss: (zone[7] + route) % 4, tier,
    title: zone[0] + " · " + objectives[goal][0],
  };
}
