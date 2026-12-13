/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import "./papercut-shadowbox.css";

export interface CardData {
  badge: string;
  to: string;
  msg: string;
  from: string;
  seal: string;
}

export interface TemplatePreset {
  key: string;
  buttonLabel: string;
  card: CardData;
}

export type StoryCue = "lanterns" | "petals" | "boat" | "bell" | "pipa" | "konghou" | "windbell";

export interface StoryChapter {
  pill: string;
  title: string;
  poem: string;
  body: string;
  rotX: number;
  rotY: number;
  exploded: boolean;
  cue: StoryCue;
}

export interface LayerSpec {
  src: string;
  alt: string;
  tag: string;
  zBase: number;
  zExploded: number;
  isBack?: boolean;
}

export interface LanternHotspotSpec {
  left: string;
  top: string;
  tip: string;
  litToast: string;
  unlitToast: string;
}

export interface WindBellHotspotSpec {
  left: string;
  top: string;
  zDepth?: "z4" | "z3";
  tip: string;
  pitchHz: number;
  toast: string;
}

export type SceneHotspotAction =
  | { type: "petals"; side: "left" | "right"; freq: number; toast: string; ox?: number; oy?: number }
  | { type: "boat"; toast: string }
  | { type: "pipa"; side: "left" | "right"; toast: string; ox?: number; oy?: number }
  | { type: "konghou"; side: "left" | "right"; toast: string; ox?: number; oy?: number }
  | { type: "bell"; fireworkX: number; fireworkY: number; toast: string }
  | { type: "lakeLanterns"; toast: string }
  | { type: "anatomy"; chordHz: number[]; launchLanterns?: number; toast: string };

export interface SceneHotspotSpec {
  left: string;
  top: string;
  zDepth?: "z4" | "z3" | "z2" | "z1";
  tip: string;
  action: SceneHotspotAction;
}

export interface InspectorItem {
  src: string;
  title: string;
  badge: string;
}

export interface FlowVideoSpec {
  src: string;
  poster: string;
  label: string;
  badgeTitle: string;
}

export interface ShadowboxConfig {
  themeId: "gusu" | "dunhuang" | "yingxian" | "xuankong" | "tulou";
  sealBadge: string;
  title: string;
  subtitle: string;
  techBadge: string;
  hintBanner: string;
  soundOnLabel: string;
  lanternGroupLabel: string;
  ambientToggleLabel: string;
  ambientKind: "snow" | "gold-dust" | "autumn-leaves" | "canyon-mist";
  petalKind: "plum" | "lotus" | "ginkgo";
  moodLabels: [string, string];
  defaultMood: number;
  defaultShowPlaque?: boolean;
  tourButtonLabel?: string;
  supportsAutoTour?: boolean;
  lanternBurstToast: string;
  explodedToast: string;
  explodedBtnLabel?: string;
  exportFilename: string;
  drawerTitle: string;
  presetSectionLabel: string;
  badgeFieldLabel: string;
  badgeDefault: string;
  inspectorModalTitle: string;
  siblingLink?: { href: string; label: string };
  seriesLinks?: { href: string; label: string }[];
  flowVideo?: FlowVideoSpec;
  windBells?: WindBellHotspotSpec[];
  layers: [LayerSpec, LayerSpec, LayerSpec, LayerSpec, LayerSpec];
  lanterns: LanternHotspotSpec[];
  extraHotspots: SceneHotspotSpec[];
  chapters: StoryChapter[];
  templates: TemplatePreset[];
  inspectorItems: InspectorItem[];
}

class PentatonicAudioEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private readonly scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
  private readonly silkScale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playPluck(freq: number, duration = 1.6, gainPeak = 0.16, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, t);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, t);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2800, t);
    filter.frequency.exponentialRampToValueAtTime(420, t + duration);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration + 0.05);
    osc2.stop(t + duration + 0.05);
  }

  /** Synthesize metallic bronze pagoda eave wind-bell acoustics using inharmonic partials */
  playWindBell(fundamental = 740, gainScale = 1, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const partials = [
      { ratio: 1.0, amp: 0.11, dur: 2.5 },
      { ratio: 2.02, amp: 0.075, dur: 1.9 },
      { ratio: 3.41, amp: 0.045, dur: 1.35 },
      { ratio: 5.18, amp: 0.025, dur: 0.85 },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(fundamental * p.ratio, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(p.amp * gainScale, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0004, t + p.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + p.dur + 0.05);
    });
  }

  playWindBellCascade() {
    [620, 740, 880, 1046].forEach((hz, idx) => {
      this.playWindBell(hz, 0.72, idx * 0.13);
    });
  }

  playLanternChime(idx = 0) {
    const notes = [523.25, 587.33, 659.25, 783.99];
    const base = notes[idx % notes.length];
    this.playPluck(base, 1.9, 0.14, 0);
    this.playPluck(base * 1.5, 1.4, 0.06, 0.06);
  }

  playBoatMelody() {
    const phrase = [0, 2, 4, 5, 4, 2, 1, 0];
    phrase.forEach((step, i) => {
      this.playPluck(this.scale[step], 1.5, 0.13, i * 0.17);
    });
  }

  playPipaArpeggio() {
    const phrase = [5, 5, 5, 4, 3, 2, 0, 3, 5];
    phrase.forEach((step, i) => {
      const delay = i < 3 ? i * 0.075 : 0.24 + (i - 3) * 0.15;
      this.playPluck(this.silkScale[step], 1.3, 0.14, delay);
    });
  }

  playKonghouSweep() {
    const phrase = [0, 1, 2, 3, 4, 5, 6, 8];
    phrase.forEach((step, i) => {
      this.playPluck(this.silkScale[step], 2.0, 0.11, i * 0.11);
    });
  }

  playTempleBell() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    [130.81, 261.63, 392.0, 524.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14 / (i + 1), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 3.4 - i * 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 3.5);
    });
  }

  playFireworkBurst() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.1));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(950, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(t);
  }
}

interface AmbientParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  rot: number;
  vrot: number;
  phase: number;
  alpha: number;
  tint: string;
}

interface KongmingLantern {
  x: number;
  y: number;
  scale: number;
  vy: number;
  swayPhase: number;
  life: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  alpha: number;
  color: string;
}

