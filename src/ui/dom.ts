import { ICONS, type IconName } from '../art/icons';
import { svgInline } from '../art/svg';

interface Props {
  readonly class?: string;
  readonly id?: string;
  readonly text?: string;
  /** Nur für selbst erzeugtes SVG, nie für Eingaben. */
  readonly svg?: string;
  readonly attrs?: Readonly<Record<string, string>>;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, children: readonly Node[] = []): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.class) node.className = props.class;
  if (props.id) node.id = props.id;
  if (props.svg) node.innerHTML = props.svg;
  if (props.text !== undefined) node.textContent = props.text;
  for (const [name, value] of Object.entries(props.attrs ?? {})) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/** Runder Bildknopf. `label` hören nur Vorlesehilfen, zu sehen ist es nicht. */
export function iconButton(icon: IconName, label: string, className: string, onPress: () => void): HTMLButtonElement {
  const button = el('button', { class: `btn ${className}`, svg: svgInline(ICONS[icon]), attrs: { type: 'button', 'aria-label': label } });
  button.addEventListener('click', () => {
    // Sonst löst die Leertaste diesen Knopf noch einmal aus.
    button.blur();
    onPress();
  });
  return button;
}

/** Löst erst aus, wenn der Knopf `ms` lang gehalten wird. Ein Ring zeigt den Fortschritt. */
export function holdButton(button: HTMLButtonElement, ms: number, onHeld: () => void): void {
  let timer = 0;
  const release = (): void => {
    window.clearTimeout(timer);
    timer = 0;
    button.classList.remove('holding');
  };
  const press = (since: number): void => {
    if (timer) return;
    button.classList.add('holding');
    timer = window.setTimeout(() => {
      release();
      onHeld();
    }, Math.max(0, ms - (performance.now() - since)));
  };
  button.style.setProperty('--hold', `${ms}ms`);
  button.addEventListener('pointerdown', (event) => {
    // Ein Finger, der leicht wackelt, soll den Knopf nicht verlieren.
    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      // Der Zeiger ist schon wieder weg.
    }
    // Gezählt wird ab dem echten Druck, auch wenn das Gerät gerade beschäftigt war.
    press(event.timeStamp);
  });
  for (const type of ['pointerup', 'pointercancel', 'blur'] as const) button.addEventListener(type, release);
  button.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') press(event.timeStamp);
  });
  button.addEventListener('keyup', release);
}
