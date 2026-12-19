import type { SoundEffectType } from '../types/game';

/**
 * Procedural HD Web Audio API Synthesizer + Console BGM Sequencer.
 * Generates all laboratory soundscapes, video-game SFX, and synthwave console BGM without external audio files.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private humOsc1: OscillatorNode | null = null;
  private humOsc2: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private sfxEnabled = true;
  private humEnabled = false;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.55;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.16;
      this.musicGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setHumEnabled(enabled: boolean): void {
    this.humEnabled = enabled;
    if (enabled) {
      this.startHum();
    } else {
      this.stopHum();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public startMusic(): void {
    if (!this.musicEnabled || typeof window === 'undefined') return;
    if (this.musicTimer !== null) return;

    // 16-step retro-quantum console synthwave progression (D minor -> Bb -> C -> A)
    const bassPattern = [
      73.42, 73.42, 146.83, 73.42,
      58.27, 58.27, 116.54, 58.27,
      65.41, 65.41, 130.81, 65.41,
      55.0, 55.0, 110.0, 65.41,
    ];
    const leadPattern = [
      293.66, 349.23, 440.0, 523.25,
      466.16, 349.23, 293.66, 440.0,
      392.0, 329.63, 261.63, 392.0,
      440.0, 349.23, 329.63, 293.66,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.musicGain || ctx.state !== 'running') return;

      const step = this.musicStep % 16;
      this.musicStep += 1;
      const now = ctx.currentTime;

      // Bass pulse (warm lowpass sawtooth)
      const bassOsc = ctx.createOscillator();
      const bassFilter = ctx.createBiquadFilter();
      const bassEnv = ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassPattern[step], now);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(340, now);
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.linearRampToValueAtTime(0.24, now + 0.015);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassEnv);
      bassEnv.connect(this.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + 0.17);

      // Console arpeggio lead
      const leadOsc = ctx.createOscillator();
      const leadEnv = ctx.createGain();
      leadOsc.type = step % 2 === 0 ? 'square' : 'triangle';
      leadOsc.frequency.setValueAtTime(leadPattern[step], now);
      leadEnv.gain.setValueAtTime(0.001, now);
      leadEnv.gain.linearRampToValueAtTime(step % 4 === 0 ? 0.14 : 0.09, now + 0.01);
      leadEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      leadOsc.connect(leadEnv);
      leadEnv.connect(this.musicGain);
      leadOsc.start(now);
      leadOsc.stop(now + 0.16);

      // Soft kick on downbeats
      if (step % 4 === 0) {
        const kick = ctx.createOscillator();
        const kEnv = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(115, now);
        kick.frequency.exponentialRampToValueAtTime(36, now + 0.09);
        kEnv.gain.setValueAtTime(0.22, now);
        kEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        kick.connect(kEnv);
        kEnv.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.11);
      }
    }, 175);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public startHum(): void {
    if (!this.humEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.humOsc1) return;

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.001, ctx.currentTime);
    humGain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 2.5;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 54;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 108.5;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(humGain);
    humGain.connect(this.masterGain);

    osc1.start();
    osc2.start();

    this.humOsc1 = osc1;
    this.humOsc2 = osc2;
    this.humGain = humGain;
    this.humFilter = filter;
  }

  public updateHumIntensity(temperatureC: number, integrityPct: number): void {
    if (!this.ctx || !this.humOsc1 || !this.humOsc2 || !this.humFilter) return;
    const now = this.ctx.currentTime;
    const heatFactor = Math.max(0, Math.min(1, (temperatureC + 40) / 1500));
    const dangerFactor = Math.max(0, Math.min(1, (100 - integrityPct) / 100));
    const baseFreq = 52 + heatFactor * 26 + dangerFactor * 18;
    this.humOsc1.frequency.setTargetAtTime(baseFreq, now, 0.25);
    this.humOsc2.frequency.setTargetAtTime(baseFreq * 2.01, now, 0.25);
    this.humFilter.frequency.setTargetAtTime(150 + heatFactor * 220 + dangerFactor * 160, now, 0.25);
  }

  public stopHum(): void {
    if (!this.ctx || !this.humOsc1 || !this.humGain) return;
    const now = this.ctx.currentTime;
    try {
      this.humGain.gain.setValueAtTime(Math.max(0.001, this.humGain.gain.value), now);
      this.humGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      const o1 = this.humOsc1;
      const o2 = this.humOsc2;
      setTimeout(() => {
        try {
          o1?.stop();
          o2?.stop();
          o1?.disconnect();
          o2?.disconnect();
        } catch {
          // ignore cleanup errors
        }
      }, 280);
    } catch {
      // ignore
    }
    this.humOsc1 = null;
    this.humOsc2 = null;
    this.humGain = null;
    this.humFilter = null;
  }

  public play(type: SoundEffectType): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (this.humEnabled && !this.humOsc1) {
      this.startHum();
    }
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusic();
    }

    const now = ctx.currentTime;
    switch (type) {
      case 'click':
        this.playClick(ctx, now);
        break;
      case 'bubble':
        this.playBubbles(ctx, now);
        break;
      case 'ignition':
        this.playExplosion(ctx, now);
        break;
      case 'freeze':
        this.playFreeze(ctx, now);
        break;
      case 'zap':
        this.playElectricArc(ctx, now);
        break;
      case 'alarm':
        this.playAlarm(ctx, now);
        break;
      case 'vacuum':
        this.playVacuum(ctx, now);
        break;
      case 'victory':
        this.playVictoryFanfare(ctx, now);
        break;
      case 'step':
        this.playStep(ctx, now);
        break;
      case 'laser':
        this.playLaserBeam(ctx, now);
        break;
      case 'hologram':
        this.playHologramChime(ctx, now);
        break;
      case 'chest':
        this.playChestOpen(ctx, now);
        break;
      case 'key':
        this.playKeyPickup(ctx, now);
        break;
      case 'door':
        this.playBlastDoor(ctx, now);
        break;
      case 'powerup':
        this.playPowerUnlock(ctx, now);
        break;
      case 'gather':
        this.playGatherPing(ctx, now);
        break;
      case 'ageup':
        this.playAgeAdvance(ctx, now);
        break;
      case 'beacon':
        this.playBeaconDeploy(ctx, now);
        break;
    }
  }

  private playClick(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  private playBubbles(ctx: AudioContext, now: number): void {
    for (let i = 0; i < 6; i++) {
      const start = now + i * 0.07 + Math.random() * 0.03;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const base = 260 + Math.random() * 340;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, start);
      osc.frequency.exponentialRampToValueAtTime(base * 2.1, start + 0.08);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.095);
    }
  }

  private playExplosion(ctx: AudioContext, now: number): void {
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    sub.connect(subGain);
    subGain.connect(this.masterGain!);
    sub.start(now);
    sub.stop(now + 0.72);

    const bufferSize = Math.floor(ctx.sampleRate * 0.75);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.65);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.5, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain!);
    noise.start(now);
  }

  private playFreeze(ctx: AudioContext, now: number): void {
    const freqs = [1760, 2349, 3136, 4186];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.35);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  private playElectricArc(ctx: AudioContext, now: number): void {
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(480 + Math.random() * 700, t);
      osc.frequency.linearRampToValueAtTime(120 + Math.random() * 200, t + 0.045);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.055);
    }
  }

  private playAlarm(ctx: AudioContext, now: number): void {
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(660, t);
      osc.frequency.setValueAtTime(520, t + 0.09);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.19);
    }
  }

  private playVacuum(ctx: AudioContext, now: number): void {
    const bufferSize = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.48);
    filter.Q.value = 3;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    noise.start(now);
  }

  private playVictoryFanfare(ctx: AudioContext, now: number): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.095;
      const dur = idx === notes.length - 1 ? 0.65 : 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }

  private playStep(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 105 + (Math.random() - 0.5) * 16;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.045);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  private playLaserBeam(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1240, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  private playHologramChime(ctx: AudioContext, now: number): void {
    const freqs = [440, 554.37, 659.25, 880, 1108.73];
    freqs.forEach((f, idx) => {
      const start = now + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  private playChestOpen(ctx: AudioContext, now: number): void {
    const notes = [392.0, 493.88, 587.33, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const start = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (idx === 4 ? 0.45 : 0.16));
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  private playKeyPickup(ctx: AudioContext, now: number): void {
    [987.77, 1318.51].forEach((f, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  private playBlastDoor(ctx: AudioContext, now: number): void {
    const servo = ctx.createOscillator();
    const sGain = ctx.createGain();
    servo.type = 'sawtooth';
    servo.frequency.setValueAtTime(95, now);
    servo.frequency.linearRampToValueAtTime(220, now + 0.35);
    sGain.gain.setValueAtTime(0.22, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    servo.connect(sGain);
    sGain.connect(this.masterGain!);
    servo.start(now);
    servo.stop(now + 0.44);
  }

  private playPowerUnlock(ctx: AudioContext, now: number): void {
    const sweep = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    sweep.forEach((f, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  private playGatherPing(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.09);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  private playAgeAdvance(ctx: AudioContext, now: number): void {
    const chord = [293.66, 440.0, 587.33, 880.0];
    chord.forEach((f, idx) => {
      const start = now + idx * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  }

  private playBeaconDeploy(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(1440, now + 0.2);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(now);
    osc.stop(now + 0.28);
  }
}

export const soundEngine = new SoundEngine();
