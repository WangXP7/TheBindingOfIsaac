"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Corners, Icon, Primary, Rule } from "./Icons";
import {
  CHAPTERS, getDaily, goals, objectives, regions, routes, rules, stationAt, STATIONS, titanNames, TOTAL,
  type Expedition, type ExpeditionKind, type Objective, type Station,
} from "./campaign";
import { asset, FLOORS } from "./content";
import { readProfile, type Profile } from "./profile";

const modes = [
  ["story", "长夜远征", "远征", "M6 27L5 3M5 6Q11 1 16 5T27 5L24 11 27 17Q21 20 16 17T5 17M15 10L18 12 15 14 12 12Z"],
  ["trial", "十二试炼", "试炼", "M5 26L24 5 28 4 27 9 7 27M4 17L12 25M5 5L10 6 16 13M20 17L27 26 24 27 17 20M17 25L25 17"],
  ["daily", "每日星契", "星契", "M16 2L19 11 28 15 19 18 16 28 12 18 3 15 12 11ZM5 5L8 8M24 23L27 26M5 25L8 22M24 8L27 5"],
  ["endless", "无尽深渊", "无尽", "M15 15C11 10 1 5 2 16S12 21 15 16C22 5 29 8 28 15S22 26 15 15ZM10 5L15 2 20 5M10 26L15 29 20 26"],
  ["classic", "经典三层", "经典", "M2 20L15 27 28 20M2 14L15 21 28 14M2 8L15 15 28 8 15 2Z"],
] as const;
const sigils:Record<Objective,string> = {
  purge:"M6 25L22 4 28 2 26 9 8 26M4 16L14 26M3 24L7 28M4 7L8 3M10 9L15 4M22 21L27 16",
  beacon:"M7 10L10 6H20L23 10 20 22H10ZM6 11H24M4 25H26M11 6Q15 -3 19 6M15 13Q8 20 15 20T15 13M1 13L4 14M29 13L26 14",
  runes:"M5 15L15 5 25 15 15 25ZM2 12H8V18H2ZM12 2H18V8H12ZM22 12H28V18H22ZM12 22H18V28H12Z",
  capture:"M15 1L25 18H5ZM15 29L25 12H5ZM4 10Q1 15 4 20M26 10Q29 15 26 20M12 15H18",
  courier:"M3 15L8 22H22L27 15 20 18 15 16 10 18ZM10 26H20M15 2L17 7 21 9 17 11 15 16 13 11 9 9 13 7Z",
  hunt:"M25 15A10 10 0 1 1 5 15A10 10 0 1 1 25 15M15 1V9M15 21V29M1 15H9M21 15H29M15 12L18 15 15 18 12 15Z",
  escort:"M2 20H28L23 25Q15 29 6 25ZM16 20V2Q24 8 24 16Q19 14 16 16M12 5L4 16Q9 15 12 17Z",
  dodge:"M4 10L11 3M3 18L18 3M4 26L12 18M18 27L27 18M15 12L23 5 29 4 26 11 19 18 14 19Z",
  siege:"M4 2L10 7M12 9L20 18 16 22 8 13ZM3 28H27M7 24L12 20M21 26L25 20M19 4L17 9M28 8L23 12M27 16H23",
  harvest:"M14 27C3 24 3 16 11 9L13 16Q20 11 16 2C27 9 29 23 14 27ZM14 26Q10 23 17 18Q22 25 14 26M3 4L6 7M25 3L23 6",
  eclipse:"M19 3A12 12 0 1 0 27 21A13 13 0 0 1 19 3ZM22 5L24 10 29 12 24 14 22 19 20 14 15 12 20 10Z",
  duel:"M2 7L10 13 15 3 20 13 28 7 24 22H6ZM7 26H23M15 14L18 17 15 20 12 17Z",
};
const hues = ["#87e3f5","#96deb3","#dcb5ff","#ffac68"];
const seas = ["#0b4556","#164b44","#3b315d","#552a32"];
const positions = [
  [85,366],[251,403],[418,340],[584,397],[740,328],[643,225],
  [482,199],[303,257],[137,207],[244,101],[444,81],[670,91],
];
const part = (n:number) => String(n).padStart(2,"0");
const seq = (n:number) => Array.from({length:n},(_,i)=>i);
function Sign({d}:{d:string}) {
  return <svg viewBox="0 0 30 30" aria-hidden="true" stroke="currentColor" strokeWidth="2"
    fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
}

