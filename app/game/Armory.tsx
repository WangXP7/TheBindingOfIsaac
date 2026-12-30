"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { heroPortrait, type HeroId } from "./art/heroes";
import { spellColors, spellIcon, type SpellId } from "./art/spells";
import { dataImage } from "./art/vector";
import { heroes, heroIds, objectives, spellIds, spells, stageName, stationAt, type Expedition, type Loadout } from "./campaign";
import { battleStats, bonuses } from "./profile";
import { asset } from "./content";
import { Corners, Heart, Icon, Primary, type Glyph } from "./Icons";
import type { PlayerStats } from "./types";

const modeNames = { classic:"经典下潜", story:"长夜远征", trial:"十二试炼", daily:"每日星契", endless:"无尽深渊" };
const levels = [["relaxed","休闲"],["normal","标准"],["heroic","英雄"]] as const;
const labels = ["Q","E","空格"];
const stats: Array<[keyof PlayerStats, string, Glyph | "life"]> = [
  ["maxHealth","生命","life"], ["damage","攻击","damage"], ["fireRate","射速","fireRate"],
  ["moveSpeed","移速","moveSpeed"], ["range","射程","range"],
];
const portraits = new Map<HeroId,string>();
const sigils = new Map<SpellId,string>();

function iconUrl(id: SpellId) {
  if (!sigils.has(id)) sigils.set(id, dataImage(spellIcon(id), 2));
  return `url("${sigils.get(id)}")`;
}

function portraitUrl(id: HeroId) {
  if (!portraits.has(id)) portraits.set(id, dataImage(heroPortrait(id), 2));
  // The underlying vector remains visible during slow loading or if a painting is unavailable.
  return `url("${asset("/scenes/" + id + ".webp")}"), url("${portraits.get(id)}")`;
}

function useModal() {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    node.querySelector<HTMLButtonElement>('[data-initial-focus="true"]')?.focus({ preventScroll:true });
    return () => node.close();
  }, []);
  return ref;
}

/** Measure the actual grid, so directional keys follow the current rotation. */
function moveFocus(e: KeyboardEvent<HTMLElement>) {
  if (e.metaKey || e.altKey || e.ctrlKey || !(e.target instanceof HTMLButtonElement)) return;
  const group = e.target.closest("[data-arrow-group]");
  if (!group) return;
  const options = Array.from(group.querySelectorAll("button"));
  const i = options.indexOf(e.target);
  const across = options.findIndex(el => el.offsetTop !== options[0].offsetTop);
  const row = across < 0 ? 1 : across;
  const next: Record<string, number> = {
    ArrowRight:i+1, ArrowLeft:i-1, ArrowDown:i+row, ArrowUp:i-row, Home:0, End:options.length-1,
  };
  if (!(e.key in next)) return;
  e.preventDefault();
  options[(next[e.key]+options.length)%options.length].focus({ preventScroll:true });
}

function Crest({ small = false }: { small?: boolean }) {
  return <svg className={small ? "arm-mark" : "arm-filigree"} viewBox="0 0 300 42" aria-hidden="true" fill="none" stroke="currentColor">
    {[1,-1].map(n => <g key={n} transform={`translate(150 21) scale(${n} 1)`}>
      <path d="M0-16 5-8 18-2 6 8 0 19M11-2Q25-13 32-6L23-3 34 1 42-3H105L136 0 69 1 53 6 27 6 19 3"/>
      <path fill="currentColor" stroke="none" d="M11-2 20-6 29-5 19-3 26 0 18 1 7 10 13 1ZM22 3 42 4 63 1 49 7 32 6ZM77-1 145 0 124 1 84 0Z"/>
      <path d="M0-14V12L6-2Z" fill="currentColor"/>
      <path d="M26-11 43-6 67-6M39 9Q21 8 12 13L7 16M53 10 60 6 69 6"/>
      <path d="M45 0L50-3 55 0 50 3Z" fill="#fff6cd"/>
    </g>)}
  </svg>;
}

