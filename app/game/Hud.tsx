import type { GameSnapshot, MapRoomSnapshot } from "./types";
import { FLOORS, ITEMS, formatTime } from "./content";
import { Rosette, Filigree, Commission } from "./Ornaments";
import { countBlessings } from "./voyage";
import { dataImage } from "./art/vector";
import { relic } from "./art/relics";
import { asset } from "./content";
import { heroPortrait } from "./art/heroes";
import { spellIcon, spellColors } from "./art/spells";
import { heroIds, heroes, spellIds, spells, rules, stageName, titanNames } from "./campaign";
const icons=Object.fromEntries(spellIds.map(id=>[id,dataImage(spellIcon(id))]));
const heads=Object.fromEntries(heroIds.map(id=>[id,dataImage(heroPortrait(id))]));
import { Heart, Icon, Rule, type Glyph } from "./Icons";

export const relics = Object.fromEntries(ITEMS.map(item => [item.id, dataImage(relic(item), 2)]));

const stats = [
  ["damage", "攻击"], ["fireRate", "射速"], ["moveSpeed", "移速"], ["range", "射程"],
] as const;

export function MapView({ rooms }: { rooms: MapRoomSnapshot[] }) {
  if (!rooms.length) return null;
  const xs = rooms.map(r => r.x), ys = rooms.map(r => r.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  const width = Math.max(...xs) + 1 - x;
  const height = Math.max(...ys) + 1 - y;
  const cell = (n: number) => n * 34;
  const known = (room: MapRoomSnapshot) => room.visited || room.neighbors.some(id => rooms.find(other => other.id === id)?.visited);
  return <svg role="img" aria-label="本层地图" className="map" viewBox={`${cell(x)-18} ${cell(y)-18} ${cell(width)+2} ${cell(height)+2}`}>
    {rooms.map(r => r.neighbors.map(id => {
      const next = rooms.find(room => room.id === id);
      return next && next.id > r.id &&
        <path key={id} stroke={next.visited && r.visited ? "#98cac5" : "#485062"} strokeWidth="4"
          d={`M${cell(r.x)} ${cell(r.y)}L${cell(next.x)} ${cell(next.y)}`}/>;
    }))}
    {rooms.map(r => {
      const hot = r.current;
      const boss = r.kind === "boss" && !r.cleared, loot = r.hasRelic;
      const tint = hot ? "#fff4ce" : boss ? "#ff7763" : loot ? "#ffc76c" : r.visited ? "#99d8ce" : "#697684";
      return <g key={r.id} transform={`translate(${cell(r.x)} ${cell(r.y)})`} opacity={known(r) || loot || boss ? 1 : .61}>
        <path d="M-12-9H12V9H-12Z" fill={hot ? "#dda058" : r.visited ? "#325766" : "#101826"} stroke={tint} strokeWidth={hot ? 3 : 1.7}/>
        {hot ? <path fill="#282038" d="M0-7L7 6 0 3-7 6Z"/> :
          boss ? <path fill={tint} d="M-8-5L-3 0 0-6 3 0 8-5 6 5H-6Z"/> :
          loot ? <path fill={tint} d="M0-7L7 0 0 7-7 0Z"/> : r.visited && <circle r="2.8" fill={tint}/>}
      </g>;
    })}
  </svg>;
}

export function Attributes({ snapshot }: {snapshot: GameSnapshot}) {
  return <dl className="attributes">{stats.map(([name, title]) =>
    <div key={name}><dt><Icon name={name}/>{title}</dt><dd>{Number(snapshot.stats[name].toFixed(2))}</dd></div>)}</dl>;
}

export function IconButton({ title, name, onClick }: { title: string; name: Glyph; onClick: () => void }) {
  return <button className="round-button" aria-label={title} title={title} type="button" onClick={onClick}>
    <Icon name={name} />
  </button>;
}

export function Hud({ snapshot: s, onPause, onBook, onMute, muted, cast }: {
  snapshot: GameSnapshot; onPause: () => void; onBook: () => void; onMute: () => void; muted: boolean; cast:(slot:number)=>void;
}) {
  const {hero,deck,kind,stage}=s.config;
  const {station,mission:m}=s;
  const mode=kind==="story"?stageName(stage):kind==="trial"?"试炼":kind==="daily"?"星契":kind==="endless"?"深渊 "+(stage+1):"";
  const status=m && (m.remaining>0?formatTime(Math.ceil(m.remaining/1000)*1000):station?.goal==="escort"?m.progress+"%":m.progress+" / "+m.total);
  const ratio=m?Math.min(100,100*m.progress/Math.max(1,m.total)):0;
  const floor = FLOORS[s.floor - 1];
  const boss = s.room.kind === "boss" && s.room.status === "active";
  const gear = Array.from(new Set(s.inventory.map(i => i.id)));
  return <div className="hud">
    <header className="floor" data-testid="hud-floor">
      <Filigree/>
      <span>{mode||"第 "+floor.numeral+" 层"}</span>
      <strong>{m?m.title:s.floorName}</strong>
      <span className="room-name">{m?s.floorName:s.room.title}</span>
      <Filigree/>
    </header>
    <section className="vitals">
      <div className="portrait" title={heroes[hero].title + " · " + heroes[hero].name} style={{ backgroundImage: `url("${asset("/scenes/"+hero+".webp")}"),url("${heads[hero]}")` }}><Rosette/></div>
      <div className={s.stats.maxHealth>10?"hearts long-hearts":"hearts"} data-testid="hud-health" role="meter" aria-valuemin={0} aria-valuemax={s.stats.maxHealth} aria-valuenow={s.health} aria-label={`生命 ${s.health}/${s.stats.maxHealth}`}>
        {Array.from({ length: Math.ceil(s.stats.maxHealth / 2) }, (_, i) =>
          <Heart key={i} amount={s.health - i * 2} />)}
      </div>
      <Rule />
      <Attributes snapshot={s} />
    </section>
    <section className="navigation">
      {m&&station?<div className="contract" data-testid="objective">
        <Commission goal={station.goal} ratio={ratio}/>
        <strong>{status}</strong>
        <div className="progress"><i style={{width:ratio+"%"}}/></div>
        <span>{rules[station.hazard][0]}{station.secondary && " · "+rules[station.secondary][0]}</span>
      </div>:<>
      <MapView rooms={s.dungeon.rooms} />
      <Rule />
      <div className="legend"><span><Icon name="treasure"/>遗物</span><span><Icon name="boss"/>守卫</span></div></>}
    </section>
    <div className="counters">
      <span aria-label="击败"><Icon name="mask"/>{s.run.kills}</span>
      <span aria-label="用时"><Icon name="time"/>{formatTime(s.run.elapsedMs)}</span>
      {s.combat.combo > 0 && <span className={`combo-meter${s.combat.empowered ? " empowered" : ""}`} aria-label={`连击 ${s.combat.combo}/${s.combat.maximum}`}>
        <i style={{width:`${100*s.combat.combo/s.combat.maximum}%`}} />
        <b>{s.combat.empowered ? "爆裂" : `连击 ${s.combat.combo}`}</b>
      </span>}
    </div>
    <button className="inventory" type="button" aria-label={m?"旅途行囊":"查看遗物"} onClick={onBook}>
      <span><Icon name="book" />{m?"行囊 "+countBlessings(s.config.cargo):"遗物 "+s.inventory.length}</span>
      <span className="trinkets">{gear.map(id =>
        <i key={id} title={ITEMS.find(r => r.id === id)?.name} style={{ backgroundImage: `url("${relics[id]}")` }} />)}
      </span>
    </button>
    <div className="hud-buttons">
      <IconButton title={muted ? "开启声音" : "静音"} name={muted ? "muted" : "volume"} onClick={onMute} />
      <IconButton title="暂停游戏" name="pause" onClick={onPause} />
    </div>
    <div className="magic-belt" role="group" aria-label="法术栏">
      {deck.map((id,i)=>{
        const ms=s.magic.cooldowns[i];
        const pct=ms/s.magic.maximum[i]*100;
        const key=["Q","E","空格"][i];
        return <button data-testid={"cast-"+i} key={id} type="button"
          aria-label={spells[id][0]+(ms>0?"，冷却还剩 "+Math.ceil(ms/1000)+" 秒":"，已就绪")} title={key+" · "+spells[id][0]+"　"+spells[id][1]}
          disabled={s.phase!=="playing"||ms>0}
          onPointerDown={e=>{
            if(e.pointerType==="touch"||e.pointerType==="pen"){
              e.preventDefault();
              cast(i);
            }
          }}
          onClick={e=>{
            const pointer=(e.nativeEvent as PointerEvent).pointerType;
            if(pointer!=="touch"&&pointer!=="pen")cast(i);
          }}
          style={{color:spellColors[id],backgroundImage:`url("${icons[id]}")`}}>
          {ms>0 && <span style={{background:`conic-gradient(#04081cd9 ${pct}%, #0b102a80 0)`}}>{Math.ceil(ms/1000)}</span>}
          <b>{key}</b>
          {s.magic.ranks[i]>1 && <small>{["","I","II","III","IV"][s.magic.ranks[i]]}</small>}
        </button>;
      })}
    </div>
    <div className="notice" aria-live="polite">
      {boss && s.room.bossMaxHealth && s.room.bossHealth !== null ? <div className="boss-hp">
        <div><Icon name="boss"/>{s.room.bossHealth > 0 ? station?titanNames[station.boss]:floor.guardian : "清除残余的召唤物"}</div>
        {s.room.bossHealth > 0 && <meter aria-label="守卫生命" value={s.room.bossHealth} max={s.room.bossMaxHealth}/>}
      </div> : m ? <span className="objective-tip">{m.detail}</span> : s.toast ? <div key={s.toast.id} className="pickup"><b>{s.toast.title}</b> {s.toast.detail}</div> :
        s.room.floorExit ? <span>走入中央传送阵，前往下一层</span> :
        s.room.kind === "start" && s.run.roomsCleared === 0 ? <span>沿发光的箭头走入下一间</span> :
        s.room.pickup ? <span>靠近祭台收集遗物</span> :
        s.room.status === "active" ? <span>剩余敌人　{s.room.hostilesAlive}</span> : <span>房门已开启</span>}
    </div>
  </div>;
}