function WindRose({size=1}:{size?:number}) {
  return <g transform={`scale(${size})`} stroke="currentColor" fill="none">
    <circle r="68" strokeDasharray="2 5"/><circle r="63"/><circle r="58"/><circle r="39"/>
    {seq(24).map(i=><path key={i} transform={`rotate(${i*15})`} d={i%3?"M0-61V-57":"M0-69V-51"}/>)}
    {seq(8).map(i=><g key={i} transform={`rotate(${i*45}) scale(${i%2 ? .6 : 1})`}>
      <path d="M0-83L-14-11 0 0 14-11Z" fill="#0f2634"/>
      <path d="M0-83V0L-14-11Z" fill="currentColor"/>
      <path d="M0-65L7-15 0-20Z"/>
    </g>)}
    <circle r="15" fill="#0e2432"/><circle r="9" fill="currentColor"/>
  </g>;
}

function Caravel() {
  return <g stroke="currentColor" strokeWidth="1.7" fill="#102439" strokeLinejoin="round">
    <path d="M-78 10L-49 45Q-10 56 50 47L78 10 37 23-16 25-44 22-53 10Z"/>
    <path d="M-72 17L-44 30Q18 41 66 22M-51 38Q23 49 56 32M0 24V-80L31-75 8-67 0-68M-44 22V-51L-24-44-44-40M40 22V-55"/>
    <path d="M-35-57H29Q10-25 30 10Q-7 2-35 17Q-51-18-35-57ZM33-48L65 5 38 12ZM-51-34Q-74-17-75 0L-52 4Z" fill="currentColor"/>
    <path d="M-29-51H19Q6-22 19 4Q0 0-29 9Q-43-17-29-51ZM-8-42L-3-29 10-24-3-20-8-6-12-20-25-24-12-29Z" stroke="#172337"/>
    <path d="M-77 53Q-57 43-40 54T-7 54T28 54T63 54T88 51M-53 61Q-34 56-15 63T23 63T60 62" fill="none"/>
  </g>;
}

const lands = [
  "M28 291L49 266 72 272 96 252 156 274 171 307 207 313 215 331 264 321 295 339 361 322 386 292 440 277 488 309 500 331 553 322 573 346 625 322 668 351 654 399 603 443 546 443 482 421 449 391 408 390 358 418 330 442 267 459 196 444 162 400 130 416 92 412 74 389 28 381 41 345 20 331Z",
  "M64 196L69 165 104 145 112 105 169 82 196 42 259 54 277 28 317 52 352 50 384 82 370 115 328 112 311 143 264 162 281 184 334 196 351 217 384 204 398 238 368 263 299 294 255 275 202 271 191 242 137 250 98 228 89 207Z",
  "M387 88L439 24 488 45 528 33 577 53 609 29 674 30 727 60 735 98 788 123 769 156 801 176 787 208 813 241 790 301 801 341 763 365 702 372 683 324 641 310 671 259 607 277 560 234 496 245 443 225 426 195 380 177 409 138 457 161 488 124 442 123Z",
  "M70 64L86 43 112 55 104 81 87 82Z M730 416L742 402 788 412 776 440 743 445Z M354 320L334 308 340 287 367 304Z M488 440L510 452 485 466 463 450Z",
];
const hills = [
  [159,356,1.4],[188,336,1],[309,367,1.06],[336,354,.77],[562,391,.92],[231,151,.85],
  [152,138,.88],[196,130,.76],[334,96,1.1],[738,194,1.04],[710,178,.84],[510,110,1.1],[535,106,.88],
];
const groves = [[134,304],[161,316],[236,359],[334,384],[450,353],[499,362],[604,370],[634,362],[88,167],[126,150],
  [255,246],[215,211],[310,241],[353,231],[248,128],[302,113],[612,111],[584,66],[633,146],[745,135],[710,233],[704,271],[482,74],[452,204],[558,203]];

