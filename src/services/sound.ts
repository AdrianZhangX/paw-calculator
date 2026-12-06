class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private tone(freq: number, startOffset: number, duration: number, type: OscillatorType, volume: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDeal() {
    this.tone(360, 0, 0.055, 'triangle', 0.045);
  }

  playCorrect(streak: number) {
    const semitoneLift = Math.min(streak - 1, 6);
    const ratio = Math.pow(2, semitoneLift / 12);
    this.tone(523.25 * ratio, 0, 0.14, 'sine', 0.09);
    this.tone(659.25 * ratio, 0.07, 0.16, 'sine', 0.09);
    this.tone(783.99 * ratio, 0.14, 0.22, 'triangle', 0.08);
  }

  playWrong() {
    this.tone(240, 0, 0.14, 'triangle', 0.08);
    this.tone(185, 0.09, 0.2, 'triangle', 0.08);
  }

  playFinish() {
    this.tone(523.25, 0, 0.14, 'triangle', 0.08);
    this.tone(659.25, 0.09, 0.14, 'triangle', 0.08);
    this.tone(783.99, 0.18, 0.16, 'triangle', 0.08);
    this.tone(1046.5, 0.28, 0.34, 'sine', 0.1);
  }
}

export const soundEngine = new SoundEngine();
