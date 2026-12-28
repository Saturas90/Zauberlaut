/** Eine selbst gezeichnete Grafik: SVG-Inhalt in einem Kasten von w × h. */
export interface Art {
  readonly w: number;
  readonly h: number;
  readonly body: string;
}

/** Vollständiges SVG-Dokument, auf Wunsch größer gerastert. */
export function svgDocument({ w, h, body }: Art, scale = 1): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * scale)}" height="${Math.ceil(h * scale)}" ` +
    `viewBox="0 0 ${w} ${h}">${body}</svg>`
  );
}

/** SVG zum direkten Einsetzen in die Seite. Rein dekorativ: Bedienelemente tragen ihren Namen selbst. */
export function svgInline({ w, h, body }: Art, className = ''): string {
  return `<svg class="${className}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`;
}
