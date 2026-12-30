"use client";

import { useEffect, useRef, useState } from "react";
import { GameBridge, initialSnapshot } from "./bridge";
import { TOTAL, getDaily, regions, standard, type Expedition } from "./campaign";
import { Draft, Mooring, Pack } from "./Draft";
import { checkpoint, discard, finishTicket, isVoyage, readTicket, storeTicket, type SaveStatus, type Ticket } from "./voyage";
import { Journey } from "./Journey";
import { readKit, saveKit } from "./kit";
import { readProfile, recordStation } from "./profile";
import { Armory } from "./Armory";
import { Observatory } from "./Observatory";
import { TouchControls } from "./Controls";
import { Surround } from "./Ornaments";
import { Hud } from "./Hud";
import { Primary } from "./Icons";
import { Collection, Dialog, Guide, Panorama, Pause, Result, Settings, Title, type Panel } from "./Menu";
import { defaults, Soundscape, type Preferences } from "./sound";

const preferenceKey = "tearfall.preferences.1";
const recordKey = "tearfall.best.1";

function preferences() {
  const fallback = { ...defaults, calm: matchMedia("(prefers-reduced-motion: reduce)").matches };
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "{}") as Preferences;
    for (const key of ["effects", "music"] as const) {
      if (Number.isFinite(saved[key])) fallback[key] = Math.min(100, Math.max(0, saved[key]));
    }
    if (typeof saved.muted === "boolean") fallback.muted = saved.muted;
    if (typeof saved.calm === "boolean") fallback.calm = saved.calm;
    if (typeof (saved as Preferences & { clarity?: boolean }).clarity === "boolean") {
      (fallback as Preferences & { clarity?: boolean }).clarity = (saved as Preferences & { clarity?: boolean }).clarity;
    }
  } catch { /* Storage may be unavailable in private or local-file sessions. */ }
  return fallback;
}

