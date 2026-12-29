/**
 * Original Web Audio API Horror Soundscape & SFX Engine.
 *
 * - 100% original procedural synthesis (zero copyrighted audio files).
 * - Never forces autoplay; starts cleanly upon user interaction.
 * - Separate Music (ambient drone + rain/wind) and SFX (footsteps, interactions, stingers) volume controls.
 */

export type AmbienceTheme = "the-forgotten-town" | "the-last-lockdown";

class HorrorSoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private activeDroneNodes: AudioNode[] = [];

  private musicEnabled = false;
  private sfxEnabled = true;
  private musicVolume = 0.45;
  private sfxVolume = 0.65;
  private currentTheme: AmbienceTheme = "the-forgotten-town";

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume : 0;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getState() {
    return {
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
    };
  }

  setMusicEnabled(enabled: boolean, theme?: AmbienceTheme): void {
    this.musicEnabled = enabled;
    if (theme) this.currentTheme = theme;

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    if (enabled) {
      if (this.activeDroneNodes.length === 0) {
        this.startAmbienceNodes(ctx, this.musicGain, this.currentTheme);
      }
      this.musicGain.gain.setTargetAtTime(this.musicVolume, ctx.currentTime, 0.35);
    } else {
      this.musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    }
  }

  setTheme(theme: AmbienceTheme): void {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    if (this.musicEnabled && this.ctx && this.musicGain) {
      this.stopAmbienceNodes();
      this.startAmbienceNodes(this.ctx, this.musicGain, theme);
    }
  }

  setMusicVolume(value: number): void {
    this.musicVolume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.musicGain && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.1);
    }
  }

  setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(enabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.08);
    }
  }

  setSfxVolume(value: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.sfxGain && this.sfxEnabled) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.08);
    }
  }

  /** Subtle wooden floorboard footstep with pitch variation. */
  playFootstep(isSprint = false): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    const baseFreq = isSprint ? 95 : 78;
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 24, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.085);

    filter.type = "lowpass";
    filter.frequency.value = 320;

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(isSprint ? 0.19 : 0.13, now + 0.012);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Tactile interaction click/creak (drawers, doors, inspecting). */
  playInteract(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.07);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Suspenseful dark bell stinger when discovering a new piece of evidence. */
  playDiscovery(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [220, 261.63, 311.13]; // Dark minor triad (A3 - C4 - Eb4 diminished tension)

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);

      env.gain.setValueAtTime(0.001, now + i * 0.07);
      env.gain.linearRampToValueAtTime(0.14, now + i * 0.07 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.07 + 1.1);

      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 1.15);
    });
  }

  /** Heavy locked door rattle. */
  playLocked(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [0, 0.09].forEach((offset) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(115, now + offset);
      osc.frequency.exponentialRampToValueAtTime(65, now + offset + 0.06);

      env.gain.setValueAtTime(0.001, now + offset);
      env.gain.linearRampToValueAtTime(0.1, now + offset + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);

      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  /** Satisfying latch unlock sound. */
  playUnlock(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    [330, 495].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.09);

      env.gain.setValueAtTime(0.001, now + i * 0.09);
      env.gain.linearRampToValueAtTime(0.16, now + i * 0.09 + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.25);

      osc.connect(env);
      env.connect(this.sfxGain!);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.28);
    });
  }

  private startAmbienceNodes(ctx: AudioContext, dest: GainNode, theme: AmbienceTheme): void {
    this.stopAmbienceNodes();

    const baseHz = theme === "the-last-lockdown" ? 55 : 49; // A1 industrial hum vs G1 moody mist

    // Dual detuned dark sub-drones
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.value = baseHz;
    osc2.frequency.value = baseHz * 1.498; // Haunting fifth

    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = theme === "the-last-lockdown" ? 210 : 165;

    // Slow breathing LFO on the filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);

    const droneMix = ctx.createGain();
    droneMix.gain.value = 0.26;

    osc1.connect(droneFilter);
    osc2.connect(droneFilter);
    droneFilter.connect(droneMix);
    droneMix.connect(dest);

    // Filtered noise bed for wind/rain atmosphere
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = theme === "the-last-lockdown" ? 420 : 680;
    rainFilter.Q.value = 1.4;

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.045;

    noise.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(dest);

    osc1.start();
    osc2.start();
    lfo.start();
    noise.start();

    this.activeDroneNodes = [osc1, osc2, lfo, noise, droneFilter, droneMix, rainFilter, rainGain, lfoGain];
  }

  private stopAmbienceNodes(): void {
    for (const node of this.activeDroneNodes) {
      try {
        if ("stop" in node && typeof (node as OscillatorNode).stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Already stopped
      }
    }
    this.activeDroneNodes = [];
  }
}

export const soundEngine = new HorrorSoundEngine();
