import type { CameraMode, MotorTone, SimTrain } from '../types/metro';
import type { TrainAudioEvent } from '../sim/scheduleEngine';

export class MetroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Continuous synthesis nodes
  private motorOsc1: OscillatorNode | null = null;
  private motorOsc2: OscillatorNode | null = null;
  private motorOsc3: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;
  private motorFilter: BiquadFilterNode | null = null;

  private railNoiseSrc: AudioBufferSourceNode | null = null;
  private railFilter: BiquadFilterNode | null = null;
  private railGain: GainNode | null = null;

  private windNoiseSrc: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private brakeNoiseSrc: AudioBufferSourceNode | null = null;
  private brakeFilter: BiquadFilterNode | null = null;
  private brakeGain: GainNode | null = null;

  private flangeOsc: OscillatorNode | null = null;
  private flangeGain: GainNode | null = null;

  public enabled = false;
  public voiceAnnouncements = true;
  private prevSpeedMps = 0;
  private distAccumM = 0;
  private brakeReleasePlayed = true;

  public async setEnabled(enable: boolean): Promise<void> {
    this.enabled = enable;
    if (enable) {
      await this.ensureInitialized();
      if (this.ctx?.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.65, this.ctx.currentTime, 0.08);
      }
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.ratio.value = 4;
    this.masterGain.connect(compressor);
    compressor.connect(this.ctx.destination);

    // 3-second pink/brown noise buffer for rail rumble, tunnel wind, pneumatic doors & brakes
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 3;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }

    // 1. VVVF Traction Motor Oscillators
    this.motorFilter = this.ctx.createBiquadFilter();
    this.motorFilter.type = 'bandpass';
    this.motorFilter.frequency.value = 600;
    this.motorFilter.Q.value = 1.6;

    this.motorGain = this.ctx.createGain();
    this.motorGain.gain.value = 0;

    this.motorOsc1 = this.ctx.createOscillator();
    this.motorOsc2 = this.ctx.createOscillator();
    this.motorOsc3 = this.ctx.createOscillator();
    this.motorOsc1.type = 'sawtooth';
    this.motorOsc2.type = 'triangle';
    this.motorOsc3.type = 'sine';

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();
    const g3 = this.ctx.createGain();
    g1.gain.value = 0.24;
    g2.gain.value = 0.45;
    g3.gain.value = 0.35;

    this.motorOsc1.connect(g1).connect(this.motorFilter);
    this.motorOsc2.connect(g2).connect(this.motorFilter);
    this.motorOsc3.connect(g3).connect(this.motorFilter);
    this.motorFilter.connect(this.motorGain).connect(this.masterGain);
    this.motorOsc1.start();
    this.motorOsc2.start();
    this.motorOsc3.start();

    // 2. Wheel-on-Rail Rolling Rumble
    this.railNoiseSrc = this.ctx.createBufferSource();
    this.railNoiseSrc.buffer = this.noiseBuffer;
    this.railNoiseSrc.loop = true;
    this.railFilter = this.ctx.createBiquadFilter();
    this.railFilter.type = 'lowpass';
    this.railFilter.frequency.value = 180;
    this.railGain = this.ctx.createGain();
    this.railGain.gain.value = 0;
    this.railNoiseSrc.connect(this.railFilter).connect(this.railGain).connect(this.masterGain);
    this.railNoiseSrc.start();

    // 3. Tunnel Wind Rush
    this.windNoiseSrc = this.ctx.createBufferSource();
    this.windNoiseSrc.buffer = this.noiseBuffer;
    this.windNoiseSrc.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 340;
    this.windFilter.Q.value = 0.7;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    this.windNoiseSrc.connect(this.windFilter).connect(this.windGain).connect(this.masterGain);
    this.windNoiseSrc.start();

    // 4. Friction Brake Pad Hiss / Squeal
    this.brakeNoiseSrc = this.ctx.createBufferSource();
    this.brakeNoiseSrc.buffer = this.noiseBuffer;
    this.brakeNoiseSrc.loop = true;
    this.brakeFilter = this.ctx.createBiquadFilter();
    this.brakeFilter.type = 'bandpass';
    this.brakeFilter.frequency.value = 2600;
    this.brakeFilter.Q.value = 4.8;
    this.brakeGain = this.ctx.createGain();
    this.brakeGain.gain.value = 0;
    this.brakeNoiseSrc.connect(this.brakeFilter).connect(this.brakeGain).connect(this.masterGain);
    this.brakeNoiseSrc.start();

    // 5. Curve Flange Squeal
    this.flangeOsc = this.ctx.createOscillator();
    this.flangeOsc.type = 'sine';
    this.flangeOsc.frequency.value = 2950;
    this.flangeGain = this.ctx.createGain();
    this.flangeGain.gain.value = 0;
    this.flangeOsc.connect(this.flangeGain).connect(this.masterGain);
    this.flangeOsc.start();
  }

  /**
   * Updates continuous motor, wheel/rail, wind, and braking synthesis at 60fps.
   */
  public update(
    train: SimTrain | undefined,
    motorTone: MotorTone,
    cameraMode: CameraMode,
    dtSec: number
  ): void {
    if (!this.enabled || !this.ctx || !this.motorGain || !this.railGain || !this.windGain || !this.brakeGain || !this.flangeGain) {
      return;
    }

    const now = this.ctx.currentTime;
    if (!train || cameraMode === 'overview') {
      this.motorGain.gain.setTargetAtTime(0, now, 0.15);
      this.railGain.gain.setTargetAtTime(0, now, 0.15);
      this.windGain.gain.setTargetAtTime(0, now, 0.15);
      this.brakeGain.gain.setTargetAtTime(0, now, 0.15);
      this.flangeGain.gain.setTargetAtTime(0, now, 0.15);
      return;
    }

    // Distance/enclosure gain scaling
    const envScale =
      cameraMode === 'cab' ? 0.92 : cameraMode === 'passenger' ? 0.72 : cameraMode === 'platform' ? 0.55 : 0.65;

    const speed = train.speedMps;
    const kmh = speed * 3.6;
    const accel = (speed - this.prevSpeedMps) / Math.max(0.008, dtSec);
    this.prevSpeedMps = speed;

    const isTraction = train.throttleNotch > 0 || accel > 0.15;
    const isBraking = train.throttleNotch < 0 || accel < -0.15;

    // 1. VVVF Traction Inverter & Regenerative Braking Pitch
    if (speed > 0.25 && (isTraction || isBraking)) {
      let baseF = 160;
      let sweep = kmh * 11.5;
      // Authentic stepped VVVF switching gear feel at low speeds (0-25 km/h)
      if (motorTone === 'gto_classic' && kmh < 28) {
        const step = kmh < 9 ? 185 : kmh < 17 ? 278 : 415;
        baseF = step;
        sweep = (kmh % 9) * 6;
      } else if (motorTone === 'sic_modern' || motorTone === 'high_speed') {
        baseF = 240;
        sweep = kmh * 14.2;
      } else if (motorTone === 'maglev_hum') {
        baseF = 110;
        sweep = kmh * 6.5;
      } else if (motorTone === 'linear_motor') {
        baseF = 195;
        sweep = kmh * 12.8;
      }

      const f = Math.min(2400, baseF + sweep);
      this.motorOsc1!.frequency.setTargetAtTime(f, now, 0.03);
      this.motorOsc2!.frequency.setTargetAtTime(f * 1.5, now, 0.03);
      this.motorOsc3!.frequency.setTargetAtTime(f * 0.5, now, 0.03);
      this.motorFilter!.frequency.setTargetAtTime(Math.min(3400, f * 1.4), now, 0.04);

      const loadFactor = isTraction ? 0.13 : 0.11;
      const fadeLow = Math.min(1, speed / 1.8);
      this.motorGain.gain.setTargetAtTime(loadFactor * fadeLow * envScale, now, 0.06);
    } else {
      this.motorGain.gain.setTargetAtTime(0.008 * Math.min(1, speed / 6) * envScale, now, 0.12);
    }

    // 2. Wheel-on-Rail Rolling Rumble + Rail Joint "Kuang-Dang" Impulses every 25m
    const speedNorm = Math.min(1.5, kmh / 70);
    this.railFilter!.frequency.setTargetAtTime(140 + kmh * 4.2, now, 0.08);
    this.railGain.gain.setTargetAtTime((speed > 0.4 ? 0.18 * speedNorm : 0) * envScale, now, 0.08);

    this.distAccumM += speed * dtSec;
    if (this.distAccumM >= 25 && speed > 1.5) {
      this.distAccumM %= 25;
      this.triggerRailJointClack(speedNorm * envScale);
    }

    // 3. Tunnel Wind Rush
    const inTunnel = train.worldY < -1.0;
    const windAmt = (inTunnel ? 0.18 : 0.09) * Math.pow(speedNorm, 1.45) * envScale;
    this.windFilter!.frequency.setTargetAtTime(240 + kmh * 5.5, now, 0.08);
    this.windGain.gain.setTargetAtTime(speed > 2 ? windAmt : 0, now, 0.1);

    // 4. Station Approach Friction Brake Squeal & Final Stop Air Release
    if (isBraking && speed > 0.3 && kmh < 22) {
      const frictionAmt = 0.085 * (1 - kmh / 24) * envScale;
      this.brakeGain.gain.setTargetAtTime(frictionAmt, now, 0.05);
      this.brakeReleasePlayed = false;
    } else {
      this.brakeGain.gain.setTargetAtTime(0, now, 0.06);
      if (!this.brakeReleasePlayed && speed <= 0.15 && train.atStationIdx !== null) {
        this.brakeReleasePlayed = true;
        this.triggerPneumaticBrakeRelease(envScale);
      }
    }

    // 5. Curve Flange Squeal
    const curv = Math.abs(train.curvature);
    if (curv > 0.0022 && speed > 4) {
      const sq = Math.min(0.035, (curv - 0.0022) * 14) * envScale;
      this.flangeOsc!.frequency.setTargetAtTime(2600 + kmh * 12, now, 0.1);
      this.flangeGain.gain.setTargetAtTime(sq, now, 0.1);
    } else {
      this.flangeGain.gain.setTargetAtTime(0, now, 0.1);
    }
  }

  private triggerRailJointClack(intensity: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Double axle thud ("kuang-dang")
    for (const offset of [0, 0.095]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now + offset);
      osc.frequency.exponentialRampToValueAtTime(42, now + offset + 0.065);
      g.gain.setValueAtTime(0.18 * Math.min(1, intensity), now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.075);
      osc.connect(g).connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.085);
    }
  }

  private triggerPneumaticBrakeRelease(scale: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16 * scale, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(f).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.6);
  }

  public playDoorOpeningSound(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Pleasant arrival chime + pneumatic door slide hiss
    this.playTone(784, now, 0.14, 0.12);
    this.playTone(1046.5, now + 0.13, 0.24, 0.12);
    this.playDoorSlideNoise(now + 0.2, 0.85, 0.14);
  }

  public playDoorClosingSound(): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    // Classic Beijing Subway rhythmic warning beeps ("嘀-嘀-嘀-嘀")
    for (let i = 0; i < 4; i++) {
      this.playTone(1860, now + i * 0.24, 0.11, 0.14);
    }
    // Pneumatic close slide + heavy mechanical lock clunk at end
    this.playDoorSlideNoise(now + 0.55, 1.05, 0.16);
    const clunk = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clunk.type = 'sine';
    clunk.frequency.setValueAtTime(125, now + 1.58);
    clunk.frequency.exponentialRampToValueAtTime(38, now + 1.72);
    cg.gain.setValueAtTime(0.28, now + 1.58);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 1.75);
    clunk.connect(cg).connect(this.masterGain);
    clunk.start(now + 1.58);
    clunk.stop(now + 1.78);
  }

  public playHorn(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Dual-tone Beijing metro electric horn (311Hz + 415Hz)
    for (const freq of [311, 415]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1350;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.04);
      g.gain.setValueAtTime(0.14, now + 0.52);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(lp).connect(g).connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.75);
    }
  }

  public handleTrainEvent(ev: TrainAudioEvent): void {
    if (!this.enabled) return;
    if (ev.type === 'door_opening') {
      this.playDoorOpeningSound();
      if (this.voiceAnnouncements && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(
            `列车到达，${ev.stationName}站。下一站，${ev.nextStationName}。`
          );
          utter.lang = 'zh-CN';
          utter.rate = 1.05;
          utter.volume = 0.75;
          window.speechSynthesis.speak(utter);
        } catch {
          // ignore speech synthesis restrictions
        }
      }
    } else if (ev.type === 'door_closing') {
      this.playDoorClosingSound();
    }
  }

  private playTone(freq: number, startTime: number, dur: number, vol: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.connect(g).connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private playDoorSlideNoise(startTime: number, dur: number, vol: number): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400;
    f.Q.value = 1.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.08);
    g.gain.setValueAtTime(vol * 0.7, startTime + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    src.connect(f).connect(g).connect(this.masterGain);
    src.start(startTime);
    src.stop(startTime + dur + 0.05);
  }
}
