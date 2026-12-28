/**
 * Der gemeinsame Audioausgang. iPad und iPhone erlauben Ton erst nach der
 * ersten Berührung, deshalb entsteht der AudioContext erst in unlock().
 */
export class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private wantsMute = false;

  /** Bei jeder Berührung rufen: startet oder weckt den Ton. Wirft nie. */
  unlock(): void {
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = this.wantsMute ? 0 : 1;
        this.master.connect(this.context.destination);
        // Neuere iPads: auch bei stummgeschaltetem Klingelton abspielen.
        const session = (navigator as { audioSession?: { type: string } }).audioSession;
        if (session) session.type = 'playback';
      }
      if (this.context.state !== 'running') void this.context.resume().catch(() => undefined);
    } catch {
      // Ohne Ton bleibt das Spiel vollständig spielbar.
      this.context = null;
      this.master = null;
    }
  }

  suspend(): void {
    if (this.context?.state === 'running') void this.context.suspend().catch(() => undefined);
  }

  /** Nach dem App-Wechsel weiterspielen. Verlangt das Gerät eine Berührung, holt unlock() das nach. */
  resume(): void {
    if (this.context && this.context.state !== 'running') void this.context.resume().catch(() => undefined);
  }

  setMuted(muted: boolean): void {
    this.wantsMute = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 1;
  }

  /** Ausgang und Uhr, oder null, solange kein Ton möglich ist. */
  get output(): { context: AudioContext; master: GainNode } | null {
    return this.context && this.master ? { context: this.context, master: this.master } : null;
  }
}
