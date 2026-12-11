/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import "./gusu.css";

type TemplateKey = "winter" | "newyear" | "lantern" | "suzhou";

export interface CardData {
  badge: string;
  to: string;
  msg: string;
  from: string;
  seal: string;
}

const TEMPLATES: Record<TemplateKey, CardData> = {
  winter: {
    badge: "冬至 · 岁朝清供",
    to: "敬呈 · 远方故友：",
    msg: "冬至大如年，人间小团圆。\n愿君岁暮添暖，万事胜意，如姑苏梅雪，清欢常伴。",
    from: "冬至良夜 谨贺",
    seal: "姑苏雅集",
  },
  newyear: {
    badge: "岁暮 · 踏雪迎新",
    to: "致 · 亲爱的家人：",
    msg: "旧岁千般皆如意，新年万事尽可期。\n愿灯火可亲，山河无恙，岁岁常相见。",
    from: "丙午岁首 叩贺",
    seal: "岁岁平安",
  },
  lantern: {
    badge: "元夕 · 花灯如昼",
    to: "寄 · 吾友见字如面：",
    msg: "东风夜放花千树，良宵月色照归途。\n愿君前程似锦，所愿皆如孔明灯升空顺遂。",
    from: "上元灯下 寄语",
    seal: "灯火长明",
  },
  suzhou: {
    badge: "文旅 · 姑苏访古",
    to: "邀 · 江南同行客：",
    msg: "君到姑苏见，人家尽枕河。\n此夜寒山雪霁，画舫已备清茶，待君共赏梅梢月。",
    from: "姑苏文旅 敬邀",
    seal: "君到姑苏",
  },
};

const STORY_CHAPTERS = [
  {
    pill: "序章 · 冬至物候",
    title: "一候蚯蚓结 · 姑苏初雪夜",
    poem: "「天时人事日相催，冬至阳生春又来。」—— 杜甫",
    body: "冬至是一年中黑夜最长、阳气初萌的节气。轻推盒盖，五层宣纸剪影在靛青夜色中渐次拉开，姑苏水巷正悄悄积起一层银雪。",
    rotX: 4,
    rotY: -6,
    exploded: false,
    cue: "lanterns" as const,
  },
  {
    pill: "卷一 · 朱窗梅雪",
    title: "二候麋角解 · 宫灯映红梅",
    poem: "「墙角数枝梅，凌寒独自开。」—— 王安石",
    body: "最前景（Z4）由朱红雕花窗框、积雪红梅与四盏宫灯守望。冬至寒意虽深，梅蕊已含春信，暖光正从窗棂向外漫溢。",
    rotX: 9,
    rotY: 22,
    exploded: true,
    cue: "petals" as const,
  },
  {
    pill: "卷二 · 水巷画舫",
    title: "三候水泉动 · 乌篷载月归",
    poem: "「绿蚁新醅酒，红泥小火炉。」—— 白居易",
    body: "穿行至中近景（Z3–Z2），石拱雪桥横卧清波，一叶暖灯画舫泊于两岸白墙黛瓦之间，窗内围炉夜话，水面金波微漾。",
    rotX: 12,
    rotY: -26,
    exploded: true,
    cue: "boat" as const,
  },
  {
    pill: "卷三 · 寒山夜钟",
    title: "冬至大如年 · 万家灯火明",
    poem: "「姑苏城外寒山寺，夜半钟声到客船。」—— 张继",
    body: "远眺最深层（Z1–Z0），古塔金辉与满月卷云遥相呼应。愿岁暮烟火与孔明灯穿层升空，为你和远方故友送去冬日暖意。",
    rotX: 5,
    rotY: 0,
    exploded: false,
    cue: "bell" as const,
  },
];

