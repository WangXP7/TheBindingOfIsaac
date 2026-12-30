import { asset } from "./content";
import type { GameSnapshot } from "./types";

export interface Preferences {
  music: number;
  effects: number;
  muted: boolean;
  calm: boolean;
  clarity?: boolean;
}

export const defaults: Preferences = { music: 70, effects: 62, muted: false, calm: false, clarity: true };
export type Effect = "shot" | "hit" | "break" | "hurt" | "unlock" | "relic" | "charge" | "ring" | "summon" | "fall" | "win" | "select" | "step";
type Track = "pilgrimage" | "bell" | "wildwood" | "foundry";

const tracks = {
  pilgrimage: { intro: .94, overlap: 2.85, end: 123.82 },
  wildwood: { intro: .025, overlap: 4.5, end: 107.93 },
  foundry: { intro: .022, overlap: 2.42, end: 107.6 },
  bell: { intro: .02, overlap: 1.5, end: 87.77 },
};

// Crossfade the score's tail into its own opening once, offline. The loop
// jumps past the material already heard, not back into encoder padding.
export function prepareLoop(buffer: AudioBuffer, key: Track) {
  const config = tracks[key];
  const rate = buffer.sampleRate;
  const first = Math.round(config.intro * rate);
  const end = Math.min(buffer.length, Math.round(config.end * rate));
  const blend = Math.round(config.overlap * rate);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const samples = buffer.getChannelData(ch);
    for (let i = 0; i < blend; i++) {
      const angle = (i / (blend - 1)) * Math.PI / 2;
      samples[end - blend + i] = samples[end - blend + i] * Math.cos(angle) +
        samples[first + i] * Math.sin(angle);
    }
  }
  return { buffer, start: (first + blend) / rate, end: end / rate };
}

interface Voice {
  key: Track;
  gain: GainNode;
  source: AudioBufferSourceNode;
  started: number;
  start: number;
  end: number;
}

// A single decoded foley reel keeps mobile connections and playback
// latency bounded. Positions refer to audible onsets, not requested cue times.
const cues: Record<Effect, [number, number, number, number]> = {
  // offset, duration, gain, playback speed
  shot: [0.078, .26, .33, 1.24],
  hit: [27.247, .18, .79, 1.45],
  break: [3.106, .73, .85, .91],
  hurt: [5.096, .51, 1.13, .83],
  unlock: [6.616, 1.18, .84, 1],
  relic: [9.326, 1.84, 12, 1],
  charge: [13.77, 1.01, .38, 1.18],
  ring: [16.474, 1.57, .73, 1.39],
  summon: [16.406, 2.91, .81, .95],
  fall: [16.735, 3.57, .99, .58],
  win: [21.429, 4.06, 1.7, .96],
  select: [26.202, .18, .4, .91],
  step: [27.23, .35, .94, .89],
};

/** One bus per mounted game. No timers, network requests or context before input. */
export class Soundscape {
  private ctx?: AudioContext;
  private music?: GainNode;
  private effects?: GainNode;
  private active?: Voice;
  private wanted?: Track;
  private buffers = new Map<Track, Promise<ReturnType<typeof prepareLoop>>>();
  private settings = defaults;
  private quiet = false;
  private hidden = false;
  private ending = false;
  private cueBuffer?: Promise<AudioBuffer | null>;
  private lastHit = 0;
  private travelPosition=new Map<Track,number>();
  private abort = new AbortController();

  constructor(private readonly onError: () => void) {}

  unlock() {
    if (this.abort.signal.aborted || this.settings.muted) return;
    try {
      if (!this.ctx) {
        const ctx = new AudioContext({ latencyHint: "interactive" });
        this.ctx = ctx;
        this.prefetchCues(ctx);
        this.music = ctx.createGain();
        this.effects = ctx.createGain();
        this.music.gain.value = this.effects.gain.value = 0;
        this.music.connect(ctx.destination);
        this.effects.connect(ctx.destination);
        this.mix();
      }
      if (!this.hidden && this.ctx.state !== "running") void this.ctx.resume().catch(this.onError);
      if (this.wanted && !this.active) this.play(this.wanted);
    } catch {
      this.onError();
    }
  }

  configure(preferences: Preferences) {
    this.settings = preferences;
    this.mix();
  }

  retry() {
    this.unlock();
    if (this.ctx && !this.cueBuffer) this.prefetchCues(this.ctx);
    if (this.ctx && this.active && this.wanted && this.active.key !== this.wanted) {
      this.play(this.wanted);
    }
  }

  visibility(hidden: boolean) {
    this.hidden = hidden;
    if (hidden) void this.ctx?.suspend().catch(() => {});
    else if (this.ctx && !this.settings.muted) void this.ctx.resume().catch(() => {});
  }