function SpellChooser({ deck, slot, close, equip }: {
  deck: Loadout; slot: number; close: () => void; equip: (next: Loadout) => void;
}) {
  const ref = useModal();
  const [selection, select] = useState(deck[slot]);
  const occupied = deck.indexOf(selection);
  const [name, desc, cooldown] = spells[selection];
  const apply = () => {
    const next: Loadout = [...deck];
    if (occupied >= 0) next[occupied] = deck[slot];
    next[slot] = selection;
    equip(next);
  };
  return <dialog ref={ref} className="arm-book" aria-label="选择法术" data-testid="spell-chooser"
    onCancel={e => { e.preventDefault(); e.stopPropagation(); close(); }}
    onKeyDown={e => { e.stopPropagation(); moveFocus(e); }}>
    <Corners/>
    <header className="arm-bar">
      <h2>法术典藏</h2><Crest small/>
      <span>装配位置 <kbd>{labels[slot]}</kbd></span>
      <button className="arm-close" type="button" aria-label="取消换装" onClick={close}><Icon name="close"/></button>
    </header>
    <div className="arm-index" data-arrow-group role="group" aria-label="法术列表">
      {spellIds.map(id => {
        const key = deck.indexOf(id);
        return <button type="button" key={id} data-testid={"equip-" + id} onClick={() => select(id)}
          aria-pressed={selection === id} data-initial-focus={deck[slot] === id}>
          <i style={{backgroundImage: iconUrl(id)}}/>
          <span>{spells[id][0]}</span>
          {key >= 0 && <kbd>{labels[key]}</kbd>}
        </button>;
      })}
    </div>
    <footer className="arm-details">
      <i style={{ backgroundImage: iconUrl(selection) }}/>
      <div aria-live="polite">
        <strong style={{color:spellColors[selection]}}>{name}</strong>
        <span>冷却 {cooldown} 秒</span>
        <p>{desc}</p>
      </div>
      <Primary testId="confirm-spell" onClick={apply}>
        {occupied === slot ? "保留原位" : occupied < 0 ? "装配至 " + labels[slot] : "与 " + labels[occupied] + " 互换"}
      </Primary>
    </footer>
  </dialog>;
}

function routeLabel(initial: Expedition) {
  if (initial.kind === "trial" && initial.trial) return objectives[initial.trial][0];
  if (initial.kind === "story") return stageName(initial.stage) + "　" + stationAt(initial.stage).title.split(" · ")[0];
  return "";
}

