/** Reihenfolge der Wünsche. Safari kann meist nur MP4, Chrome und Firefox WebM oder Ogg. */
const FORMATS = ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'];

/** Längste Aufnahme. Ein Laut braucht selten mehr als eine Sekunde. */
export const MAX_RECORDING_MS = 4000;

/** Erstes Format, das dieses Gerät aufnehmen kann. '' = der Browser soll selbst wählen, null = keine Aufnahme möglich. */
export function pickFormat(isSupported: ((type: string) => boolean) | null): string | null {
  if (!isSupported) return null;
  return FORMATS.find((type) => isSupported(type)) ?? '';
}

export function recordingFormat(): string | null {
  if (typeof MediaRecorder === 'undefined' || !('mediaDevices' in navigator)) return null;
  return pickFormat((type) => MediaRecorder.isTypeSupported(type));
}

export interface ActiveRecording {
  stop(): void;
  readonly result: Promise<{ mimeType: string; data: ArrayBuffer }>;
}

/** Beginnt eine Aufnahme. Wirft, wenn das Mikrofon fehlt oder nicht erlaubt ist. */
export async function startRecording(): Promise<ActiveRecording> {
  const format = recordingFormat();
  if (format === null) throw new Error('Dieses Gerät kann hier nicht aufnehmen.');
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const release = (): void => stream.getTracks().forEach((track) => track.stop());

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, format ? { mimeType: format } : {});
  } catch (error) {
    release();
    throw error;
  }

  const chunks: Blob[] = [];
  const result = new Promise<{ mimeType: string; data: ArrayBuffer }>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onerror = () => {
      release();
      reject(new Error('Die Aufnahme ist abgebrochen.'));
    };
    recorder.onstop = () => {
      release();
      const mimeType = recorder.mimeType || chunks[0]?.type || format;
      const blob = new Blob(chunks, { type: mimeType });
      if (blob.size === 0) reject(new Error('Die Aufnahme ist leer.'));
      else blob.arrayBuffer().then((data) => resolve({ mimeType, data }), reject);
    };
  });

  recorder.start();
  const stop = (): void => {
    window.clearTimeout(timer);
    if (recorder.state !== 'inactive') recorder.stop();
  };
  const timer = window.setTimeout(stop, MAX_RECORDING_MS);
  return { stop, result };
}
