import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Search, TrainFront, X } from 'lucide-react';
import type { BeijingSubwayDataset, MetroLine, MetroStation, SimTrain } from '../types/metro';

interface NetworkMapPanelProps {
  dataset: BeijingSubwayDataset;
  trains: SimTrain[];
  selectedLineId: string | null;
  focusedTrainId: string | null;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectLine: (lineId: string | null) => void;
  onBoardTrain: (trainId: string, mode: 'passenger' | 'cab') => void;
  onJumpToStation: (lineId: string, station: MetroStation) => void;
}

export const NetworkMapPanel: React.FC<NetworkMapPanelProps> = ({
  dataset,
  trains,
  selectedLineId,
  focusedTrainId,
  expanded,
  onToggleExpand,
  onSelectLine,
  onBoardTrain,
  onJumpToStation,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [query, setQuery] = useState('');
  const [pan, setPan] = useState({ x: 0, z: 0 });
  const [scale, setScale] = useState(0.0115); // px per meter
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

  // Center on focused train automatically if mini-radar
  useEffect(() => {
    if (!expanded && focusedTrainId) {
      const t = trains.find((tr) => tr.id === focusedTrainId);
      if (t) {
        setPan({ x: t.worldX, z: t.worldZ });
      }
    }
  }, [expanded, focusedTrainId, trains]);

  // Draw crisp 2D geographic network radar
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;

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

      ctx.fillStyle = '#060a14';
      ctx.fillRect(0, 0, w, h);

      const toScreen = (wx: number, wz: number): [number, number] => [
        w * 0.5 + (wx - pan.x) * scale,
        h * 0.5 + (wz - pan.z) * scale,
      ];

      // Subtle Beijing Ring Roads
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1;
      for (const r of [4300, 7100, 9800, 14800]) {
        const [cx, cy] = toScreen(0, 0);
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * scale, r * 0.92 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw all 27 metro lines
      for (const line of dataset.lines) {
        const dimmed = selectedLineId !== null && selectedLineId !== line.id;
        ctx.strokeStyle = line.color;
        ctx.globalAlpha = dimmed ? 0.16 : 0.88;
        ctx.lineWidth = dimmed ? 1.5 : expanded ? 2.6 : 2.0;
        ctx.beginPath();
        line.stations.forEach((st, idx) => {
          const [sx, sy] = toScreen(st.x, st.z);
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        if (line.isLoop && line.stations.length > 2) ctx.closePath();
        ctx.stroke();

        // Station dots & labels when zoomed in
        if (!dimmed) {
          for (const st of line.stations) {
            const [sx, sy] = toScreen(st.x, st.z);
            if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
            const isXfer = st.transfers.length > 1;
            ctx.fillStyle = st.isOpen ? '#f8fafc' : '#64748b';
            ctx.beginPath();
            ctx.arc(sx, sy, isXfer ? 3.2 : 2.0, 0, Math.PI * 2);
            ctx.fill();
            if (isXfer) {
              ctx.strokeStyle = '#0f172a';
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            if ((scale > 0.024 && (isXfer || scale > 0.045)) || (selectedLineId === line.id && scale > 0.015)) {
              ctx.fillStyle = 'rgba(226, 232, 240, 0.88)';
              ctx.font = '10px "Microsoft YaHei", sans-serif';
              ctx.fillText(st.name, sx + 5, sy + 3);
            }
          }
        }
      }

      ctx.globalAlpha = 1;

      // Draw live moving trains
      for (const t of trains) {
        if (selectedLineId !== null && t.lineId !== selectedLineId) continue;
        const [sx, sy] = toScreen(t.worldX, t.worldZ);
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const isFocused = t.id === focusedTrainId;
        const line = lineMap.get(t.lineId);

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-t.yawRad + Math.PI);

        if (isFocused) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = isFocused ? '#ffffff' : line?.color ?? '#38bdf8';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(3.8, 4.5);
        ctx.lineTo(-3.8, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [dataset, trains, selectedLineId, focusedTrainId, pan, scale, expanded, lineMap]);

  const handleCanvasClick = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;

    // 1. Check nearest train within 14px
    let bestTrain: SimTrain | null = null;
    let bestTDist = 14;
    for (const t of trains) {
      if (selectedLineId && t.lineId !== selectedLineId) continue;
      const sx = rect.width * 0.5 + (t.worldX - pan.x) * scale;
      const sy = rect.height * 0.5 + (t.worldZ - pan.z) * scale;
      const d = Math.hypot(mx - sx, my - sy);
      if (d < bestTDist) {
        bestTDist = d;
        bestTrain = t;
      }
    }
    if (bestTrain) {
      onBoardTrain(bestTrain.id, 'passenger');
      return;
    }

    // 2. Check nearest station within 12px
    let bestSt: { lineId: string; station: MetroStation } | null = null;
    let bestSDist = 12;
    for (const l of dataset.lines) {
      if (selectedLineId && l.id !== selectedLineId) continue;
      for (const s of l.stations) {
        const sx = rect.width * 0.5 + (s.x - pan.x) * scale;
        const sy = rect.height * 0.5 + (s.z - pan.z) * scale;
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

  return (
    <div
      className="glass-panel"
      style={{
        position: 'fixed',
        right: 16,
        top: 66,
        width: expanded ? 'min(640px, calc(100vw - 32px))' : 300,
        height: expanded ? 'calc(100vh - 150px)' : 260,
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 30,
        transition: 'width 0.22s ease, height 0.22s ease',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderBottom: '1px solid rgba(148,163,184,0.14)',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
          <TrainFront size={14} color="#38bdf8" />
          <span>全网雷达</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          <button
            className="hud-btn"
            style={{ padding: '3px 7px', fontSize: 11, whiteSpace: 'nowrap' }}
            onClick={() => {
              setPan({ x: 0, z: 0 });
              setScale(0.0115);
            }}
            title="重置居中到天安门"
          >
            <Crosshair size={12} />
          </button>
          <button
            className="hud-btn"
            style={{ padding: '3px 8px', fontSize: 11, whiteSpace: 'nowrap' }}
            onClick={onToggleExpand}
          >
            {expanded ? <X size={13} /> : '放大地图'}
          </button>
        </div>
      </div>

      {/* Search & Line Filter Bar (when expanded) */}
      {expanded && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(148,163,184,0.12)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} color="#94a3b8" style={{ position: 'absolute', left: 10, top: 9 }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索北京地铁车站名（中文/英文，如 天安门东 / Guomao）..."
              style={{
                width: '100%',
                padding: '6px 10px 6px 30px',
                borderRadius: 8,
                background: 'rgba(15, 23, 42, 0.9)',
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
                  top: 34,
                  left: 0,
                  right: 0,
                  maxHeight: 220,
                  overflowY: 'auto',
                  background: '#0b1220',
                  border: '1px solid rgba(56,189,248,0.35)',
                  borderRadius: 10,
                  zIndex: 50,
                }}
              >
                {searchResults.map(({ line, station }) => (
                  <button
                    key={`${line.id}_${station.id}`}
                    onClick={() => {
                      setPan({ x: station.x, z: station.z });
                      setScale(0.048);
                      onJumpToStation(line.id, station);
                      setQuery('');
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 12px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid rgba(148,163,184,0.1)',
                      color: '#e2e8f0',
                      fontSize: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span>
                      <strong style={{ color: '#fff' }}>{station.name}</strong>{' '}
                      <span style={{ color: '#94a3b8', fontSize: 11 }}>{station.enName}</span>
                    </span>
                    <span
                      style={{
                        background: line.color,
                        color: '#fff',
                        padding: '2px 7px',
                        borderRadius: 6,
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      {line.shortName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 3 }}>
            <button
              onClick={() => onSelectLine(null)}
              className={`hud-btn ${selectedLineId === null ? 'active' : ''}`}
              style={{ padding: '3px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
            >
              全部27条线
            </button>
            {dataset.lines.map((l) => (
              <button
                key={l.id}
                onClick={() => onSelectLine(selectedLineId === l.id ? null : l.id)}
                style={{
                  padding: '3px 9px',
                  fontSize: 11,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  borderRadius: 8,
                  cursor: 'pointer',
                  background: selectedLineId === l.id ? l.color : 'rgba(30,41,59,0.75)',
                  color: '#fff',
                  border: `1px solid ${l.color}`,
                }}
              >
                {l.shortName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map Canvas */}
      <div style={{ position: 'relative', flex: 1 }}>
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
            setPan((p) => ({ x: p.x - dx / scale, z: p.z - dy / scale }));
          }}
          onPointerUp={(e) => {
            const wasMoved = dragRef.current.moved;
            dragRef.current.active = false;
            if (!wasMoved) handleCanvasClick(e.clientX, e.clientY);
          }}
          onWheel={(e) => {
            e.preventDefault();
            setScale((s) => Math.max(0.004, Math.min(0.14, s * (e.deltaY > 0 ? 0.88 : 1.14))));
          }}
        />
      </div>
    </div>
  );
};
