import { effect, Injectable, signal } from '@angular/core';

export type TimeSignature = 3 | 4;
export type MetroMode = 'normal' | 'training' | 'silent';
export type Subdivision = 'quarter' | 'eighths' | 'triplet';

@Injectable({ providedIn: 'root' })
export class MetronomeService {
  private readonly audioCtx = new (window.AudioContext ||
    (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();

  readonly bpm = signal(100);
  readonly timeSignature = signal<TimeSignature>(4);
  readonly mode = signal<MetroMode>('normal');
  readonly subdivision = signal<Subdivision>('quarter');

  readonly trainingEnabled = signal(false);
  readonly trainingSilentBars = signal(4);
  readonly trainingNormalBars = signal(4);
  readonly trainingSilentRandom = signal(0);
  readonly trainingNormalRandom = signal(0);

  readonly silentEnabled = signal(false);
  readonly silentOnBars = signal(2);
  readonly silentOffBars = signal(2);
  readonly randomEnabled = signal(false);

  readonly isPlaying = signal(false);
  readonly currentBeat = signal(1);
  readonly currentBar = signal(1);
  readonly isAccent = signal(true);
  readonly isSilentBeat = signal(false);

  private timer: ReturnType<typeof setInterval> | null = null;
  private beatInterval = 600;
  private phase: 'silent' | 'normal' | 'on' | 'off' = 'normal';
  private phaseBarsRemaining = 0;
  private wakeLock: WakeLockSentinel | null = null;

  private onAccentFlash: (() => void) | null = null;
  private onNormalFlash: (() => void) | null = null;

  constructor() {
    this.loadPersisted();

    effect(() => localStorage.setItem('franconomo_bpm', String(this.bpm())));
    effect(() => localStorage.setItem('franconomo_ts', String(this.timeSignature())));
    effect(() => localStorage.setItem('franconomo_mode', this.mode()));
    effect(() => localStorage.setItem('franconomo_training', String(this.trainingEnabled())));
    effect(() => localStorage.setItem('franconomo_tsb', String(this.trainingSilentBars())));
    effect(() => localStorage.setItem('franconomo_tnb', String(this.trainingNormalBars())));
    effect(() => localStorage.setItem('franconomo_silent', String(this.silentEnabled())));
    effect(() => localStorage.setItem('franconomo_sob', String(this.silentOnBars())));
    effect(() => localStorage.setItem('franconomo_sofb', String(this.silentOffBars())));
    effect(() => localStorage.setItem('franconomo_random', String(this.randomEnabled())));

    effect(() => {
      this.beatInterval = 60000 / this.bpm();
      if (this.isPlaying()) this.restartTimer();
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.isPlaying()) this.requestWakeLock();
    });
  }

  private loadPersisted(): void {
    const get = (key: string, def: string): string =>
      localStorage.getItem(key) ?? def;

    const bpm = Number(get('franconomo_bpm', '100'));
    if (Number.isFinite(bpm)) this.bpm.set(Math.min(240, Math.max(40, Math.round(bpm))));

    const tsRaw = get('franconomo_ts', '4');
    const ts: TimeSignature = (tsRaw === '3' ? 3 : 4);
    this.timeSignature.set(ts);

    const modeRaw = get('franconomo_mode', 'normal');
    const mode = modeRaw === 'normal' || modeRaw === 'training' || modeRaw === 'silent' ? modeRaw : 'normal';
    this.mode.set(mode);

    this.trainingEnabled.set(get('franconomo_training', 'false') === 'true');
    this.trainingSilentBars.set(Math.max(1, Number(get('franconomo_tsb', '4')) || 4));
    this.trainingNormalBars.set(Math.max(1, Number(get('franconomo_tnb', '4')) || 4));

    this.silentEnabled.set(get('franconomo_silent', 'false') === 'true');
    this.silentOnBars.set(Math.max(1, Number(get('franconomo_sob', '2')) || 2));
    this.silentOffBars.set(Math.max(1, Number(get('franconomo_sofb', '2')) || 2));
    this.randomEnabled.set(get('franconomo_random', 'false') === 'true');
  }

  setFlashHandlers(accent: () => void, normal: () => void) {
    this.onAccentFlash = accent;
    this.onNormalFlash = normal;
  }

  private playSound(accent: boolean, delay = 0, volume = 0.35): void {
    try {
      const ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const freq = accent ? 880 : 440;
      const now = ctx.currentTime + delay;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Audio may be blocked by browser; silently ignore
    }
  }

  private flash(accent: boolean): void {
    if (accent && this.onAccentFlash) this.onAccentFlash();
    else if (!accent && this.onNormalFlash) this.onNormalFlash();
  }

  private tick(): void {
    let beat = this.currentBeat() + 1;
    let bar = this.currentBar();
    let accent = false;

    if (beat > this.timeSignature()) {
      beat = 1;
      bar += 1;
      this.advancePhase();
    }

    accent = beat === 1;

    this.currentBeat.set(beat);
    this.currentBar.set(bar);
    this.isAccent.set(accent);

    const silent = this.isSilentBeat();
    if (!silent) {
      this.playSound(accent);
      this.flash(accent);

      const subdivision = this.subdivision();
      if (subdivision === 'eighths') {
        this.playSound(false, this.beatInterval / 2000, 0.15);
      } else if (subdivision === 'triplet') {
        this.playSound(false, (this.beatInterval * 2) / 3000, 0.15);
      }
    }
  }

  private advancePhase(): void {
    if (!this.trainingEnabled() && !this.silentEnabled()) return;

    this.phaseBarsRemaining -= 1;

    if (this.phaseBarsRemaining <= 0) {
      if (this.mode() === 'training') {
        this.phase = this.phase === 'silent' ? 'normal' : 'silent';
        this.phaseBarsRemaining =
          this.phase === 'silent'
            ? (() => { const v = this.randomizeBarCount(this.trainingSilentBars()); this.trainingSilentRandom.set(v); return v; })()
            : (() => { const v = this.randomizeBarCount(this.trainingNormalBars()); this.trainingNormalRandom.set(v); return v; })();
      } else if (this.mode() === 'silent') {
        this.phase = this.phase === 'on' ? 'off' : 'on';
        this.phaseBarsRemaining =
          this.phase === 'on' ? this.randomizeBarCount(this.silentOnBars()) : this.randomizeBarCount(this.silentOffBars());
      }
    }

    this.updateSilentBeat();
  }

  private updateSilentBeat(): void {
    let silent = false;
    if (this.phase === 'silent') silent = true;
    if (this.phase === 'off') silent = true;
    this.isSilentBeat.set(silent);
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private randomizeBarCount(fixed: number): number {
    if (!this.randomEnabled()) return fixed;
    const offset = Math.round((Math.random() * 2 - 1) * fixed);
    return Math.max(1, fixed + offset);
  }

  private startTimer(): void {
    this.stopTimer();
    this.timer = setInterval(() => this.tick(), this.beatInterval);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private restartTimer(): void {
    this.stopTimer();
    this.startTimer();
  }

  private async requestWakeLock(): Promise<void> {
    if (!('wakeLock' in navigator)) return;
    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener('release', () => {
        this.wakeLock = null;
        if (this.isPlaying()) this.requestWakeLock();
      });
    } catch {
      // Wake lock not supported or denied by the user/browser
    }
  }

  private releaseWakeLock(): void {
    if (this.wakeLock) {
      this.wakeLock.release().then(() => {
        this.wakeLock = null;
      });
      this.wakeLock = null;
    }
  }

  start(): void {
    if (this.isPlaying()) return;

    if (this.trainingEnabled()) {
      this.phase = 'normal';
      const n = this.randomizeBarCount(this.trainingNormalBars());
      this.trainingNormalRandom.set(n);
      this.phaseBarsRemaining = n;
    } else if (this.silentEnabled()) {
      this.phase = 'on';
      this.phaseBarsRemaining = this.randomizeBarCount(this.silentOnBars());
    } else {
      this.phase = 'normal';
    }
    this.currentBeat.set(0);
    this.currentBar.set(1);
    this.updateSilentBeat();

    this.isPlaying.set(true);
    this.startTimer();
    this.tick();
    this.requestWakeLock();
  }

  stop(): void {
    this.isPlaying.set(false);
    this.stopTimer();
    this.releaseWakeLock();
    this.currentBeat.set(1);
    this.currentBar.set(1);
    this.isAccent.set(true);
    this.isSilentBeat.set(false);
    this.phase = 'normal';
    this.phaseBarsRemaining = 0;
  }

  toggle(): void {
    if (this.isPlaying()) this.stop();
    else this.start();
  }

  setBpm(value: number): void {
    this.bpm.set(Math.min(240, Math.max(40, Math.round(value))));
  }

  adjustBpm(delta: number): void {
    this.setBpm(this.bpm() + delta);
  }

  setTimeSignature(sig: TimeSignature): void {
    this.timeSignature.set(sig);
    if (this.isPlaying()) this.currentBeat.set(1);
  }

  cycleSubdivision(): void {
    const order: Subdivision[] = ['quarter', 'eighths', 'triplet'];
    const current = order.indexOf(this.subdivision());
    this.subdivision.set(order[(current + 1) % order.length]);
  }

  setTraining(enabled: boolean): void {
    this.trainingEnabled.set(enabled);
    if (enabled) this.mode.set('training');
    else {
      if (this.mode() === 'training' || this.mode() === 'silent') this.mode.set('normal');
      this.phase = 'normal';
    }
    if (this.isPlaying()) this.restartTimer();
  }

  setRandom(enabled: boolean): void {
    this.randomEnabled.set(enabled);
  }

  setTrainingSilentBars(value: number): void {
    this.trainingSilentBars.set(Math.max(1, Math.round(value)));
  }

  setTrainingNormalBars(value: number): void {
    this.trainingNormalBars.set(Math.max(1, Math.round(value)));
  }

  setSilentMode(enabled: boolean): void {
    this.silentEnabled.set(enabled);
    if (enabled) this.mode.set('silent');
    else if (this.mode() === 'silent') this.mode.set('normal');
    if (this.isPlaying()) this.restartTimer();
  }

  setSilentOnBars(value: number): void {
    this.silentOnBars.set(Math.max(1, Math.round(value)));
  }

  setSilentOffBars(value: number): void {
    this.silentOffBars.set(Math.max(1, Math.round(value)));
  }
}
