export const FLOORS = [
  { name: "沉月回廊", guardian: "守钟人 · 洛恩", light: "#73eee7", numeral: "I" },
  { name: "紫晶圣所", guardian: "镜后 · 维菈", light: "#d1a2ff", numeral: "II" },
  { name: "烬金王座", guardian: "灰烬之王 · 奥汀", light: "#ffaf62", numeral: "III" },
] as const;

export interface Item {
  id: string;
  name: string;
  detail: string;
  color: string;
  lore: string;
}

export const ITEMS: readonly Item[] = [
  { id: "brine-bulb", name: "潮汐之泪", detail: "射速 +0.9", color: "#8df4ff", lore: "海潮退去，月光留在这滴泪里。" },
  { id: "gravecap", name: "绯红蕈伞", detail: "生命 +2　攻击 +1.25　移速 +14　射程 +35", color: "#ff7860", lore: "它只在旅人留下足迹的地方生长。" },
  { id: "thorn-crown", name: "荆棘金冠", detail: "攻击 +1.05", color: "#fed687", lore: "最后一位国王摘下它时，天还未黑。" },
  { id: "cracked-ampoule", name: "碎日圣瓶", detail: "射速 +1.3　射程 −75", color: "#ffcb58", lore: "裂缝中的日光正一寸寸逃走。" },
  { id: "marrow-serum", name: "风行羽", detail: "移速 +34　攻击 +0.75", color: "#8df6bc", lore: "云上的鸟不曾见过这座沉城。" },
  { id: "mourning-rag", name: "星雾披巾", detail: "生命 +1　射速 +0.65", color: "#dbadff", lore: "散落的星星缝在披巾的内侧。" },
  { id: "twin-moon", name: "双月石", detail: "弹道 +1　单发攻击 ×0.8", color: "#a2d0ff", lore: "一轮月在天上，另一轮在水里。" },
  { id: "north-star", name: "指北星", detail: "射程 +95　弹速 +85", color: "#ffe7ad", lore: "无论走多远，它总能找到回家的路。" },
  { id: "echo-lens", name: "回声棱镜", detail: "技能命中后 22% 概率回响一次（伤害 ×0.38）", color: "#bca8ff", lore: "它记得每一道曾经穿过它的光。" },
  { id: "ember-seed", name: "余烬种", detail: "每 4 次命中生成一枚灼热种子，靠近敌人后爆裂", color: "#ff9d54", lore: "火焰也会在灰烬里学习如何发芽。" },
];

declare global {
  interface Window { __TEARFALL_ASSETS__?: Record<string, string> }
}

export function asset(path: string) {
  return (typeof window !== "undefined" && window.__TEARFALL_ASSETS__?.[path]) || path;
}

export function formatTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
}
