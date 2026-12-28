import type { Spoken } from './audio/voice';

declare global {
  interface Window {
    zauberlautTest?: {
      spoken(): Spoken[];
      lastCastMs(): number;
      paused(): boolean;
    };
  }
}