// Etched coastlines are kept in the same coordinate space as the route, so
// resizing and rotating the phone cannot shift hit targets off the islands.
function Atlas({scene,trail}:{scene:number;trail?:Port[]}) {
  const id=useId();
  const ink=`url(#${id}ink)`;
  const continent=`#${id}coast`;
  return <svg className="voy-etching" viewBox="0 0 840 480" aria-hidden="true" fill="none">
    <defs>
      <radialGradient id={id+"sea"} cx=".53" cy=".5" r=".65">
        <stop stopColor={seas[scene]}/><stop offset=".95" stopColor="#061324"/>
      </radialGradient>
      <linearGradient id={id+"ink"} x1=".13" y1="0" x2=".49" y2=".98">
        <stop stopColor={hues[scene]} stopOpacity=".27"/><stop offset=".39" stopColor="#928569" stopOpacity=".36"/>
        <stop offset=".9" stopColor="#ba8850" stopOpacity=".4"/><stop offset="1" stopColor="#dcb571" stopOpacity=".22"/>
      </linearGradient>
      <pattern width="56" height="32" patternUnits="userSpaceOnUse" id={id+"wave"}>
        <path d="M-11 12Q-2 17 7 10T24 11M22 25Q28 29 36 24T51 24M32 25L36 27M7 13L17 14" stroke={hues[scene]} opacity=".19"/>
      </pattern>
      <pattern width="58" height="58" patternUnits="userSpaceOnUse" id={id+"graticule"}>
        <path d="M0 58V0H58" stroke="#d8be85" opacity=".29"/>
      </pattern>
      <g id={id+"coast"}>{lands.map((d,i)=><path key={i} d={d}/>)}</g>
    </defs>
    <rect width="840" height="480" fill={`url(#${id}sea)`} opacity=".76"/>
    <rect width="840" height="480" fill={`url(#${id}wave)`}/>
    <rect width="840" height="480" fill={`url(#${id}graticule)`}/>
    <g stroke="#b3dcd9" strokeLinecap="round" opacity=".13">
      <use href={continent} strokeWidth="22" strokeDasharray="1 6"/>
      <use href={continent} strokeWidth="13"/>
    </g>
    <g stroke="#ffdc97" strokeLinejoin="round">
      <use href={continent} transform="translate(0 6)" opacity=".27" strokeWidth="2"/>
      <use href={continent} transform="translate(0 3)" opacity=".3"/>
      <use href={continent} fill={ink} strokeWidth="1.5" strokeOpacity=".71"/>
    </g>
    <g stroke="#e5c38a" opacity=".59" strokeLinejoin="round">
      {hills.map(([x,y,s],i)=><g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-32 12L-25 5-21 4-12-12-9-10-3-22 0-23 8-9 15-6 19-12 32 9" fill={seas[scene]}/>
        <path d="M-28 13L-15 1-12-9-6-4-1-21 2-4 10 6 7 3 3 2 7 13M-10 7L-3-2-2 4 0-12M14 9L19-9 20 3 26 10"/>
        <path d="M-4-17L1-24 8-10 1-14-1-11Z" fill="#f2ddb1"/>
      </g>)}
      {groves.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
        {[-10,2,12].map((dx,j)=><path key={j} d="M0 6V12M-7 6L-3-1H-6L0-14 5-1H3L8 6Z"
          fill={seas[scene]} transform={`translate(${dx} ${j%2?3:-2}) scale(${j===0 ? .81 : .95})`}/>)}
      </g>)}
      <path d="M423 123Q507 89 564 167T764 219M157 248Q246 197 190 153T252 53M36 334Q242 330 255 407T460 314"
        strokeWidth="3" opacity=".56"/>
    </g>
    <g color="#e8c083" opacity=".65">
      <g transform="translate(54 68)"><WindRose size={.55}/></g>
      <g transform="translate(762 416) scale(.54)"><Caravel/></g>
    </g>
    <g stroke="#d8aa6e" fill="#091829" strokeWidth="1.3" opacity=".85">
      <path d="M593 178L592 153H579L584 131 589 139 593 99 600 137 605 125 614 148 607 162 612 172ZM589 174L587 155H603L603 171M596 174L595 164M592 143H596"/>
      <path d="M587 106L597 96 604 104 614 99M537 77L543 74 549 80 556 75" fill="none"/>
    </g>
    {trail && positions.slice(1).map(([x,y],i)=>{
      const [px,py]=positions[i];
      const lit=trail[i].done && !trail[i+1].sealed;
      const bend = i%2 ? -26 : 27;
      const d=`M${px} ${py}Q${(x+px)/2+bend*.4} ${(y+py)/2+bend} ${x} ${y}`;
      return <g key={i} strokeLinecap="round">
        <path d={d} stroke="#031531" strokeWidth="6" opacity=".85"/>
        <path d={d} stroke={lit?"#93ffe4":"#ffe5a2"} strokeWidth={lit?3.9:2.7} strokeDasharray={lit?"none":"4 8"}/>
      </g>;
    })}
  </svg>;
}

