// Output formats. Social formats are in pixels, paper formats in millimetres,
// and "web" is a fluid page. Every layout is drawn on a 1080 px wide design grid
// and scaled by k = width / 1080, so one theme fits every format.

const MM_TO_PX = 96 / 25.4;

export const FORMATS = {
  long: { label: '1080 x 3000 px (long social post)', w: 1080, h: 3000, unit: 'px' },
  feed: { label: '1080 x 1350 px (feed post)', w: 1080, h: 1350, unit: 'px' },
  story: { label: '1080 x 1920 px (story)', w: 1080, h: 1920, unit: 'px' },
  a3: { label: 'A3', w: 297, h: 420, unit: 'mm' },
  a4: { label: 'A4', w: 210, h: 297, unit: 'mm' },
  letter: { label: 'US Letter', w: 215.9, h: 279.4, unit: 'mm' },
  web: { label: 'Web page (responsive)', w: 760, h: null, unit: 'px', fluid: true },
};
export const FORMAT_IDS = Object.keys(FORMATS);
export const DEFAULT_FORMAT = 'feed';

/** CSS length of a side: "1080px" or "210mm". */
export function cssSide(format, side) {
  const f = FORMATS[format];
  return `${f[side]}${f.unit}`;
}

/** Scale factor: card width in CSS pixels divided by the 1080 px design width. */
export function designK(format) {
  const f = FORMATS[format];
  const px = f.unit === 'mm' ? f.w * MM_TO_PX : f.w;
  return Number((px / 1080).toFixed(5));
}

/** The @page rule for printing and PDF export. */
export function pageRule(format) {
  const f = FORMATS[format];
  if (f.fluid) return '@page{size:A4;margin:12mm}';
  return `@page{size:${f.w}${f.unit} ${f.h}${f.unit};margin:0}`;
}
