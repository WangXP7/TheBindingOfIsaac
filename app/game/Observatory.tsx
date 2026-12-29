"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Corners, Icon, Primary, Rule } from "./Icons";
import { goals, heroes, heroIds, objectives, TOTAL } from "./campaign";
import { heroPortrait } from "./art/heroes";
import { dataImage } from "./art/vector";
import {
  honors, lightStar, nextCost, prerequisite, readProfile, resetStars, starPaths, talents,
  type Profile, type TalentId,
} from "./profile";

const sigils: Record<TalentId, string> = {
  damage: "M4 17L16 5 21 3 19 8 7 20M4 13L11 20M3 21L7 17M2 7L5 4M12 3L9 6",
  rate: "M3 15L12 6 13 11 21 3 18 12 11 19 10 14 5 20M2 10L8 4M16 21L22 15",
  crit: "M12 2L14 9 22 7 17 13 21 20 13 16 7 22 8 14 1 11 9 10ZM14 12H10",
  pierce: "M2 21L21 2 19 9M21 2L14 4M15 21L21 15M4 10L10 4M5 15L10 20",
  hp: "M12 21L3 12Q0 4 7 4Q10 4 12 7Q14 4 17 4Q24 4 21 12ZM5 12H9L11 9 13 15 15 12H19",
  speed: "M4 21L15 10M5 17Q0 8 22 3L20 10 15 12 18 14 10 18Z",
  shield: "M12 2L21 6 19 15 12 22 5 15 3 6ZM12 6L8 11 12 16 16 11Z",
  heal: "M2 14Q12 13 12 2Q14 13 22 14L16 17 12 22 8 17ZM4 4L6 8 3 9M20 3L18 8 21 9",
  cooldown: "M4 9A9 9 0 1 1 4 16M3 4V10H9M11 6H16L12 13 16 17H10L14 10Z",
  range: "M3 3Q19 6 21 21L3 3ZM2 22L21 3 20 8M21 3L16 4",
  spell: "M12 2L16 8 22 12 16 16 12 22 8 16 2 12 8 8ZM12 8L15 12 12 16 9 12ZM3 3L5 5M19 19L21 21",
  luck: "M12 12C-8 10 6-4 12 9C18-4 32 10 12 12M12 12C-7 16 5 28 12 15C19 28 31 16 12 12M12 15V22",
};

const tabs = ["星盘","战绩","勋章"] as const;
const nodes = starPaths.flatMap((path, branch) => path.keys.map((id, rank) => {
  const [dx,dy] = [[0,-76],[-65,-113],[6,-155],[72,-184]][rank];
  const angle = branch * 2 * Math.PI / 3;
  return {
    x: 245 + dx * Math.cos(angle) - dy * Math.sin(angle),
    y: 227 + dy * Math.cos(angle) + dx * Math.sin(angle),
    id, rank, path, branch,
  };
}));
const pictures = heroIds.map(id => dataImage(heroPortrait(id)));
const seq = (length:number) => Array.from({length},(_,i)=>i);
const tint = (color:string) => ({ "--astro": color }) as CSSProperties;

