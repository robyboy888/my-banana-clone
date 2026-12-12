'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Eye,
  Gauge,
  HelpCircle,
  Layers,
  Lightbulb,
  Map as MapIcon,
  Maximize,
  Pause,
  Play,
  Settings,
  TrainFront,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import './beijing-metro.css';
import type { BeijingSubwayDataset, CameraMode, MetroStation, QualityPreset, SimTrain } from './types/metro';
import { getBeijingClockInfo, getBundledDataset, syncLiveBeijingFeed } from './sim/liveFeed';
import { MetroScheduleEngine } from './sim/scheduleEngine';
import { MetroWorldRenderer, type TimeOfDayMood } from './render/worldRenderer';
import { MetroAudioEngine } from './audio/metroAudio';
import { NetworkMapPanel } from './components/NetworkMapPanel';
import { OperationsDrawer } from './components/OperationsDrawer';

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
  const [clockInfo, setClockInfo] = useState(() => ({
    hours: 8,
    minutes: 0,
    seconds: 0,
    secOfDay: 28800,
    formatted: '--:--:--',
    isRushHour: true,
    isOperatingHours: true,
  }));
  const [timeScale, setTimeScale] = useState(1);
  const [paused, setPaused] = useState(false);

  const [viewTab, setViewTab] = useState<'3d' | 'map'>('3d');
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [passengerPreset, setPassengerPreset] = useState<'window' | 'door' | 'aisle'>('aisle');
  const [cabPreset, setCabPreset] = useState<'seat' | 'windscreen' | 'instruments'>('seat');
  const [selectedLineId, setSelectedLineId] = useState<string | null>('110100023110');
  const [focusedTrainId, setFocusedTrainId] = useState<string | null>(null);
  const [showLinePicker, setShowLinePicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [quality, setQuality] = useState<QualityPreset>('ultra');
  const [timeMood, setTimeMood] = useState<TimeOfDayMood>('dusk');

  const [hudTick, setHudTick] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3600);
  };

  useEffect(() => {
    setClockInfo(getBeijingClockInfo(0));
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
        boardTrain(pick.id, 'chase');
      } else if (pick.type === 'station') {
        const line = engine.linesById.get(pick.lineId);
        const st = line?.stations.find((s) => s.id === pick.id);
        if (st) jumpToStation(pick.lineId, st);
      }
    });
    rendererRef.current = renderer;

    // Start directly inside an iconic elevated dusk station/viaduct scene (Line 1/Batong elevated section or Line 13)!
    const elevatedTrain =
      engine.trains.find((t) => t.lineId === '110100023110' && t.worldY > 2) ??
      engine.trains.find((t) => t.lineId === '110100033066' && t.worldY > 2) ??
      engine.trains[0];

    if (elevatedTrain) {
      setSelectedLineId(elevatedTrain.lineId);
      setFocusedTrainId(elevatedTrain.id);
      renderer.setFocusTrain(elevatedTrain.id);
      renderer.setCameraMode('chase');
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

  const boardTrain = async (trainId: string, mode: 'passenger' | 'cab' | 'chase') => {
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
      if (mode === 'passenger') showToast(`已作为乘客登上 ${tr.trainNumber}次 列车`);
    }

    setSelectedLineId(tr.lineId);
    setFocusedTrainId(trainId);
    setViewTab('3d');
    setCameraMode(mode);
    setShowLinePicker(false);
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
    setViewTab('3d');
    if (bestTrain) {
      await ensureAudioOn();
      engine.releaseControl();
      setFocusedTrainId(bestTrain.id);
      setCameraMode('platform');
      renderer.setFocusTrain(bestTrain.id);
      renderer.setCameraMode('platform', stIdx);
      showToast(`已跳转至 ${station.name} 站台候车视角`);
    }
  };

  const skipTrainToStation = (deltaDir: -1 | 1) => {
    const engine = engineRef.current;
    const renderer = rendererRef.current;
    if (!engine || !renderer || !focusedTrainId) return;
    const tr = engine.trains.find((t) => t.id === focusedTrainId);
    if (!tr) return;
    const track = engine.tracks.get(tr.lineId);
    if (!track || track.stationPlacements.length === 0) return;

    const n = track.stationPlacements.length;
    const nextIdx = (tr.currentStationIdx + deltaDir * tr.direction + n) % n;
    const targetPl = track.stationPlacements[nextIdx];
    tr.distanceM = Math.max(0, Math.min(track.totalLengthM, targetPl.distanceM - tr.direction * 75));
    tr.speedMps = 13.5;
    tr.atStationIdx = null;
    tr.doorState = 'closed';
    tr.doorProgress = 0;
    tr.currentStationIdx = nextIdx;
    tr.nextStationIdx = nextIdx;
    showToast(`正在驶向 ${targetPl.station.name}`);
  };

  const switchCameraMode = (mode: CameraMode) => {
    const renderer = rendererRef.current;
    const engine = engineRef.current;
    if (!renderer || !engine) return;
    setViewTab(mode === 'overview' ? 'map' : '3d');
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
      if (tr) targetStIdx = tr.atStationIdx ?? tr.nextStationIdx;
    }
    setCameraMode(mode);
    renderer.setCameraMode(mode, targetStIdx);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'm' || e.key === 'M') {
        setViewTab((v) => (v === '3d' ? 'map' : '3d'));
        return;
      }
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
  const activeStationLabel =
    focusedTrain?.atStationIdx !== null && focusedTrain?.atStationIdx !== undefined
      ? focusedTrack?.stationPlacements[focusedTrain.atStationIdx]?.station.name
      : nextStationPl?.station.name ?? '北京地铁';

  const progressRatio = Math.max(0.06, Math.min(1, 1 - distToNextM / 1400));

  return (
    <div className="bj-metro-root" style={{ position: 'relative' }}>
      {/* Fullscreen 1:1 Photorealistic Three.js Viewport */}
      <div ref={viewportRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Top-Left Brand + Line/Train Picker Trigger */}
      <div style={{ position: 'fixed', top: 14, left: 16, display: 'flex', alignItems: 'center', gap: 8, zIndex: 45 }}>
        <Link href="/" className="glass-panel hud-btn" style={{ padding: '7px 11px', borderRadius: 99 }}>
          <ArrowLeft size={13} />
          首页
        </Link>
        <div
          className="glass-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 12px 5px 6px',
            borderRadius: 99,
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 99,
              background: 'linear-gradient(135deg, #c8102e, #0065b3)',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              fontSize: 13,
              color: '#fff',
            }}
          >
            京
          </div>
          <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: '-0.01em' }}>北京地铁 1:1</span>
        </div>

        <button
          className={`glass-panel hud-btn ${showLinePicker ? 'active' : ''}`}
          style={{ padding: '7px 13px', borderRadius: 99 }}
          onClick={() => setShowLinePicker((v) => !v)}
        >
          <Layers size={13} />
          选线/选车 ({trains.length}列)
        </button>
      </div>

      {/* Top-Center View Switcher Pill + Active Station Name */}
      <div
        style={{
          position: 'fixed',
          top: 14,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          zIndex: 45,
        }}
      >
        <div className="glass-panel" style={{ display: 'flex', padding: 4, borderRadius: 99, gap: 4 }}>
          <button
            className="hud-btn"
            style={{
              borderRadius: 99,
              padding: '5px 14px',
              background: viewTab === '3d' ? '#f8fafc' : 'transparent',
              color: viewTab === '3d' ? '#090e1a' : '#cbd5e1',
              border: 'none',
            }}
            onClick={() => {
              setViewTab('3d');
              if (cameraMode === 'overview') switchCameraMode('chase');
            }}
          >
            <TrainFront size={13} />
            3D 实景
          </button>
          <button
            className="hud-btn"
            style={{
              borderRadius: 99,
              padding: '5px 14px',
              background: viewTab === 'map' ? '#f8fafc' : 'transparent',
              color: viewTab === 'map' ? '#090e1a' : '#cbd5e1',
              border: 'none',
            }}
            onClick={() => setViewTab('map')}
          >
            <MapIcon size={13} />
            全网地图
          </button>
        </div>

        {viewTab === '3d' && (
          <div
            className="glass-panel"
            style={{
              padding: '4px 14px',
              borderRadius: 99,
              fontSize: 12,
              fontWeight: 700,
              color: '#f1f5f9',
            }}
          >
            {activeStationLabel}
          </div>
        )}
      </div>

      {/* Top-Right Live Traffic Clock + Audio / Settings / Fullscreen */}
      <div style={{ position: 'fixed', top: 14, right: 16, display: 'flex', alignItems: 'center', gap: 8, zIndex: 45 }}>
        <div
          className="glass-panel tabular-nums"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 13px',
            borderRadius: 99,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: 99,
              background: liveSyncStatus === 'live' ? '#22c55e' : '#38bdf8',
              boxShadow: `0 0 8px ${liveSyncStatus === 'live' ? '#22c55e' : '#38bdf8'}`,
            }}
          />
          <span>{liveSyncStatus === 'live' ? '实时路网' : '时刻表推演'}</span>
          <span style={{ color: '#94a3b8' }}>{clockInfo.formatted}</span>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 2, padding: '4px 6px', borderRadius: 99 }}>
          <button
            className="hud-btn"
            style={{ border: 'none', background: soundOn ? 'rgba(56,189,248,0.22)' : 'transparent', padding: '5px 8px', borderRadius: 99 }}
            onClick={async () => {
              const next = !soundOn;
              if (audioRef.current) await audioRef.current.setEnabled(next);
              setSoundOn(next);
            }}
            title={soundOn ? '静音' : '开启真实地铁音效'}
          >
            {soundOn ? <Volume2 size={14} color="#38bdf8" /> : <VolumeX size={14} />}
          </button>
          <button
            className="hud-btn"
            style={{ border: 'none', background: showSettings ? 'rgba(56,189,248,0.22)' : 'transparent', padding: '5px 8px', borderRadius: 99 }}
            onClick={() => setShowSettings((v) => !v)}
            title="画质与天色设置"
          >
            <Settings size={14} />
          </button>
          <button
            className="hud-btn"
            style={{ border: 'none', background: showHelp ? 'rgba(56,189,248,0.22)' : 'transparent', padding: '5px 8px', borderRadius: 99 }}
            onClick={() => setShowHelp((v) => !v)}
            title="操作说明"
          >
            <HelpCircle size={14} />
          </button>
          <button
            className="hud-btn"
            style={{ border: 'none', background: 'transparent', padding: '5px 8px', borderRadius: 99 }}
            onClick={() => {
              if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
              else document.exitFullscreen?.();
            }}
            title="全屏"
          >
            <Maximize size={14} />
          </button>
        </div>
      </div>

      {/* Collapsible 27-Line & Train Selector Drawer */}
      {showLinePicker && (
        <OperationsDrawer
          dataset={dataset}
          trains={trains}
          selectedLineId={selectedLineId}
          focusedTrainId={focusedTrainId}
          onSelectLine={(lineId) => setSelectedLineId(lineId)}
          onBoardTrain={(tid, mode) => boardTrain(tid, mode)}
        />
      )}

      {/* Settings Popover (Quality, Time-of-day Sky, Voice) */}
      {showSettings && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            top: 64,
            right: 16,
            width: 270,
            padding: 14,
            borderRadius: 14,
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: 12,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>渲染与环境设置</strong>
            <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
              <X size={14} />
            </button>
          </div>
          <div>
            <div style={{ color: '#94a3b8', marginBottom: 4 }}>画质 / 阴影 / 泛光</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['ultra', 'high', 'balanced'] as const).map((q) => (
                <button
                  key={q}
                  className={`hud-btn ${quality === q ? 'active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center', padding: '4px 0', fontSize: 11 }}
                  onClick={() => {
                    setQuality(q);
                    rendererRef.current?.setQuality(q);
                  }}
                >
                  {q === 'ultra' ? 'Ultra' : q === 'high' ? 'High' : 'Eco'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ color: '#94a3b8', marginBottom: 4 }}>地面/高架时段天色</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['dusk', 'day', 'night'] as const).map((m) => (
                <button
                  key={m}
                  className={`hud-btn ${timeMood === m ? 'active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center', padding: '4px 0', fontSize: 11 }}
                  onClick={() => {
                    setTimeMood(m);
                    rendererRef.current?.setTimeMood(m);
                  }}
                >
                  {m === 'dusk' ? '黄昏' : m === 'day' ? '晴日' : '夜晚'}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#94a3b8' }}>中文语音报站</span>
            <button
              className={`hud-btn ${voiceOn ? 'active' : ''}`}
              style={{ padding: '4px 10px', fontSize: 11 }}
              onClick={() => {
                const next = !voiceOn;
                setVoiceOn(next);
                if (audioRef.current) audioRef.current.voiceAnnouncements = next;
              }}
            >
              {voiceOn ? '已开启' : '已关闭'}
            </button>
          </div>
        </div>
      )}

      {showHelp && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            top: 64,
            right: 16,
            width: 310,
            padding: 15,
            borderRadius: 14,
            zIndex: 60,
            fontSize: 12,
            lineHeight: 1.65,
          }}
        >
          <strong style={{ fontSize: 13, color: '#38bdf8' }}>操控指南</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, color: '#cbd5e1' }}>
            <li><b>镜头交互</b>：鼠标左键拖动环顾或旋转视角，滚轮缩放跟拍距离。</li>
            <li><b>自己驾驶</b>：<kbd>W</kbd>/<kbd>↑</kbd> 加推牵引，<kbd>S</kbd>/<kbd>↓</kbd> 制动减速。</li>
            <li><b>车门与鸣笛</b>：停站后按 <kbd>D</kbd> 开关车门（联动屏蔽门），<kbd>Space</kbd> 鸣笛，<kbd>H</kbd> 灯光，<kbd>A</kbd> 切换 ATO。</li>
            <li><b>全网地图</b>：按 <kbd>M</kbd> 切换带真实街道底图的全网雷达。</li>
          </ul>
        </div>
      )}

      {toastMsg && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            top: 102,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '7px 16px',
            borderRadius: 99,
            fontSize: 12,
            fontWeight: 600,
            color: '#7dd3fc',
            borderColor: 'rgba(56,189,248,0.45)',
            zIndex: 55,
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Bottom-Left Compact Journey Progress Card */}
      {viewTab === '3d' && focusedTrain && focusedLine && (
        <div
          className="glass-panel"
          style={{
            position: 'fixed',
            left: 16,
            bottom: 14,
            width: 280,
            borderRadius: 16,
            padding: '12px 15px',
            zIndex: 35,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <span
                style={{
                  background: focusedLine.color,
                  color: '#fff',
                  padding: '2px 7px',
                  borderRadius: 99,
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {focusedLine.shortName}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0' }}>→ {terminalName}</span>
            </div>
            <span className="tabular-nums" style={{ fontSize: 14, fontWeight: 800, color: '#f8fafc' }}>
              {speedKmh} <span style={{ fontSize: 10, color: '#94a3b8' }}>km/h</span>
            </span>
          </div>

          <div style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            {focusedTrain.atStationIdx !== null ? 'AT STATION · 停站中' : 'NEXT STATION · 下一站'}
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
            {activeStationLabel}
          </div>

          {/* Green Journey Progress Bar */}
          <div style={{ position: 'relative', height: 4, borderRadius: 99, background: 'rgba(148,163,184,0.2)', marginBottom: 7 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${Math.round(progressRatio * 100)}%`,
                borderRadius: 99,
                background: '#22c55e',
                transition: 'width 0.15s linear',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#94a3b8' }}>
            <span>
              {focusedTrain.atStationIdx !== null
                ? `预计 ${Math.max(0, Math.ceil(focusedTrain.dwellTimerSec))}s 后发车`
                : `距下一站 ${Math.round(distToNextM)} m`}
            </span>
            <span>{focusedTrain.trainNumber}次</span>
          </div>
        </div>
      )}

      {/* Bottom-Center Sleek Playback, Camera & Driver Control Dock */}
      {viewTab === '3d' && focusedTrain && (
        <div
          style={{
            position: 'fixed',
            bottom: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            zIndex: 36,
          }}
        >
          {/* Compact Driver Master Controller Strip when in Cab or Manual mode */}
          {(cameraMode === 'cab' || focusedTrain.isPlayerDriven) && (
            <div
              className="glass-panel"
              style={{
                borderRadius: 14,
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', gap: 3 }}>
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
                    : 'rgba(15,23,42,0.75)';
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
                        width: 28,
                        padding: '5px 0',
                        borderRadius: 6,
                        fontSize: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: bg,
                        color: '#fff',
                        border: isSel ? '1px solid #fff' : '1px solid rgba(148,163,184,0.18)',
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <button
                className={`hud-btn ${focusedTrain.doorState !== 'closed' ? 'warn' : ''}`}
                style={{ padding: '5px 9px', fontSize: 11 }}
                onClick={() => {
                  if (!engineRef.current) return;
                  const ok = engineRef.current.toggleDoorsForTrain(focusedTrain);
                  if (!ok) showToast('请停稳在站台内再开关车门');
                }}
              >
                <DoorOpen size={12} />
                {focusedTrain.doorState === 'closed' ? '开门' : '关门'}
              </button>
              <button
                className="hud-btn"
                style={{ padding: '5px 8px', fontSize: 11 }}
                onClick={() => {
                  ensureAudioOn();
                  audioRef.current?.playHorn();
                }}
              >
                <Bell size={12} />
              </button>
              <button
                className={`hud-btn ${focusedTrain.headlightHigh ? 'active' : ''}`}
                style={{ padding: '5px 8px', fontSize: 11 }}
                onClick={() => {
                  focusedTrain.headlightHigh = !focusedTrain.headlightHigh;
                }}
              >
                <Lightbulb size={12} />
              </button>
              <button
                className={`hud-btn ${focusedTrain.atoEnabled ? 'active' : ''}`}
                style={{ padding: '5px 8px', fontSize: 11 }}
                onClick={() => {
                  focusedTrain.atoEnabled = !focusedTrain.atoEnabled;
                }}
              >
                ATO
              </button>
              <span className="tabular-nums" style={{ fontSize: 11, color: '#4ade80', fontWeight: 700, paddingLeft: 4 }}>
                限{limitKmh}
              </span>
            </div>
          )}

          {/* Camera Sub-view Pills (Passenger / Cab) */}
          {cameraMode === 'passenger' && (
            <div className="glass-panel" style={{ display: 'flex', gap: 4, padding: '4px 6px', borderRadius: 99 }}>
              {(['aisle', 'window', 'door'] as const).map((p) => (
                <button
                  key={p}
                  className={`hud-btn ${passengerPreset === p ? 'active' : ''}`}
                  style={{ border: 'none', borderRadius: 99, padding: '4px 10px', fontSize: 11 }}
                  onClick={() => {
                    setPassengerPreset(p);
                    if (rendererRef.current) rendererRef.current.passengerPreset = p;
                  }}
                >
                  {p === 'aisle' ? '车厢通道' : p === 'window' ? '靠窗观景' : '车门视角'}
                </button>
              ))}
            </div>
          )}
          {cameraMode === 'cab' && (
            <div className="glass-panel" style={{ display: 'flex', gap: 4, padding: '4px 6px', borderRadius: 99 }}>
              {(['seat', 'windscreen', 'instruments'] as const).map((p) => (
                <button
                  key={p}
                  className={`hud-btn ${cabPreset === p ? 'active' : ''}`}
                  style={{ border: 'none', borderRadius: 99, padding: '4px 10px', fontSize: 11 }}
                  onClick={() => {
                    setCabPreset(p);
                    if (rendererRef.current) rendererRef.current.cabPreset = p;
                  }}
                >
                  {p === 'seat' ? '司机座椅' : p === 'windscreen' ? '前挡风视野' : '仪表台特写'}
                </button>
              ))}
            </div>
          )}

          {/* Main Floating Bottom-Center Dock */}
          <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 8px', borderRadius: 14 }}>
            <button
              className="hud-btn"
              style={{ border: 'none', background: 'transparent', padding: '5px 7px' }}
              onClick={() => {
                const next = !paused;
                setPaused(next);
                if (engineRef.current) engineRef.current.timeScale = next ? 0 : timeScale;
              }}
              title={paused ? '继续' : '暂停'}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              className="hud-btn tabular-nums"
              style={{ border: 'none', background: 'transparent', padding: '5px 7px', fontSize: 11 }}
              onClick={() => {
                const next = timeScale === 1 ? 3 : 1;
                setTimeScale(next);
                setPaused(false);
                if (engineRef.current) engineRef.current.timeScale = next;
              }}
            >
              {timeScale}×
            </button>
            <div style={{ width: 1, height: 18, background: 'rgba(148,163,184,0.2)', margin: '0 2px' }} />

            <button
              className={`hud-btn ${cameraMode === 'chase' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 9px', fontSize: 11 }}
              onClick={() => switchCameraMode('chase')}
            >
              <Eye size={12} />
              外部
            </button>
            <button
              className={`hud-btn ${cameraMode === 'passenger' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 9px', fontSize: 11 }}
              onClick={() => {
                ensureAudioOn();
                switchCameraMode('passenger');
              }}
            >
              <User size={12} />
              乘客
            </button>
            <button
              className={`hud-btn ${cameraMode === 'cab' ? 'warn' : ''}`}
              style={{ border: 'none', padding: '5px 9px', fontSize: 11 }}
              onClick={() => {
                ensureAudioOn();
                switchCameraMode('cab');
              }}
            >
              <Gauge size={12} />
              驾驶
            </button>
            <button
              className={`hud-btn ${cameraMode === 'platform' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 9px', fontSize: 11 }}
              onClick={() => {
                ensureAudioOn();
                switchCameraMode('platform');
              }}
            >
              <TrainFront size={12} />
              站台
            </button>
            <button
              className={`hud-btn ${cameraMode === 'overview' ? 'active' : ''}`}
              style={{ border: 'none', padding: '5px 9px', fontSize: 11 }}
              onClick={() => switchCameraMode('overview')}
            >
              <Compass size={12} />
              3D鸟瞰
            </button>

            <div style={{ width: 1, height: 18, background: 'rgba(148,163,184,0.2)', margin: '0 2px' }} />
            <button
              className="hud-btn"
              style={{ border: 'none', background: 'transparent', padding: '5px 6px' }}
              onClick={() => skipTrainToStation(-1)}
              title="跳至上一站进站"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              className="hud-btn"
              style={{ border: 'none', background: 'transparent', padding: '5px 6px' }}
              onClick={() => skipTrainToStation(1)}
              title="跳至下一站进站"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Bottom-Right Mini-Map OR Fullscreen Dark-OSM Map */}
      <NetworkMapPanel
        dataset={dataset}
        trains={trains}
        selectedLineId={selectedLineId}
        focusedTrainId={focusedTrainId}
        fullscreen={viewTab === 'map'}
        onToggleFullscreen={() => setViewTab((v) => (v === 'map' ? '3d' : 'map'))}
        onSelectLine={(lineId) => setSelectedLineId(lineId)}
        onBoardTrain={(tid, mode) => boardTrain(tid, mode)}
        onJumpToStation={(lid, st) => jumpToStation(lid, st)}
      />
    </div>
  );
}
