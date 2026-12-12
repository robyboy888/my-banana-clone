'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  Bell,
  Compass,
  DoorOpen,
  Eye,
  Gauge,
  HelpCircle,
  Lightbulb,
  Map as MapIcon,
  Radio,
  Sparkles,
  TrainFront,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import './beijing-metro.css';
import type { BeijingSubwayDataset, CameraMode, MetroStation, QualityPreset, SimTrain } from './types/metro';
import { getBeijingClockInfo, getBundledDataset, syncLiveBeijingFeed } from './sim/liveFeed';
import { MetroScheduleEngine } from './sim/scheduleEngine';
import { MetroWorldRenderer } from './render/worldRenderer';
import { MetroAudioEngine } from './audio/metroAudio';
import { NetworkMapPanel } from './components/NetworkMapPanel';
import { OperationsDrawer } from './components/OperationsDrawer';

const NOTCH_LABELS: Record<number, string> = {
  [-5]: 'EB 紧急',
  [-4]: 'B4 强刹',
  [-3]: 'B3 制动',
  [-2]: 'B2 制动',
  [-1]: 'B1 缓刹',
  0: 'N 惰行',
  1: 'P1 牵引',
  2: 'P2 牵引',
  3: 'P3 牵引',
  4: 'P4 全力',
};