const INSPECTOR_ITEMS = [
  { src: "/gusu-3d/master.jpg", title: "基准原画 · 姑苏冬雪", badge: "NB3 2K 锚定原画" },
  { src: "/gusu-3d/layer1_frame.png", title: "Z4 · 朱红花窗与冬梅宫灯", badge: "原生 RGBA 透明底" },
  { src: "/gusu-3d/layer2_bridge_boat.png", title: "Z3 · 雪桥与暖灯乌篷画舫", badge: "原生 RGBA 透明底" },
  { src: "/gusu-3d/layer3_pavilions.png", title: "Z2 · 姑苏粉墙黛瓦亭台", badge: "原生 RGBA 透明底" },
  { src: "/gusu-3d/layer4_pagoda_hills.png", title: "Z1 · 寒山古塔与雪岭松影", badge: "原生 RGBA 透明底" },
  { src: "/gusu-3d/layer5_sky_moon.jpg", title: "Z0 · 冬夜满月与金边卷云", badge: "深靛宣纸底板" },
];

class TangAudioEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private readonly scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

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

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  alpha: number;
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
}

type PlaneName = "sky" | "mid" | "fg";

function formatSeal(text: string): string {
  const clean = (text || "姑苏雅集").trim().slice(0, 4);
  if (clean.length <= 2) return clean;
  const mid = Math.ceil(clean.length / 2);
  return `${clean.slice(0, mid)}\n${clean.slice(mid)}`;
}

