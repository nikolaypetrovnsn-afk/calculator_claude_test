'use strict';

const DEFAULT_PRIMARY = '#0ea5e9';

function detectColors(manualPrimary) {
  if (manualPrimary) {
    return { primary: manualPrimary };
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const cssVar = rootStyles.getPropertyValue('--primary-color').trim()
    || rootStyles.getPropertyValue('--accent-color').trim();

  if (cssVar) {
    return { primary: cssVar };
  }

  return { primary: DEFAULT_PRIMARY };
}

function derivePalette(primary) {
  return {
    primary,
    primaryDark: darken(primary, 15),
    primaryLight: lighten(primary, 40),
    primaryBg: lighten(primary, 48),
    text: '#0c4a6e',
    textMuted: '#475569',
    bg: '#f0f9ff',
    border: '#e0f2fe',
    white: '#ffffff',
    digitBg: '#ffffff',
    digitBorder: '#e2e8f0',
    utilBg: '#f1f5f9',
    memoryBg: '#e0f2fe',
    memoryText: '#0369a1'
  };
}

function lighten(hex, percent) {
  const rgb = hexToRgb(hex);
  const r = Math.min(255, rgb.r + Math.round((255 - rgb.r) * percent / 100));
  const g = Math.min(255, rgb.g + Math.round((255 - rgb.g) * percent / 100));
  const b = Math.min(255, rgb.b + Math.round((255 - rgb.b) * percent / 100));
  return rgbToHex(r, g, b);
}

function darken(hex, percent) {
  const rgb = hexToRgb(hex);
  const r = Math.max(0, Math.round(rgb.r * (1 - percent / 100)));
  const g = Math.max(0, Math.round(rgb.g * (1 - percent / 100)));
  const b = Math.max(0, Math.round(rgb.b * (1 - percent / 100)));
  return rgbToHex(r, g, b);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16)
  };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('');
}

module.exports = { detectColors, derivePalette, lighten, darken };
