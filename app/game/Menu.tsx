import { useEffect, useRef, type ReactNode } from "react";
import { Icon, Corners, Primary, Rule } from "./Icons";
import { asset, ITEMS, formatTime } from "./content";
import { epilogue } from "./art/epilogue";
import { dataImage } from "./art/vector";
import { TOTAL, objectives, rules, regions, type Expedition, type Station } from "./campaign";
import { crossesChapter, hasNext, readTicket } from "./voyage";
import { readProfile } from "./profile";
import { Attributes, IconButton, MapView, relics } from "./Hud";
import type { Preferences } from "./sound";
import type { GameSnapshot } from "./types";

export type Panel = "draft" | "berth" | "replace" | "pack" | "journey" | "armory" | "observatory" | "settings" | "collection" | "guide" | "abandon" | null;
const dawn = dataImage(epilogue(true), 2);
const dusk = dataImage(epilogue(false), 2);

export function Panorama({ calm }: { calm: boolean }) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = scene.current;
    if (!node || calm || !matchMedia("(pointer: fine)").matches) return;
    const pan = (e: PointerEvent) => {
      node.style.setProperty("--pan-x", `${(e.clientX / innerWidth - .5) * -16}px`);
      node.style.setProperty("--pan-y", `${(e.clientY / innerHeight - .5) * -10}px`);
    };
    window.addEventListener("pointermove", pan);
    return () => window.removeEventListener("pointermove", pan);
  }, [calm]);
  return <div ref={scene} aria-hidden="true" className="panorama">
    <div className="stage-art">
      <div className="sky" style={{ backgroundImage: `url("${asset("/scenes/nightfall.webp")}")` }}/>
      <div className="moon-glow"/><div className="lantern-glow" />
    </div>
    {!calm && <div className="motes">
      {Array.from({ length: 48 }, (_, i) =>
        <i key={i} style={{
          left: `${(i * 37.33) % 100}%`, top: `${(i * 63.5) % 85 + 15}%`,
          animationDelay: `-${(i * 4.71) % 11}s`, animationDuration: `${7 + (i % 6)}s`,
        }} />)}
    </div>}
  </div>;
}

export function Title({ begin, open, ready, error, muted, toggleMute, full, toggleFull, canFull }: {
  begin: () => void; open: (panel: Panel) => void; ready: boolean; error: boolean; muted: boolean;
  toggleMute: () => void; full: boolean; toggleFull: () => void; canFull: boolean;
}) {
  return <section className="title" aria-labelledby="brand">
    <Corners />
    <div className="top-actions">
      <IconButton title={muted ? "开启声音" : "静音"} name={muted ? "muted" : "volume"} onClick={toggleMute}/>
      {canFull && <IconButton title={full ? "退出全屏" : "全屏"} name={full ? "restore" : "fullscreen"} onClick={toggleFull}/>}
    </div>
    <div className="menu-stack">
      <h1 id="brand">
        <span className="wordmark" style={{ backgroundImage: `url("${asset("/art/tearfall.svg")}")` }}><span className="sr-only">TEARFALL</span></span>
        <span className="hanzi"><i/>泪<span/>渊<i/></span>
      </h1>
      <div className="menu-options">
        <Primary testId="prepare" disabled={!ready && !error} onClick={error ? () => location.reload() : ()=>open("journey")}>
          {error ? "重新加载" : ready ? "踏上旅途" : "点亮提灯…"}
        </Primary>
        <div className="menu-links menu-modes">
          <button type="button" data-testid="start-button" disabled={!ready} onClick={begin}><Icon name="play"/>经典下潜</button>
          <i/>
          <button type="button" data-testid="open-stars" onClick={()=>open("observatory")}><Icon name="treasure"/>观星台</button>
        </div>
        <div className="menu-links">
          <button type="button" onClick={() => open("collection")}><Icon name="book"/>遗物图鉴</button>
          <i/>
          <button type="button" onClick={() => open("settings")}><Icon name="gear"/>游戏设置</button>
        </div>
        {error && <p role="alert">游戏资源加载失败，请重试。</p>}
      </div>
    </div>
    {ready&&(readTicket("story")||readTicket("endless"))&&
      <button type="button" className="resume-voyage" data-testid="resume" onClick={()=>open("berth")}>
        <Icon name="flag"/>继续旅途</button>}
    <button type="button" className="help" onClick={() => open("guide")}><Icon name="guide"/>操作指南</button>
    <span className="edition" aria-hidden="true">V 2.0</span>
  </section>;
}

