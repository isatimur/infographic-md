// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import editorial from './editorial.mjs';
import warm from './warm.mjs';
import bold from './bold.mjs';
import isotype from './isotype.mjs';
import swiss from './swiss.mjs';

export const THEMES = Object.fromEntries([editorial, warm, bold, isotype, swiss].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'editorial';