export default function BeijingMetroClient() {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<MetroWorldRenderer | null>(null);
  const engineRef = useRef<MetroScheduleEngine | null>(null);
  const audioRef = useRef<MetroAudioEngine | null>(null);
  if (!audioRef.current) {
    audioRef.current = new MetroAudioEngine();
  }

  const [dataset, setDataset] = useState<BeijingSubwayDataset>(() => getBundledDataset());
  const [liveSyncStatus, setLiveSyncStatus] = useState<'syncing' | 'live' | 'snapshot'>('syncing');
  const [clockInfo, setClockInfo] = useState(() => getBeijingClockInfo(0));
  const [timeScale, setTimeScale] = useState(1);

  const [cameraMode, setCameraMode] = useState<CameraMode>('overview');
  const [passengerPreset, setPassengerPreset] = useState<'window' | 'door' | 'aisle'>('window');
  const [selectedLineId, setSelectedLineId] = useState<string | null>('110100023110');
  const [focusedTrainId, setFocusedTrainId] = useState<string | null>(null);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [showDrawer, setShowDrawer] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [quality, setQuality] = useState<QualityPreset>('ultra');

  const [hudTick, setHudTick] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  useEffect(() => {
    const initialData = getBundledDataset();
    const audio = audioRef.current!;
    const engine = new MetroScheduleEngine(initialData, (ev) => {
      audio.handleTrainEvent(ev);
      if (ev.type === 'arrived' && ev.stopErrorCm !== undefined) {
        const absErr = Math.abs(ev.stopErrorCm);
        const sign = ev.stopErrorCm >= 0 ? '+' : '';
        showToast(`已停靠 ${ev.stationName} · 停车精度 ${sign}${ev.stopErrorCm} cm ${absErr <= 30 ? '（精准对标）' : ''}`);
      }
    });
    engineRef.current = engine;

    if (!viewportRef.current) return;
    const renderer = new MetroWorldRenderer(viewportRef.current, initialData, engine, (pick) => {
      if (pick.type === 'train') {
        boardTrain(pick.id, 'passenger');
      } else if (pick.type === 'station') {
        const line = engine.linesById.get(pick.lineId);
        const st = line?.stations.find((s) => s.id === pick.id);
        if (st) jumpToStation(pick.lineId, st);
      }
    });
    rendererRef.current = renderer;

    const line1Train = engine.trains.find((t) => t.lineId === '110100023110');
    if (line1Train) {
      setFocusedTrainId(line1Train.id);
      renderer.setFocusTrain(line1Train.id);
    }

    syncLiveBeijingFeed(initialData).then(({ dataset: fresh, syncedLive }) => {
      if (syncedLive) {
        setDataset(fresh);
        engine.updateDataset(fresh);
        setLiveSyncStatus('live');
      } else {
        setLiveSyncStatus('snapshot');
      }
    });

    let raf = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const frame = (now: number) => {
      const dtSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const curFocusedId = (renderer as unknown as { focusedTrainId: string | null }).focusedTrainId;
      engine.step(dtSec, curFocusedId);
      renderer.renderFrame();

      const focusedTrain = curFocusedId ? engine.trains.find((t) => t.id === curFocusedId) : undefined;
      const motorTone = focusedTrain
        ? engine.linesById.get(focusedTrain.lineId)?.rollingStock.motorTone ?? 'igbt_mid'
        : 'igbt_mid';
      audio.update(focusedTrain, motorTone, renderer.cameraMode, dtSec);

      hudAccum += dtSec;
      if (hudAccum >= 0.09) {
        hudAccum = 0;
        setHudTick((v) => (v + 1) % 100000);
        setClockInfo(getBeijingClockInfo(engine.simTimeOffsetHours));
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      renderer.dispose();
    };
  }, []);

  const ensureAudioOn = async () => {
    const audio = audioRef.current;
    if (audio && !audio.enabled) {
      await audio.setEnabled(true);
      setSoundOn(true);
    }
  };

  const boardTrain = async (trainId: string, mode: 'passenger' | 'cab') => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    if (!engine || !renderer) return;

    const tr = engine.trains.find((t) => t.id === trainId);
    if (!tr) return;

    await ensureAudioOn();
    if (mode === 'cab') {
      engine.takeControl(trainId, true);
      showToast(`已进入 ${tr.trainNumber}次 驾驶室 · W/S 加减速 · D 开关门 · Space 鸣笛`);
    } else {
      engine.releaseControl();
      showToast(`已作为乘客登上 ${tr.trainNumber}次 列车`);
    }

    setSelectedLineId(tr.lineId);
    setFocusedTrainId(trainId);
    setCameraMode(mode);
    renderer.setFocusTrain(trainId);
    renderer.setCameraMode(mode);
  };

  const jumpToStation = async (lineId: string, station: MetroStation) => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    if (!engine || !renderer) return;
    const track = engine.tracks.get(lineId);
    if (!track) return;

    const stIdx = Math.max(
      0,
      track.stationPlacements.findIndex((p) => p.station.id === station.id || p.station.name === station.name)
    );
    const stDist = track.stationPlacements[stIdx]?.distanceM ?? 0;

    let bestTrain = engine.trains.find((t) => t.lineId === lineId);
    let bestDelta = Infinity;
    for (const t of engine.trains) {
      if (t.lineId !== lineId) continue;
      const d = Math.abs(t.distanceM - stDist);
      if (d < bestDelta) {
        bestDelta = d;
        bestTrain = t;
      }
    }

    setSelectedLineId(lineId);
    if (bestTrain) {
      await ensureAudioOn();
      engine.releaseControl();
      setFocusedTrainId(bestTrain.id);
      setCameraMode('platform');
      renderer.setFocusTrain(bestTrain.id);
      renderer.setCameraMode('platform', stIdx);
      showToast(`已切换至 ${station.name} 站台候车视角`);
    } else {
      renderer.flyOverviewTo(station.x, station.z, 3500);
      setCameraMode('overview');
    }
  };

  const switchCameraMode = (mode: CameraMode) => {
    const renderer = rendererRef.current;
    const engine = engineRef.current;
    if (!renderer || !engine) return;
    if (mode !== 'overview' && !focusedTrainId) {
      const first = engine.trains[0];
      if (first) {
        setFocusedTrainId(first.id);
        renderer.setFocusTrain(first.id);
      }
    }
    if (mode === 'cab' && focusedTrainId) {
      engine.takeControl(focusedTrainId, true);
    } else if (mode !== 'cab') {
      engine.releaseControl();
    }
    let targetStIdx: number | undefined;
    if (mode === 'platform' && focusedTrainId) {
      const tr = engine.trains.find((t) => t.id === focusedTrainId);
      if (tr) {
        targetStIdx = tr.atStationIdx ?? tr.nextStationIdx;
      }
    }
    setCameraMode(mode);
    renderer.setCameraMode(mode, targetStIdx);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const engine = engineRef.current;
      if (!engine || !focusedTrainId) return;
      const train = engine.trains.find((t) => t.id === focusedTrainId);
      if (!train) return;

      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        if (!train.isPlayerDriven) engine.takeControl(train.id, true);
        train.atoEnabled = false;
        train.throttleNotch = Math.min(4, train.throttleNotch + 1);
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        if (!train.isPlayerDriven) engine.takeControl(train.id, true);
        train.atoEnabled = false;
        train.throttleNotch = Math.max(-5, train.throttleNotch - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        audioRef.current?.playHorn();
      } else if (e.key === 'd' || e.key === 'D') {
        const ok = engine.toggleDoorsForTrain(train);
        if (!ok) showToast('需将列车停稳在站台区间内（速度 < 1 km/h）方可开关车门');
      } else if (e.key === 'h' || e.key === 'H') {
        train.headlightHigh = !train.headlightHigh;
      } else if (e.key === 'a' || e.key === 'A') {
        if (train.isPlayerDriven) {
          train.atoEnabled = !train.atoEnabled;
          showToast(train.atoEnabled ? '已开启 ATO 自动驾驶辅助' : '已切换为纯手动驾驶');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedTrainId]);

  const trains = engineRef.current?.trains ?? [];
  const focusedTrain: SimTrain | undefined = useMemo(
    () => (focusedTrainId ? trains.find((t) => t.id === focusedTrainId) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [focusedTrainId, hudTick]
  );

  const focusedLine = focusedTrain ? engineRef.current?.linesById.get(focusedTrain.lineId) : undefined;
  const focusedTrack = focusedTrain ? engineRef.current?.tracks.get(focusedTrain.lineId) : undefined;
  const nextStationPl = focusedTrain && engineRef.current ? engineRef.current.getNextStationPlacement(focusedTrain) : null;
  const distToNextM = focusedTrain && engineRef.current ? engineRef.current.getDistanceToNextStation(focusedTrain) : 0;
  const terminalName = focusedTrain && engineRef.current ? engineRef.current.getTerminalName(focusedTrain) : '';

  const speedKmh = focusedTrain ? Math.round(focusedTrain.speedMps * 3.6) : 0;
  const limitKmh = focusedTrain ? Math.round(focusedTrain.targetSpeedMps * 3.6) : 80;

  return (
    <div className="bj-metro-root" style={{ position: 'relative' }}>
      <div ref={viewportRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Top Operations HUD Bar */}
      <header
        className="glass-panel"
        style={{
          position: 'fixed',
          top: 12,
          left: 16,
          right: 16,
          height: 46,
          borderRadius: 13,
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/" className="hud-btn" style={{ padding: '4px 9px', fontSize: 11 }}>
            <ArrowLeft size={13} />
            返回首页
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 7,
                background: 'linear-gradient(135deg, #c8102e, #0065b3)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 900,
                fontSize: 13,
              }}
            >
              京
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>
                北京地铁 1:1 全网实时仿真
              </div>
              <div style={{ fontSize: 10, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                BEIJING SUBWAY · 27 LINES · {dataset.uniqueStationCount} STATIONS
              </div>
            </div>
          </div>

          <div
            className="glass-pill tabular-nums"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px',
              borderRadius: 99,
              fontSize: 11,
              whiteSpace: 'nowrap',
            }}
          >
            <Radio size={12} color={liveSyncStatus === 'live' ? '#4ade80' : '#38bdf8'} />
            <span>北京时间 {clockInfo.formatted}</span>
            <span style={{ color: clockInfo.isRushHour ? '#fb923c' : '#4ade80', fontWeight: 700 }}>
              {clockInfo.isRushHour ? '高峰行车间隔' : '平峰行车间隔'}
            </span>
            <span style={{ color: '#64748b' }}>|</span>
            <span style={{ color: '#cbd5e1' }}>
              {liveSyncStatus === 'live' ? '实时路网+时刻表已同步' : '实时时刻表+CBTC运行推演'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="glass-pill tabular-nums" style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, color: '#7dd3fc', whiteSpace: 'nowrap' }}>
            <Activity size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            在线 {trains.length} 列
          </div>

          <button
            className="hud-btn"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              const next = timeScale === 1 ? 3 : 1;
              setTimeScale(next);
              if (engineRef.current) engineRef.current.timeScale = next;
            }}
          >
            {timeScale}x 速
          </button>

          <button
            className={`hud-btn ${soundOn ? 'active' : 'warn'}`}
            style={{ whiteSpace: 'nowrap' }}
            onClick={async () => {
              const next = !soundOn;
              if (audioRef.current) await audioRef.current.setEnabled(next);
              setSoundOn(next);
            }}
          >
            {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {soundOn ? '声效已开启' : '开启真实声效'}
          </button>

          <button
            className={`hud-btn ${voiceOn ? 'active' : ''}`}
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              const next = !voiceOn;
              setVoiceOn(next);
              if (audioRef.current) audioRef.current.voiceAnnouncements = next;
            }}
          >
            报站
          </button>

          <button
            className="hud-btn"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => {
              const order: QualityPreset[] = ['ultra', 'high', 'balanced'];
              const next = order[(order.indexOf(quality) + 1) % order.length];
              setQuality(next);
              rendererRef.current?.setQuality(next);
            }}
          >
            <Sparkles size={13} />
            {quality === 'ultra' ? '极致画质' : quality === 'high' ? '高清' : '流畅'}
          </button>

          <button className={`hud-btn ${showDrawer ? 'active' : ''}`} style={{ whiteSpace: 'nowrap' }} onClick={() => setShowDrawer((v) => !v)}>
            <MapIcon size={13} />
            线路列表
          </button>

          <button className={`hud-btn ${showHelp ? 'active' : ''}`} onClick={() => setShowHelp((v) => !v)}>
            <HelpCircle size={13} />
          </button>
        </div>
      </header>

      {showDrawer && (
        <OperationsDrawer
          dataset={dataset}
          trains={trains}
          selectedLineId={selectedLineId}
          focusedTrainId={focusedTrainId}
          onSelectLine={(lineId) => setSelectedLineId(lineId)}
          onBoardTrain={boardTrain}
        />
      )}

      <NetworkMapPanel
        dataset={dataset}
        trains={trains}
        selectedLineId={selectedLineId}
        focusedTrainId={focusedTrainId}
        expanded={mapExpanded}
        onToggleExpand={() => setMapExpanded((v) => !v)}
        onSelectLine={(lineId) => setSelectedLineId(lineId)}
        onBoardTrain={boardTrain}
        onJumpToStation={jumpToStation}
      />

      {toastMsg && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            top: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 16px',
            borderRadius: 99,
            fontSize: 12,
            fontWeight: 600,
            color: '#7dd3fc',
            borderColor: 'rgba(56,189,248,0.45)',
            zIndex: 50,
          }}
        >
          {toastMsg}
        </div>
      )}

      {showHelp && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            top: 68,
            right: 16,
            width: 320,
            padding: 16,
            borderRadius: 14,
            zIndex: 60,
            fontSize: 12,
            lineHeight: 1.65,
          }}
        >
          <strong style={{ fontSize: 14, color: '#38bdf8' }}>操作指南 · Controls</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: '#cbd5e1' }}>
            <li><b>全网3D视图</b>：左键旋转，右键拖动平移，滚轮缩放，直接点击列车或车站。</li>
            <li><b>车厢/驾驶室视角</b>：左键拖动环顾车厢与隧道四周。</li>
            <li><b>自己驾驶列车</b>：<kbd>W</kbd>/<kbd>↑</kbd> 加推牵引，<kbd>S</kbd>/<kbd>↓</kbd> 制动减速。</li>
            <li><b>站台开关车门</b>：停稳在站台后按 <kbd>D</kbd> 同步开启列车与屏蔽门。</li>
            <li><b>鸣笛/灯光/ATO</b>：<kbd>Space</kbd> 鸣笛，<kbd>H</kbd> 切换远近光灯，<kbd>A</kbd> 切换 ATO。</li>
          </ul>
        </div>
      )}

      <footer
        style={{
          position: 'fixed',
          bottom: 14,
          left: 16,
          right: 16,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 12,
          pointerEvents: 'none',
          zIndex: 35,
        }}
      >
        {focusedTrain && focusedLine ? (
          <div
            className="glass-panel"
            style={{
              pointerEvents: 'auto',
              borderRadius: 16,
              padding: '12px 16px',
              minWidth: 340,
              maxWidth: 510,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    background: focusedLine.color,
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {focusedLine.shortName}
                </span>
                <strong style={{ fontSize: 15 }}>{focusedTrain.trainNumber}次</strong>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>
                  {focusedLine.rollingStock.model}
                </span>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: focusedTrain.isPlayerDriven && !focusedTrain.atoEnabled ? '#fb923c' : '#4ade80',
                }}
              >
                {focusedTrain.isPlayerDriven && !focusedTrain.atoEnabled ? '手动驾驶中' : 'ATO 自动运行'}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>开往 {terminalName}</div>
                <div style={{ fontSize: 16, fontWeight: 800 }}>
                  {focusedTrain.atStationIdx !== null
                    ? `正在停靠：${focusedTrack?.stationPlacements[focusedTrain.atStationIdx]?.station.name}`
                    : `下一站：${nextStationPl?.station.name ?? '—'}`}
                  <span style={{ fontSize: 11, color: '#94a3b8', marginLeft: 6, fontWeight: 500 }}>
                    {focusedTrain.atStationIdx !== null
                      ? focusedTrack?.stationPlacements[focusedTrain.atStationIdx]?.station.enName
                      : nextStationPl?.station.enName}
                  </span>
                </div>
              </div>
              <div className="tabular-nums" style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#38bdf8', lineHeight: 1 }}>
                  {speedKmh} <span style={{ fontSize: 11, color: '#94a3b8' }}>km/h</span>
                </div>
                <div style={{ fontSize: 11, color: '#facc15' }}>
                  {focusedTrain.atStationIdx !== null
                    ? `发车倒计时 ${Math.max(0, Math.ceil(focusedTrain.dwellTimerSec))}s`
                    : `距下一站 ${Math.round(distToNextM)} m`}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'nowrap', gap: 5 }}>
              <button
                className={`hud-btn ${cameraMode === 'overview' ? 'active' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => switchCameraMode('overview')}
              >
                <Compass size={12} />
                全网3D
              </button>
              <button
                className={`hud-btn ${cameraMode === 'passenger' ? 'active' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => {
                  ensureAudioOn();
                  switchCameraMode('passenger');
                }}
              >
                <User size={12} />
                乘客上车
              </button>
              <button
                className={`hud-btn ${cameraMode === 'cab' ? 'active' : 'warn'}`}
                style={{ padding: '5px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => {
                  ensureAudioOn();
                  switchCameraMode('cab');
                }}
              >
                <Gauge size={12} />
                驾驶列车
              </button>
              <button
                className={`hud-btn ${cameraMode === 'platform' ? 'active' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => {
                  ensureAudioOn();
                  switchCameraMode('platform');
                }}
              >
                <TrainFront size={12} />
                站台候车
              </button>
              <button
                className={`hud-btn ${cameraMode === 'chase' ? 'active' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11, whiteSpace: 'nowrap' }}
                onClick={() => {
                  ensureAudioOn();
                  switchCameraMode('chase');
                }}
              >
                <Eye size={12} />
                外部跟拍
              </button>
            </div>

            {cameraMode === 'passenger' && (
              <div style={{ display: 'flex', gap: 6, marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(148,163,184,0.14)' }}>
                <span style={{ fontSize: 11, color: '#94a3b8', alignSelf: 'center' }}>车厢视角：</span>
                {(['window', 'door', 'aisle'] as const).map((p) => (
                  <button
                    key={p}
                    className={`hud-btn ${passengerPreset === p ? 'active' : ''}`}
                    style={{ padding: '3px 9px', fontSize: 11 }}
                    onClick={() => {
                      setPassengerPreset(p);
                      if (rendererRef.current) rendererRef.current.passengerPreset = p;
                    }}
                  >
                    {p === 'window' ? '靠窗座位' : p === 'door' ? '车门观景' : '车厢通道'}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '10px 16px', borderRadius: 14, fontSize: 12 }}>
            在3D地图或右侧雷达中点击任意一列地铁列车，即可上车体验或接管驾驶。
          </div>
        )}

        {focusedTrain && (cameraMode === 'cab' || focusedTrain.isPlayerDriven) && (
          <div
            className="glass-panel"
            style={{
              pointerEvents: 'auto',
              borderRadius: 16,
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              minWidth: 380,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ fontWeight: 700, color: '#fb923c' }}>
                司机室主控制器 · {NOTCH_LABELS[focusedTrain.throttleNotch] ?? 'N'}
              </span>
              <span className="tabular-nums" style={{ color: '#4ade80', fontWeight: 600 }}>
                ATP 限速 {limitKmh} km/h
              </span>
            </div>

            <div style={{ display: 'flex', gap: 4 }}>
              {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map((n) => {
                const isSel = focusedTrain.throttleNotch === n;
                const label = n === -5 ? 'EB' : n < 0 ? `B${-n}` : n === 0 ? 'N' : `P${n}`;
                const bg = isSel
                  ? n === -5
                    ? '#dc2626'
                    : n < 0
                    ? '#ea580c'
                    : n === 0
                    ? '#334155'
                    : '#0284c7'
                  : 'rgba(15,23,42,0.8)';
                return (
                  <button
                    key={n}
                    onClick={() => {
                      if (!engineRef.current) return;
                      engineRef.current.takeControl(focusedTrain.id, true);
                      focusedTrain.atoEnabled = false;
                      focusedTrain.throttleNotch = n;
                    }}
                    style={{
                      flex: 1,
                      padding: '6px 0',
                      borderRadius: 7,
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: bg,
                      color: '#fff',
                      border: isSel ? '1px solid #f8fafc' : '1px solid rgba(148,163,184,0.18)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className={`hud-btn ${focusedTrain.doorState !== 'closed' ? 'warn' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  if (!engineRef.current) return;
                  const ok = engineRef.current.toggleDoorsForTrain(focusedTrain);
                  if (!ok) showToast('请将列车停稳在站台范围内后再操作车门');
                }}
              >
                <DoorOpen size={13} />
                {focusedTrain.doorState === 'closed' ? '开门 (D)' : '关门 (D)'}
              </button>
              <button
                className="hud-btn"
                onClick={() => {
                  ensureAudioOn();
                  audioRef.current?.playHorn();
                }}
              >
                <Bell size={13} />
                鸣笛 (Space)
              </button>
              <button
                className={`hud-btn ${focusedTrain.headlightHigh ? 'active' : ''}`}
                onClick={() => {
                  focusedTrain.headlightHigh = !focusedTrain.headlightHigh;
                }}
              >
                <Lightbulb size={13} />
                大灯 (H)
              </button>
              <button
                className={`hud-btn ${focusedTrain.atoEnabled ? 'active' : ''}`}
                onClick={() => {
                  focusedTrain.atoEnabled = !focusedTrain.atoEnabled;
                }}
              >
                ATO (A)
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