export function Dialog({ name, close, children, testId, roomy = false, crest }: {
  name: string; close?: () => void; children: ReactNode; testId?: string; roomy?: boolean;
  crest?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return <dialog className={roomy ? "modal wide" : "modal"} ref={ref} aria-label={name} data-testid={testId}
    onCancel={e => { e.preventDefault(); close?.(); }}
    onClick={e => {
      if (e.target !== ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close?.();
    }}>
    <Corners/>
    {close && <button className="dialog-close" onClick={close} aria-label="关闭" type="button"><Icon name="close"/></button>}
    <div className="modal-body">
      {crest && <div className="crest" aria-hidden="true" style={{backgroundImage: `url("${crest}")`}}/>}
      <h2>{name}</h2>
      <Rule/>
      {children}
    </div>
  </dialog>;
}

export function Settings({ preferences: p, change, close, full, toggleFull, canFull }: {
  preferences: Preferences; change: (patch: Partial<Preferences>) => void; close: () => void;
  full: boolean; toggleFull: () => void; canFull: boolean;
}) {
  return <Dialog name="游戏设置" close={close}>
    <div className="settings">
      {(["music", "effects"] as const).map(key =>
        <label key={key}>
          <span>{key === "music" ? "背景音乐" : "游戏音效"}</span>
          <input aria-label={key === "music" ? "背景音乐" : "游戏音效"} type="range" min="0" max="100" step="1" value={p[key]}
            onChange={e => change({ [key]: Number(e.target.value) })}/>
          <output>{p[key]}</output>
        </label>)}
      <label>全部静音<input type="checkbox" checked={p.muted} onChange={e => change({ muted: e.target.checked })}/></label>
      <label>减少动态效果<input type="checkbox" checked={p.calm} onChange={e => change({ calm: e.target.checked })}/></label>
      {canFull && <label>全屏显示<input type="checkbox" checked={full} onChange={toggleFull}/></label>}
    </div>
    <p className="tracklist">原创配乐　《沉月》 · 《逐猎之钟》</p>
    <Primary onClick={close}>完成</Primary>
  </Dialog>;
}

export function Collection({ inventory, close }: {inventory: GameSnapshot["inventory"]; close: () => void}) {
  return <Dialog name="遗物图鉴" close={close} roomy>
    <ul className="collection">{ITEMS.map(item => {
      const count = inventory.filter(r => r.id === item.id).length;
      return <li key={item.id}>
        <i style={{backgroundImage: `url("${relics[item.id]}")`}}/>
        <div>
          <b style={{color:item.color}}>{item.name}</b>{count > 0 && <small>持有 ×{count}</small>}
          <p>{item.detail}</p>
          <em>{item.lore}</em>
        </div>
      </li>;
    })}</ul>
  </Dialog>;
}

export function Guide({ close }: {close: () => void}) {
  return <Dialog name="操作指南" close={close}>
    <div className="guide">
      <div><kbd>W A S D</kbd> 移动 <kbd>← ↑ ↓ →</kbd> 按住射击</div>
      <div><kbd>Q E 空格</kbd> 释放法术，未瞄准时自动锁敌。</div>
      <div><kbd>Esc</kbd> 暂停 <kbd>M</kbd> 静音 <kbd>F</kbd> 全屏</div>
      <p>触屏时，用左侧摇杆移动，右侧按住射击，滑动可以变向。</p>
      <p><Icon name="guide"/> 清除房间内所有敌人，沿发光的箭头前进。红色标记出现时，向侧面闪避。</p>
      <p><Icon name="treasure"/> 地图上的三角是你，菱形是未取的遗物。靠近祭台即可拾取。</p>
      <p><Icon name="boss"/> 王冠标记守卫所在。击败守卫与召唤物，走入传送阵，穿过三层圣堂。</p>
    </div>
    <Primary onClick={close}>明白了</Primary>
  </Dialog>;
}

export function Briefing({station:s}:{station:Station}) {
  const laws=s.secondary?[s.hazard,s.secondary]:[s.hazard];
  return <div className="briefing">
    <p><b>{objectives[s.goal][0]}</b>{objectives[s.goal][1]}</p>
    {laws.map(k=><p key={k}><b>{rules[k][0]}</b>{rules[k][1]}</p>)}
  </div>;
}

export function Pause({ snapshot, resume, open }: {
  snapshot: GameSnapshot; resume: () => void; open: (panel: Panel) => void;
}) {
  return <Dialog name="旅途暂停" close={resume} testId="pause-overlay">
    <div className="pause-status">
      {snapshot.station?<Briefing station={snapshot.station}/>:<MapView rooms={snapshot.dungeon.rooms} />}
      <Attributes snapshot={snapshot} />
    </div>
    <Primary onClick={resume}>继续下潜</Primary>
    <div className="pause-actions">
      <button type="button" onClick={() => open(snapshot.station?"pack":"collection")}><Icon name="book"/>{snapshot.station?"旅途行囊":"遗物图鉴"}</button>
      <button type="button" onClick={() => open("settings")}><Icon name="gear"/>游戏设置</button>
      <button type="button" onClick={() => open("guide")}><Icon name="guide"/>操作指南</button>
      <button type="button" onClick={() => open("abandon")}><Icon name="home"/>返回标题</button>
    </div>
    <p className="seed">{snapshot.seed}</p>
  </Dialog>;
}

export function Result({ snapshot: s, restart, home, chart, onward, best }: {
  snapshot: GameSnapshot; restart: (seed?: string, config?:Expedition) => void; chart:()=>void; onward:()=>void; home: () => void; best: number;
}) {
  const won = s.phase === "won";
  const reward=readProfile().lastReward;
  const canContinue=won&&hasNext(s.config);
  const chapter=won && crossesChapter(s.config);
  const finale=chapter && s.config.stage===TOTAL-1;
  const label = finale?"黎明归来":chapter?"航路开辟":s.mission?.outcome==="lost" ? s.mission.detail : won && s.mission ? "委托达成" : won ? "长夜破晓" : "提灯熄灭";
  return <Dialog name={label} testId={won ? "win-overlay" : "death-overlay"} crest={won ? dawn : dusk}>
    <div data-testid="run-stats" className={won ? "result win" : "result"}>
      <p>{s.station?s.station.title:won ? "三层守卫尽数倒下，沉城重见月光。" : `第 ${s.floor} 层　·　${s.floorName}`}</p>
      {chapter&&s.station&&<p className="chapter-end">{regions[s.station.region][2]}</p>}
      <dl>{[
        ["历时", formatTime(s.run.elapsedMs)], [s.station?"施法":"清房", s.station?s.magic.casts:s.run.roomsCleared], ["击败", s.run.kills],
        ["守卫", s.run.bossesDefeated], [s.station?"生命":"遗物", s.station?s.health:s.run.itemsCollected], ["受伤", s.run.damageTaken],
      ].map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      {!s.station && best > 0 && <p className="record">最快通关　{formatTime(best)}</p>}
      {won&&reward>0&&<p className="record">首胜 · 获得 {reward} 星辉</p>}
      <p className="seed">{s.seed}</p>
    </div>
    {canContinue?<Primary testId="continue" onClick={onward}>{chapter?"前往下一章":"挑选祝福"}</Primary>:
      <Primary testId="restart-button" onClick={() => restart()}>{s.station?"再次挑战":"新的旅程"}</Primary>}
    <div className="menu-links">
      {s.station?<button type="button" data-testid="show-chart" onClick={chart}><Icon name="map"/>远征航图</button>:
        <button type="button" onClick={() => restart(s.seed)}><Icon name="restart" />原路重试</button>}
      <i />
      <button type="button" onClick={home}><Icon name="home"/>返回标题</button>
    </div>
  </Dialog>;
}