  sync(game: GameSnapshot) {
    const { phase, room } = game;
    const theme=game.station?.region;
    const journey=theme===undefined?"pilgrimage":theme%4===1?"wildwood":theme%4===3?"foundry":"pilgrimage";
    const track = phase === "dead" ? undefined :
      room.kind === "boss" && room.status === "active" ? "bell" : journey;
    const quiet = phase === "paused" || phase === "title" || phase === "loading";
    const ending = phase === "won";
    if (this.quiet !== quiet) {
      this.quiet = quiet;
      this.mix();
    }
    if (this.wanted === track && ending === this.ending) return;
    this.ending = ending;
    this.wanted = track;
    if (!track) {
      this.fadeOut(.9);
      this.travelPosition.clear();
    } else if (this.ctx) this.play(track);
  }

  private mix() {
    if (!this.ctx || !this.effects || !this.music) return;
    const { muted, effects, music } = this.settings;
    const now = this.ctx.currentTime;
    const level = muted ? 0 : music / 100;
    this.music.gain.setTargetAtTime(level * (this.quiet ? .37 : .82), now, .06);
    this.effects.gain.setTargetAtTime(muted ? 0 : effects / 100, now, .02);
  }

  private load(key: Track) {
    const cached = this.buffers.get(key);
    if (cached) return cached;
    const ctx = this.ctx!;
    const promise = fetch(asset(`/audio/${key}.mp3`), { signal: this.abort.signal })
      .then(response => {
        if (!response.ok) throw new Error("音乐加载失败");
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .then(buffer => prepareLoop(buffer, key));
    // Keep only the current and most recently visited score decoded.
    // A long stereo AudioBuffer is much larger than its compressed MP3.
    for(const [prev] of this.buffers)if(prev!==this.active?.key)this.buffers.delete(prev);
    this.buffers.set(key, promise);
    return promise;
  }

  private play(key: Track) {
    const ctx = this.ctx!;
    void this.load(key).then(({ buffer, start, end }) => {
      if (this.abort.signal.aborted || this.wanted !== key || this.active?.key === key) return;
      this.fadeOut(.8);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = end;
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(1, now + .68);
      source.connect(gain).connect(this.music!);
      const offset = this.ending && key==="pilgrimage"?74 : this.travelPosition.get(key)??tracks[key].intro;
      source.start(now, offset);
      this.active = { key, gain, source, started: now - offset, start, end };
    }).catch(() => {
      if(this.wanted===key)this.buffers.delete(key);
      if (!this.abort.signal.aborted && this.wanted === key) this.onError();
    });
  }

  private fadeOut(seconds: number) {
    const v = this.active;
    if (!this.ctx || !v) return;
    const now = this.ctx.currentTime;
    if (v.key !== "bell") {
      const elapsed = now - v.started;
      this.travelPosition.set(v.key,elapsed < v.end ? elapsed : v.start + (elapsed - v.end) % (v.end - v.start));
    }
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setTargetAtTime(0, now, seconds / 5);
    v.source.stop(now + seconds);
    v.source.onended = () => { v.source.disconnect(); v.gain.disconnect(); };
    this.active = undefined;
  }

  private prefetchCues(ctx: AudioContext) {
    const signal = this.abort.signal;
    this.cueBuffer = fetch(asset("/audio/foley.mp3"), { signal })
      .then(response => {
        if (!response.ok) throw new Error("音效加载失败");
        return response.arrayBuffer();
      })
      .then(bytes => ctx.decodeAudioData(bytes))
      .catch(() => {
        this.cueBuffer = undefined;
        if (!signal.aborted) this.onError();
        return null;
      });
  }

  effect(key: Effect) {
    const ctx = this.ctx;
    if (!ctx || !this.effects || this.hidden || this.settings.muted || !this.settings.effects) return;
    const now = ctx.currentTime;
    if (key === "hit" && now - this.lastHit < .045) return;
    if (key === "hit") this.lastHit = now;
    void this.cueBuffer?.then(buffer => {
      if (!buffer || this.abort.signal.aborted || this.hidden || this.settings.muted ||
          ctx.currentTime - now > .35 || !this.effects) return;
      const [offset, duration, volume, speed] = cues[key];
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      const time = ctx.currentTime;
      const end = time + duration / speed;
      source.buffer = buffer;
      source.playbackRate.value = speed;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(volume, time + .006);
      gain.gain.setValueAtTime(volume, end - Math.min(duration * .2, .26));
      gain.gain.linearRampToValueAtTime(0, end);
      source.connect(gain).connect(this.effects);
      source.start(time, offset, duration);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
    });
  }

  dispose() {
    this.abort.abort();
    this.active?.source.stop();
    this.active = undefined;
    this.buffers.clear();
    this.cueBuffer = undefined;
    void this.ctx?.close().catch(() => {});
  }
}
