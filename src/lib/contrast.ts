export function getRelativeLuminance(hex: string): number {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const channels = [0, 2, 4].map((idx) => {
    const channel = Number.parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastPair {
  name: string;
  fg: string;
  bg: string;
  minRatio: number;
}

export const DESIGN_SYSTEM_CONTRAST_PAIRS: ContrastPair[] = [
  { name: 'Body text on white card', fg: '#5B3A52', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Body text on pastel-pink-50 page bg', fg: '#5B3A52', bg: '#FFF5F8', minRatio: 4.5 },
  { name: 'Muted text on white card', fg: '#6E4964', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Muted text on pastel-pink-50', fg: '#6E4964', bg: '#FFF5F8', minRatio: 4.5 },
  { name: 'Subtle text on white card', fg: '#75506B', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Pink accent button (white text on pink-600)', fg: '#FFFFFF', bg: '#C82B67', minRatio: 4.5 },
  { name: 'Pink accent text on white', fg: '#C82B67', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Pink accent text on pink-50', fg: '#C82B67', bg: '#FFF5F8', minRatio: 4.5 },
  { name: 'Pink dark text on pink-100 pill', fg: '#A61E53', bg: '#FFEBF2', minRatio: 4.5 },
  { name: 'Main text on pastel-pink-200 button', fg: '#5B3A52', bg: '#FFD6E5', minRatio: 4.5 },
  { name: 'Main text on pastel-pink-300 badge', fg: '#5B3A52', bg: '#FFB8D1', minRatio: 4.5 },
  { name: 'Blue accent text on white', fg: '#1D5D8F', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Blue accent text on blue-50', fg: '#1D5D8F', bg: '#F0F8FF', minRatio: 4.5 },
  { name: 'Lavender accent text on white', fg: '#5D2FC1', bg: '#FFFFFF', minRatio: 4.5 },
  { name: 'Amber-900 text on pastel-yellow-200 badge', fg: '#78350F', bg: '#FFF1B8', minRatio: 4.5 },
];
