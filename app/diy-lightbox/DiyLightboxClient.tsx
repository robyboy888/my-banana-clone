/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import "./diy.css";

type CraftMaterial = "cardstock" | "basswood" | "acrylic";

interface LedPreset {
  id: string;
  label: string;
  color: string;
  glow: string;
}

const LED_PRESETS: LedPreset[] = [
  { id: "warm", label: "2700K 暖阳", color: "#ffbe63", glow: "rgba(255, 190, 99, 0.44)" },
  { id: "peach", label: "童话粉橘", color: "#ff91b3", glow: "rgba(255, 145, 179, 0.4)" },
  { id: "mint", label: "森系萤火", color: "#5be3b2", glow: "rgba(91, 227, 178, 0.36)" },
  { id: "aurora", label: "星空极光", color: "#66d2ff", glow: "rgba(102, 210, 255, 0.4)" },
];

const LAYERS = [
  {
    id: "z0",
    slot: 1,
    src: "/diy-lightbox/layer5_sky_moon.jpg",
    alt: "第1槽 · 星月导光背板",
    tag: "第1槽 Z0 · 星月导光扩散背板",
    cutNote: "全封闭底板（压接LED灯带）",
    zBase: -130,
    zExp: -240,
    isBack: true,
    isOpaqueBack: true,
  },
  {
    id: "z1",
    slot: 2,
    src: "/diy-lightbox/layer4_forest.png",
    alt: "第2槽 · 松林山丘剪影插片",
    tag: "第2槽 Z1 · 松林山丘剪影插片",
    cutNote: "通底连筋 · 适合 200g 卡纸 / 3mm 椴木",
    zBase: -65,
    zExp: -120,
    isBack: false,
    isOpaqueBack: false,
  },
  {
    id: "z2",
    slot: 3,
    src: "/diy-lightbox/layer3_treehouse.png",
    alt: "第3槽 · 橡树树屋与腕龙插片",
    tag: "第3槽 Z2 · 橡树树屋、猫头鹰与腕龙",
    cutNote: "一体连通主景 · 悬梯含连桥",
    zBase: -5,
    zExp: 0,
    isBack: false,
    isOpaqueBack: false,
  },
  {
    id: "z3",
    slot: 4,
    src: "/diy-lightbox/layer2_dinos.png",
    alt: "第4槽 · 三角龙剑龙与蘑菇插片",
    tag: "第4槽 Z3 · 三角龙、剑龙与夜光蘑菇",
    cutNote: "通底草坡连筋 · 小学生安全剪裁",
    zBase: 50,
    zExp: 120,
    isBack: false,
    isOpaqueBack: false,
  },
  {
    id: "z4",
    slot: 5,
    src: "/diy-lightbox/layer1_frame.png",
    alt: "第5槽 · 指接榫卯前框与藤蔓",
    tag: "第5槽 Z4 · 3mm 椴木指接榫卯前框",
    cutNote: "含卡齿榫头与藤蔓垂星镂空",
    zBase: 105,
    zExp: 240,
    isBack: false,
    isOpaqueBack: false,
  },
];

class ToyAudioEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private readonly marimba = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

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

  playMarimbaNote(freq: number, dur = 0.55, peak = 0.14, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  playWoodSlotClick(slotIdx: number) {
    const base = this.marimba[slotIdx % this.marimba.length];
    this.playMarimbaNote(base, 0.35, 0.15, 0);
    this.playMarimbaNote(base * 2, 0.2, 0.06, 0.04);
  }

  playDinoChirp(deep = false) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const f0 = deep ? 185 : 340;
    const f1 = deep ? 290 : 540;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + 0.12);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.85, t + 0.32);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.36);
  }

  playOwlHoot() {
    this.playMarimbaNote(493.88, 0.32, 0.11, 0);
    this.playMarimbaNote(440.0, 0.55, 0.12, 0.24);
  }

  playStarSparkle() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playMarimbaNote(f, 0.65, 0.1, i * 0.085);
    });
  }
}

/**
 * Trace boundary polylines from an image's alpha mask using cell-edge marching
 * and chain contiguous segments into compact SVG <path> strings.
 */
