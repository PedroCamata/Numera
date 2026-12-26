class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playFlip(): void {
    this.playTone(420, 0.065, 'sine', 0.045);
  }

  public playStart(): void {
    this.playTone(330, 0.09, 'triangle', 0.04, 0);
    this.playTone(262, 0.12, 'sine', 0.035, 0.06);
  }

  public playMatch(): void {
    this.playTone(523.25, 0.16, 'sine', 0.06, 0);
    this.playTone(659.25, 0.22, 'sine', 0.055, 0.075);
  }

  public playMismatch(): void {
    this.playTone(220, 0.12, 'triangle', 0.04, 0);
    this.playTone(196, 0.14, 'triangle', 0.035, 0.07);
  }

  public playComplete(): void {
    this.playTone(523.25, 0.26, 'sine', 0.055, 0);
    this.playTone(659.25, 0.28, 'sine', 0.055, 0.09);
    this.playTone(783.99, 0.34, 'sine', 0.055, 0.18);
    this.playTone(1046.5, 0.48, 'sine', 0.05, 0.27);
  }

  public playNote(): void {
    this.playTone(580, 0.04, 'sine', 0.028);
  }

  public playHint(): void {
    this.playTone(660, 0.12, 'sine', 0.045, 0);
    this.playTone(880, 0.18, 'sine', 0.04, 0.065);
  }
}

export const soundEngine = new SoundEngine();
