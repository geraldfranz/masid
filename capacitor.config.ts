import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.masid.game',
  appName: 'Masid',
  webDir: 'dist',
  backgroundColor: '#141414',
  plugins: {
    // DARK means a dark background, so the clock and battery icons are white.
    SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' },
  },
};

export default config;
