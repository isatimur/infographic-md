// The built-in icon set for isotype rows. Each icon is drawn on a 24 x 24 grid
// as one solid shape, so it reads at small sizes and prints in one colour.
// Authors pick an id from ICON_IDS; the engine never loads an image.

const rays = Array.from({ length: 8 }, (_, i) => `<path d="M11 1.2h2v4h-2z" transform="rotate(${i * 45} 12 12)"/>`).join('');

const ICONS = {
  person: { label: 'person', svg: '<circle cx="12" cy="6.4" r="3.8"/><path d="M4.8 22v-6.4c0-2.8 2.2-4.7 5-4.7h4.4c2.8 0 5 1.9 5 4.7V22z"/>' },
  home: { label: 'home', svg: '<path d="M12 2.2 1.8 11.4h3V21.8h5.6v-6.2h3.2v6.2h5.6V11.4h3z"/>' },
  tree: { label: 'tree', svg: '<path d="M12 1.6 5.2 11.4h3.1L4.6 17h6.4v5.4h2V17h6.4l-3.7-5.6h3.1z"/>' },
  drop: { label: 'water drop', svg: '<path d="M12 1.8C9 7 5.4 10.5 5.4 14.8a6.6 6.6 0 0 0 13.2 0C18.6 10.5 15 7 12 1.8z"/>' },
  bolt: { label: 'lightning bolt', svg: '<path d="M13.8 1.4 4.4 13.4h6l-1.6 9.2 9.4-12.2h-6z"/>' },
  book: { label: 'book', svg: '<path fill-rule="evenodd" d="M2.6 4.6C5.4 3.4 9 3.6 12 5.4c3-1.8 6.6-2 9.4-.8v14.2c-2.8-1.2-6.4-1-9.4.8-3-1.8-6.6-2-9.4-.8zM11.4 6.6v11.6h1.2V6.6z"/>' },
  heart: { label: 'heart', svg: '<path d="M12 21.6 3.4 13C.8 10.3 1.2 6.3 4.1 4.6 6.5 3.2 9.6 3.9 12 6.7c2.4-2.8 5.5-3.5 7.9-2.1 2.9 1.7 3.3 5.7.7 8.4z"/>' },
  leaf: { label: 'leaf', svg: '<path d="M21 3C11.2 2.6 4.4 7.2 4.4 14.4c0 1.7.4 3.1 1.2 4.2C4.6 19.8 3.8 21 3.2 22.2l1.9.8c.5-1.1 1.2-2.2 2-3.2 1.1.6 2.4.9 3.8.9 6.7 0 10.4-6 10.1-17.7z"/>' },
  coin: { label: 'coin', svg: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 0 0 20.4 10.2 10.2 0 0 0 0-20.4zm0 4.2a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 3.1a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8z"/>' },
  star: { label: 'star', svg: '<path d="m12 1.8 3 6.4 7 .9-5.1 4.8 1.3 6.9-6.2-3.4-6.2 3.4 1.3-6.9L2 9.1l7-.9z"/>' },
  bus: { label: 'bus', svg: '<path fill-rule="evenodd" d="M6.6 2.6h10.8a3.2 3.2 0 0 1 3.2 3.2v11.6h-17.2V5.8a3.2 3.2 0 0 1 3.2-3.2zM5.8 6.2v5.6h12.4V6.2z"/><circle cx="7.6" cy="19.8" r="1.9"/><circle cx="16.4" cy="19.8" r="1.9"/>' },
  sun: { label: 'sun', svg: `<circle cx="12" cy="12" r="4.8"/>${rays}` },
  bike: { label: 'bicycle', svg: '<path fill-rule="evenodd" d="M5.6 11.4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6zM18.4 11.4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z"/><path d="M9 4.2h3.6l3.6 8.4-1.9.8-1.2-2.8H9.6l-2.1 5.2-1.9-.8L9 6.4z"/><circle cx="16.2" cy="3.8" r="1.6"/>' },
};

export const ICON_IDS = Object.keys(ICONS);
export const ICON_LABELS = Object.fromEntries(Object.entries(ICONS).map(([id, i]) => [id, i.label]));

/** The inner SVG markup of an icon, drawn on a 24 x 24 grid. */
export function iconSvg(id) {
  const icon = ICONS[id];
  if (!icon) throw new Error(`unknown icon "${id}"; use one of: ${ICON_IDS.join(', ')}`);
  return icon.svg;
}
