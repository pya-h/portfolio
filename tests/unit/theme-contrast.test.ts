import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const css = fs.readFileSync('src/styles/tokens.css', 'utf8');

function getThemeTokens(theme: 'light' | 'dark'): Record<string, string> {
  const selector = theme === 'light'
    ? /:root,\s*:root\[data-theme="light"\]\s*\{([^}]*)\}/
    : /:root\[data-theme="dark"\]\s*\{([^}]*)\}/;
  const block = css.match(selector)?.[1];
  if (!block) throw new Error(`Missing ${theme} token block`);
  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(([, name, value]) => [name, value]),
  );
}

function luminance(hex: string): number {
  const channels = hex.slice(1).match(/../g)!.map((channel) => parseInt(channel, 16) / 255);
  const [r, g, b] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('theme token contrast', () => {
  for (const theme of ['light', 'dark'] as const) {
    it(`${theme} text and status colors meet AA on each opaque surface`, () => {
      const tokens = getThemeTokens(theme);
      const foregrounds = ['--ink-primary', '--ink-secondary', '--accent-signal', '--accent-systems', '--accent-status', '--accent-violet'];
      const backgrounds = ['--bg-canvas', '--bg-surface', '--bg-surface-muted'];
      for (const foreground of foregrounds) {
        for (const background of backgrounds) {
          expect(
            contrast(tokens[foreground], tokens[background]),
            `${theme}: ${foreground} on ${background}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrast('#ffffff', tokens['--accent-signal-solid']), `${theme}: white button text`).toBeGreaterThanOrEqual(4.5);
    });
  }
});