type Port = {id:number; goal:Objective; selected:boolean; done:boolean; sealed:boolean};
function PortButton({port,trial,visit}:{port:Port;trial:boolean;visit:()=>void}) {
  const {id,goal,selected,done,sealed}=port;
  const index = id % STATIONS;
  const [x,y]=positions[index];
  const label=`${part(index+1)} · ${objectives[goal][0]}${sealed?"，未解锁，可预览":done?"，已完成":""}`;
  return <button type="button" className="voy-port" title={label} aria-label={label} aria-pressed={selected}
    data-testid={trial?"trial-"+goal:"station-"+id}
    data-state={sealed?"sealed":done?"done":"open"} data-crown={goal==="duel"}
    style={{left:x/8.4+"%",top:y/4.8+"%"}} onClick={visit}>
    <svg className="voy-dial" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor">
      {selected && <g className="voy-orbit">
        {seq(12).map(i=><path key={i} d={i%3?"M40-4V2":"M40-9L43-3 40 2 37-3Z"}
          transform={`rotate(${30*i} 40 40)`} fill="#ffe599"/>)}
        <circle cx="40" cy="40" r="41" strokeWidth=".9"/>
      </g>}
      <path d="M40 0L65 9 80 40 69 63 40 79 12 64 0 40 13 11Z" fill="#0b1825" strokeWidth="1.4"/>
      <circle cx="40" cy="40" r="34" fill="currentColor" fillOpacity={selected ? .18 : .08} strokeWidth="2"/>
      <path fill="currentColor" d="M40 1L44 6 40 10 36 6ZM75 34L80 40 75 45 71 40ZM1 40L6 34 10 40 6 45Z"/>
    </svg>
    <Sign d={sigils[goal]}/>
    {done && <span className="voy-checked" aria-hidden="true">✓</span>}
    {sealed && <svg viewBox="0 0 24 24" className="voy-lock" aria-hidden="true" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="11" fill="#0b1427"/>
      <path d="M8 11V9Q8 2 12 2Q16 2 16 9V11" transform="translate(0 2)" fill="none"/>
      <path d="M6.5 11H17.5V18H6.5Z" fill="currentColor"/>
    </svg>}
    <small>{trial?objectives[goal][0]:part(index+1)}</small>
  </button>;
}

function ScrollBorder() {
  return <svg className="voy-rim" aria-hidden="true" viewBox="0 0 840 480" fill="none" stroke="currentColor">
    <path d="M21 3H819L837 21V459L819 477H21L3 459V21Z" strokeWidth="1.7"/>
    <path d="M35 10H805L830 35V445L805 470H35L10 445V35Z" strokeWidth=".8"/>
    {seq(4).map(i=><g key={i} transform={`translate(${i%2*840} ${i<2?0:480}) scale(${i%2?-1:1} ${i<2?1:-1})`}>
      <path d="M0 76L3 46 10 29 7 7 29 10 46 3 76 0 46 8 25 24 5 49Z" fill="currentColor"/>
      <path d="M8 8L28 16 16 28Z" fill="#19303b"/>
      <path d="M15 82Q33 60 18 44Q33 37 38 19Q50 33 80 15M83 10H158M10 83V110"/>
    </g>)}
    {seq(18).map(i=><path key={i} d={`M${80+i*40} 4v5M${80+i*40} 471v5`}/>)}
  </svg>;
}

