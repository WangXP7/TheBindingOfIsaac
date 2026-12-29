import type { GameSnapshot, MapRoomSnapshot } from "./types";
import { FLOORS, ITEMS, formatTime } from "./content";
import { dataImage } from "./art/vector";
import { relic } from "./art/relics";
import { wanderer } from "./art/actors";
import { Heart, Icon, Rule, type Glyph } from "./Icons";

export const relics = Object.fromEntries(ITEMS.map(item => [item.id, dataImage(relic(item), 2)]));
const avatar = dataImage(wanderer(), 2);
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

export function Hud({ snapshot: s, onPause, onBook, onMute, muted }: {
  snapshot: GameSnapshot; onPause: () => void; onBook: () => void; onMute: () => void; muted: boolean;
}) {
  const floor = FLOORS[s.floor - 1];
  const boss = s.room.kind === "boss" && s.room.status === "active";
  const gear = Array.from(new Set(s.inventory.map(i => i.id)));
  return <div className="hud">
    <header className="floor" data-testid="hud-floor">
      <span>第 {floor.numeral} 层</span>
      <strong>{s.floorName}</strong>
      <span className="room-name">{s.room.title}</span>
    </header>
    <section className="vitals">
      <div className="portrait" style={{ backgroundImage: `url("${avatar}")` }}/>
      <div className="hearts" data-testid="hud-health" aria-label={`生命 ${s.health}/${s.stats.maxHealth}`}>
        {Array.from({ length: Math.ceil(s.stats.maxHealth / 2) }, (_, i) =>
          <Heart key={i} amount={s.health - i * 2} />)}
      </div>
      <Rule />
      <Attributes snapshot={s} />
    </section>
    <section className="navigation">
      <MapView rooms={s.dungeon.rooms} />
      <Rule />
      <div className="legend"><span><Icon name="treasure"/>遗物</span><span><Icon name="boss"/>守卫</span></div>
    </section>
    <div className="counters">
      <span aria-label="击败"><Icon name="mask"/>{s.run.kills}</span>
      <span aria-label="用时"><Icon name="time"/>{formatTime(s.run.elapsedMs)}</span>
    </div>
    <button className="inventory" type="button" aria-label="查看遗物" onClick={onBook}>
      <span><Icon name="book" />遗物 {s.inventory.length}</span>
      <span className="trinkets">{gear.map(id =>
        <i key={id} title={ITEMS.find(r => r.id === id)?.name} style={{ backgroundImage: `url("${relics[id]}")` }} />)}
      </span>
    </button>
    <div className="hud-buttons">
      <IconButton title={muted ? "开启声音" : "静音"} name={muted ? "muted" : "volume"} onClick={onMute} />
      <IconButton title="暂停游戏" name="pause" onClick={onPause} />
    </div>
    <div className="notice" aria-live="polite">
      {boss && s.room.bossMaxHealth && s.room.bossHealth !== null ? <div className="boss-hp">
        <div><Icon name="boss"/>{s.room.bossHealth > 0 ? floor.guardian : "清除残余的召唤物"}</div>
        {s.room.bossHealth > 0 && <meter aria-label="守卫生命" value={s.room.bossHealth} max={s.room.bossMaxHealth}/>}
      </div> : s.toast ? <div key={s.toast.id} className="pickup"><b>{s.toast.title}</b> {s.toast.detail}</div> :
        s.room.floorExit ? <span>走入中央传送阵，前往下一层</span> :
        s.room.kind === "start" && s.run.roomsCleared === 0 ? <span>沿发光的箭头走入下一间</span> :
        s.room.pickup ? <span>靠近祭台收集遗物</span> :
        s.room.status === "active" ? <span>剩余敌人　{s.room.hostilesAlive}</span> : <span>房门已开启</span>}
    </div>
  </div>;
}