export function Armory({ initial, close, depart }: {
  initial: Expedition; close: () => void; depart: (config: Expedition) => void;
}) {
  const ref = useModal();
  const [hero, choose] = useState(initial.hero);
  const [deck, setDeck] = useState<Loadout>(() =>
    initial.deck.length === 3 && new Set(initial.deck).size === 3 && initial.deck.every(id => spellIds.includes(id))
      ? [...initial.deck] : [heroes[initial.hero].spells[0]!, heroes[initial.hero].spells[1]!, heroes[initial.hero].spells[2]!]);
  const [level, setLevel] = useState(initial.level);
  const [aim, setAim] = useState(Boolean(initial.autoAim));
  const [slot, open] = useState<number | null>(null);
  const active = heroes[hero];
  const [perks] = useState(bonuses);
  const numbers = battleStats(hero,level,perks);
  const route = routeLabel(initial);
  function change(id: HeroId) {
    if (hero === id) return;
    choose(id);
    setDeck([heroes[id].spells[0]!, heroes[id].spells[1]!, heroes[id].spells[2]!]);
  }
  const updateDeck = (next: Loadout) => {
    setDeck(next);
    open(null);
  };
  const launch = () => depart({ ...initial, hero, deck:[...deck], level, autoAim:aim });
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") return;
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (/^[qe]$/i.test(e.key)) {
      e.preventDefault();
      open(e.key.toLowerCase() === "q" ? 0 : 1);
    } else moveFocus(e);
  };
  return <dialog ref={ref} className="armory" data-testid="armory" aria-label="选择旅人和法术"
    style={{"--hero-hue":active.color} as CSSProperties}
    onKeyDown={onKey} onCancel={e => { e.preventDefault(); close(); }}>
    <div className="arm-shell">
      <div className="arm-stage">
        <div className="arm-painting" role="img" aria-label={active.name + "立绘"}
          key={hero} style={{backgroundImage:portraitUrl(hero)}}/>
        <div className="arm-bloom" aria-hidden="true"/>
        <div className="arm-party" data-arrow-group role="group" aria-label="四位旅人">
          {heroIds.map(id =>
            <button type="button" key={id} aria-pressed={hero === id} data-testid={"hero-"+id}
              data-initial-focus={id===initial.hero} onClick={() => change(id)}
              title={heroes[id].title + " · " + heroes[id].name} aria-label={heroes[id].name}>
              <i style={{backgroundImage:portraitUrl(id)}}/>
              <span>{heroes[id].name}</span>
            </button>)}
        </div>
      </div>
      <header className="arm-bar">
        <button className="arm-back" type="button" aria-label="返回" onClick={close}><Icon name="back"/>返回</button>
        <div className="arm-destination">
          <Icon name="flag"/><b>{modeNames[initial.kind]}</b>
          {route && <span>{route}</span>}
        </div>
      </header>
      <section className="arm-bio" aria-live="polite">
        <h2><span>{active.title}</span>{active.name}</h2>
        <Crest/>
        <p><b>{active.passive}</b>{active.gift}</p>
      </section>
      <dl className="arm-stats">{stats.map(([key, label, glyph]) =>
        <div key={key}>
          <dt>{glyph === "life" ? <Heart amount={2}/> : <Icon name={glyph}/>}{label}</dt>
          <dd>{numbers[key]}</dd>
        </div>)}
      </dl>
      <section className="arm-deck">
        <div className="arm-title">
          <h3>战斗法术</h3><span>选择法术可更换</span>
          <button type="button" onClick={() => setDeck([...active.spells])} data-testid="restore-spells">
            <Icon name="restart"/>恢复推荐
          </button>
        </div>
        <div className="arm-slots" role="group" aria-label="已装备法术" data-arrow-group>
          {deck.map((id, i) => (
            <button type="button" key={i} aria-label={labels[i]+" "+spells[id][0]+"，更换法术"}
              aria-haspopup="dialog" title={spells[id][1]} data-testid={"slot-"+i} onClick={() => open(i)}>
              <i style={{ backgroundImage: iconUrl(id) }}><kbd>{labels[i]}</kbd></i>
              <b>{spells[id][0]}</b><span>冷却 {Number((spells[id][2]*(1-perks.cooldown)).toFixed(1))} 秒</span>
            </button>))}
        </div>
      </section>
      <section className="arm-tuning" aria-label="战斗设置">
        <div aria-label="难度" role="group" data-arrow-group>
          {levels.map(([value,label]) =>
            <button type="button" key={value} data-testid={"level-"+value}
              title={value==="relaxed"?"生命 +4，敌人耐久降低 26%":value==="heroic"?"敌人耐久提高 33%":"原始难度"}
              aria-pressed={level===value} onClick={()=>setLevel(value)}>{label}
              <small aria-hidden="true">{value==="relaxed"?"生命 +4":value==="heroic"?"敌血 +33%":"原始强度"}</small>
            </button>)}
        </div>
        <button type="button" role="switch" aria-checked={aim} data-testid="auto-aim" onClick={() => setAim(!aim)}>
          <span aria-hidden="true"/>辅助瞄准
        </button>
      </section>
      <footer className="arm-leave">
        <Primary onClick={launch} testId="depart">出发</Primary>
      </footer>
      <Corners/>
    </div>
    {slot !== null && <SpellChooser deck={deck} slot={slot} close={() => open(null)} equip={updateDeck}/>}
  </dialog>;
}
