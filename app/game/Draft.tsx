import { useState } from "react";
import { boonIcon } from "./art/boons";
import { spellIcon } from "./art/spells";
import { dataImage } from "./art/vector";
import { type Expedition, heroes, spells, stationAt, TOTAL, stageName } from "./campaign";
import { Primary, Icon } from "./Icons";
import { Dialog } from "./Menu";
import { blessings, boonIds, choices, extendedStats, proceed, type Ticket, type Choice, readTicket } from "./voyage";

const stamps = new Map<string,string>();
function sigil(c: Choice, plan: Expedition) {
  const key=c.id==="spell"?plan.deck[c.slot]:c.id;
  if(!stamps.has(key)) stamps.set(key,dataImage(c.id==="spell"?spellIcon(plan.deck[c.slot]):boonIcon(c.id),2));
  return {backgroundImage:'url("'+stamps.get(key)+'")'};
}

export function Draft({ticket:t,continueRun,close}:{ticket:Ticket;continueRun:(p:Expedition)=>void;close:()=>void}) {
  const [selected,choose]=useState(0);
  const [options]=useState(()=>choices(t));
  const next=proceed(t,options[selected]);
  const station=stationAt(next.stage%TOTAL);
  return <Dialog roomy name="潮声的赠礼" testId="draft" close={close}>
    <section className="offer-sheet">
      <p>下一站　<b>{station.title}</b>　·　{heroes[t.plan.hero].name}　{next.cargo?.hp} / {extendedStats(next).maxHealth} 生命</p>
      {options.length>0?<div className="offer-cards" role="group" aria-label="选择祝福">
        {options.map((c,i)=>{
          const tier=c.id==="spell"?t.plan.cargo!.ranks[c.slot]+1:(t.plan.cargo?.bag[c.id]??0)+1;
          return <button key={i} type="button" aria-pressed={selected===i} data-testid={"gift-"+i}
              data-gift={c.id} onClick={()=>choose(i)}>
            <i style={sigil(c,t.plan)} />
            <span>{c.id==="well"?"即时回复":c.id==="spell"?"法术升阶":tier>1?"祝福 · "+tier+" 阶":"旅途祝福"}</span>
            <b>{c.name}</b><small>{c.detail}</small>
          </button>;
        })}
      </div>:<p>所有祝福均已满阶，带着满盈的星辉继续前进。</p>}
      <p className="offer-note">{t.offer?.luck?"天眷生效 · 额外选择　":""}{t.plan.kind==="story"?"本章内保留强化，下一章重新整备。":"本次无尽旅程保留强化。"}</p>
      <Primary testId="claim" onClick={()=>continueRun(next)}>{options.length?"领取并出发":"继续前进"}</Primary>
    </section>
  </Dialog>;
}

export function Pack({config:p, close}:{config:Expedition;close:()=>void}) {
  const cargo=p.cargo;
  const items=boonIds.filter(id=>cargo?.bag[id]);
  return <Dialog name="旅途行囊" close={close} testId="pack">
    <div className="bag-list">
      {p.deck.map((id,i)=>{
        const name=spells[id][0],detail=spells[id][1];
        return <article key={id}>
          <i style={sigil({id:"spell",slot:i,name,detail},p)}/>
          <div><b>{name} · {cargo?.ranks[i]??1} 阶</b><p>{detail}</p></div>
        </article>;
      })}
      {items.map(id=>{
        const [name,detail]=blessings[id];
        return <article key={id}>
          <i style={sigil({id,name,detail,slot:-1},p)}/>
          <div><b>{name}　×{cargo!.bag[id]}</b><p>{detail}</p></div>
        </article>;
      })}
      {!items.length&&<p>连续完成远征或无尽关卡，可以获得祝福。</p>}
    </div>
    <Primary onClick={close}>收起</Primary>
  </Dialog>;
}
export function Mooring({close,load,fresh}:{close:()=>void;load:(t:Ticket)=>void;fresh?:(()=>void)}) {
  const [tickets]=useState(()=>[readTicket("story"),readTicket("endless")].filter((x):x is Ticket=>!!x));
  return <Dialog name={fresh?"已有旅途进度":"未竟的旅途"} close={close} testId="berth">
    <div className="berth">
      {tickets.map(ticket=>{
        const {plan:p,offer}=ticket;
        const n=p.stage+(offer?1:0);
        return <button key={p.kind} data-testid={"resume-"+p.kind} onClick={()=>load(ticket)} type="button">
          <Icon name="flag"/><span><b>{p.kind==="story"?"长夜远征　"+stageName(n):"无尽深渊　第 "+(n+1)+" 站"}</b>
          <small>{heroes[p.hero].name}　·　{stationAt(n%TOTAL).title}　{offer?"待选祝福":""}</small></span>
          <Icon name="arrow"/>
        </button>;
      })}
      {fresh?<><p>重新出发会替换此模式原有的行囊与断点，已通关记录保留。</p>
        <button className="abandon" type="button" onClick={fresh} data-testid="fresh-expedition">重新出发</button></>:<p>从本次旅途的站点起点继续，保留已获得的祝福。</p>}
    </div>
  </Dialog>;
}
