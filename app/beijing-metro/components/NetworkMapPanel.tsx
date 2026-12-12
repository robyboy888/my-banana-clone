import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Maximize2, Map as MapIcon, Search, TrainFront } from 'lucide-react';
import type { BeijingSubwayDataset, MetroLine, MetroStation, SimTrain } from '../types/metro';

interface NetworkMapPanelProps {
  dataset: BeijingSubwayDataset;
  trains: SimTrain[];
  selectedLineId: string | null;
  focusedTrainId: string | null;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  onSelectLine: (lineId: string | null) => void;
  onBoardTrain: (trainId: string, mode: 'passenger' | 'cab' | 'chase') => void;
  onJumpToStation: (lineId: string, station: MetroStation) => void;
}

const ORIGIN_LAT = 39.908722;
const ORIGIN_LNG = 116.397499;
const METERS_PER_DEG_LAT = 111030;
const METERS_PER_DEG_LNG = 85390;

function localMetersToLatLng(wx: number, wz: number): [number, number] {
  const lat = ORIGIN_LAT - wz / METERS_PER_DEG_LAT;
  const lng = ORIGIN_LNG + wx / METERS_PER_DEG_LNG;
  return [lat, lng];
}

function latLngToWorldPx(lat: number, lng: number, zoom: number): [number, number] {
  const n = Math.pow(2, zoom) * 256;
  const x = ((lng + 180) / 360) * n;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * n;
  return [x, y];
}

