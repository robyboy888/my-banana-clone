import React from 'react';
import { Gauge, Layers, Navigation, Train, User } from 'lucide-react';
import type { BeijingSubwayDataset, MetroLine, SimTrain } from '../types/metro';

interface OperationsDrawerProps {
  dataset: BeijingSubwayDataset;
  trains: SimTrain[];
  selectedLineId: string | null;
  focusedTrainId: string | null;
  onSelectLine: (lineId: string) => void;
  onBoardTrain: (trainId: string, mode: 'passenger' | 'cab') => void;
}

export const OperationsDrawer: React.FC<OperationsDrawerProps> = ({
  dataset,
  trains,
  selectedLineId,
  focusedTrainId,
  onSelectLine,
  onBoardTrain,
}) => {
  const activeLine: MetroLine =
    dataset.lines.find((l) => l.id === selectedLineId) ?? dataset.lines[1] ?? dataset.lines[0];

  const lineTrains = trains.filter((t) => t.lineId === activeLine.id);

  return (
    <div
      className="glass-panel"
      style={{
        position: 'fixed',
        left: 16,
        top: 66,
        width: 310,
        maxHeight: 'calc(100vh - 270px)',
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 25,
      }}
    >
      {/* Line Pills Header */}
      <div
        style={{
          padding: '10px 12px',
          borderBottom: '1px solid rgba(148,163,184,0.14)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
            <Layers size={14} color="#38bdf8" />
            全部27条运营线路
          </span>
          <span style={{ fontSize: 11, color: '#94a3b8' }}>
            {dataset.uniqueStationCount} 站
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 112, overflowY: 'auto' }}>
          {dataset.lines.map((l) => {
            const isSel = l.id === activeLine.id;
            return (
              <button
                key={l.id}
                onClick={() => onSelectLine(l.id)}
                style={{
                  padding: '2px 7px',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: isSel ? l.color : 'rgba(15,23,42,0.75)',
                  color: '#fff',
                  border: `1px solid ${l.color}`,
                  opacity: isSel ? 1 : 0.78,
                }}
                title={l.name}
              >
                {l.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Line Spec Card */}
      <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(148,163,184,0.14)', background: 'rgba(15,23,42,0.45)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: activeLine.color, display: 'inline-block' }} />
            <strong style={{ fontSize: 14 }}>{activeLine.name}</strong>
          </div>
          <span style={{ fontSize: 11, color: '#38bdf8', fontWeight: 600 }}>
            {lineTrains.length} 列运行中
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>车型：{activeLine.rollingStock.model}（{activeLine.rollingStock.cars}节{activeLine.rollingStock.carType}）</span>
          <span>
            限速：{activeLine.rollingStock.maxSpeedKmh} km/h ·{' '}
            {activeLine.rollingStock.power === 'third_rail'
              ? '750V 第三轨'
              : activeLine.rollingStock.power === 'maglev'
              ? '中低速磁悬浮'
              : '1500V 接触网'}
          </span>
        </div>
      </div>

      {/* Active Trains on This Line */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {lineTrains.map((t) => {
          const isFocused = t.id === focusedTrainId;
          const nextSt = activeLine.stations[t.nextStationIdx] ?? activeLine.stations[0];
          const kmh = Math.round(t.speedMps * 3.6);
          return (
            <div
              key={t.id}
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                background: isFocused ? 'rgba(14,165,233,0.16)' : 'rgba(15,23,42,0.58)',
                border: isFocused ? '1px solid rgba(56,189,248,0.6)' : '1px solid rgba(148,163,184,0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                  <Train size={13} color={activeLine.color} />
                  {t.trainNumber}次
                  <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 500 }}>
                    ({t.direction > 0 ? '上行' : '下行'})
                  </span>
                </span>
                <span className="tabular-nums" style={{ fontSize: 11, color: kmh > 0 ? '#4ade80' : '#facc15', fontWeight: 600 }}>
                  {t.atStationIdx !== null ? '停站上下客' : `${kmh} km/h`}
                </span>
              </div>

              <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Navigation size={11} />
                <span>下一站：{nextSt?.name ?? '—'}</span>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={`hud-btn ${isFocused ? 'active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center', padding: '4px 6px', fontSize: 11 }}
                  onClick={() => onBoardTrain(t.id, 'passenger')}
                >
                  <User size={12} />
                  乘客上车
                </button>
                <button
                  className="hud-btn warn"
                  style={{ flex: 1, justifyContent: 'center', padding: '4px 6px', fontSize: 11 }}
                  onClick={() => onBoardTrain(t.id, 'cab')}
                >
                  <Gauge size={12} />
                  驾驶列车
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
