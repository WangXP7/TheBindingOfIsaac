"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { GameBridge, initialSnapshot } from "./bridge";
import type {
  Direction,
  GameSnapshot,
  RunStats,
} from "./types";

const statRows = [
  ["DMG", "damage", "✦"],
  ["TEARS", "fireRate", "◉"],
  ["MOVE", "moveSpeed", "➟"],
  ["RANGE", "range", "⌁"],
] as const;

function formatStat(key: (typeof statRows)[number][1], value: number) {
  if (key === "moveSpeed" || key === "range") return Math.round(value);
  return value.toFixed(1);
}

function Hearts({
  health,
  maxHealth,
}: {
  health: number;
  maxHealth: number;
}) {
  return (
    <div
      className="hearts"
      data-testid="hud-health"
      aria-label={`生命 ${health}/${maxHealth}`}
    >
      {Array.from({ length: Math.ceil(maxHealth / 2) }, (_, index) => {
        const remaining = health - index * 2;
        const state =
          remaining >= 2 ? "full" : remaining === 1 ? "half" : "empty";
        return (
          <span className={`heart heart-${state}`} key={index} aria-hidden="true">
            <span>♥</span>
          </span>
        );
      })}
    </div>
  );
}

function MiniMap({ snapshot }: { snapshot: GameSnapshot }) {
  const layout = useMemo(() => {
    const rooms = snapshot.dungeon.rooms;
    if (!rooms.length) return { rooms, width: 1, height: 1, minX: 0, minY: 0 };
    const xs = rooms.map((room) => room.x);
    const ys = rooms.map((room) => room.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      rooms,
      minX,
      minY,
      width: Math.max(...xs) - minX + 1,
      height: Math.max(...ys) - minY + 1,
    };
  }, [snapshot.dungeon.rooms]);

  return (
    <div
      className="mini-map"
      aria-label={`第 ${snapshot.floor} 层地图`}
      style={
        {
          "--map-cols": layout.width,
          "--map-rows": layout.height,
        } as CSSProperties
      }
    >
      {layout.rooms.map((room) => (
        <span
          aria-hidden="true"
          className={[
            "map-room",
            room.visited ? "is-visited" : "",
            room.cleared ? "is-cleared" : "",
            room.current ? "is-current" : "",
            room.kind === "boss" ? "is-boss" : "",
            room.kind === "treasure" ? "is-treasure" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          key={room.id}
          style={{
            gridColumn: room.x - layout.minX + 1,
            gridRow: room.y - layout.minY + 1,
          }}
        />
      ))}
    </div>
  );
}

function RunSummary({ run, seed }: { run: RunStats; seed: string }) {
  const seconds = Math.max(0, Math.floor(run.elapsedMs / 1000));
  const time = `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="run-summary" data-testid="run-stats">
      <dl>
        <div>
          <dt>用时</dt>
          <dd>{time}</dd>
        </div>
        <div>
          <dt>清理房间</dt>
          <dd>{run.roomsCleared}</dd>
        </div>
        <div>
          <dt>击杀</dt>
          <dd>{run.kills}</dd>
        </div>
        <div>
          <dt>Boss</dt>
          <dd>{run.bossesDefeated}</dd>
        </div>
        <div>
          <dt>道具</dt>
          <dd>{run.itemsCollected}</dd>
        </div>
        <div>
          <dt>受伤</dt>
          <dd>{run.damageTaken}</dd>
        </div>
      </dl>
      <p className="seed-line">
        SEED <code>{seed || "AWAITING"}</code>
      </p>
    </div>
  );
}

function DirectionButton({
  direction,
  label,
  bridge,
}: {
  direction: Direction;
  label: string;
  bridge: GameBridge;
}) {
  const vector: Record<Direction, [number, number]> = {
    north: [0, -1],
    south: [0, 1],
    west: [-1, 0],
    east: [1, 0],
  };
  const pointerRef = useRef<number | null>(null);

  const release = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (pointerRef.current !== event.pointerId) return;
    pointerRef.current = null;
    bridge.touch.shootX = 0;
    bridge.touch.shootY = 0;
    if (!bridge.touch.moveX && !bridge.touch.moveY) bridge.touch.source = null;
  };

  return (
    <button
      aria-label={label}
      className={`shoot-button shoot-${direction}`}
      data-testid={`shoot-${direction === "north" ? "up" : direction === "south" ? "down" : direction === "west" ? "left" : "right"}`}
      onContextMenu={(event) => event.preventDefault()}
      onPointerCancel={release}
      onPointerDown={(event) => {
        pointerRef.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        [bridge.touch.shootX, bridge.touch.shootY] = vector[direction];
        bridge.touch.source = "touch";
      }}
      onPointerUp={release}
      type="button"
    >
      <span aria-hidden="true">
        {direction === "north"
          ? "↑"
          : direction === "south"
            ? "↓"
            : direction === "west"
              ? "←"
              : "→"}
      </span>
    </button>
  );
}

function MoveStick({ bridge }: { bridge: GameBridge }) {
  const padRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const update = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const radius = Math.max(1, Math.min(rect.width, rect.height) * 0.34);
    let x = clientX - (rect.left + rect.width / 2);
    let y = clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(x, y);
    if (length > radius) {
      x = (x / length) * radius;
      y = (y / length) * radius;
    }
    setKnob({ x, y });
    bridge.touch.moveX = x / radius;
    bridge.touch.moveY = y / radius;
    bridge.touch.source = "touch";
  };

  const release = (pointerId?: number) => {
    if (pointerId !== undefined && pointerRef.current !== pointerId) return;
    pointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    bridge.touch.moveX = 0;
    bridge.touch.moveY = 0;
    if (!bridge.touch.shootX && !bridge.touch.shootY) bridge.touch.source = null;
  };

  useEffect(() => {
    const clear = () => release();
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  });

  return (
    <div
      aria-label="移动摇杆"
      className="move-stick"
      data-testid="move-stick"
      onContextMenu={(event) => event.preventDefault()}
      onPointerCancel={(event) => release(event.pointerId)}
      onPointerDown={(event) => {
        pointerRef.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (pointerRef.current === event.pointerId) {
          update(event.clientX, event.clientY);
        }
      }}
      onPointerUp={(event) => release(event.pointerId)}
      ref={padRef}
      role="group"
    >
      <span className="stick-cross" aria-hidden="true" />
      <span
        className="stick-knob"
        data-testid="move-stick-knob"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

function MobileControls({
  bridge,
  hidden,
}: {
  bridge: GameBridge;
  hidden: boolean;
}) {
  return (
    <div
      aria-hidden={hidden}
      className={`mobile-controls ${hidden ? "is-hidden" : ""}`}
      data-testid="mobile-controls"
    >
      <MoveStick bridge={bridge} />
      <div className="shoot-pad" aria-label="射击方向">
        <DirectionButton
          bridge={bridge}
          direction="north"
          label="向上射击"
        />
        <DirectionButton
          bridge={bridge}
          direction="west"
          label="向左射击"
        />
        <DirectionButton
          bridge={bridge}
          direction="east"
          label="向右射击"
        />
        <DirectionButton
          bridge={bridge}
          direction="south"
          label="向下射击"
        />
      </div>
    </div>
  );
}

export default function GameClient() {
  const bridgeRef = useRef<GameBridge | null>(null);
  if (!bridgeRef.current) bridgeRef.current = new GameBridge();
  const bridge = bridgeRef.current;
  const stageRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<{
    destroy: (removeCanvas: boolean, noReturn?: boolean) => void;
  } | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(initialSnapshot);
  const [muted, setMuted] = useState(false);

  useEffect(() => bridge.subscribe(setSnapshot), [bridge]);

  useEffect(() => {
    if (!stageRef.current || gameRef.current) return;
    let cancelled = false;

    void import("./engine").then(async ({ createDungeonGame }) => {
      if (cancelled || !stageRef.current) return;
      const game = await createDungeonGame(stageRef.current, bridge);
      if (cancelled) {
        game.destroy(true);
        return;
      }
      gameRef.current = game;
    });

    return () => {
      cancelled = true;
      bridge.clearTouch();
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [bridge]);

  useEffect(() => {
    const clear = () => bridge.clearTouch();
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, [bridge]);

  const modal = snapshot.phase === "dead" || snapshot.phase === "won";
  const controlsHidden =
    modal ||
    snapshot.phase === "title" ||
    snapshot.phase === "loading" ||
    snapshot.phase === "paused";

  return (
    <main className="game-root" data-testid="game-root">
      <div className="brand-rail" aria-hidden="true">
        <span>TEARFALL</span>
        <i />
        <span>CELLAR</span>
      </div>

      <section className="game-shell">
        <header className="hud">
          <div className="hud-vitals">
            <p className="eyebrow">THE WANDERER</p>
            <Hearts
              health={snapshot.health}
              maxHealth={snapshot.stats.maxHealth}
            />
          </div>

          <div className="hud-floor" data-testid="hud-floor">
            <span>FLOOR {snapshot.floor}</span>
            <strong>{snapshot.floorName}</strong>
          </div>

          <MiniMap snapshot={snapshot} />

          <div className="hud-stats">
            {statRows.map(([label, key, icon]) => (
              <div key={key}>
                <span aria-hidden="true">{icon}</span>
                <small>{label}</small>
                <strong>{formatStat(key, snapshot.stats[key])}</strong>
              </div>
            ))}
          </div>

          <div className="hud-actions">
            <button
              aria-label={muted ? "开启声音" : "静音"}
              className="icon-button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                void bridge.command({ type: "set-muted", muted: next });
              }}
              type="button"
            >
              {muted ? "×" : "♪"}
            </button>
            <button
              aria-label={snapshot.phase === "paused" ? "继续游戏" : "暂停游戏"}
              className="icon-button"
              disabled={
                snapshot.phase !== "playing" && snapshot.phase !== "paused"
              }
              onClick={() => void bridge.command({ type: "toggle-pause" })}
              type="button"
            >
              {snapshot.phase === "paused" ? "▶" : "Ⅱ"}
            </button>
          </div>
        </header>

        <div className="game-frame">
          <div className="canvas-frame">
            <div
              className="game-stage"
              data-testid="game-canvas"
              ref={stageRef}
            />
            <div className="crt-grain" aria-hidden="true" />
          </div>

          {snapshot.room.bossMaxHealth &&
            snapshot.room.bossHealth !== null &&
            snapshot.room.bossHealth > 0 &&
            snapshot.phase !== "title" && (
              <div className="boss-meter" aria-label="Boss 生命">
                <span>THE WARDEN</span>
                <div>
                  <i
                    style={{
                      width: `${Math.max(
                        0,
                        (snapshot.room.bossHealth /
                          snapshot.room.bossMaxHealth) *
                          100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

          <div className="room-caption" aria-live="polite">
            <span>{snapshot.room.kind.toUpperCase()}</span>
            {snapshot.room.title}
          </div>

          {snapshot.toast && (
            <div className="item-toast" key={snapshot.toast.id}>
              <span>FOUND</span>
              <strong>{snapshot.toast.title}</strong>
              <small>{snapshot.toast.detail}</small>
            </div>
          )}

          {snapshot.phase === "loading" && (
            <div className="loading-overlay" role="status">
              <span className="ink-loader" />
              <p>地窖正在重排房间……</p>
            </div>
          )}

          {snapshot.phase === "title" && (
            <section className="title-overlay" aria-labelledby="game-title">
              <div className="title-mark" aria-hidden="true">
                <span />
                <i />
              </div>
              <p className="title-kicker">A DESCENT IN THREE ACTS</p>
              <h1 id="game-title">
                TEARFALL
                <span>泪渊</span>
              </h1>
              <p className="title-copy">
                在会呼吸的地窖里，用眼泪清出一条路。每个房间都记得你的伤痕。
              </p>
              <button
                className="primary-button"
                onClick={() => void bridge.command({ type: "start" })}
                type="button"
              >
                <span>DESCEND</span>
                开始下潜
              </button>
              <div className="control-hint">
                <span>
                  <kbd>WASD</kbd> 移动
                </span>
                <span>
                  <kbd>↑ ↓ ← →</kbd> 射击
                </span>
                <span>
                  <kbd>ESC</kbd> 暂停
                </span>
              </div>
            </section>
          )}

          {snapshot.phase === "paused" && (
            <section className="pause-overlay" aria-label="游戏已暂停">
              <span>THE CELLAR HOLDS ITS BREATH</span>
              <h2>暂停</h2>
              <button
                className="primary-button compact"
                onClick={() => void bridge.command({ type: "toggle-pause" })}
                type="button"
              >
                继续
              </button>
            </section>
          )}

          {snapshot.phase === "dead" && (
            <section
              aria-labelledby="death-title"
              aria-modal="true"
              className="result-overlay death"
              data-testid="death-overlay"
              role="dialog"
            >
              <p>YOUR LIGHT WENT OUT</p>
              <h2 id="death-title">你死在了第 {snapshot.floor} 层</h2>
              <RunSummary run={snapshot.run} seed={snapshot.seed} />
              <button
                className="primary-button"
                data-testid="restart-button"
                onClick={() => void bridge.command({ type: "restart" })}
                type="button"
              >
                再次下潜
              </button>
            </section>
          )}

          {snapshot.phase === "won" && (
            <section
              aria-labelledby="win-title"
              aria-modal="true"
              className="result-overlay victory"
              data-testid="win-overlay"
              role="dialog"
            >
              <p>THE CELLAR REMEMBERS YOU</p>
              <h2 id="win-title">黎明从裂缝里照进来</h2>
              <RunSummary run={snapshot.run} seed={snapshot.seed} />
              <button
                className="primary-button"
                data-testid="restart-button"
                onClick={() => void bridge.command({ type: "restart" })}
                type="button"
              >
                新的轮回
              </button>
            </section>
          )}
        </div>

        <footer className="inventory-rail">
          <span>RELICS</span>
          <div>
            {snapshot.inventory.length ? (
              snapshot.inventory.map((item) => (
                <i
                  aria-label={item.name}
                  key={item.id}
                  style={{ "--relic-color": item.color } as CSSProperties}
                  title={item.name}
                />
              ))
            ) : (
              <small>尚未拾取遗物</small>
            )}
          </div>
          <code>{snapshot.seed || "SEED ————————"}</code>
        </footer>
      </section>

      <MobileControls bridge={bridge} hidden={controlsHidden} />
    </main>
  );
}