export default function Gusu3DClient({
  initialCard,
}: {
  initialCard?: Partial<CardData>;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const midCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<TangAudioEngine | null>(null);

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
    snowOn: boolean;
    snowflakes: Record<PlaneName, Snowflake[]>;
    lanterns: { sky: KongmingLantern[]; mid: KongmingLantern[] };
    fireworks: { sparks: Spark[] }[];
    petals: Petal[];
  }>({
    snowOn: true,
    snowflakes: { sky: [], mid: [], fg: [] },
    lanterns: { sky: [], mid: [] },
    fireworks: [],
    petals: [],
  });

  const [exploded, setExploded] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [mood, setMood] = useState(48);
  const [litLanterns, setLitLanterns] = useState([true, true, true, true]);
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [showPlaque, setShowPlaque] = useState(true);
  const [activeTpl, setActiveTpl] = useState<TemplateKey>("winter");
  const [card, setCard] = useState<CardData>(() => ({
    badge: initialCard?.badge || TEMPLATES.winter.badge,
    to: initialCard?.to || TEMPLATES.winter.to,
    msg: initialCard?.msg || TEMPLATES.winter.msg,
    from: initialCard?.from || TEMPLATES.winter.from,
    seal: initialCard?.seal || TEMPLATES.winter.seal,
  }));
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  // Init Audio Engine
  useEffect(() => {
    audioRef.current = new TangAudioEngine();
  }, []);

  // Sync snow flag to particle ref
  useEffect(() => {
    particleStateRef.current.snowOn = snowOn;
  }, [snowOn]);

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
      ["#ffd27f", "#ff7b54", "#a8dadc"],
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

  const burstPlumPetals = useCallback((side: "left" | "right") => {
    const startX = side === "left" ? 160 : 1120;
    for (let i = 0; i < 22; i += 1) {
      particleStateRef.current.petals.push({
        x: startX + (Math.random() - 0.5) * 140,
        y: 90 + Math.random() * 90,
        vx: (side === "left" ? 0.6 : -0.6) + (Math.random() - 0.5) * 1.1,
        vy: 0.7 + Math.random() * 1.1,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        size: 4 + Math.random() * 4,
        alpha: 0.95,
      });
    }
  }, []);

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
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Interleaved Multi-Depth Particle Loop
  useEffect(() => {
    const w = 1280;
    const h = 720;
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
    const counts: Record<PlaneName, number> = { sky: 45, mid: 35, fg: 22 };
    const sizes: Record<PlaneName, [number, number]> = {
      sky: [1.1, 2.2],
      mid: [1.8, 3.2],
      fg: [2.4, 4.4],
    };
    (["sky", "mid", "fg"] as PlaneName[]).forEach((plane) => {
      st.snowflakes[plane] = Array.from({ length: counts[plane] }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: sizes[plane][0] + Math.random() * (sizes[plane][1] - sizes[plane][0]),
        vy: 0.45 + Math.random() * 0.9,
        vx: -0.35 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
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

        if (st.snowOn) {
          st.snowflakes[plane].forEach((s) => {
            s.phase += 0.02;
            s.x += s.vx + Math.sin(s.phase) * 0.35;
            s.y += s.vy;
            if (s.y > h + 8) {
              s.y = -8;
              s.x = Math.random() * w;
            }
            if (s.x < -10) s.x = w + 10;
            if (s.x > w + 10) s.x = -10;
            ctx.fillStyle = `rgba(242, 247, 255, ${s.alpha})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fill();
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
          p.rot += p.vrot;
          p.alpha -= 0.004;
          if (p.alpha <= 0 || p.y > h + 12) return false;
          fgCtx.save();
          fgCtx.translate(p.x, p.y);
          fgCtx.rotate(p.rot);
          fgCtx.globalAlpha = p.alpha;
          fgCtx.fillStyle = "#d94848";
          fgCtx.beginPath();
          fgCtx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
          fgCtx.fill();
          fgCtx.restore();
          return true;
        });
      }

      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const goStory = useCallback(
    (idx: number) => {
      const next = (idx + STORY_CHAPTERS.length) % STORY_CHAPTERS.length;
      setStoryIdx(next);
      const ch = STORY_CHAPTERS[next];
      camRef.current.targetRotX = ch.rotX;
      camRef.current.targetRotY = ch.rotY;
      setExploded(ch.exploded);
      if (ch.cue === "lanterns") launchKongmingLanterns(3);
      if (ch.cue === "petals") {
        burstPlumPetals("left");
        burstPlumPetals("right");
        audioRef.current?.playLanternChime(1);
      }
      if (ch.cue === "boat") audioRef.current?.playBoatMelody();
      if (ch.cue === "bell") {
        audioRef.current?.playTempleBell();
        launchFirework(0.5, 0.25);
        launchKongmingLanterns(5);
      }
    },
    [burstPlumPetals, launchFirework, launchKongmingLanterns]
  );

  const litCount = litLanterns.filter(Boolean).length;
  const moodT = mood / 100;
  const z = (base: number, exp: number) => `translateZ(${exploded ? exp : base}px)`;

  const handleExportPng = async () => {
    showToast("正在合成 1920×1080 高清纸雕贺卡…");
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcs = [
      "/gusu-3d/layer5_sky_moon.jpg",
      "/gusu-3d/layer4_pagoda_hills.png",
      "/gusu-3d/layer3_pavilions.png",
      "/gusu-3d/layer2_bridge_boat.png",
      "/gusu-3d/layer1_frame.png",
    ];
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
        ctx.fillText(card.badge || "冬至 · 岁朝清供", px + 40, py + 49);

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
        const sealLines = formatSeal(card.seal).split("\n");
        if (sealLines.length === 1) {
          ctx.fillText(sealLines[0], 0, 6);
        } else {
          ctx.fillText(sealLines[0], 0, -4);
          ctx.fillText(sealLines[1], 0, 18);
        }
        ctx.restore();
      }

      const link = document.createElement("a");
      link.download = "gusu-winter-solstice-card.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("已导出 1920×1080 高清纸雕贺卡！");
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
      showToast("已复制定制贺卡专属链接，可直接分享给好友！");
    } catch {
      showToast("地址栏已更新为当前定制贺卡链接");
    }
  };

  const currentChapter = STORY_CHAPTERS[storyIdx];

  return (
    <div className="gusu-shell">
      {/* Top HUD */}
      <header className="gusu-top-hud">
        <div className="gusu-brand-group">
          <Link href="/" className="gusu-back-link" aria-label="返回 Banana Clone 首页">
            <ArrowLeft size={16} />
          </Link>
          <div className="gusu-seal-mark">冬至</div>
          <div className="gusu-title-block">
            <h1>《姑苏冬雪 · 寒梅映雪》立体纸雕机关盒</h1>
            <div className="gusu-subtitle">二十四节气文旅立体绘本 &amp; 可定制电子贺卡</div>
          </div>
          <span className="gusu-tech-pill">Nano Banana 3 · 5 层 3D 景深 · 原生 RGBA</span>
        </div>

        <div className="gusu-hud-actions">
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
            <span>宫灯 {litCount}/4</span>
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
            <span>{soundOn ? "古乐开" : "静音"}</span>
          </button>
          <button
            className="gusu-hud-chip"
            onClick={() => {
              setExploded(false);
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
            <span>NB3 拆层透视 (6图)</span>
          </button>
        </div>
      </header>

      <div className="gusu-hint-banner">
        按住画面可 360° 拖拽旋转 · 滚轮缩放 · 点击宫灯 / 乌篷画舫 / 寒山古塔 / 红梅触发节气声景
      </div>

      {/* 3D Stage */}
      <main
        ref={viewportRef}
        className={`gusu-stage-viewport ${drawerOpen ? "drawer-open" : ""}`}
        onPointerDown={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest("button, input, textarea, a, .gusu-card-plaque, .gusu-drawer-panel, .gusu-storybook-card")) {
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

          {/* Layer 5 */}
          <div
            className="gusu-depth-layer is-back"
            style={{
              transform: z(-140, -260),
              filter: `brightness(${(1.24 - moodT * 0.42).toFixed(2)}) hue-rotate(${(-10 + moodT * 12).toFixed(1)}deg)`,
            }}
          >
            <img className="gusu-layer-art" src="/gusu-3d/layer5_sky_moon.jpg" alt="夜空明月层" />
            <div className="gusu-layer-tag">
              Z0 · 冬夜星月与卷云底板 <span className="z-num">-260px</span>
            </div>
          </div>

          <canvas
            ref={skyCanvasRef}
            className="gusu-particle-plane"
            style={{ transform: z(-105, -195) }}
          />

          {/* Layer 4 */}
          <div
            className="gusu-depth-layer"
            style={{
              transform: z(-70, -130),
              filter: `brightness(${(1.08 - moodT * 0.22).toFixed(2)})`,
            }}
          >
            <img className="gusu-layer-art" src="/gusu-3d/layer4_pagoda_hills.png" alt="寒山古塔与雪岭层" />
            <div className="gusu-layer-tag">
              Z1 · 寒山古塔与覆雪远山 <span className="z-num">-130px</span>
            </div>
          </div>

          {/* Layer 3 */}
          <div
            className="gusu-depth-layer"
            style={{
              transform: z(-10, -10),
              filter: `brightness(${(1.06 - moodT * 0.14).toFixed(2)}) contrast(${(1 + moodT * 0.12).toFixed(2)})`,
            }}
          >
            <img className="gusu-layer-art" src="/gusu-3d/layer3_pavilions.png" alt="姑苏粉墙黛瓦亭台层" />
            <div className="gusu-layer-tag">
              Z2 · 姑苏亭台楼阁与水巷 <span className="z-num">-10px</span>
            </div>
          </div>

          <canvas
            ref={midCanvasRef}
            className="gusu-particle-plane"
            style={{ transform: z(20, 50) }}
          />

          {/* Layer 2 */}
          <div
            className="gusu-depth-layer"
            style={{
              transform: z(45, 110),
              filter: `brightness(${(1.05 - moodT * 0.12).toFixed(2)})`,
            }}
          >
            <img className="gusu-layer-art" src="/gusu-3d/layer2_bridge_boat.png" alt="雪桥与乌篷画舫层" />
            <div className="gusu-layer-tag">
              Z3 · 江南雪桥与暖灯画舫 <span className="z-num">+110px</span>
            </div>
          </div>

          {/* Layer 1 */}
          <div
            className="gusu-depth-layer"
            style={{
              transform: z(100, 230),
              filter: `brightness(${(0.76 + (litCount / 4) * 0.28).toFixed(2)})`,
            }}
          >
            <img className="gusu-layer-art" src="/gusu-3d/layer1_frame.png" alt="朱红花窗与冬梅宫灯层" />
            <div className="gusu-layer-tag">
              Z4 · 朱红雕花窗与冬梅宫灯 <span className="z-num">+230px</span>
            </div>
          </div>

          <canvas
            ref={fgCanvasRef}
            className="gusu-particle-plane"
            style={{ transform: z(120, 265) }}
          />

          {/* Interactive Hotspots */}
          <div className="gusu-hotspot-layer" style={{ transform: z(110, 245) }}>
            {[
              { left: "16.5%", top: "30%", tip: "拂动宫灯 · 宫音" },
              { left: "26%", top: "21.5%", tip: "拂动宫灯 · 商音" },
              { left: "74%", top: "21.5%", tip: "拂动宫灯 · 徵音" },
              { left: "83.5%", top: "30%", tip: "拂动宫灯 · 羽音" },
            ].map((item, idx) => (
              <button
                key={item.tip}
                className={`gusu-hotspot ${litLanterns[idx] ? "lit" : ""}`}
                style={{ left: item.left, top: item.top }}
                onClick={() => {
                  const next = [...litLanterns];
                  next[idx] = !next[idx];
                  setLitLanterns(next);
                  audioRef.current?.playLanternChime(idx);
                  showToast(next[idx] ? "点亮宫灯，清磬余音绕梁" : "轻拂宫灯，暂歇灯影");
                }}
              >
                <span className="gusu-hotspot-ring" />
                <span className="gusu-hotspot-tip">{item.tip}</span>
              </button>
            ))}

            <button
              className="gusu-hotspot"
              style={{ left: "12%", top: "15%" }}
              onClick={() => {
                burstPlumPetals("left");
                audioRef.current?.playPluck(659.25, 1.4, 0.14, 0);
                showToast("踏雪寻梅，暗香随瓣落");
              }}
            >
              <span className="gusu-hotspot-ring" />
              <span className="gusu-hotspot-tip">轻摇寒梅 · 落瓣</span>
            </button>

            <button
              className="gusu-hotspot"
              style={{ left: "88%", top: "15%" }}
              onClick={() => {
                burstPlumPetals("right");
                audioRef.current?.playPluck(783.99, 1.4, 0.12, 0);
                showToast("踏雪寻梅，暗香随瓣落");
              }}
            >
              <span className="gusu-hotspot-ring" />
              <span className="gusu-hotspot-tip">轻摇寒梅 · 落瓣</span>
            </button>

            <button
              className="gusu-hotspot"
              style={{ left: "63.5%", top: "69%" }}
              onClick={() => {
                audioRef.current?.playBoatMelody();
                launchKongmingLanterns(2);
                showToast("画舫摇橹，一曲《姑苏夜泊》随波远");
              }}
            >
              <span className="gusu-hotspot-ring" />
              <span className="gusu-hotspot-tip">点按画舫 · 奏姑苏古琴</span>
            </button>

            <button
              className="gusu-hotspot"
              style={{ left: "41.5%", top: "38%" }}
              onClick={() => {
                audioRef.current?.playTempleBell();
                launchFirework(0.415, 0.24);
                showToast("姑苏城外寒山寺，夜半钟声穿云起");
              }}
            >
              <span className="gusu-hotspot-ring" />
              <span className="gusu-hotspot-tip">寒山古塔 · 听夜半钟声</span>
            </button>
          </div>

          {/* Xuan-Paper Greeting Card Plaque */}
          <aside
            className={`gusu-card-plaque ${showPlaque ? "" : "hidden-plaque"}`}
            style={{ transform: z(135, 275) }}
          >
            <div className="gusu-solar-badge">{card.badge || "冬至 · 岁朝清供"}</div>
            <div className="gusu-plaque-to">{card.to}</div>
            <div className="gusu-plaque-msg">{card.msg}</div>
            <div className="gusu-plaque-footer">
              <div className="gusu-plaque-from">{card.from}</div>
              <div className="gusu-seal-stamp">{formatSeal(card.seal)}</div>
            </div>
          </aside>
        </div>
      </main>

      {/* Storybook Panel */}
      {storyOpen && (
        <section className="gusu-storybook-card">
          <div className="gusu-storybook-head">
            <span className="gusu-chapter-pill">{currentChapter.pill}</span>
            <button className="gusu-icon-close" onClick={() => setStoryOpen(false)}>
              ✕
            </button>
          </div>
          <h3>{currentChapter.title}</h3>
          <div className="gusu-storybook-poem">{currentChapter.poem}</div>
          <p className="gusu-storybook-body">{currentChapter.body}</p>
          <div className="gusu-storybook-nav">
            <button className="gusu-btn-secondary" onClick={() => goStory(storyIdx - 1)}>
              上一卷
            </button>
            <div className="gusu-story-dots">
              {STORY_CHAPTERS.map((ch, idx) => (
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
            <h2>✉️ 定制节气电子贺卡</h2>
            <button className="gusu-icon-close" onClick={() => setDrawerOpen(false)}>
              ✕
            </button>
          </div>

          <div className="gusu-field-group">
            <label>节气 / 文旅主题预设</label>
            <div className="gusu-template-pills">
              {(
                [
                  ["winter", "冬至 · 阳生春来"],
                  ["newyear", "岁暮 · 踏雪迎新"],
                  ["lantern", "元夕 · 花灯如昼"],
                  ["suzhou", "雅集 · 姑苏访友"],
                ] as [TemplateKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  className={`gusu-tpl-btn ${activeTpl === key ? "active" : ""}`}
                  onClick={() => {
                    setActiveTpl(key);
                    setCard(TEMPLATES[key]);
                    audioRef.current?.playLanternChime(3);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="gusu-field-group">
            <label>节气题签</label>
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
            <label>贺卡寄语 / 诗句</label>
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
              🖼️ 保存高清贺卡
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Dock */}
      <nav className="gusu-bottom-dock">
        <button
          className={`gusu-dock-btn ${exploded ? "active" : ""}`}
          onClick={() => {
            const next = !exploded;
            setExploded(next);
            if (next) {
              camRef.current.targetRotX = 11;
              camRef.current.targetRotY = -28;
              camRef.current.targetScale = 0.88;
              showToast("已展开 5 层 3D 立体纸雕透视视角");
            } else {
              camRef.current.targetRotX = 4;
              camRef.current.targetRotY = -6;
              camRef.current.targetScale = 1;
            }
          }}
        >
          🧊 3D 立体拆层视角
        </button>
        <button
          className="gusu-dock-btn"
          onClick={() => {
            launchKongmingLanterns(5);
            audioRef.current?.playLanternChime(2);
            showToast("祈愿孔明灯已从姑苏楼阁背后升空");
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
        <button
          className={`gusu-dock-btn ${snowOn ? "active" : ""}`}
          onClick={() => setSnowOn((v) => !v)}
        >
          ❄️ 瑞雪飘落
        </button>
        <div className="gusu-dock-divider" />
        <div className="gusu-mood-control">
          <span>暮色</span>
          <input
            type="range"
            min={0}
            max={100}
            value={mood}
            onChange={(e) => setMood(Number(e.target.value))}
          />
          <span>深夜</span>
        </div>
        <div className="gusu-dock-divider" />
        <button
          className={`gusu-dock-btn ${storyOpen ? "active" : ""}`}
          onClick={() => {
            const opening = !storyOpen;
            setStoryOpen(opening);
            if (opening) goStory(storyIdx);
          }}
        >
          📖 立体绘本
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
              <h2>Nano Banana 3 · 原生 RGBA 拆层透视对照</h2>
              <button className="gusu-icon-close" onClick={() => setInspectorOpen(false)}>
                ✕
              </button>
            </div>
            <div className="gusu-inspector-grid">
              {INSPECTOR_ITEMS.map((item) => (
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