export const NetworkMapPanel: React.FC<NetworkMapPanelProps> = ({
  dataset,
  trains,
  selectedLineId,
  focusedTrainId,
  fullscreen,
  onToggleFullscreen,
  onSelectLine,
  onBoardTrain,
  onJumpToStation,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tileCacheRef = useRef<Map<string, HTMLImageElement | 'loading' | 'error'>>(new Map());
  const [query, setQuery] = useState('');
  const [centerLatLng, setCenterLatLng] = useState<[number, number]>([ORIGIN_LAT, ORIGIN_LNG]);
  const [zoom, setZoom] = useState(11.4);
  const dragRef = useRef<{ active: boolean; lx: number; ly: number; moved: boolean }>({
    active: false,
    lx: 0,
    ly: 0,
    moved: false,
  });

  const lineMap = useMemo(() => {
    const m = new Map<string, MetroLine>();
    for (const l of dataset.lines) m.set(l.id, l);
    return m;
  }, [dataset]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{ line: MetroLine; station: MetroStation }> = [];
    for (const l of dataset.lines) {
      for (const s of l.stations) {
        if (s.name.toLowerCase().includes(q) || s.enName.toLowerCase().includes(q)) {
          hits.push({ line: l, station: s });
          if (hits.length >= 16) return hits;
        }
      }
    }
    return hits;
  }, [dataset, query]);

  // Mini-map automatically tracks focused train smoothly
  useEffect(() => {
    if (!fullscreen && focusedTrainId) {
      const t = trains.find((tr) => tr.id === focusedTrainId);
      if (t) {
        setCenterLatLng(localMetersToLatLng(t.worldX, t.worldZ));
      }
    }
  }, [fullscreen, focusedTrainId, trains]);

  useEffect(() => {
    setZoom(fullscreen ? 11.4 : 13.0);
    if (fullscreen) {
      setCenterLatLng([ORIGIN_LAT, ORIGIN_LNG]);
    }
  }, [fullscreen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;

    const getTile = (z: number, tx: number, ty: number): HTMLImageElement | null => {
      const key = `${z}/${tx}/${ty}`;
      const cached = tileCacheRef.current.get(key);
      if (cached && cached !== 'loading' && cached !== 'error') return cached;
      if (!cached) {
        tileCacheRef.current.set(key, 'loading');
        const img = new Image();
        img.src = `https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`;
        img.onload = () => tileCacheRef.current.set(key, img);
        img.onerror = () => tileCacheRef.current.set(key, 'error');
      }
      return null;
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(100, Math.floor(rect.width * dpr));
      const ch = Math.max(100, Math.floor(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = '#090e18';
      ctx.fillRect(0, 0, w, h);

      const tileZ = Math.max(9, Math.min(16, Math.round(zoom)));
      const scaleFactor = Math.pow(2, zoom - tileZ);
      const [centerPxX, centerPxY] = latLngToWorldPx(centerLatLng[0], centerLatLng[1], tileZ);

      const toScreenFromLatLng = (lat: number, lng: number): [number, number] => {
        const [px, py] = latLngToWorldPx(lat, lng, tileZ);
        return [w * 0.5 + (px - centerPxX) * scaleFactor, h * 0.5 + (py - centerPxY) * scaleFactor];
      };

      // 1. Render Dark-Mode OpenStreetMap Basemap Tiles (no API key required!)
      const tileSpan = 256 * scaleFactor;
      const minTx = Math.floor((centerPxX - (w * 0.5) / scaleFactor) / 256);
      const maxTx = Math.floor((centerPxX + (w * 0.5) / scaleFactor) / 256);
      const minTy = Math.floor((centerPxY - (h * 0.5) / scaleFactor) / 256);
      const maxTy = Math.floor((centerPxY + (h * 0.5) / scaleFactor) / 256);
      const maxIdx = Math.pow(2, tileZ);

      ctx.save();
      ctx.filter = 'invert(92%) hue-rotate(180deg) brightness(0.84) contrast(1.15) saturate(0.45)';
      for (let tx = minTx; tx <= maxTx; tx++) {
        for (let ty = minTy; ty <= maxTy; ty++) {
          if (ty < 0 || ty >= maxIdx) continue;
          const wrapX = ((tx % maxIdx) + maxIdx) % maxIdx;
          const img = getTile(tileZ, wrapX, ty);
          const dx = w * 0.5 + (tx * 256 - centerPxX) * scaleFactor;
          const dy = h * 0.5 + (ty * 256 - centerPxY) * scaleFactor;
          if (img) {
            ctx.drawImage(img, dx, dy, tileSpan + 0.6, tileSpan + 0.6);
          }
        }
      }
      ctx.restore();

      const placedLabels: Array<[number, number, number, number]> = [];
      const canPlaceLabel = (lx: number, ly: number, lw: number, lh: number) => {
        for (const [bx, by, bw, bh] of placedLabels) {
          if (lx < bx + bw && lx + lw > bx && ly < by + bh && ly + lh > by) return false;
        }
        placedLabels.push([lx, ly, lw, lh]);
        return true;
      };

      // 2. Render All 27 Beijing Subway Lines
      for (const line of dataset.lines) {
        const dimmed = selectedLineId !== null && selectedLineId !== line.id;
        ctx.strokeStyle = line.color;
        ctx.globalAlpha = dimmed ? 0.18 : 0.92;
        ctx.lineWidth = dimmed ? 1.5 : fullscreen ? 3.2 : 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        line.stations.forEach((st, idx) => {
          const [sx, sy] = toScreenFromLatLng(st.lat, st.lng);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        if (line.isLoop && line.stations.length > 2) ctx.closePath();
        ctx.stroke();

        if (!dimmed) {
          for (const st of line.stations) {
            const [sx, sy] = toScreenFromLatLng(st.lat, st.lng);
            if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
            const isXfer = st.transfers.length > 1;
            ctx.fillStyle = st.isOpen ? '#f8fafc' : '#64748b';
            ctx.beginPath();
            ctx.arc(sx, sy, isXfer ? 3.5 : 2.2, 0, Math.PI * 2);
            ctx.fill();
            if (isXfer) {
              ctx.strokeStyle = '#090e18';
              ctx.lineWidth = 1.2;
              ctx.stroke();
            }

            if ((zoom >= 12.6 && (isXfer || zoom >= 13.5)) || (selectedLineId === line.id && zoom >= 11.8)) {
              const labelW = st.name.length * 14 + 18;
              if (canPlaceLabel(sx + 4, sy - 11, labelW, 18)) {
                ctx.fillStyle = '#f1f5f9';
                ctx.font = '600 11px "Microsoft YaHei", sans-serif';
                ctx.fillText(st.name, sx + 6, sy + 3);
              }
            }
          }
        }
      }
      ctx.globalAlpha = 1;

      // 3. Render Live Moving Trains
      for (const t of trains) {
        if (selectedLineId !== null && t.lineId !== selectedLineId) continue;
        const [lat, lng] = localMetersToLatLng(t.worldX, t.worldZ);
        const [sx, sy] = toScreenFromLatLng(lat, lng);
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const isFocused = t.id === focusedTrainId;
        const line = lineMap.get(t.lineId);

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-t.yawRad + Math.PI);

        if (isFocused) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isFocused ? '#ffffff' : line?.color ?? '#38bdf8';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4.2, 5);
        ctx.lineTo(-4.2, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [dataset, trains, selectedLineId, focusedTrainId, centerLatLng, zoom, fullscreen, lineMap]);

  const handleCanvasClick = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    const tileZ = Math.max(9, Math.min(16, Math.round(zoom)));
    const scaleFactor = Math.pow(2, zoom - tileZ);
    const [centerPxX, centerPxY] = latLngToWorldPx(centerLatLng[0], centerLatLng[1], tileZ);
    const toScreen = (lat: number, lng: number): [number, number] => {
      const [px, py] = latLngToWorldPx(lat, lng, tileZ);
      return [rect.width * 0.5 + (px - centerPxX) * scaleFactor, rect.height * 0.5 + (py - centerPxY) * scaleFactor];
    };

    let bestTrain: SimTrain | null = null;
    let bestTDist = 15;
    for (const t of trains) {
      if (selectedLineId && t.lineId !== selectedLineId) continue;
      const [lat, lng] = localMetersToLatLng(t.worldX, t.worldZ);
      const [sx, sy] = toScreen(lat, lng);
      const d = Math.hypot(mx - sx, my - sy);
      if (d < bestTDist) {
        bestTDist = d;
        bestTrain = t;
      }
    }
    if (bestTrain) {
      onBoardTrain(bestTrain.id, 'chase');
      return;
    }

    let bestSt: { lineId: string; station: MetroStation } | null = null;
    let bestSDist = 13;
    for (const l of dataset.lines) {
      if (selectedLineId && l.id !== selectedLineId) continue;
      for (const s of l.stations) {
        const [sx, sy] = toScreen(s.lat, s.lng);
        const d = Math.hypot(mx - sx, my - sy);
        if (d < bestSDist) {
          bestSDist = d;
          bestSt = { lineId: l.id, station: s };
        }
      }
    }
    if (bestSt) {
      onJumpToStation(bestSt.lineId, bestSt.station);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fullscreen) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(9.8, Math.min(15.8, z + (e.deltaY > 0 ? -0.35 : 0.35))));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [fullscreen]);

  if (!fullscreen) {
    // Sleek Bottom-Right Floating Mini-Map matching the reference layout!
    return (
      <div
        className="glass-panel"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 14,
          width: 256,
          height: 158,
          borderRadius: 16,
          overflow: 'hidden',
          zIndex: 35,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block', cursor: 'pointer' }}
          onClick={onToggleFullscreen}
          title="点击打开全网交互地图 [M]"
        />
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 8,
            right: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none',
          }}
        >
          <button
            className="hud-btn"
            style={{ pointerEvents: 'auto', padding: '4px 10px', fontSize: 11, background: 'rgba(9,14,26,0.85)' }}
            onClick={onToggleFullscreen}
          >
            <MapIcon size={12} />
            全网地图 <span style={{ opacity: 0.6 }}>M</span>
          </button>
          <span style={{ fontSize: 9, color: 'rgba(203,213,225,0.6)' }}>© OpenStreetMap</span>
        </div>
        <button
          onClick={onToggleFullscreen}
          className="hud-btn"
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            padding: 5,
            background: 'rgba(9,14,26,0.75)',
          }}
          title="展开地图"
        >
          <Maximize2 size={11} />
        </button>
      </div>
    );
  }

  // Fullscreen Interactive Beijing Metro Network Map Overlay
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 32,
        background: '#090e18',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block', cursor: 'grab' }}
        onPointerDown={(e) => {
          dragRef.current = { active: true, lx: e.clientX, ly: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.lx;
          const dy = e.clientY - dragRef.current.ly;
          if (Math.abs(dx) + Math.abs(dy) > 2) dragRef.current.moved = true;
          dragRef.current.lx = e.clientX;
          dragRef.current.ly = e.clientY;
          const degPerPx = 360 / (256 * Math.pow(2, zoom));
          setCenterLatLng(([lat, lng]) => [
            Math.max(39.4, Math.min(40.4, lat + dy * degPerPx * 0.78)),
            Math.max(115.7, Math.min(117.1, lng - dx * degPerPx)),
          ]);
        }}
        onPointerUp={(e) => {
          const wasMoved = dragRef.current.moved;
          dragRef.current.active = false;
          if (!wasMoved) handleCanvasClick(e.clientX, e.clientY);
        }}
      />

      {/* Top Search & 27-Line Filter Bar inside Fullscreen Map */}
      <div
        className="glass-panel"
        style={{
          position: 'fixed',
          top: 68,
          left: 16,
          right: 16,
          maxWidth: 960,
          margin: '0 auto',
          borderRadius: 14,
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          zIndex: 45,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 11, top: 10 }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索北京地铁车站跳转站台视角（如：四惠东、天安门东、国贸、西直门）..."
              style={{
                width: '100%',
                padding: '7px 12px 7px 32px',
                borderRadius: 9,
                background: 'rgba(15,23,42,0.9)',
                border: '1px solid rgba(148,163,184,0.22)',
                color: '#f8fafc',
                fontSize: 12,
                outline: 'none',
              }}
            />
            {searchResults.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: 38,
                  left: 0,
                  right: 0,
                  maxHeight: 240,
                  overflowY: 'auto',
                  background: '#0b1220',
                  border: '1px solid rgba(56,189,248,0.4)',
                  borderRadius: 10,
                  zIndex: 60,
                }}
              >
                {searchResults.map(({ line, station }) => (
                  <button
                    key={`${line.id}_${station.id}`}
                    onClick={() => {
                      onJumpToStation(line.id, station);
                      setQuery('');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(148,163,184,0.1)',
                      color: '#e2e8f0',
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    <span>
                      <strong>{station.name}</strong> <span style={{ color: '#94a3b8', fontSize: 11 }}>{station.enName}</span>
                    </span>
                    <span style={{ background: line.color, color: '#fff', padding: '2px 7px', borderRadius: 6, fontSize: 10, fontWeight: 700 }}>
                      {line.shortName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="hud-btn"
            onClick={() => {
              setCenterLatLng([ORIGIN_LAT, ORIGIN_LNG]);
              setZoom(11.4);
            }}
          >
            <Crosshair size={13} />
            居中天安门
          </button>
          <button className="hud-btn active" onClick={onToggleFullscreen}>
            <TrainFront size={13} />
            返回 3D 实景
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, paddingBottom: 2 }}>
          <button
            onClick={() => onSelectLine(null)}
            className={`hud-btn ${selectedLineId === null ? 'active' : ''}`}
            style={{ padding: '3px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
          >
            全部 27 条线路
          </button>
          {dataset.lines.map((l) => (
            <button
              key={l.id}
              onClick={() => onSelectLine(selectedLineId === l.id ? null : l.id)}
              style={{
                padding: '3px 8px',
                fontSize: 11,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                borderRadius: 7,
                cursor: 'pointer',
                background: selectedLineId === l.id ? l.color : 'rgba(15,23,42,0.8)',
                color: '#fff',
                border: `1px solid ${l.color}`,
              }}
            >
              {l.shortName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