function SealedMap({kind,goal,day}:{kind:ExpeditionKind;goal:Objective;day:number}) {
  if (kind==="classic") return <div className="voy-floors">
    {FLOORS.map((zone,i)=><div key={zone.name} style={{color:zone.light}}>
      <div className="voy-window" style={{backgroundImage:`url("${asset("/scenes/"+regions[[0,2,3][i]][3]+".webp")}")`}}>
        <b>{zone.numeral}</b>
        <Sign d={[sigils.beacon,sigils.eclipse,sigils.duel][i]}/>
      </div>
      <strong>{zone.name}</strong><span>{zone.guardian}</span>
    </div>)}
  </div>;
  const daily=kind==="daily";
  return <div className="voy-sigil">
    <svg className="voy-rosette" viewBox="-120 -120 240 240" aria-hidden="true">
      <WindRose size={1.41}/>
      {seq(8).map(i=><path key={i} d="M-33-83L0-102 33-83 47-31H-47Z"
        transform={`rotate(${i*45})`} stroke="currentColor" fill="none"/>)}
      <circle r="74" fill="#0a1b2e" stroke="currentColor" strokeWidth="1.8"/>
      <circle r="65" fill="none" stroke="currentColor" strokeDasharray="2 6"/>
      {daily ? <g transform="translate(-.5 9) scale(.6)"><Caravel/></g> :
        seq(6).map(i=><path key={i} d="M-28-54Q-3-35 0-13Q17-20 27-48Q24-21 6-11Z"
          fill="currentColor" transform={`rotate(${i*60})`}/>)}
    </svg>
    <span>{daily ? new Date(day*86400000).toISOString().slice(0,10)+" · UTC" : "无 尽 深 渊"}</span>
    <small>{daily ? objectives[goal][0] : "从第一站启航"}</small>
  </div>;
}

type AtlasProps = {profile:Profile;kind:ExpeditionKind;station:Station;day:number};

function status({profile:p,kind,station:s,day}:AtlasProps) {
  switch (kind) {
    case "story": return {
      label:`第 ${part(s.stage%STATIONS+1)} 站`, done:p.cleared.includes(s.stage),
      count:`远征进度　${p.cleared.length} / ${TOTAL}`,
    };
    case "trial": return {
      label:"试炼 "+part(goals.indexOf(s.goal)+1), done:p.trials.includes(s.goal),
      count:`已通过　${p.trials.length} / ${goals.length}`,
    };
    case "daily": return {label:"每日星契",done:p.daily.includes(day),count:"每日 00:00 UTC 更新"};
    case "classic": return {label:"经典下潜",done:!!p.classic,count:`累计通关　${p.classic} 次`};
    case "endless": return {label:"起始航站",done:p.endless.includes(0),count:`最深抵达　${(p.endless.at(-1)??-1)+1} 站`};
  }
}

function Brief({profile,kind,station:s,day,depart,locate}:AtlasProps & {depart:()=>void;locate:()=>void}) {
  const {label,count,done}=status({profile,kind,station:s,day});
  const classic=kind==="classic";
  const locked=kind==="story" && s.stage>profile.nextStage && !done;
  const headline = classic ? "三层圣堂" : objectives[s.goal][0];
  const hint=classic ? "探索随机房间，收集遗物，击败每一层的守卫。" : objectives[s.goal][1];
  const prize=classic?"首次通关 +3 星辉":kind==="daily"?"今日首胜 +1 星辉":"首胜 +1 星辉";
  return <section className="voy-details" aria-label="航站详情">
    <div className="voy-ledger" aria-live="polite">
      <div className="voy-chapter"><span>{label}</span><i/>{count}</div>
      <h3><Sign d={sigils[classic?"duel":s.goal]}/>{headline}</h3>
      <p className="voy-hint">{hint}</p>
      <Rule/>
      <div className="voy-weather">
        {classic ? <p><b>探索</b>清空一室即可开门，沿途寻找宝物。</p> :
          <>
            <p><b>{rules[s.hazard][0]}</b>{rules[s.hazard][1]}</p>
            {s.secondary && <p><b>{rules[s.secondary][0]}</b>{rules[s.secondary][1]}</p>}
            {s.goal==="duel" && <p><b>守卫</b>{titanNames[s.boss]}</p>}
          </>
        }
        {kind==="endless" && <p><b>深渊</b>每站难度攀升，挑战自己的最高纪录。</p>}
        {kind==="trial" && <p className="voy-preamble">同一试炼的四种环境共享首胜。</p>}
      </div>
    </div>
    <div className="voy-sail">
      {locked ?
        <button type="button" className="voy-locate" onClick={locate}><Icon name="guide"/>尚未解锁 · 返回当前航站</button> :
        <span><Icon name={done?"flag":"treasure"}/>{done?"已领取首胜奖励":prize}</span>}
      <Primary onClick={depart} disabled={locked} testId="choose-station">整备出发</Primary>
    </div>
  </section>;
}

