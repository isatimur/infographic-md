// Size helper shared by the page CSS and the themes. Every size is written in
// design pixels on a 1080 px wide page; --p turns them into real pixels for the
// chosen format and the fit scale.

/** n design pixels at the current page scale. */
export const u = (n) => `calc(${n}*var(--p))`;
