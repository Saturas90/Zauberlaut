import type { Spoken } from './audio/voice';

declare global {
  interface Window {
    zauberlautTest?: {
      spoken(): Spoken[];
      lastCastMs(): number;
      paused(): boolean;
      /** Wo Zausel in der Welt steht und vor welchem Rätsel. */
      land(): { x: number; z: number; reached: string | null } | null;
      /** Wo ein Rätsel der Welt gerade auf dem Bildschirm liegt. */
      landSpot(id: string): { x: number; y: number } | null;
      landShows(id: string): 'before' | 'after' | null;
    };
  }
}
