export const FONT_STACKS = {
  figtree: "'Figtree Variable', sans-serif",
  bricolage: "'Bricolage Grotesque Variable', sans-serif",
  lora: "'Lora Variable', serif",
  space: "'Space Grotesk Variable', sans-serif",
  nunito: "'Nunito Variable', sans-serif",
};

const RADII = { square: '0px', soft: '8px', round: '20px' };

// Relative luminance and contrast as defined by WCAG.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(first, second) {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** Black or white text, whichever is easier to read on the given color. */
export const readableOn = (color) => (contrast(color, '#ffffff') >= contrast(color, '#111111') ? '#ffffff' : '#111111');

/** The organizer's theme as CSS variables for a .landing element. */
export const themeStyle = (theme) => ({
  '--lp-primary': theme.primary,
  '--lp-on-primary': readableOn(theme.primary),
  '--lp-bg': theme.background,
  '--lp-text': theme.text,
  '--lp-font': FONT_STACKS[theme.font],
  '--lp-radius': RADII[theme.corners],
  '--lp-scheme': readableOn(theme.background) === '#ffffff' ? 'dark' : 'light',
});