type PlaneName = "sky" | "mid" | "fg";

function formatSeal(text: string, fallback: string): string {
  const clean = (text || fallback).trim().slice(0, 4);
  if (clean.length <= 2) return clean;
  const mid = Math.ceil(clean.length / 2);
  return `${clean.slice(0, mid)}\n${clean.slice(mid)}`;
}

export default function PapercutShadowbox({
  config,
  initialCard,
}: {
  config: ShadowboxConfig;
  initialCard?: Partial<CardData>;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const videoStageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const midCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<PentatonicAudioEngine | null>(null);

  const camRef = useRef({
    rotX: 4,
    rotY: -6,
    targetRotX: 4,
    targetRotY: -6,
    scale: 1,
    targetScale: 1,
    hoverX: 0,
    hoverY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const particleStateRef = useRef<{
    ambientOn: boolean;
    particles: Record<PlaneName, AmbientParticle[]>;
    lanterns: { sky: KongmingLantern[]; mid: KongmingLantern[] };
    fireworks: { sparks: Spark[] }[];
    petals: Petal[];
  }>({
    ambientOn: true,
    particles: { sky: [], mid: [], fg: [] },
    lanterns: { sky: [], mid: [] },
    fireworks: [],
    petals: [],
  });

  const firstPreset = config.templates[0];
  const [exploded, setExploded] = useState(false);
  const [videoMode, setVideoMode] = useState(false);
  const [ambientOn, setAmbientOn] = useState(true);
  const [breezeOn, setBreezeOn] = useState(Boolean(config.windBells?.length));
  const [ringingBellIdx, setRingingBellIdx] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [mood, setMood] = useState(config.defaultMood);
  const [litLanterns, setLitLanterns] = useState(() => config.lanterns.map(() => true));
  const [storyOpen, setStoryOpen] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [showPlaque, setShowPlaque] = useState(
    initialCard ? true : config.defaultShowPlaque ?? true
  );
  const [activeTpl, setActiveTpl] = useState(firstPreset.key);
  const [card, setCard] = useState<CardData>(() => ({
    badge: initialCard?.badge || firstPreset.card.badge,
    to: initialCard?.to || firstPreset.card.to,
    msg: initialCard?.msg || firstPreset.card.msg,
    from: initialCard?.from || firstPreset.card.from,
    seal: initialCard?.seal || firstPreset.card.seal,
  }));
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    audioRef.current = new PentatonicAudioEngine();
  }, []);

  useEffect(() => {
    particleStateRef.current.ambientOn = ambientOn;
  }, [ambientOn]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !soundOn;
    if (videoMode) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [soundOn, videoMode]);

  const launchKongmingLanterns = useCallback((count = 5) => {
    const st = particleStateRef.current;
    for (let i = 0; i < count; i += 1) {
      const plane = i % 2 === 0 ? "sky" : "mid";
      st.lanterns[plane].push({
        x: 240 + Math.random() * 800,
        y: (plane === "sky" ? 420 : 540) + Math.random() * 80,
        scale: plane === "sky" ? 0.52 + Math.random() * 0.25 : 0.72 + Math.random() * 0.25,
        vy: -(0.55 + Math.random() * 0.55),
        swayPhase: Math.random() * Math.PI * 2,
        life: 1,
      });
    }
  }, []);

  const launchFirework = useCallback((nx?: number, ny?: number) => {
    const w = 1280;
    const h = 720;
    const cx = nx !== undefined ? nx * w : 280 + Math.random() * (w - 560);
    const cy = ny !== undefined ? ny * h : 120 + Math.random() * 190;
    const palettes = [
      ["#ffd97d", "#ff9f43", "#fff5cc"],
      ["#ff6b6b", "#ffd166", "#ffe3b3"],
      ["#ffd27f", "#64dfdf", "#ffe6aa"],
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const sparks: Spark[] = [];
    for (let i = 0; i < 48; i += 1) {
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.12;
      const speed = 1.6 + Math.random() * 3.8;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: pal[i % pal.length],
        alpha: 1,
        size: 1.6 + Math.random() * 2.2,
      });
    }
    particleStateRef.current.fireworks.push({ sparks });
    audioRef.current?.playFireworkBurst();
  }, []);

  const burstPetals = useCallback(
    (side: "left" | "right", ox?: number, oy?: number) => {
      const isLotus = config.petalKind === "lotus";
      const isGinkgo = config.petalKind === "ginkgo";
      const startX = ox !== undefined ? ox * 1280 : side === "left" ? 160 : 1120;
      const startY = oy !== undefined ? oy * 720 : 95;
      for (let i = 0; i < 24; i += 1) {
        const lotusColors = ["#ff9bb5", "#ffd27d", "#f58fa8", "#ffe7a3"];
        const ginkgoColors = ["#eab94f", "#d86b3a", "#f4d36e", "#c94935"];
        particleStateRef.current.petals.push({
          x: startX + (Math.random() - 0.5) * 140,
          y: startY + (Math.random() - 0.5) * 80,
          vx: (side === "left" ? 0.75 : -0.75) + (Math.random() - 0.5) * 1.4,
          vy: (isLotus ? -0.5 : 0.7) + Math.random() * 1.4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.09,
          size: (isLotus || isGinkgo ? 5 : 4) + Math.random() * 4.5,
          alpha: 0.96,
          color: isLotus
            ? lotusColors[i % lotusColors.length]
            : isGinkgo
            ? ginkgoColors[i % ginkgoColors.length]
            : "#d94848",
        });
      }
    },
    [config.petalKind]
  );

  // Periodic mountain breeze gently swinging & chiming wind-bells
  useEffect(() => {
    const bells = config.windBells;
    if (!breezeOn || !bells?.length || videoMode) return;
    let clearTimer = 0;
    const intervalId = window.setInterval(() => {
      const idx = Math.floor(Math.random() * bells.length);
      setRingingBellIdx(idx);
      audioRef.current?.playWindBell(bells[idx].pitchHz, 0.52);
      clearTimer = window.setTimeout(() => setRingingBellIdx(null), 1150);
    }, 3600);
    return () => {
      window.clearInterval(intervalId);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, [breezeOn, config.windBells, videoMode]);

  // Camera RAF Loop
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const c = camRef.current;
      c.rotX += (c.targetRotX + c.hoverY - c.rotX) * 0.1;
      c.rotY += (c.targetRotY + c.hoverX - c.rotY) * 0.1;
      c.scale += (c.targetScale - c.scale) * 0.12;

      const world = worldRef.current;
      if (world) {
        const isRotated = Math.abs(c.rotY) > 10 || Math.abs(c.rotX) > 10;
        world.classList.toggle("is-rotated", isRotated);
        world.style.transform = `scale(${c.scale.toFixed(4)}) rotateX(${c.rotX.toFixed(2)}deg) rotateY(${c.rotY.toFixed(2)}deg)`;
      }

      const vStage = videoStageRef.current;
      if (vStage) {
        vStage.style.transform = `scale(${c.scale.toFixed(4)}) rotateX(${(c.rotX * 0.45).toFixed(2)}deg) rotateY(${(c.rotY * 0.45).toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Interleaved Multi-Depth Particle Loop
  useEffect(() => {
    const w = 1280;
    const h = 720;
    const isGoldDust = config.ambientKind === "gold-dust";
    const isAutumn = config.ambientKind === "autumn-leaves";
    const isCanyonMist = config.ambientKind === "canyon-mist";
    const canvases: Record<PlaneName, HTMLCanvasElement | null> = {
      sky: skyCanvasRef.current,
      mid: midCanvasRef.current,
      fg: fgCanvasRef.current,
    };
    const ctxs: Partial<Record<PlaneName, CanvasRenderingContext2D>> = {};
    (["sky", "mid", "fg"] as PlaneName[]).forEach((name) => {
      const c = canvases[name];
      if (c) {
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (ctx) ctxs[name] = ctx;
      }
    });

    const st = particleStateRef.current;
    const counts: Record<PlaneName, number> = isAutumn
      ? { sky: 28, mid: 22, fg: 16 }
      : isCanyonMist
      ? { sky: 34, mid: 26, fg: 18 }
      : { sky: 45, mid: 35, fg: 22 };
    const sizes: Record<PlaneName, [number, number]> = isAutumn
      ? { sky: [2.2, 3.8], mid: [3.2, 5.2], fg: [4.2, 6.8] }
      : isCanyonMist
      ? { sky: [1.0, 2.2], mid: [2.2, 4.4], fg: [2.8, 5.4] }
      : { sky: [1.1, 2.2], mid: [1.8, 3.2], fg: [2.4, 4.4] };

    (["sky", "mid", "fg"] as PlaneName[]).forEach((plane) => {
      st.particles[plane] = Array.from({ length: counts[plane] }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: sizes[plane][0] + Math.random() * (sizes[plane][1] - sizes[plane][0]),
        vy: isGoldDust
          ? -(0.18 + Math.random() * 0.45)
          : isCanyonMist
          ? -(0.2 + Math.random() * 0.42)
          : isAutumn
          ? 0.42 + Math.random() * 0.72
          : 0.45 + Math.random() * 0.9,
        vx: isAutumn
          ? 0.35 + Math.random() * 0.55
          : isCanyonMist
          ? 0.16 + Math.random() * 0.44
          : -0.35 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        alpha: isAutumn
          ? 0.55 + Math.random() * 0.38
          : isCanyonMist
          ? idx % 3 === 0
            ? 0.18 + Math.random() * 0.16
            : 0.4 + Math.random() * 0.45
          : 0.35 + Math.random() * 0.55,
        tint: isGoldDust
          ? idx % 5 === 0
            ? "118, 224, 212"
            : "255, 220, 138"
          : isCanyonMist
          ? idx % 3 === 0
            ? "214, 236, 246"
            : idx % 3 === 1
            ? "255, 222, 146"
            : "126, 224, 214"
          : isAutumn
          ? idx % 3 === 0
            ? "209, 76, 58"
            : "238, 186, 82"
          : "242, 247, 255",
      }));
    });

    const drawLantern = (ctx: CanvasRenderingContext2D, l: KongmingLantern) => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.scale(l.scale, l.scale);
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      grad.addColorStop(0, `rgba(255, 224, 130, ${0.75 * l.life})`);
      grad.addColorStop(0.5, `rgba(255, 145, 55, ${0.28 * l.life})`);
      grad.addColorStop(1, "rgba(255, 110, 30, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 178, 72, ${0.92 * l.life})`;
      ctx.beginPath();
      ctx.moveTo(-9, -12);
      ctx.quadraticCurveTo(0, -16, 9, -12);
      ctx.lineTo(7, 11);
      ctx.quadraticCurveTo(0, 14, -7, 11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = `rgba(255, 248, 204, ${l.life})`;
      ctx.beginPath();
      ctx.arc(0, 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    const loop = () => {
      (["sky", "mid", "fg"] as PlaneName[]).forEach((plane) => {
        const ctx = ctxs[plane];
        if (!ctx) return;
        ctx.clearRect(0, 0, w, h);

        if (st.ambientOn) {
          st.particles[plane].forEach((p) => {
            p.phase += 0.025;
            p.rot += p.vrot;
            p.x += p.vx + Math.sin(p.phase) * 0.38;
            p.y += p.vy;
            if (isGoldDust || isCanyonMist) {
              if (p.y < -18) {
                p.y = h + 18;
                p.x = Math.random() * w;
              }
            } else if (p.y > h + 12) {
              p.y = -10;
              p.x = Math.random() * w;
            }
            if (p.x < -18) p.x = w + 18;
            if (p.x > w + 18) p.x = -18;
            const twinkle = isGoldDust || isCanyonMist ? 0.65 + 0.35 * Math.sin(p.phase * 1.8) : 1;
            if (isCanyonMist && p.tint === "214, 236, 246" && plane !== "sky") {
              const puffR = p.r * 5.2;
              const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, puffR);
              grad.addColorStop(0, `rgba(${p.tint}, ${(p.alpha * twinkle).toFixed(2)})`);
              grad.addColorStop(1, `rgba(${p.tint}, 0)`);
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(p.x, p.y, puffR, 0, Math.PI * 2);
              ctx.fill();
            } else if (isAutumn) {
              ctx.fillStyle = `rgba(${p.tint}, ${(p.alpha * twinkle).toFixed(2)})`;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate(p.rot);
              ctx.beginPath();
              ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else {
              ctx.fillStyle = `rgba(${p.tint}, ${(p.alpha * twinkle).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }

        if (plane === "sky" || plane === "mid") {
          st.lanterns[plane] = st.lanterns[plane].filter((l) => {
            l.swayPhase += 0.025;
            l.x += Math.sin(l.swayPhase) * 0.35;
            l.y += l.vy;
            if (l.y < 140) l.life -= 0.012;
            if (l.life <= 0 || l.y < -30) return false;
            drawLantern(ctx, l);
            return true;
          });
        }
      });

      const skyCtx = ctxs.sky;
      if (skyCtx) {
        st.fireworks = st.fireworks.filter((fw) => {
          let alive = false;
          fw.sparks.forEach((sp) => {
            sp.x += sp.vx;
            sp.y += sp.vy;
            sp.vy += 0.045;
            sp.vx *= 0.985;
            sp.alpha -= 0.014;
            if (sp.alpha > 0.02) {
              alive = true;
              skyCtx.save();
              skyCtx.globalAlpha = sp.alpha;
              skyCtx.fillStyle = sp.color;
              skyCtx.shadowColor = sp.color;
              skyCtx.shadowBlur = 10;
              skyCtx.beginPath();
              skyCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
              skyCtx.fill();
              skyCtx.restore();
            }
          });
          return alive;
        });
      }

      const fgCtx = ctxs.fg;
      if (fgCtx) {
        st.petals = st.petals.filter((p) => {
          p.x += p.vx + Math.sin(p.rot) * 0.4;
          p.y += p.vy;
          if (config.petalKind === "lotus") {
            p.vy += 0.028;
          }
          p.rot += p.vrot;
          p.alpha -= 0.004;
          if (p.alpha <= 0 || p.y > h + 16) return false;
          fgCtx.save();
          fgCtx.translate(p.x, p.y);
          fgCtx.rotate(p.rot);
          fgCtx.globalAlpha = p.alpha;
          fgCtx.fillStyle = p.color;
          fgCtx.beginPath();
          fgCtx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
          fgCtx.fill();
          fgCtx.restore();
          return true;
        });
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [config.ambientKind, config.petalKind]);

  const goStory = useCallback(
    (idx: number) => {
      const next = (idx + config.chapters.length) % config.chapters.length;
      setStoryIdx(next);
      const ch = config.chapters[next];
      camRef.current.targetRotX = ch.rotX;
      camRef.current.targetRotY = ch.rotY;
      setExploded(ch.exploded);
      if (ch.cue === "lanterns") launchKongmingLanterns(3);
      if (ch.cue === "petals") {
        burstPetals("left");
        burstPetals("right");
        audioRef.current?.playLanternChime(1);
      }
      if (ch.cue === "boat") audioRef.current?.playBoatMelody();
      if (ch.cue === "pipa") {
        burstPetals("left", 0.27, 0.72);
        audioRef.current?.playPipaArpeggio();
      }
      if (ch.cue === "konghou") {
        burstPetals("right", 0.78, 0.62);
        audioRef.current?.playKonghouSweep();
      }
      if (ch.cue === "windbell") {
        audioRef.current?.playWindBellCascade();
        burstPetals("left", 0.14, 0.25);
        burstPetals("right", 0.86, 0.25);
      }
      if (ch.cue === "bell") {
        audioRef.current?.playTempleBell();
        launchFirework(0.5, 0.25);
        launchKongmingLanterns(5);
      }
    },
    [burstPetals, config.chapters, launchFirework, launchKongmingLanterns]
  );

  // Auto-advance documentary long-take when toggled on
  useEffect(() => {
    if (!autoTour || !storyOpen) return;
    const timer = window.setInterval(() => {
      goStory(storyIdx + 1);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoTour, storyOpen, storyIdx, goStory]);

  const litCount = litLanterns.filter(Boolean).length;
  const moodT = mood / 100;
  const z = (base: number, exp: number) => `translateZ(${exploded ? exp : base}px)`;

  const handleExportPng = async () => {
    showToast("正在合成 1920×1080 高清纸雕壁纸 / 贺卡…");
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcs = config.layers.map((l) => l.src);
    const loadImg = (s: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = s;
      });

    try {
      const imgs = await Promise.all(srcs.map(loadImg));
      imgs.forEach((im) => ctx.drawImage(im, 0, 0, 1920, 1080));

      if (showPlaque) {
        const px = 98;
        const py = 96;
        const pw = 450;
        const ph = 350;

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.52)";
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 14;
        const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
        grad.addColorStop(0, "rgba(247, 238, 218, 0.96)");
        grad.addColorStop(1, "rgba(235, 220, 190, 0.94)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 14);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = "rgba(154, 108, 48, 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 14);
        ctx.stroke();

        ctx.fillStyle = "#a52922";
        ctx.beginPath();
        ctx.roundRect(px + 28, py + 26, 178, 34, 6);
        ctx.fill();
        ctx.fillStyle = "#fff3de";
        ctx.font = "bold 18px STKaiti, KaiTi, serif";
        ctx.fillText(card.badge || config.badgeDefault, px + 40, py + 49);

        ctx.fillStyle = "#6b241c";
        ctx.font = "bold 24px STKaiti, KaiTi, serif";
        ctx.fillText(card.to || "", px + 28, py + 94);

        ctx.fillStyle = "#2e241d";
        ctx.font = "22px STKaiti, KaiTi, serif";
        let lineY = py + 138;
        (card.msg || "").split("\n").forEach((raw) => {
          let cur = "";
          for (const ch of raw) {
            if (ctx.measureText(cur + ch).width > pw - 60) {
              ctx.fillText(cur, px + 28, lineY);
              lineY += 34;
              cur = ch;
            } else {
              cur += ch;
            }
          }
          if (cur) {
            ctx.fillText(cur, px + 28, lineY);
            lineY += 34;
          }
        });

        ctx.strokeStyle = "rgba(138, 96, 46, 0.35)";
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(px + 28, py + ph - 74);
        ctx.lineTo(px + pw - 28, py + ph - 74);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#5b4636";
        ctx.font = "20px STKaiti, KaiTi, serif";
        ctx.fillText(card.from || "", px + 28, py + ph - 34);

        const sx = px + pw - 86;
        const sy = py + ph - 68;
        ctx.save();
        ctx.translate(sx + 26, sy + 26);
        ctx.rotate(-0.05);
        ctx.strokeStyle = "#b3261e";
        ctx.lineWidth = 3;
        ctx.strokeRect(-26, -26, 52, 52);
        ctx.fillStyle = "#b3261e";
        ctx.font = "bold 17px STKaiti, KaiTi, serif";
        ctx.textAlign = "center";
        const sealLines = formatSeal(card.seal, firstPreset.card.seal).split("\n");
        if (sealLines.length === 1) {
          ctx.fillText(sealLines[0], 0, 6);
        } else {
          ctx.fillText(sealLines[0], 0, -4);
          ctx.fillText(sealLines[1], 0, 18);
        }
        ctx.restore();
      }

      const link = document.createElement("a");
      link.download = config.exportFilename;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("已导出 1920×1080 高清纸雕画面！");
    } catch {
      showToast("导出失败，请重试");
    }
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("badge", card.badge);
    url.searchParams.set("to", card.to);
    url.searchParams.set("msg", card.msg);
    url.searchParams.set("from", card.from);
    url.searchParams.set("seal", card.seal);
    window.history.replaceState({}, "", url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast("已复制定制链接，可直接分享给好友！");
    } catch {
      showToast("地址栏已更新为当前定制链接");
    }
  };

  const triggerSceneAction = (action: SceneHotspotAction) => {
    if (action.type === "petals") {
      burstPetals(action.side, action.ox, action.oy);
      audioRef.current?.playPluck(action.freq, 1.4, 0.14, 0);
      showToast(action.toast);
    } else if (action.type === "boat") {
      audioRef.current?.playBoatMelody();
      launchKongmingLanterns(2);
      showToast(action.toast);
    } else if (action.type === "pipa") {
      burstPetals(action.side, action.ox, action.oy);
      audioRef.current?.playPipaArpeggio();
      showToast(action.toast);
    } else if (action.type === "konghou") {
      burstPetals(action.side, action.ox, action.oy);
      audioRef.current?.playKonghouSweep();
      launchKongmingLanterns(2);
      showToast(action.toast);
    } else if (action.type === "bell") {
      audioRef.current?.playTempleBell();
      launchFirework(action.fireworkX, action.fireworkY);
      showToast(action.toast);
    } else if (action.type === "lakeLanterns") {
      launchKongmingLanterns(4);
      audioRef.current?.playLanternChime(3);
      showToast(action.toast);
    } else if (action.type === "anatomy") {
      action.chordHz.forEach((hz, idx) => {
        audioRef.current?.playPluck(hz, 1.7, 0.11, idx * 0.09);
      });
      if (action.launchLanterns) {
        launchKongmingLanterns(action.launchLanterns);
      }
      showToast(action.toast);
    }
  };

  const [layer0, layer1, layer2, layer3, layer4] = config.layers;
  const currentChapter = config.chapters[storyIdx];
  const zForDepth = (depth?: "z4" | "z3" | "z2" | "z1") => {
    if (depth === "z3") return z(55, 125);
    if (depth === "z2") return z(0, 5);
    if (depth === "z1") return z(-60, -115);
    return z(110, 245);
  };

  const renderWindBell = (bell: WindBellHotspotSpec, idx: number) => (
    <button
      key={`${bell.tip}-${idx}`}
      className={`gusu-hotspot lit ${ringingBellIdx === idx ? "bell-ringing" : ""}`}
      style={{ left: bell.left, top: bell.top }}
      onClick={() => {
        setRingingBellIdx(idx);
        window.setTimeout(() => setRingingBellIdx((cur) => (cur === idx ? null : cur)), 1150);
        audioRef.current?.playWindBell(bell.pitchHz, 1.15);
        burstPetals(idx % 2 === 0 ? "left" : "right", idx % 2 === 0 ? 0.18 : 0.82, 0.3);
        showToast(bell.toast);
      }}
    >
      <span className="gusu-hotspot-ring" />
      <span className="gusu-hotspot-tip">{bell.tip}</span>
    </button>
  );

  return (
    <div className="gusu-shell" data-theme={config.themeId}>
      {/* Top HUD */}
      <header className="gusu-top-hud">
        <div className="gusu-brand-group">
          <Link href="/" className="gusu-back-link" aria-label="返回 Banana Clone 首页">
            <ArrowLeft size={16} />
          </Link>
          <div className="gusu-seal-mark">{config.sealBadge}</div>
          <div className="gusu-title-block">
            <h1>{config.title}</h1>
            <div className="gusu-subtitle">{config.subtitle}</div>
          </div>
          <span className="gusu-tech-pill">{config.techBadge}</span>
          {config.seriesLinks ? (
            <div className="gusu-series-pills">
              {config.seriesLinks.map((lnk) => (
                <Link key={lnk.href} href={lnk.href} className="gusu-series-switch">
                  {lnk.label}
                </Link>
              ))}
            </div>
          ) : (
            config.siblingLink && (
              <Link href={config.siblingLink.href} className="gusu-series-switch">
                {config.siblingLink.label}
              </Link>
            )
          )}
        </div>

        <div className="gusu-hud-actions">
          {config.flowVideo && (
            <button
              className={`gusu-hud-chip ${videoMode ? "active" : ""}`}
              onClick={() => {
                const next = !videoMode;
                setVideoMode(next);
                showToast(
                  next
                    ? "已切换至 Flow Veo 3.1 动态壁纸 / 长镜头模式"
                    : "已回到 NB3 5 层 3D 建筑交互拆层模式"
                );
              }}
            >
              <span>🎬</span>
              <span>{videoMode ? "回到 3D 拆层" : config.flowVideo.label}</span>
            </button>
          )}
          <button
            className="gusu-hud-chip active"
            onClick={() => {
              const allLit = litLanterns.every(Boolean);
              const next = litLanterns.map(() => !allLit);
              setLitLanterns(next);
              if (!allLit) {
                next.forEach((_, i) => audioRef.current?.playLanternChime(i));
              }
            }}
          >
            <span className="dot" />
            <span>
              {config.lanternGroupLabel} {litCount}/{config.lanterns.length}
            </span>
          </button>
          <button
            className={`gusu-hud-chip ${soundOn ? "active" : ""}`}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (audioRef.current) audioRef.current.enabled = next;
            }}
          >
            <span>🔔</span>
            <span>{soundOn ? config.soundOnLabel : "静音"}</span>
          </button>
          <button
            className="gusu-hud-chip"
            onClick={() => {
              setExploded(false);
              setVideoMode(false);
              camRef.current.targetRotX = 3;
              camRef.current.targetRotY = -4;
              camRef.current.targetScale = 1;
            }}
          >
            <span>↺</span>
            <span>归位正视</span>
          </button>
          <button className="gusu-hud-chip" onClick={() => setInspectorOpen(true)}>
            <span>🗂️</span>
            <span>NB3 拆层透视 ({config.inspectorItems.length}图)</span>
          </button>
        </div>
      </header>

      <div className="gusu-hint-banner">{config.hintBanner}</div>

      {/* 3D Stage */}
      <main
        ref={viewportRef}
        className={`gusu-stage-viewport ${drawerOpen ? "drawer-open" : ""}`}
        onPointerDown={(e) => {
          const target = e.target as HTMLElement;
          if (
            target.closest(
              "button, input, textarea, a, .gusu-card-plaque, .gusu-drawer-panel, .gusu-storybook-card"
            )
          ) {
            return;
          }
          camRef.current.dragging = true;
          camRef.current.lastX = e.clientX;
          camRef.current.lastY = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const c = camRef.current;
          if (c.dragging) {
            const dx = e.clientX - c.lastX;
            const dy = e.clientY - c.lastY;
            c.lastX = e.clientX;
            c.lastY = e.clientY;
            c.targetRotY += dx * 0.36;
            c.targetRotX = Math.max(-55, Math.min(55, c.targetRotX - dy * 0.28));
          } else {
            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
            const ny = (e.clientY / window.innerHeight - 0.5) * 2;
            c.hoverX = nx * 5.5;
            c.hoverY = -ny * 3.8;
          }
        }}
        onPointerUp={() => {
          camRef.current.dragging = false;
        }}
        onPointerCancel={() => {
          camRef.current.dragging = false;
        }}
        onWheel={(e) => {
          camRef.current.targetScale = Math.max(
            0.68,
            Math.min(1.55, camRef.current.targetScale - e.deltaY * 0.0008)
          );
        }}
      >
        <div className="gusu-ambient-halo" style={{ opacity: 0.95 - moodT * 0.35 }} />

        {videoMode && config.flowVideo ? (
          <div ref={videoStageRef} className="gusu-flow-video-stage">
            <video
              ref={videoRef}
              src={config.flowVideo.src}
              poster={config.flowVideo.poster}
              autoPlay
              loop
              playsInline
              muted={!soundOn}
            />
            <div className="gusu-flow-video-badge">
              <span className="live-dot" />
              <span>{config.flowVideo.badgeTitle}</span>
            </div>
            <div className="gusu-flow-subtitle-bar">
              <strong>
                {currentChapter.pill} · {currentChapter.title}
              </strong>
              <span>{currentChapter.body}</span>
            </div>
          </div>
        ) : (
          <div ref={worldRef} className={`gusu-diorama-world ${exploded ? "is-exploded" : ""}`}>
            <div className="gusu-box-chassis">
              <div
                className="gusu-box-backplate"
                style={{ transform: `translateZ(${exploded ? -295 : -165}px)` }}
              />
              <div className="gusu-box-wall gusu-wall-left" />
              <div className="gusu-box-wall gusu-wall-right" />
              <div className="gusu-box-wall gusu-wall-top" />
              <div className="gusu-box-wall gusu-wall-bottom" />
            </div>

            {/* Layer Z0 */}
            <div
              className="gusu-depth-layer is-back"
              style={{
                transform: z(layer0.zBase, layer0.zExploded),
                filter: `brightness(${(1.24 - moodT * 0.42).toFixed(2)}) hue-rotate(${(-10 + moodT * 12).toFixed(1)}deg)`,
              }}
            >
              <img className="gusu-layer-art" src={layer0.src} alt={layer0.alt} />
              <div className="gusu-layer-tag">
                {layer0.tag} <span className="z-num">{layer0.zExploded}px</span>
              </div>
            </div>

            <canvas
              ref={skyCanvasRef}
              className="gusu-particle-plane"
              style={{ transform: z(-105, -195) }}
            />

            {/* Layer Z1 */}
            <div
              className="gusu-depth-layer"
              style={{
                transform: z(layer1.zBase, layer1.zExploded),
                filter: `brightness(${(1.08 - moodT * 0.22).toFixed(2)})`,
              }}
            >
              <img className="gusu-layer-art" src={layer1.src} alt={layer1.alt} />
              <div className="gusu-layer-tag">
                {layer1.tag} <span className="z-num">{layer1.zExploded}px</span>
              </div>
            </div>

            {/* Layer Z2 */}
            <div
              className="gusu-depth-layer"
              style={{
                transform: z(layer2.zBase, layer2.zExploded),
                filter: `brightness(${(1.06 - moodT * 0.14).toFixed(2)}) contrast(${(1 + moodT * 0.12).toFixed(2)})`,
              }}
            >
              <img className="gusu-layer-art" src={layer2.src} alt={layer2.alt} />
              <div className="gusu-layer-tag">
                {layer2.tag} <span className="z-num">{layer2.zExploded}px</span>
              </div>
            </div>

            <canvas
              ref={midCanvasRef}
              className="gusu-particle-plane"
              style={{ transform: z(20, 50) }}
            />

            {/* Layer Z3 */}
            <div
              className="gusu-depth-layer"
              style={{
                transform: z(layer3.zBase, layer3.zExploded),
                filter: `brightness(${(1.05 - moodT * 0.12).toFixed(2)})`,
              }}
            >
              <img className="gusu-layer-art" src={layer3.src} alt={layer3.alt} />
              <div className="gusu-layer-tag">
                {layer3.tag} <span className="z-num">+{layer3.zExploded}px</span>
              </div>
            </div>

            {/* Layer Z4 */}
            <div
              className="gusu-depth-layer"
              style={{
                transform: z(layer4.zBase, layer4.zExploded),
                filter: `brightness(${(0.76 + (litCount / Math.max(1, config.lanterns.length)) * 0.28).toFixed(2)})`,
              }}
            >
              <img className="gusu-layer-art" src={layer4.src} alt={layer4.alt} />
              <div className="gusu-layer-tag">
                {layer4.tag} <span className="z-num">+{layer4.zExploded}px</span>
              </div>
            </div>

            <canvas
              ref={fgCanvasRef}
              className="gusu-particle-plane"
              style={{ transform: z(120, 265) }}
            />

            {/* Foreground Z4 Hotspots (Lanterns + Frame Wind-Bells + Z4 Scenes) */}
            <div className="gusu-hotspot-layer" style={{ transform: zForDepth("z4") }}>
              {config.lanterns.map((item, idx) => (
                <button
                  key={item.tip}
                  className={`gusu-hotspot ${litLanterns[idx] ? "lit" : ""}`}
                  style={{ left: item.left, top: item.top }}
                  onClick={() => {
                    const next = [...litLanterns];
                    next[idx] = !next[idx];
                    setLitLanterns(next);
                    audioRef.current?.playLanternChime(idx);
                    showToast(next[idx] ? item.litToast : item.unlitToast);
                  }}
                >
                  <span className="gusu-hotspot-ring" />
                  <span className="gusu-hotspot-tip">{item.tip}</span>
                </button>
              ))}

              {config.windBells?.map((b, idx) =>
                b.zDepth === "z3" ? null : renderWindBell(b, idx)
              )}

              {config.extraHotspots
                .filter((s) => !s.zDepth || s.zDepth === "z4")
                .map((spot) => (
                  <button
                    key={`${spot.tip}-${spot.left}`}
                    className="gusu-hotspot"
                    style={{ left: spot.left, top: spot.top }}
                    onClick={() => triggerSceneAction(spot.action)}
                  >
                    <span className="gusu-hotspot-ring" />
                    <span className="gusu-hotspot-tip">{spot.tip}</span>
                  </button>
                ))}
            </div>

            {/* Depth-tracked Z3 & Z2 Hotspots so architectural dissection points move with their layer */}
            {config.windBells?.some((b) => b.zDepth === "z3") ||
            config.extraHotspots.some((s) => s.zDepth === "z3") ? (
              <div className="gusu-hotspot-layer" style={{ transform: zForDepth("z3") }}>
                {config.windBells?.map((b, idx) =>
                  b.zDepth === "z3" ? renderWindBell(b, idx) : null
                )}
                {config.extraHotspots
                  .filter((s) => s.zDepth === "z3")
                  .map((spot) => (
                    <button
                      key={`${spot.tip}-${spot.left}`}
                      className="gusu-hotspot"
                      style={{ left: spot.left, top: spot.top }}
                      onClick={() => triggerSceneAction(spot.action)}
                    >
                      <span className="gusu-hotspot-ring" />
                      <span className="gusu-hotspot-tip">{spot.tip}</span>
                    </button>
                  ))}
              </div>
            ) : null}

            {config.extraHotspots.some((s) => s.zDepth === "z2") ? (
              <div className="gusu-hotspot-layer" style={{ transform: zForDepth("z2") }}>
                {config.extraHotspots
                  .filter((s) => s.zDepth === "z2")
                  .map((spot) => (
                    <button
                      key={`${spot.tip}-${spot.left}`}
                      className="gusu-hotspot"
                      style={{ left: spot.left, top: spot.top }}
                      onClick={() => triggerSceneAction(spot.action)}
                    >
                      <span className="gusu-hotspot-ring" />
                      <span className="gusu-hotspot-tip">{spot.tip}</span>
                    </button>
                  ))}
              </div>
            ) : null}

            {/* Xuan-Paper Greeting Card / Plaque */}
            <aside
              className={`gusu-card-plaque ${showPlaque ? "" : "hidden-plaque"}`}
              style={{ transform: z(135, 275) }}
            >
              <div className="gusu-solar-badge">{card.badge || config.badgeDefault}</div>
              <div className="gusu-plaque-to">{card.to}</div>
              <div className="gusu-plaque-msg">{card.msg}</div>
              <div className="gusu-plaque-footer">
                <div className="gusu-plaque-from">{card.from}</div>
                <div className="gusu-seal-stamp">
                  {formatSeal(card.seal, firstPreset.card.seal)}
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Storybook / Documentary Tour Panel */}
      {storyOpen && (
        <section className="gusu-storybook-card">
          <div className="gusu-storybook-head">
            <span className="gusu-chapter-pill">{currentChapter.pill}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {config.supportsAutoTour && (
                <button
                  className={`gusu-auto-tour-btn ${autoTour ? "running" : ""}`}
                  onClick={() => {
                    const next = !autoTour;
                    setAutoTour(next);
                    if (next) setVideoMode(false);
                    showToast(next ? "已开启一镜到底自动科普巡览" : "已暂停自动巡览");
                  }}
                >
                  {autoTour ? "⏸ 暂停长镜头" : "▶ 自动长镜头"}
                </button>
              )}
              <button
                className="gusu-icon-close"
                onClick={() => {
                  setStoryOpen(false);
                  setAutoTour(false);
                }}
              >
                ✕
              </button>
            </div>
          </div>
          <h3>{currentChapter.title}</h3>
          <div className="gusu-storybook-poem">{currentChapter.poem}</div>
          <p className="gusu-storybook-body">{currentChapter.body}</p>
          <div className="gusu-storybook-nav">
            <button className="gusu-btn-secondary" onClick={() => goStory(storyIdx - 1)}>
              上一卷
            </button>
            <div className="gusu-story-dots">
              {config.chapters.map((ch, idx) => (
                <button
                  key={ch.pill}
                  className={`gusu-story-dot ${idx === storyIdx ? "active" : ""}`}
                  onClick={() => goStory(idx)}
                  aria-label={ch.title}
                />
              ))}
            </div>
            <button className="gusu-btn-primary" onClick={() => goStory(storyIdx + 1)}>
              下一卷
            </button>
          </div>
        </section>
      )}

      {/* Customizer Drawer */}
      {drawerOpen && (
        <aside className="gusu-drawer-panel">
          <div className="gusu-drawer-header">
            <h2>{config.drawerTitle}</h2>
            <button className="gusu-icon-close" onClick={() => setDrawerOpen(false)}>
              ✕
            </button>
          </div>

          <div className="gusu-field-group">
            <label>{config.presetSectionLabel}</label>
            <div className="gusu-template-pills">
              {config.templates.map((tpl) => (
                <button
                  key={tpl.key}
                  className={`gusu-tpl-btn ${activeTpl === tpl.key ? "active" : ""}`}
                  onClick={() => {
                    setActiveTpl(tpl.key);
                    setCard(tpl.card);
                    setShowPlaque(true);
                    audioRef.current?.playLanternChime(3);
                  }}
                >
                  {tpl.buttonLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="gusu-field-group">
            <label>{config.badgeFieldLabel}</label>
            <input
              type="text"
              maxLength={14}
              value={card.badge}
              onChange={(e) => setCard((p) => ({ ...p, badge: e.target.value }))}
            />
          </div>

          <div className="gusu-field-group">
            <label>收件人称谓</label>
            <input
              type="text"
              maxLength={24}
              value={card.to}
              onChange={(e) => setCard((p) => ({ ...p, to: e.target.value }))}
            />
          </div>

          <div className="gusu-field-group">
            <label>贺卡寄语 / 建筑手记</label>
            <textarea
              rows={3}
              maxLength={100}
              value={card.msg}
              onChange={(e) => setCard((p) => ({ ...p, msg: e.target.value }))}
            />
          </div>

          <div className="gusu-field-group">
            <label>落款日期</label>
            <input
              type="text"
              maxLength={24}
              value={card.from}
              onChange={(e) => setCard((p) => ({ ...p, from: e.target.value }))}
            />
          </div>

          <div className="gusu-field-group">
            <label>朱红篆刻印章（2–4字）</label>
            <input
              type="text"
              maxLength={4}
              value={card.seal}
              onChange={(e) => setCard((p) => ({ ...p, seal: e.target.value }))}
            />
          </div>

          <div className="gusu-field-group">
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={showPlaque}
                onChange={(e) => setShowPlaque(e.target.checked)}
              />
              在立体箱正面显示宣纸题签
            </label>
          </div>

          <div className="gusu-drawer-actions">
            <button className="gusu-btn-secondary" onClick={handleCopyShareLink}>
              🔗 复制分享链接
            </button>
            <button className="gusu-btn-primary" onClick={handleExportPng}>
              🖼️ 保存高清壁纸
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Dock */}
      <nav className="gusu-bottom-dock">
        <button
          className={`gusu-dock-btn ${exploded && !videoMode ? "active" : ""}`}
          onClick={() => {
            setVideoMode(false);
            const next = !exploded;
            setExploded(next);
            if (next) {
              camRef.current.targetRotX = 11;
              camRef.current.targetRotY = -28;
              camRef.current.targetScale = 0.88;
              showToast(config.explodedToast);
            } else {
              camRef.current.targetRotX = 4;
              camRef.current.targetRotY = -6;
              camRef.current.targetScale = 1;
            }
          }}
        >
          {config.explodedBtnLabel ?? "🧊 3D 立体拆层视角"}
        </button>

        {config.flowVideo && (
          <button
            className={`gusu-dock-btn ${videoMode ? "active" : ""}`}
            onClick={() => {
              const next = !videoMode;
              setVideoMode(next);
              showToast(next ? "已开启 Flow AI 8s 动态壁纸长镜头" : "已返回 5 层 3D 结构视角");
            }}
          >
            🎬 动态壁纸长镜头
          </button>
        )}

        {config.windBells?.length ? (
          <button
            className={`gusu-dock-btn ${breezeOn ? "active" : ""}`}
            onClick={() => {
              const next = !breezeOn;
              setBreezeOn(next);
              if (next) {
                audioRef.current?.playWindBellCascade();
                showToast("檐角清风起，六处铜风铃随风清响");
              } else {
                showToast("已停歇自动风铃，点击檐角铃铛仍可单响");
              }
            }}
          >
            🎐 檐角微风铃
          </button>
        ) : (
          <>
            <button
              className="gusu-dock-btn"
              onClick={() => {
                launchKongmingLanterns(5);
                audioRef.current?.playLanternChime(2);
                showToast(config.lanternBurstToast);
              }}
            >
              🏮 放孔明灯
            </button>
            <button
              className="gusu-dock-btn"
              onClick={() => {
                launchFirework();
                window.setTimeout(() => launchFirework(), 260);
                window.setTimeout(() => launchFirework(), 540);
              }}
            >
              🎆 穿层放烟花
            </button>
          </>
        )}

        <button
          className={`gusu-dock-btn ${ambientOn ? "active" : ""}`}
          onClick={() => setAmbientOn((v) => !v)}
        >
          {config.ambientToggleLabel}
        </button>

        <div className="gusu-dock-divider" />
        <div className="gusu-mood-control">
          <span>{config.moodLabels[0]}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
          />
          <span>{config.moodLabels[1]}</span>
        </div>
        <div className="gusu-dock-divider" />

        <button
          className={`gusu-dock-btn ${storyOpen ? "active" : ""}`}
          onClick={() => {
            const opening = !storyOpen;
            setStoryOpen(opening);
            if (!opening) setAutoTour(false);
            if (opening && !videoMode) goStory(storyIdx);
          }}
        >
          {config.tourButtonLabel ?? "📖 立体绘本"}
        </button>
        <button
          className={`gusu-dock-btn ${drawerOpen ? "active" : ""}`}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          ✉️ 定制贺卡
        </button>
      </nav>

      {/* NB3 Layer Inspector Modal */}
      {inspectorOpen && (
        <div
          className="gusu-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectorOpen(false);
          }}
        >
          <div className="gusu-modal-card">
            <div className="gusu-modal-head">
              <h2>{config.inspectorModalTitle}</h2>
              <button className="gusu-icon-close" onClick={() => setInspectorOpen(false)}>
                ✕
              </button>
            </div>
            <div className="gusu-inspector-grid">
              {config.inspectorItems.map((item) => (
                <div key={item.title} className="gusu-inspector-item">
                  <div className="gusu-checker-wrap">
                    <img src={item.src} alt={item.title} />
                  </div>
                  <div className="gusu-inspector-meta">
                    <strong>{item.title}</strong>
                    <span>{item.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="gusu-toast-msg">{toast}</div>}
    </div>
  );
}