async function traceLayerToSvgPaths(
  src: string,
  sampleW = 240,
  sampleH = 153
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });

  const c = document.createElement("canvas");
  c.width = sampleW;
  c.height = sampleH;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const solid = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= sampleW || y >= sampleH) return false;
    return data[(y * sampleW + x) * 4 + 3] > 60;
  };

  type Pt = [number, number];
  const segs: [Pt, Pt][] = [];

  for (let y = 0; y < sampleH - 1; y += 1) {
    for (let x = 0; x < sampleW - 1; x += 1) {
      const a = solid(x, y) ? 8 : 0;
      const b = solid(x + 1, y) ? 4 : 0;
      const d = solid(x + 1, y + 1) ? 2 : 0;
      const g = solid(x, y + 1) ? 1 : 0;
      const code = a | b | d | g;
      if (code === 0 || code === 15) continue;

      const top: Pt = [x + 0.5, y];
      const right: Pt = [x + 1, y + 0.5];
      const bottom: Pt = [x + 0.5, y + 1];
      const left: Pt = [x, y + 0.5];

      switch (code) {
        case 1:
        case 14:
          segs.push([left, bottom]);
          break;
        case 2:
        case 13:
          segs.push([bottom, right]);
          break;
        case 3:
        case 12:
          segs.push([left, right]);
          break;
        case 4:
        case 11:
          segs.push([top, right]);
          break;
        case 5:
          segs.push([left, top], [bottom, right]);
          break;
        case 6:
        case 9:
          segs.push([top, bottom]);
          break;
        case 7:
        case 8:
          segs.push([left, top]);
          break;
        case 10:
          segs.push([top, right], [left, bottom]);
          break;
        default:
          break;
      }
    }
  }

  // Chain contiguous edges to reduce SVG file size cleanly
  const keyOf = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const adj = new Map<string, number[]>();
  segs.forEach(([p1, p2], idx) => {
    const k1 = keyOf(p1);
    const k2 = keyOf(p2);
    if (!adj.has(k1)) adj.set(k1, []);
    if (!adj.has(k2)) adj.set(k2, []);
    adj.get(k1)?.push(idx);
    adj.get(k2)?.push(idx);
  });

  const used = new Uint8Array(segs.length);
  const paths: string[] = [];

  for (let i = 0; i < segs.length; i += 1) {
    if (used[i]) continue;
    used[i] = 1;
    const pts: Pt[] = [segs[i][0], segs[i][1]];
    let cur = segs[i][1];

    while (true) {
      const candidates = adj.get(keyOf(cur)) || [];
      let found = -1;
      for (const ci of candidates) {
        if (!used[ci]) {
          found = ci;
          break;
        }
      }
      if (found === -1) break;
      used[found] = 1;
      const [s0, s1] = segs[found];
      const nextPt = keyOf(s0) === keyOf(cur) ? s1 : s0;
      pts.push(nextPt);
      cur = nextPt;
    }

    if (pts.length >= 4) {
      const cmd = pts
        .map((p, idx) => `${idx === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
        .join("");
      paths.push(cmd);
    }
  }

  return paths.join(" ");
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export default function DiyLightboxClient({
  initialMaker,
  initialTitle,
}: {
  initialMaker?: string;
  initialTitle?: string;
}) {
  const worldRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<ToyAudioEngine | null>(null);

  const camRef = useRef({
    rotX: 4,
    rotY: -8,
    targetRotX: 4,
    targetRotY: -8,
    scale: 1,
    targetScale: 1,
    hoverX: 0,
    hoverY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const [material, setMaterial] = useState<CraftMaterial>("basswood");
  const [ledPreset, setLedPreset] = useState<LedPreset>(LED_PRESETS[0]);
  const [brightness, setBrightness] = useState(86);
  const [exploded, setExploded] = useState(false);
  const [assembleStep, setAssembleStep] = useState(5);
  const [autoAssembling, setAutoAssembling] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [cadOpen, setCadOpen] = useState(false);
  const [cadThicknessMm, setCadThicknessMm] = useState<2 | 3>(3);
  const [svgBlueprint, setSvgBlueprint] = useState<string>("");
  const [cadBusy, setCadBusy] = useState(false);

  const [makerName, setMakerName] = useState(initialMaker || "三年二班 · 乐乐");
  const [boxTitle, setBoxTitle] = useState(initialTitle || "奇幻森屿恐龙夜灯");
  const [showNameplate, setShowNameplate] = useState(true);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    audioRef.current = new ToyAudioEngine();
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
        const isRotated = Math.abs(c.rotY) > 9 || Math.abs(c.rotX) > 9;
        world.classList.toggle("is-rotated", isRotated);
        world.style.transform = `scale(${c.scale.toFixed(4)}) rotateX(${c.rotX.toFixed(2)}deg) rotateY(${c.rotY.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Ambient firefly canvas loop inside shadowbox
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const w = 1128;
    const h = 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const flies: Firefly[] = Array.from({ length: 34 }, () => ({
      x: 80 + Math.random() * (w - 160),
      y: 80 + Math.random() * (h - 160),
      r: 1.5 + Math.random() * 2.4,
      vx: -0.3 + Math.random() * 0.6,
      vy: -0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      flies.forEach((f) => {
        f.phase += 0.035;
        f.x += f.vx + Math.sin(f.phase) * 0.35;
        f.y += f.vy + Math.cos(f.phase * 0.8) * 0.25;
        if (f.x < 60) f.x = w - 60;
        if (f.x > w - 60) f.x = 60;
        if (f.y < 60) f.y = h - 60;
        if (f.y > h - 60) f.y = 60;
        const glow = 0.35 + 0.65 * Math.abs(Math.sin(f.phase * 1.4));
        ctx.fillStyle = ledPreset.color;
        ctx.globalAlpha = glow * (brightness / 100);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [brightness, ledPreset.color]);

  // Auto slot-in assembly animation
  useEffect(() => {
    if (!autoAssembling) return;
    const timer = window.setInterval(() => {
      setAssembleStep((prev) => {
        if (prev >= 5) {
          setAutoAssembling(false);
          audioRef.current?.playStarSparkle();
          showToast("🎉 5 层木/纸插片已全部卡槽拼装完成！");
          return 5;
        }
        const next = prev + 1;
        audioRef.current?.playWoodSlotClick(next);
        return next;
      });
    }, 950);
    return () => window.clearInterval(timer);
  }, [autoAssembling, showToast]);

  const buildLaserSvg = useCallback(
    async (thickness: 2 | 3) => {
      setCadBusy(true);
      try {
        const cutoutTargets = [
          { idx: 4, label: "No.4 Front Frame & Vines (Z4)", src: "/diy-lightbox/layer1_frame.png", ox: 10, oy: 10 },
          { idx: 3, label: "No.3 Dinos & Mushrooms (Z3)", src: "/diy-lightbox/layer2_dinos.png", ox: 265, oy: 10 },
          { idx: 2, label: "No.2 Treehouse & Brachiosaurus (Z2)", src: "/diy-lightbox/layer3_treehouse.png", ox: 10, oy: 185 },
          { idx: 1, label: "No.1 Pine Forest Hills (Z1)", src: "/diy-lightbox/layer4_forest.png", ox: 265, oy: 185 },
        ];
        const traced = await Promise.all(
          cutoutTargets.map(async (item) => ({
            ...item,
            d: await traceLayerToSvgPaths(item.src, 240, 153),
          }))
        );

        const kerf = (thickness + 0.1).toFixed(1);
        const slotYOffsets = [8, 17, 26, 35, 44];
        const slotRects = slotYOffsets
          .map(
            (sy, sIdx) =>
              `<rect x="18" y="${368 + sy}" width="210" height="${kerf}" fill="none" stroke="#ff0000" stroke-width="0.6" />` +
              `<text x="233" y="${371.5 + sy}" font-size="6" fill="#2563eb">Slot Z${sIdx} (${kerf}mm)</text>`
          )
          .join("\n");

        const panelsSvg = traced
          .map(
            (p) => `
  <g transform="translate(${p.ox}, ${p.oy})">
    <rect x="0" y="0" width="240" height="153" rx="3" fill="none" stroke="#2563eb" stroke-width="0.6" stroke-dasharray="3,2" />
    <path d="${p.d}" fill="none" stroke="#e11d48" stroke-width="0.75" stroke-linejoin="round" />
    <text x="6" y="12" font-size="7.5" font-family="sans-serif" fill="#2563eb">${p.label}</text>
  </g>`
          )
          .join("\n");

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 445" width="520mm" height="445mm">
  <title>${boxTitle} - 激光切割工程图纸 (${thickness}mm 板材)</title>
  <rect width="520" height="445" fill="#ffffff" />
  <text x="10" y="7" font-size="7" font-family="sans-serif" fill="#111827">LASER CUT BLUEPRINT · 红色实线=激光切割路径 / 蓝色虚线=外框定位与木盒槽位 · 适配板厚 ${thickness}mm (开槽=${kerf}mm) · 署名: ${makerName}</text>
  ${panelsSvg}
  <g transform="translate(0,0)">
    <rect x="10" y="362" width="265" height="72" rx="3" fill="none" stroke="#e11d48" stroke-width="0.8" />
    <text x="16" y="372" font-size="7" fill="#111827">Slotted Wood Baseplate (5 Grooves × ${kerf}mm + Back LED Channel)</text>
    ${slotRects}
  </g>
  <g transform="translate(290, 362)">
    <rect x="0" y="0" width="215" height="72" rx="3" fill="none" stroke="#e11d48" stroke-width="0.8" />
    <rect x="14" y="16" width="187" height="40" rx="2" fill="none" stroke="#2563eb" stroke-width="0.6" stroke-dasharray="2,2" />
    <text x="14" y="12" font-size="7" fill="#111827">No.0 Back Diffuser Acrylic/Vellum (Z0) · Engraving: ${makerName} · ${boxTitle}</text>
  </g>
</svg>`;
        setSvgBlueprint(svg);
      } finally {
        setCadBusy(false);
      }
    },
    [boxTitle, makerName]
  );

  const handleOpenCadModal = async () => {
    setCadOpen(true);
    await buildLaserSvg(cadThicknessMm);
  };

  const handleDownloadSvg = () => {
    if (!svgBlueprint) return;
    const blob = new Blob([svgBlueprint], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dino-treehouse-laser-${cadThicknessMm}mm.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出真实轮廓激光切割图纸（适配 ${cadThicknessMm}mm 板材）！`);
  };

  const handleExportKidsA4 = async () => {
    showToast("正在排版小学生 A4 手工剪纸底稿…");
    const canvas = document.createElement("canvas");
    canvas.width = 1654;
    canvas.height = 2339;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 46px PingFang SC, Microsoft YaHei, sans-serif";
    ctx.fillText(`✂️ 《${boxTitle}》小学生纸雕光影灯 · A4 手工底稿`, 78, 98);
    ctx.fillStyle = "#64748b";
    ctx.font = "24px PingFang SC, Microsoft YaHei, sans-serif";
    ctx.fillText(
      `小创客：${makerName}   ｜   材料准备：5张 200g 白卡纸/牛皮纸 + 安全剪刀 + 3mm 泡沫双面胶 + 暖黄小灯串`,
      78,
      148
    );

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(78, 175);
    ctx.lineTo(1576, 175);
    ctx.stroke();

    const slots = [
      { title: "⑤ 前框板（最高层，含镂空藤蔓与榫卯齿）", src: "/diy-lightbox/layer1_frame.png" },
      { title: "④ 近景板（小三角龙 + 剑龙 + 发光蘑菇）", src: "/diy-lightbox/layer2_dinos.png" },
      { title: "③ 主景板（橡树树屋 + 猫头鹰 + 长颈腕龙）", src: "/diy-lightbox/layer3_treehouse.png" },
      { title: "② 中远景（松林 + 绵延山丘，贴泡沫胶垫高）", src: "/diy-lightbox/layer4_forest.png" },
      { title: "① 底板参考（水彩/彩笔自绘星空月亮背景）", src: "/diy-lightbox/layer5_sky_moon.jpg" },
      { title: "★ 完成效果图对照（由 ①→⑤ 逐层叠加粘合）", src: "/diy-lightbox/master.jpg" },
    ];

    const loadImg = (s: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = rej;
        im.src = s;
      });

    try {
      const imgs = await Promise.all(slots.map((s) => loadImg(s.src)));
      const cols = 2;
      const cellW = 700;
      const cellH = 446;
      const gapX = 96;
      const gapY = 165;
      const startX = 78;
      const startY = 230;

      imgs.forEach((im, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = startX + col * (cellW + gapX);
        const y = startY + row * (cellH + gapY);

        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 24px PingFang SC, Microsoft YaHei, sans-serif";
        ctx.fillText(slots[i].title, x, y - 16);

        ctx.save();
        ctx.strokeStyle = "#334155";
        ctx.setLineDash([10, 6]);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x, y, cellW, cellH);
        ctx.restore();

        ctx.drawImage(im, x + 8, y + 8, cellW - 16, cellH - 16);
      });

      ctx.fillStyle = "#475569";
      ctx.font = "22px PingFang SC, Microsoft YaHei, sans-serif";
      ctx.fillText(
        "小贴士：沿外侧虚线剪下后，按 ①→⑤ 顺序在四周背面粘贴 3mm 泡沫胶垫高，放入纸盒内打亮 LED 小灯串即可！",
        78,
        2270
      );

      const a = document.createElement("a");
      a.download = "dino-treehouse-kids-a4-craft-sheet.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
      showToast("已导出 A4 小学生手工剪纸作业模板！");
    } catch {
      showToast("模板生成失败，请重试");
    }
  };

  return (
    <div className="diy-shell" data-material={material}>
      <header className="diy-top-hud">
        <div className="diy-brand-group">
          <Link href="/" className="diy-back-link" aria-label="返回 Banana Clone 首页">
            <ArrowLeft size={16} />
          </Link>
          <div className="diy-craft-badge">🪵</div>
          <div className="diy-title-block">
            <h1>《奇幻森屿 · 恐龙树屋》激光木雕 &amp; 纸雕光影灯原型台</h1>
            <div className="diy-subtitle">实体文创 / 小学生 DIY 拼装玩具 · 支持 3mm 椴木 SVG 刀路与 A4 模板导出</div>
          </div>
          <span className="diy-tech-pill">连筋防散片构图 · NB3 5层 RGBA</span>
          <Link href="/tulou-3d" className="diy-series-link">
            福建土楼 3D
          </Link>
          <Link href="/xuankong-3d" className="diy-series-link">
            悬空寺 3D
          </Link>
          <Link href="/yingxian-3d" className="diy-series-link">
            应县木塔 3D
          </Link>
          <Link href="/dunhuang-3d" className="diy-series-link">
            敦煌飞天 3D
          </Link>
        </div>

        <div className="diy-hud-actions">
          <button className="diy-chip primary-cad" onClick={handleOpenCadModal}>
            <span>✂️</span>
            <span>激光切割 SVG 刀路</span>
          </button>
          <button className="diy-chip" onClick={handleExportKidsA4}>
            <span>🖨️</span>
            <span>A4 手工底稿</span>
          </button>
          <button
            className={`diy-chip ${soundOn ? "active" : ""}`}
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              if (audioRef.current) audioRef.current.enabled = next;
            }}
          >
            <span>🎵</span>
            <span>{soundOn ? "木琴音效开" : "静音"}</span>
          </button>
          <button className="diy-chip" onClick={() => setInspectorOpen(true)}>
            <span>🗂️</span>
            <span>拆层底片 (6图)</span>
          </button>
        </div>
      </header>

      {/* Assembly Stepper Bar */}
      <div className="diy-assembly-bar">
        <span>🧩 分步插槽拼装：</span>
        <div className="diy-assembly-steps">
          {LAYERS.map((l) => (
            <button
              key={l.id}
              className={`diy-step-pill ${assembleStep >= l.slot ? "done" : ""}`}
              onClick={() => {
                setAutoAssembling(false);
                setAssembleStep(l.slot);
                audioRef.current?.playWoodSlotClick(l.slot);
                showToast(`已演示插入 ${l.tag}`);
              }}
            >
              {l.slot}. {l.id.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          className="diy-step-pill done"
          onClick={() => {
            if (autoAssembling) {
              setAutoAssembling(false);
            } else {
              setAssembleStep(0);
              setExploded(true);
              camRef.current.targetRotX = 11;
              camRef.current.targetRotY = -26;
              setAutoAssembling(true);
            }
          }}
        >
          {autoAssembling ? "⏸ 暂停拼装" : "▶ 演示拼装过程"}
        </button>
      </div>

      {/* 3D Diorama Stage */}
      <main
        className={`diy-stage-viewport ${drawerOpen ? "drawer-open" : ""}`}
        onPointerDown={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest("button, input, a, .diy-workbench-drawer")) return;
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
            c.targetRotX = Math.max(-52, Math.min(52, c.targetRotX - dy * 0.28));
          } else {
            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
            const ny = (e.clientY / window.innerHeight - 0.5) * 2;
            c.hoverX = nx * 5.2;
            c.hoverY = -ny * 3.5;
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
            Math.min(1.5, camRef.current.targetScale - e.deltaY * 0.0008)
          );
        }}
      >
        <div
          className="diy-led-halo"
          style={{
            background: `radial-gradient(circle at 50% 62%, ${ledPreset.glow}, transparent 72%)`,
            opacity: Math.max(0.18, brightness / 100),
          }}
        />

        <div ref={worldRef} className={`diy-diorama-world ${exploded ? "is-exploded" : ""}`}>
          <div className="diy-box-chassis">
            <div
              className="diy-box-backplate"
              style={{
                transform: `translateZ(${exploded ? -275 : -155}px)`,
                boxShadow: `0 38px 90px rgba(0,0,0,0.85), inset 0 0 60px ${ledPreset.glow}`,
              }}
            />
            <div className="diy-box-wall diy-wall-left" />
            <div className="diy-box-wall diy-wall-right" />
            <div className="diy-box-wall diy-wall-top" />
            <div className="diy-box-wall diy-wall-bottom" />
          </div>

          {LAYERS.map((layer) => {
            const slotted = assembleStep >= layer.slot;
            const zDist = exploded ? layer.zExp : layer.zBase;
            const liftY = slotted ? 0 : -220;
            return (
              <div
                key={layer.id}
                className={`diy-depth-layer ${layer.isBack ? "is-back" : ""} ${slotted ? "" : "unslotted"}`}
                style={{
                  transform: `translateY(${liftY}px) translateZ(${zDist}px)`,
                  filter: layer.isBack
                    ? `brightness(${(0.45 + (brightness / 100) * 0.72).toFixed(2)})`
                    : undefined,
                }}
              >
                <img className="diy-layer-art" src={layer.src} alt={layer.alt} />
                <div className="diy-layer-tag">{layer.tag}</div>
              </div>
            );
          })}

          <canvas
            ref={fxCanvasRef}
            className="diy-particle-canvas"
            style={{ transform: `translateZ(${exploded ? 60 : 25}px)` }}
          />

          {/* Interactive Kids Toy Hotspots */}
          <div
            className="diy-hotspot-layer"
            style={{ transform: `translateZ(${exploded ? 252 : 118}px)` }}
          >
            {[
              {
                left: "36%",
                top: "71%",
                tip: "小三角龙 · 听叫声",
                onClick: () => {
                  audioRef.current?.playDinoChirp(false);
                  showToast("小三角龙挥了挥头冠：欢迎来到恐龙树屋！");
                },
              },
              {
                left: "80%",
                top: "70%",
                tip: "背甲剑龙 · 摇尾巴",
                onClick: () => {
                  audioRef.current?.playDinoChirp(true);
                  showToast("剑龙点点头：今晚的蘑菇夜灯真暖和！");
                },
              },
              {
                left: "70.5%",
                top: "78%",
                tip: "发光蘑菇 · 切换夜灯色温",
                onClick: () => {
                  const curIdx = LED_PRESETS.findIndex((p) => p.id === ledPreset.id);
                  const next = LED_PRESETS[(curIdx + 1) % LED_PRESETS.length];
                  setLedPreset(next);
                  audioRef.current?.playStarSparkle();
                  showToast(`小蘑菇把 LED 灯带调成了「${next.label}」`);
                },
              },
              {
                left: "41.5%",
                top: "61%",
                tip: "长颈腕龙 · 敲响木琴",
                onClick: () => {
                  audioRef.current?.playStarSparkle();
                  showToast("长颈腕龙正够向高高的橡树叶！");
                },
              },
              {
                left: "50.5%",
                top: "45%",
                tip: "守夜猫头鹰 · 咕咕叫",
                onClick: () => {
                  audioRef.current?.playOwlHoot();
                  showToast("树屋猫头鹰：「咕咕——该亮起睡前小夜灯啦」");
                },
              },
              {
                left: "29.5%",
                top: "34%",
                tip: "带环小土星 · 点亮星辰",
                onClick: () => {
                  audioRef.current?.playStarSparkle();
                  showToast("流星划过星月导光背板 ✨");
                },
              },
            ].map((spot) => (
              <button
                key={spot.tip}
                className="diy-hotspot"
                style={{ left: spot.left, top: spot.top }}
                onClick={spot.onClick}
              >
                <span className="diy-hotspot-ring" />
                <span className="diy-hotspot-tip">{spot.tip}</span>
              </button>
            ))}
          </div>

          <aside
            className={`diy-engraved-nameplate ${showNameplate ? "" : "hidden"}`}
            style={{
              transform: `translateX(-50%) translateZ(${exploded ? 255 : 122}px)`,
            }}
          >
            🪵 {makerName} · {boxTitle}
          </aside>
        </div>
      </main>

      {/* Maker Workbench Drawer */}
      {drawerOpen && (
        <aside className="diy-workbench-drawer">
          <div className="diy-drawer-head">
            <h2>🛠️ 实体工艺 &amp; 灯箱参数台</h2>
            <button className="diy-icon-close" onClick={() => setDrawerOpen(false)}>
              ✕
            </button>
          </div>

          <div>
            <span className="diy-section-label">1. 物理材料工艺模拟</span>
            <div className="diy-option-grid">
              {(
                [
                  ["basswood", "🪵 3mm椴木"],
                  ["cardstock", "📜 200g卡纸"],
                  ["acrylic", "💎 磨砂亚克力"],
                ] as [CraftMaterial, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  className={`diy-opt-btn ${material === key ? "active" : ""}`}
                  onClick={() => {
                    setMaterial(key);
                    audioRef.current?.playWoodSlotClick(2);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="diy-section-label">2. 底座 LED 灯带色调 ({ledPreset.label})</span>
            <div className="diy-led-swatches">
              {LED_PRESETS.map((p) => (
                <button
                  key={p.id}
                  className={`diy-swatch ${ledPreset.id === p.id ? "active" : ""}`}
                  style={{ background: p.color, boxShadow: `0 0 12px ${p.glow}` }}
                  onClick={() => {
                    setLedPreset(p);
                    audioRef.current?.playStarSparkle();
                  }}
                  aria-label={p.label}
                />
              ))}
            </div>
          </div>

          <div>
            <span className="diy-section-label">3. 夜灯背光亮度 ({brightness}%)</span>
            <input
              type="range"
              min={20}
              max={100}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              style={{ width: "100%", accentColor: ledPreset.color }}
            />
          </div>

          <div className="diy-field">
            <span className="diy-section-label">4. 激光雕刻署名铭牌</span>
            <input
              type="text"
              maxLength={18}
              value={makerName}
              onChange={(e) => setMakerName(e.target.value)}
              placeholder="输入小学生姓名或班级"
            />
          </div>

          <div className="diy-field">
            <input
              type="text"
              maxLength={18}
              value={boxTitle}
              onChange={(e) => setBoxTitle(e.target.value)}
              placeholder="输入光影灯标题"
            />
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showNameplate}
              onChange={(e) => setShowNameplate(e.target.checked)}
            />
            在前框底部展示木雕署名铜牌
          </label>

          <div className="diy-action-stack">
            <button className="diy-btn-primary" onClick={handleOpenCadModal}>
              ✂️ 预览并导出激光切割 SVG 图纸
            </button>
            <button className="diy-btn-secondary" onClick={handleExportKidsA4}>
              🖨️ 生成小学生 A4 手工剪纸模板 (PNG)
            </button>
          </div>
        </aside>
      )}

      {/* Bottom Dock */}
      <nav className="diy-bottom-dock">
        <button
          className={`diy-dock-btn ${exploded ? "active" : ""}`}
          onClick={() => {
            const next = !exploded;
            setExploded(next);
            if (next) {
              camRef.current.targetRotX = 10;
              camRef.current.targetRotY = -28;
              camRef.current.targetScale = 0.88;
              showToast("已拉开 5 层插槽间隙（展示实体卡槽间距）");
            } else {
              camRef.current.targetRotX = 4;
              camRef.current.targetRotY = -8;
              camRef.current.targetScale = 1;
            }
          }}
        >
          🧊 3D 槽位拆解视角
        </button>
        <button
          className="diy-dock-btn"
          onClick={() => {
            camRef.current.targetRotX = 3;
            camRef.current.targetRotY = -4;
            camRef.current.targetScale = 1;
            setExploded(false);
            setAssembleStep(5);
          }}
        >
          ↺ 成品归位
        </button>
        <button
          className={`diy-dock-btn ${drawerOpen ? "active" : ""}`}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          🛠️ 工艺与灯光参数
        </button>
        <button className="diy-dock-btn" onClick={handleOpenCadModal}>
          ✂️ 激光切割 SVG
        </button>
        <button className="diy-dock-btn" onClick={handleExportKidsA4}>
          🖨️ A4 手工底稿
        </button>
      </nav>

      {/* Laser-Cut SVG CAD Blueprint Modal */}
      {cadOpen && (
        <div
          className="diy-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCadOpen(false);
          }}
        >
          <div className="diy-modal-card">
            <div className="diy-modal-head">
              <h2>✂️ 物理制造图纸 · 5 层激光切割 SVG 刀路（含卡槽底座展开）</h2>
              <button className="diy-icon-close" onClick={() => setCadOpen(false)}>
                ✕
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 12.5, color: "#cbd5e1" }}>适配板材厚度（自动计算插槽公差 +0.1mm）：</span>
                <button
                  className={`diy-opt-btn ${cadThicknessMm === 2 ? "active" : ""}`}
                  style={{ padding: "6px 12px" }}
                  onClick={() => {
                    setCadThicknessMm(2);
                    buildLaserSvg(2);
                  }}
                >
                  2mm 厚卡纸/椴木 (开槽 2.1mm)
                </button>
                <button
                  className={`diy-opt-btn ${cadThicknessMm === 3 ? "active" : ""}`}
                  style={{ padding: "6px 12px" }}
                  onClick={() => {
                    setCadThicknessMm(3);
                    buildLaserSvg(3);
                  }}
                >
                  3mm 椴木/亚克力 (开槽 3.1mm)
                </button>
              </div>
              <button className="diy-btn-primary" onClick={handleDownloadSvg} disabled={cadBusy || !svgBlueprint}>
                ⬇ 下载 .SVG 激光切割文件
              </button>
            </div>
            <div className="diy-svg-preview-box">
              {cadBusy ? (
                <div style={{ padding: 48, textAlign: "center", color: "#334155" }}>
                  正在提取 4 层透明插片闭合矢量切割刀路…
                </div>
              ) : (
                <div dangerouslySetInnerHTML={{ __html: svgBlueprint }} />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Layer Inspector Modal */}
      {inspectorOpen && (
        <div
          className="diy-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectorOpen(false);
          }}
        >
          <div className="diy-modal-card">
            <div className="diy-modal-head">
              <h2>Nano Banana 3 · 实体文创光影灯 5 层透明板片透视</h2>
              <button className="diy-icon-close" onClick={() => setInspectorOpen(false)}>
                ✕
              </button>
            </div>
            <div className="diy-inspector-grid">
              <div className="diy-inspector-item">
                <div className="diy-checker-wrap">
                  <img src="/diy-lightbox/master.jpg" alt="整灯成品效果" />
                </div>
                <div className="diy-inspector-meta">
                  <strong>整灯点亮效果原画</strong>
                  <span>NB3 2K 定稿</span>
                </div>
              </div>
              {[...LAYERS].reverse().map((item) => (
                <div key={item.id} className="diy-inspector-item">
                  <div className="diy-checker-wrap">
                    <img src={item.src} alt={item.alt} />
                  </div>
                  <div className="diy-inspector-meta">
                    <strong>{item.tag}</strong>
                    <span>{item.cutNote}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="diy-toast">{toast}</div>}
    </div>
  );
}
