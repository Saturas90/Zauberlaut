import type { Clock } from './clock';

/** Animiert mit der Web Animations API. Das Warten übernimmt die Uhr, damit eine abgebrochene Animation nie das Spiel aufhält. */
export function animate(element: Element, frames: Keyframe[], ms: number, easing = 'ease-in-out', keep = false): Animation | null {
  try {
    return element.animate(frames, { duration: ms, easing, fill: keep ? 'forwards' : 'none' });
  } catch {
    // Ohne Animation bleibt das Ergebnis dasselbe.
    return null;
  }
}

interface Point {
  readonly x: number;
  readonly y: number;
}

export function centerOf(element: Element): Point {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** Lässt ein Element in einem Bogen von einem Punkt zum anderen fliegen und entfernt es dann. */
export async function fly(clock: Clock, element: HTMLElement, from: Point, to: Point, ms: number, scale: readonly [number, number] = [1, 1]): Promise<void> {
  element.classList.add('flying');
  document.body.append(element);
  const lift = Math.min(120, Math.abs(to.x - from.x) * 0.3 + 40);
  const move = (x: number, y: number, s: number): string => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`;
  animate(
    element,
    [
      { transform: move(from.x, from.y, scale[0]) },
      { transform: move((from.x + to.x) / 2, Math.min(from.y, to.y) - lift * 0.4, (scale[0] + scale[1]) / 2) },
      { transform: move(to.x, to.y, scale[1]) },
    ],
    ms,
    'ease-in-out',
    true,
  );
  await clock.wait(ms);
  element.remove();
}