export default function GameClient() {
  const [bridge] = useState(() => new GameBridge());
  const stage = useRef<HTMLDivElement>(null);
  const audio = useRef<Soundscape | null>(null);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [prefs, setPrefs] = useState(defaults);
  const [panel, setPanel] = useState<Panel>(null);
  // Keep the last result independent from a draft preview for the other mode.
  const [ticket, setTicket] = useState<Ticket>();
  const [preview, setPreview] = useState<Ticket>();
  const active = useRef<Ticket|null>(null);
  const replacement = useRef<Ticket|null>(null);
  const [temporary, setTemporary] = useState(false);
  const [plan, setPlan] = useState<Expedition>(standard);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const [failure, setFailure] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [best, setBest] = useState(0);

  useEffect(() => {
    const parent = stage.current!;
    const sound = new Soundscape(() => setAudioError(true));
    const saved = preferences();
    let cancelled = false;
    let game: import("phaser").Game | undefined;
    let lastPhase = initialSnapshot.phase;
    let record = 0;
    try {
      const previous = Number(localStorage.getItem(recordKey));
      if (Number.isFinite(previous) && previous > 0) record = previous;
    } catch { /* No persistent records in restricted storage. */ }
    audio.current = sound;
    sound.configure(saved);
    bridge.configure(saved.calm, effect => sound.effect(effect), saved.clarity !== false);
    queueMicrotask(() => {
      if (cancelled) return;
      setPrefs(saved);
      setPlan(readKit());
      setBest(record);
      setCanFull(Boolean(document.fullscreenEnabled));
      setFull(Boolean(document.fullscreenElement));
    });
    const detach = bridge.subscribe(next => {
      setSnapshot(next);
      sound.sync(next);
      if ((next.phase === "won" || next.phase === "dead") && lastPhase !== next.phase) {
        const profile=recordStation(next.config,next.run,next.phase==="won",next.magic.casts);
        if(isVoyage(next.config.kind)){
          const earned=finishTicket(next);
          const expected=active.current?.plan.kind===next.config.kind?active.current:null;
          const reset=!earned && (next.config.kind==="endless"||next.phase==="won");
          const status:SaveStatus|undefined=earned?storeTicket(earned,expected):reset?discard(next.config.kind,expected):undefined;
          if(status==="conflict")setPanel("conflict");
          else if(status)active.current=earned??null;
          setTicket(earned);
          setTemporary(prev=>profile.sessionOnly || (status?status==="memory":prev));
        }else setTemporary(profile.sessionOnly);
      }
      if (next.config.kind==="classic" && next.phase === "won" && lastPhase !== "won") {
        const time = next.run.elapsedMs;
        if (!record || time < record) {
          record = time;
          setBest(record);
          try { localStorage.setItem(recordKey, String(time)); } catch { /* Optional. */ }
        }
      }
      lastPhase = next.phase;
    });
    const pauseIfNeeded = () => {
      bridge.clearTouch();
      if (bridge.snapshot.phase === "playing") bridge.command({ type: "toggle-pause" });
    };
    const visibility = () => {
      if (document.hidden) pauseIfNeeded();
      sound.visibility(document.hidden);
    };
    const fullscreen = () => setFull(!!document.fullscreenElement);
    window.addEventListener("blur", pauseIfNeeded);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("fullscreenchange", fullscreen);
    void import("./engine").then(async ({ createDungeonGame }) => {
      if (cancelled) return;
      const instance = await createDungeonGame(parent, bridge);
      if (cancelled) instance.destroy(true);
      else game = instance;
    }).catch(error => {
      if (cancelled) return;
      console.error(error);
      setFailure(true);
    });
    return () => {
      cancelled = true;
      window.removeEventListener("blur", pauseIfNeeded);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("fullscreenchange", fullscreen);
      detach();
      bridge.clearTouch();
      game?.destroy(true);
      sound.dispose();
      audio.current = null;
    };
  }, [bridge]);

  const phase = snapshot.phase;
  const title = phase === "loading" || phase === "title";
  const finished = phase === "won" || phase === "dead";
  const pause = () => { bridge.command({ type: "toggle-pause" }); };
  const open = (panel: Panel) => {
    if (phase === "playing") pause();
    setPanel(panel);
  };
  const close = () => setPanel(null);
  const change = (patch: Partial<Preferences>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    bridge.configure(next.calm, undefined, next.clarity !== false);
    audio.current?.configure(next);
    if (!next.muted) audio.current?.unlock();
    try { localStorage.setItem(preferenceKey, JSON.stringify(next)); } catch { /* Optional. */ }
  };
  const toggleMute = () => change({ muted: !prefs.muted });
  const toggleFull = () => {
    if (!document.fullscreenEnabled) return;
    const operation = document.fullscreenElement
      ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    void operation.catch(() => setCanFull(false));
  };
  const prepare = (next:Expedition) => {
    const day=next.kind==="daily"?getDaily():undefined;
    setPlan({...next,cargo:undefined,day,stage:day!==undefined?day%TOTAL:next.stage});
    setPanel("armory");
  };
  const chart = () => {
    if(finished) setPlan({...snapshot.config, stage:snapshot.config.kind==="story"?readProfile().nextStage:snapshot.config.stage});
    setPanel("journey");
  };
  const begin = (seed?: string, config:Expedition = title ? standard : snapshot.config, expected:Ticket|null=active.current) => {
    if(isVoyage(config.kind)){
      const next=checkpoint(config);
      const status=storeTicket(next,expected);
      if(status==="conflict"){setPanel("conflict");return;}
      setTemporary(status==="memory"||readProfile().sessionOnly);
      active.current=next;
    }else active.current=null;
    setTicket(undefined);
    close();
    audio.current?.unlock();
    const actual=seed??(config.kind==="daily"?"STAR-"+(config.day??getDaily()):undefined);
    bridge.command({ type: "restart", seed:actual, config });
  };
  const resume = (t:Ticket) => {
    if(t.offer){setPreview(t);setPanel("draft");}
    else begin(undefined,t.plan,t);
  };
  const depart = (config:Expedition, expected:Ticket|null=null) => {
    saveKit(config);setPlan(config);begin(undefined,config,expected);
  };
  const home = () => {
    if(snapshot.config.kind==="story")setPlan({...snapshot.config,stage:readProfile().nextStage});
    close();
    if(!title)bridge.command({ type: "return-title" });
  };

  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const key = e.key.toLowerCase();
      const form = e.target instanceof HTMLInputElement;
      if (key === "m" && !form) toggleMute();
      if (key === "f" && !form) toggleFull();
      if (panel) return;
      if (e.target instanceof HTMLButtonElement && (key===" "||key==="enter"))return;
      if(phase==="playing" && ["q","e"," ","1","2","3"].includes(key)) {
        e.preventDefault();
        bridge.command({type:"cast",slot:["q","e"," ","1","2","3"].indexOf(key)%3});
        return;
      }
      if (["escape", "p"].includes(key) && (phase === "paused" || phase === "playing")) {
        e.preventDefault();
        pause();
      } else if ((key === "enter" || key === " ") && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        if (phase === "title") chart();
        else if (finished && snapshot.config.kind==="classic") begin();
      } else if (phase === "playing" && key.startsWith("arrow")) e.preventDefault();
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  return <main data-testid="game-root" data-phase={phase} className={`game-root${prefs.calm ? " calm" : ""}${title ? " home" : " in-run"}`}
    onPointerDownCapture={e => {
      audio.current?.unlock();
      if(phase==="playing"&&e.target instanceof Element&&e.target.closest(".hud button, .mobile-controls button")) e.preventDefault();
      if (e.target instanceof Element && e.target.closest("button") && !e.target.closest(".mobile-controls")) {
        audio.current?.effect("select");
      }
    }}>
    <Panorama calm={prefs.calm || !title} />
    <div className="arena" aria-hidden={title}>
      {!title && <Surround scene={snapshot.station?regions[snapshot.station.region][3]:["tidehall","amethyst","crucible"][snapshot.floor-1]}/>}
      <div className="game-stage" data-testid="game-canvas" ref={stage} />
      {!title && <Hud snapshot={snapshot} cast={slot=>bridge.command({type:"cast",slot})} onPause={pause} onBook={() => open(snapshot.station?"pack":"collection")} onMute={toggleMute} muted={prefs.muted}/>}
    </div>
    {phase === "playing" && <TouchControls bridge={bridge} />}
    {title && <Title begin={() => begin()} open={open} ready={snapshot.ready} error={failure}
      muted={prefs.muted} toggleMute={toggleMute} full={full} toggleFull={toggleFull} canFull={canFull}/>}
    {panel==="pack"?<Pack config={snapshot.config} close={close}/> :
      panel==="draft" && preview?<Draft ticket={preview} continueRun={next=>begin(undefined,next,preview)} close={close}/> :
      panel==="conflict"?<Dialog name="这份旅途已有新进度" testId="save-conflict">
        <p className="confirm">其他页面已更改了断点。为保留新进度，本页没有覆盖它。请从标题页读取最新旅途。</p>
        <Primary testId="conflict-home" onClick={home}>返回标题</Primary>
      </Dialog> :
      panel==="berth"||panel==="replace"?<Mooring close={panel==="replace"?()=>setPanel("armory"):close} load={resume}
        fresh={panel==="replace"?()=>depart(plan,replacement.current):undefined}/> :
      panel === "journey" ? <Journey initial={plan} select={prepare} close={close}/> :
      panel === "armory" ? <Armory initial={plan} close={()=>setPanel("journey")} depart={config=>{
        if(config.kind==="daily"&&config.day!==getDaily()){setPanel("journey");return;}
        const previous=isVoyage(config.kind)?readTicket(config.kind):undefined;
        if(previous){replacement.current=previous;setPlan(config);setPanel("replace");return;}
        depart(config);
      }}/> :
      panel === "observatory" ? <Observatory close={close}/> :
      panel === "settings" ? <Settings preferences={prefs} change={change} close={close} full={full} canFull={canFull} toggleFull={toggleFull}/> :
      panel === "guide" ? <Guide close={close}/> :
      panel === "collection" ? <Collection inventory={title ? [] : snapshot.inventory} close={close}/> :
      panel === "abandon" ? <Dialog name="结束本次旅程？" close={close}>
        <p className="confirm">{isVoyage(snapshot.config.kind)?"将保留本站开局的生命与祝福。":"返回标题后，本局进度将丢失。"}</p>
        {temporary&&<p role="alert" className="storage-warning">存储空间不足或不可用，部分进度只在本页有效。请勿刷新。</p>}
        <Primary onClick={close}>保留进度</Primary>
        <button className="abandon" type="button" onClick={home}>确认返回标题</button>
      </Dialog> :
      phase === "paused" ? <Pause snapshot={snapshot} resume={pause} open={open}/> :
      finished ? <Result temporary={temporary} onward={()=>ticket&&resume(ticket)} snapshot={snapshot} restart={seed=>begin(seed,snapshot.config.kind==="endless"?{...snapshot.config,stage:0,cargo:undefined}:snapshot.config)} home={home} chart={chart} best={best}/> : null}
    {title&&temporary&&!panel&&<p className="storage-warning title-storage" role="status">存储空间不足或不可用，部分进度仅本页有效。</p>}
    {audioError && !prefs.muted && <button className="audio-error" type="button" onClick={() => {
      setAudioError(false);
      audio.current?.retry();
    }}>音乐暂不可用 · 重试</button>}
  </main>;
}
