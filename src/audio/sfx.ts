class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPickup() {
    this.tone(440, 0.08, 'triangle', 0.07);
    this.tone(660, 0.1, 'triangle', 0.07, 0.05);
  }

  playDrop() {
    this.tone(320, 0.09, 'sine', 0.06);
  }

  playCrimpClick() {
    this.tone(180, 0.06, 'square', 0.06);
    this.tone(820, 0.08, 'triangle', 0.08, 0.04);
  }

  playLanPin(pin: number) {
    this.tone(520 + pin * 55, 0.07, 'sine', 0.06);
  }

  playLaptopConnected() {
    this.tone(523.25, 0.12, 'triangle', 0.08);
    this.tone(659.25, 0.12, 'triangle', 0.08, 0.08);
    this.tone(783.99, 0.22, 'triangle', 0.09, 0.16);
  }

  playStumble() {
    this.tone(160, 0.14, 'sawtooth', 0.09);
    this.tone(95, 0.2, 'sawtooth', 0.08, 0.08);
  }

  playBlackout() {
    this.tone(220, 0.25, 'sawtooth', 0.08);
    this.tone(110, 0.45, 'sawtooth', 0.07, 0.15);
  }

  playPowerRestore() {
    this.tone(240, 0.12, 'triangle', 0.08);
    this.tone(480, 0.16, 'triangle', 0.09, 0.08);
    this.tone(720, 0.2, 'sine', 0.08, 0.18);
  }

  playOverheatAlarm() {
    this.tone(880, 0.11, 'square', 0.05);
    this.tone(660, 0.11, 'square', 0.05, 0.14);
  }

  playCliCommand() {
    this.tone(980, 0.04, 'square', 0.04);
  }

  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;

  playScooterStart() {
    this.tone(130, 0.08, 'sawtooth', 0.05);
    this.tone(195, 0.14, 'triangle', 0.06, 0.06);
  }

  playHorn() {
    this.tone(440, 0.09, 'sawtooth', 0.055);
    this.tone(554.37, 0.09, 'sawtooth', 0.05, 0.01);
    this.tone(440, 0.14, 'sawtooth', 0.055, 0.12);
    this.tone(554.37, 0.14, 'sawtooth', 0.05, 0.13);
  }

  playTicketNotif() {
    this.tone(659.25, 0.08, 'sine', 0.07);
    this.tone(880, 0.12, 'sine', 0.075, 0.07);
  }

  playCashEarned() {
    this.tone(783.99, 0.08, 'triangle', 0.07);
    this.tone(1046.5, 0.12, 'triangle', 0.08, 0.06);
    this.tone(1318.5, 0.18, 'sine', 0.07, 0.12);
  }

  playShutter() {
    this.tone(1250, 0.025, 'square', 0.045);
    this.tone(620, 0.04, 'triangle', 0.055, 0.03);
  }

  playShowerSplash() {
    this.tone(520, 0.09, 'sine', 0.04);
    this.tone(680, 0.11, 'sine', 0.04, 0.07);
    this.tone(860, 0.14, 'sine', 0.035, 0.14);
  }

  setRainLoop(active: boolean) {
    if (typeof window === 'undefined') return;
    if (!active || this.muted) {
      if (this.rainGain && this.ctx) {
        try {
          this.rainGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
        } catch {
          // ignore
        }
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.rainSource || !this.rainGain) {
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.12) * 0.35;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.65;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainGain = gain;
    }

    try {
      this.rainGain.gain.setTargetAtTime(0.038, ctx.currentTime, 0.35);
    } catch {
      // ignore
    }
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this.tone(freq, 0.22, 'triangle', 0.09, i * 0.1);
    });
  }

  playDefeat() {
    [392, 349.23, 311.13, 261.63].forEach((freq, i) => {
      this.tone(freq, 0.24, 'sawtooth', 0.06, i * 0.13);
    });
  }
}

export const sfx = new SoundEngine();