function Mark({id}:{id:TalentId}) {
  return <path d={sigils[id]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>;
}

function StarMap({profile,active,choose}:{
  profile:Profile; active:TalentId; choose:(id:TalentId)=>void;
}) {
  const scope = useId();
  const lit = (id:TalentId) => profile.talents.includes(id);
  return <div className="obs-map" role="group" aria-label="选择星辰">
    <svg aria-hidden="true" viewBox="0 0 490 454" fill="none">
      <defs>
        <radialGradient id={scope+"-nebula"}>
          <stop stopColor="#54e4fc" stopOpacity=".32"/>
          <stop offset=".38" stopColor="#367ba9" stopOpacity=".22"/>
          <stop offset="1" stopColor="#152a53" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id={scope+"-sun"} x2=".4" y2="1">
          <stop stopColor="#ffffe6"/><stop offset=".44" stopColor="#ffdc85"/><stop offset=".81" stopColor="#bf6430"/><stop offset="1" stopColor="#ffe2a0"/>
        </linearGradient>
      </defs>
      <g transform="translate(245 227)">
        <circle r="229" fill={`url(#${scope}-nebula)`}/>
        <g stroke="#d5b780" strokeWidth=".8" opacity=".46">
          <circle r="220"/><circle r="212"/><circle r="209" strokeDasharray="1 8"/>
          <circle r="196" opacity=".4"/><circle r="154" strokeDasharray="3 12"/>
          <circle r="130" opacity=".4"/><circle r="76" opacity=".5"/>
          {seq(72).map(i=><path key={i} transform={`rotate(${i*5})`} d={i%3?"M0-212V-217":"M0-208V-222"}/>)}
          {seq(12).map(i=><g key={i} transform={`rotate(${i*30})`}>
            <path d="M-8-216L0-226 8-216 0-199Z" fill="#121829"/>
            <path d="M0-223L3-216 0-209-3-216Z" fill="#f9d28f"/>
            <path d="M13-209Q33-199 56-206 68-191 96-185"/>
          </g>)}
        </g>
        {seq(102).map(i=><g key={i} transform={`rotate(${i*137}) translate(0 ${-25-(i*53)%180})`} opacity={.25+i%8*.07}>
          <path fill={i%2?"#beeaff":"#fff4c1"} transform={`scale(${.14+i%7*.073})`} d="M0-7L1-1 6 0 1 1 0 7-1 1-6 0-1-1Z"/>
        </g>)}
        {seq(3).map(i=><ellipse key={i} rx="173" ry="83" transform={`rotate(${i*60+16})`} stroke={starPaths[i].hue} strokeWidth="1" opacity=".26"/>)}
      </g>
      {nodes.map((node,i)=>{
        const a = node.rank ? nodes[i-1] : {x:245,y:227};
        const d = `M${a.x} ${a.y}L${node.x} ${node.y}`;
        return <g key={node.id} stroke={node.path.hue}>
          <path d={d} opacity={lit(node.id)?".29":".11"} strokeWidth="7"/>
          <path d={d} strokeWidth={lit(node.id)?2.6:1.5} strokeDasharray={lit(node.id)?"none":"3 4"} opacity={lit(node.id)?1:.64}/>
          <path d="M0-4L3 0 0 4-3 0Z" fill="#07142c" transform={`translate(${(a.x+node.x)/2} ${(a.y+node.y)/2})`}/>
        </g>;
      })}
      <g transform="translate(245 227)">
        <circle r="35" fill="#11273b" stroke="#f5c260" strokeWidth="1.3"/>
        <circle r="30" stroke="#ad8649"/>
        <g className="obs-orrery" fill={`url(#${scope}-sun)`}>
          {seq(12).map(i=><path key={i} transform={`rotate(${i*30})`} d={i%3?"M-3-35L0-42 3-35Z":"M-5-34L0-51 5-34Z"}/>)}
        </g>
        <path d="M12-17A22 22 0 1 0 20 6A18 18 0 0 1 12-17Z" fill={`url(#${scope}-sun)`}/>
        <path d="M6-17L9-9 17-6 9-3 6 6 3-3-5-6 3-9Z" fill="#fff8d1"/>
      </g>
    </svg>

    {nodes.map(({id,x,y,path})=>{
      const parent=prerequisite(id);
      const state=lit(id)?"lit":parent && !lit(parent)?"locked":"open";
      const summary={lit:"已点亮",open:"可研习",locked:"未解锁"}[state];
      const label=`${path.name} · ${talents[id][0]}，${talents[id][1]}，${summary}`;
      return <button type="button" key={id} className="obs-node" data-state={state}
        data-testid={"star-"+id} aria-label={label} title={label} aria-pressed={active===id}
        style={{...tint(path.hue),left:x/4.9+"%",top:y/4.54+"%"}}
        onClick={()=>choose(id)}>
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <path d="M6 12L28 0 50 12 56 28 50 44 28 56 6 44 0 28Z" fill="#0c1932" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="28" cy="28" r="23.5" fill="currentColor" fillOpacity={state==="lit" ? .31 : .065} stroke="currentColor"/>
          <g transform="translate(11.2 11.2) scale(1.4)"><Mark id={id}/></g>
          {state==="locked" && <g transform="translate(41 40)">
            <circle r="10" fill="#10192c" stroke="currentColor"/>
            <path d="M-5-1H5V5H-5Z" fill="currentColor"/>
            <path d="M-3-1V-3A3 3 0 0 1 3-3V-1" stroke="currentColor" strokeWidth="1.6" fill="none"/>
          </g>}
          {state==="lit" && <path d="M35 45L42 52 54 37" fill="none" stroke="#fff7c1" strokeWidth="3"/>}
        </svg>
      </button>;
    })}
  </div>;
}

function StarPanel({profile:p,change}:{profile:Profile;change:(v:Profile)=>void}) {
  const [active, setActive] = useState<TalentId>("damage");
  const [reset, setReset] = useState(false);
  const node = nodes.find(n=>n.id===active)!;
  const [name,desc]=talents[active];
  const cost = nextCost(p.talents.length);
  const lit = p.talents.includes(active);
  const parent = prerequisite(active);
  const requires = parent && !p.talents.includes(parent);
  const choose = (id:TalentId) => { setActive(id); setReset(false); };
  const action = () => {
    if (reset) {
      change(resetStars());
      setReset(false);
      return;
    }
    change(lightStar(active));
  };
  return <div className="obs-constellation">
    <StarMap profile={p} active={active} choose={choose}/>
    <section className="obs-reading" style={tint(node.path.hue)}>
      <div className="obs-lines">
        {starPaths.map((path,i)=><button type="button" key={path.name} aria-pressed={node.branch===i} style={tint(path.hue)}
          onClick={()=>choose(path.keys.find(key=>!p.talents.includes(key))??path.keys[0])}>
          <span>{path.name}</span>
          <svg aria-hidden="true" viewBox="0 0 76 18">
            <path d="M6 9H70" stroke="currentColor" opacity=".7"/>
            {path.keys.map((key,j)=><path key={key} d="M0-6L5 0 0 6-5 0Z" transform={`translate(${8+j*20} 9)`}
              fill={p.talents.includes(key)?"currentColor":"#0c1525"} stroke="currentColor"/>)}
          </svg>
        </button>)}
      </div>
      <Rule/>
      <div className="obs-inscription" aria-live="polite">
        <strong>{reset?"归还星辉":name}</strong>
        <small>{reset?"免费重选":node.path.motto+" · "+["I","II","III","IV"][node.rank]}</small>
        <p>{reset?`熄灭 ${p.talents.length} 颗星，返还 ${p.earned-p.stars} 点星辉`:desc}</p>
      </div>
      <div className="obs-actions">
        {!reset && (lit || requires || p.stars < cost) ?
          <div className="obs-cost" role="status">{lit?"已点亮":requires && parent?`先点亮「${talents[parent][0]}」`:`需要 ${cost} 星辉 · 尚缺 ${cost-p.stars}`}</div> :
          <Primary onClick={action} testId={reset?"star-confirm":"star-learn"}>{reset?"确认重置":`点亮 · ${cost} 星辉`}</Primary>}
        <button type="button" className="obs-reset" disabled={!p.talents.length} onClick={()=>setReset(!reset)}>
          <Icon name={reset?"back":"restart"}/>{reset?"取消重置":"免费重置"}
        </button>
      </div>
      <p className="obs-note">初次赠 1 点，挑战首胜 +1，经典首胜 +3。<br/>
        {p.talents.length===nodes.length ? "群星已归位，后续星辉继续计入战绩。" : "点亮下一颗星的费用每次增加 2 点。"}
      </p>
    </section>
  </div>;
}

const numeral = (n:number) => String(n).padStart(2,"0");
function duration(ms:number) {
  const s = Math.floor(ms/1000);
  return `${numeral(Math.floor(s / 3600))}:${numeral(Math.floor(s / 60) % 60)}:${numeral(s % 60)}`;
}

function RecordPanel({profile:p}:{profile:Profile}) {
  const [hero, select] = useState(heroIds[0]);
  const log = p.heroes[hero];
  const summary = [
    ["挑战",p.attempts],["胜利",p.wins],["最长连胜",p.bestStreak],["击败",p.kills],
    ["施法",p.casts],["远征首通",p.cleared.length+"/"+TOTAL],["累计星辉",p.earned],["战斗时长",duration(p.elapsedMs)],
  ];
  return <div className="obs-record">
    <dl>{summary.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="obs-party" role="group" aria-label="英雄个人战绩">
      {heroIds.map((id,i)=><button key={id} type="button" aria-pressed={hero===id} style={tint(heroes[id].color)}
        onClick={()=>select(id)}>
        <i style={{backgroundImage:`url("${pictures[i]}")`}}/>
        <span>{heroes[id].name}<strong>{p.heroes[id].wins} 胜</strong></span>
      </button>)}
    </div>
    <p className="obs-log" aria-live="polite">{heroes[hero].name} · {log.attempts} 战　击败 {log.kills}　施法 {log.casts}　{duration(log.elapsedMs)}</p>
    <div className="obs-targets">
      <div>目标战绩<span>胜利 / 挑战</span></div>
      <ul>{goals.map(id=>{
        const score = p.goals[id];
        return <li key={id}>
          <span>{objectives[id][0]}</span>
          <strong>{score.wins}</strong> / {score.attempts}
          <i style={{width:score.attempts?score.wins*100/score.attempts+"%":"0%"}}/>
        </li>;
      })}</ul>
    </div>
    <p className="obs-note">远征逐站统计，经典模式按整局计入总战绩。</p>
  </div>;
}

function Insignia({id,lit}:{id:TalentId;lit:boolean}) {
  return <svg className="obs-medal" aria-hidden="true" viewBox="0 0 84 94" strokeLinejoin="round">
    <path d="M20 47L12 90 29 82 38 94 45 60 53 94 63 82 76 90 65 42Z"
      fill={lit?"#97293e":"#293854"} stroke="currentColor" strokeWidth="1.2"/>
    <path d="M19 80L25 64M34 78L38 66M53 67L57 80M61 63L68 80" stroke="currentColor" strokeWidth="2"/>
    <path d="M42 2L55 14 69 10 71 24 83 35 74 48 78 62 59 64 42 78 26 65 6 62 11 49 1 35 13 24 14 10 30 14Z"
      fill={lit?"#a2693b":"#273853"} stroke="currentColor" strokeWidth="2"/>
    <g transform="translate(42 39)">
      {seq(8).map(i=><path key={i} d="M-8-24L0-35 8-24V-15H-8Z" transform={`rotate(${45*i})`}
        fill={i%2?"#0f192d":"currentColor"}/>)}
      <circle r="27" fill="#0f172a" stroke="currentColor" strokeWidth="1.8"/>
      <circle r="23" fill="currentColor" fillOpacity=".11" stroke="currentColor" strokeWidth="1"/>
      <g transform="translate(-17 -17) scale(1.42)"><Mark id={id}/></g>
    </g>
    {lit && <path d="M19 1L21 13 33 15 21 17 19 29 17 17 5 15 17 13Z" fill="#fffde0"/>}
  </svg>;
}

function MedalPanel({profile}:{profile:Profile}) {
  const list = honors(profile);
  return <div className="obs-honors">
    <p className="obs-log">已获得 {list.filter(([, ,value,goal])=>value>=goal).length} / {list.length} 枚勋章</p>
    <ul>{list.map(([name,cond,value,goal,id])=>{
      const lit = value>=goal;
      return <li key={name} data-lit={lit}>
        <Insignia id={id} lit={lit}/>
        <div>
          <strong>{name}</strong>
          <p>{cond}</p>
          <span>{lit?"已获得":value+" / "+goal}</span>
          <div className="obs-progress"><i style={{width:Math.min(100, value*100/goal)+"%"}}/></div>
        </div>
      </li>;
    })}</ul>
  </div>;
}

export function Observatory({close}:{close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab,setTab] = useState(0);
  const [profile, setProfile] = useState(readProfile);
  const scope = useId();
  useEffect(()=>{
    const el = dialog.current!;
    const refresh = () => setProfile(readProfile());
    window.addEventListener("storage",refresh);
    el.showModal();
    return ()=>{
      el.close();
      window.removeEventListener("storage",refresh);
    };
  },[]);
  return <dialog className="observatory" aria-label="观星台" data-testid="observatory" ref={dialog}
    onCancel={event=>{event.preventDefault();close();}}>
    <Corners/>
    <header className="obs-header">
      <h2>观星台</h2>
      <div aria-live="polite" className="obs-stock"><Icon name="treasure"/>星辉 <strong>{profile.stars}</strong></div>
      <button type="button" onClick={close} aria-label="关闭观星台" className="obs-close"><Icon name="close"/></button>
    </header>
    <div className="obs-tabs" role="tablist" aria-label="观星台书页"
      onKeyDown={event=>{
        if (!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
        event.preventDefault();
        const target = event.key==="Home" ? 0 : event.key==="End" ? tabs.length-1 :
          (tab + (event.key==="ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length;
        setTab(target);
        event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[target]?.focus();
      }}>
      {tabs.map((name,i)=><button type="button" key={name} role="tab" id={scope+"tab"+i}
        aria-selected={tab===i} aria-controls={scope+"panel"} tabIndex={tab===i?0:-1}
        onClick={()=>setTab(i)}>{name}</button>)}
    </div>
    {profile.sessionOnly && <div className="obs-warning" role="status">本机存储不可用，进度仅保留至页面关闭。</div>}
    <div key={tab} className="obs-book" role="tabpanel" aria-labelledby={scope+"tab"+tab} id={scope+"panel"} tabIndex={0}>
      {tab===0 ? <StarPanel profile={profile} change={setProfile}/> :
        tab===1 ? <RecordPanel profile={profile}/> : <MedalPanel profile={profile}/>}
    </div>
  </dialog>;
}