function navigate(e:KeyboardEvent<HTMLElement>) {
  const target=e.target;
  if (!(target instanceof HTMLButtonElement) || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  const group=target.closest("[data-journey-navigation]");
  if (!group) return;
  const buttons=Array.from(group.querySelectorAll("button"));
  const at=buttons.indexOf(target);
  const next: Record<string,number>={ArrowLeft:at-1,ArrowRight:at+1,Home:0,End:buttons.length-1};
  if (!(e.key in next)) return;
  e.preventDefault();
  const node=buttons[(next[e.key]+buttons.length)%buttons.length];
  node.focus({preventScroll:true});
  node.click();
}

export function Journey({initial,select,close}:{
  initial:Expedition; select:(plan:Expedition)=>void; close:()=>void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scope=useId();
  const [profile,refresh]=useState(readProfile);
  const [day,updateDay]=useState(getDaily);
  const [kind,change]=useState<ExpeditionKind>(initial.kind==="classic"?"story":initial.kind);
  const [story,visit]=useState(()=>
    initial.kind==="story" && initial.stage>=0 && (initial.stage<=profile.nextStage || profile.cleared.includes(initial.stage))
      ? initial.stage : profile.nextStage);
  const [goal,setGoal]=useState(initial.kind==="trial" ? initial.trial ?? goals[initial.stage%STATIONS] : goals[0]);
  const [zone,setZone]=useState(initial.kind==="trial" ? Math.floor(initial.stage/STATIONS)%4 : 0);

  useLayoutEffect(()=>{
    const el=ref.current!;
    el.showModal();
    el.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus({preventScroll:true});
    const read=()=>refresh(readProfile());
    const tick=()=>updateDay(getDaily());
    window.addEventListener("storage",read);
    document.addEventListener("visibilitychange",tick);
    const timer=window.setInterval(tick,10000);
    return ()=>{
      el.close();
      window.removeEventListener("storage",read);
      document.removeEventListener("visibilitychange",tick);
      window.clearInterval(timer);
    };
  },[]);

  const trial=kind==="trial";
  const stage=kind==="story"?story:trial?goals.indexOf(goal)+zone*STATIONS:kind==="daily"?day%TOTAL:0;
  const s=stationAt(stage,trial?goal:undefined);
  const chapter=s.chapter;
  const scene=s.region%4;
  const location=regions[s.region];
  const mapped=kind==="story" || trial;
  const depart=()=>{
    if(kind==="story" && story>profile.nextStage && !profile.cleared.includes(story))return;
    if(kind==="daily" && day!==getDaily()) {updateDay(getDaily());return;}
    select({...initial,kind,stage,trial:trial?goal:undefined});
  };
  const locate=()=>visit(profile.nextStage);
  const browse=(ch:number)=>visit(ch===Math.floor(profile.nextStage/STATIONS)?profile.nextStage:ch*STATIONS);
  const ports=seq(STATIONS).map(i=>{
    const id=chapter*STATIONS+i;
    const key=trial?goals[i]:stationAt(id).goal;
    const done=trial?profile.trials.includes(key):profile.cleared.includes(id);
    return {id,goal:key,selected:stage===id,done,sealed:!trial && !done && id>profile.nextStage};
  });
  const intro=kind==="classic"?"每次下潜，回廊都会悄悄改变。":
    kind==="endless"?"潮水抹去来路。下一座岛，比记忆中更深。":
    location[kind==="story" && ports.every(p=>p.done)?2:1];
  const title=kind==="classic"?"沉月圣堂":kind==="endless"?"无尽深渊":location[0];
  return <dialog ref={ref} data-testid="journey" className="journey" aria-label="远征航图"
    style={{"--voy-hue":hues[scene],"--voy-ground":`url("${asset("/scenes/"+location[3]+".webp")}")`} as CSSProperties}
    onCancel={e=>{e.preventDefault();close();}} onKeyDown={navigate}>
    <Corners/>
    <div className="voy-page">
      <header className="voy-top">
        <button className="voy-back" aria-label="返回主菜单" type="button" onClick={close}>
          <Icon name="back"/><span>返回</span>
        </button>
        <div className="voy-modes" role="tablist" aria-label="旅程模式" data-journey-navigation>
          {modes.map(([key,name,short,d])=>
            <button type="button" key={key} id={scope+key} role="tab" tabIndex={kind===key?0:-1}
              aria-selected={kind===key} aria-controls={scope+"route"} aria-label={name}
              data-testid={"mode-"+key} onClick={()=>change(key)}>
              <Sign d={d}/><span>{name}</span><small>{short}</small>
            </button>)}
        </div>
        <span className="voy-stock"><Icon name="treasure"/>{profile.stars}</span>
      </header>
      <div className="voy-route" role="tabpanel" id={scope+"route"} aria-labelledby={scope+kind}>
        <section className="voy-canvas" aria-label="航图">
          <div className="voy-place">
            {kind==="story" && <button type="button" className="voy-prev" aria-label="上一章" disabled={!chapter} onClick={()=>browse(chapter-1)}><Icon name="arrow"/></button>}
            <div>
              {kind==="story" && <label className="voy-picker">
                <span>{routes[s.route][0]}　{part(chapter+1)} / {CHAPTERS}</span><i/>
                <select aria-label="切换章节" data-testid="chapter" value={chapter} onChange={e=>browse(Number(e.target.value))}>
                  {routes.map(([name],i)=><optgroup key={name} label={name}>
                    {regions.map(([place],j)=>{
                      const n=i*regions.length+j;
                      const cleared = profile.cleared.filter(id=>Math.floor(id/STATIONS)===n).length;
                      const state = cleared===STATIONS?"✓": n===Math.floor(profile.nextStage/STATIONS)?"◆":"";
                      return <option value={n} key={n}>{part(n+1)}　{place}　{state} {cleared}/{STATIONS}</option>;
                    })}
                  </optgroup>)}
                </select>
              </label>}
              <h2>{title}</h2>
            </div>
            {kind==="story" && <button type="button" className="voy-next" aria-label="下一章" disabled={chapter===CHAPTERS-1} onClick={()=>browse(chapter+1)}><Icon name="arrow"/></button>}
          </div>
          <div className="voy-field">
            <div className="voy-map" data-journey-navigation data-mode={kind}>
              <Atlas scene={scene} trail={mapped?ports:undefined}/>
              {mapped ? ports.map(p=><PortButton key={p.id} port={p} trial={trial} visit={()=>trial?setGoal(p.goal):visit(p.id)}/>) :
                <SealedMap kind={kind} day={day} goal={s.goal}/>}
              <ScrollBorder/>
            </div>
          </div>
          {trial ? <div className="voy-zones" role="group" aria-label="切换环境" data-journey-navigation>
            {regions.slice(0,4).map(([name,,,image],i)=><button type="button" key={name}
              data-testid={"trial-zone-"+i} aria-pressed={zone===i} onClick={()=>setZone(i)}>
              <i style={{backgroundImage:`url("${asset("/scenes/"+image+".webp")}")`, color:hues[i]}}/>{name}
            </button>)}
          </div> :
            <div className="voy-intro">
              <p>{intro}</p>
              {kind==="story" && <button type="button" className="voy-locate" onClick={locate} title={routes[s.route][1]}>
                <Icon name="guide"/>当前航站
              </button>}
            </div>}
        </section>
        <Brief profile={profile} kind={kind} station={s} day={day} depart={depart} locate={locate}/>
      </div>
    </div>
  </dialog>;
}
