export const AURA = {
  // Backgrounds (darkest to lightest)
  bg: '#080808',
  bg2: '#0d0d0d',
  bg3: '#111111',
  bg4: '#161616',
  bg5: '#1c1c1c',

  // Text
  white: '#f5f2ed',
  white2: '#d0cdc8',
  muted: '#666666',
  muted2: '#444444',

  // State: Amber / Focus
  amber: '#c9a96e',
  amber2: '#e8c870',
  amberBg: '#1a1507',
  amberBorder: 'rgba(201,169,110,0.3)',

  // State: Arctic / Calm
  arctic: '#6eb5c9',
  arctic2: '#a8d8e8',
  arcticBg: '#071318',
  arcticBorder: 'rgba(110,181,201,0.3)',

  // State: Violet / Stress
  violet: '#9b72cf',
  violet2: '#c4a8f0',
  violetBg: '#100b18',
  violetBorder: 'rgba(155,114,207,0.3)',

  // State: Ember / Anxiety
  ember: '#cf6868',
  ember2: '#f09090',
  emberBg: '#180a0a',
  emberBorder: 'rgba(207,104,104,0.3)',

  // State: Sage / Joy
  sage: '#72cf9b',
  sage2: '#a0e8c0',
  sageBg: '#081510',
  sageBorder: 'rgba(114,207,155,0.3)',

  // State: Pearl / Neutral
  pearl: '#b8b8b8',
  pearlBg: '#111111',

  // Borders
  border: '#1c1c1c',
  border2: '#2a2a2a',
} as const;

export const Colors = {
  light: {
    text: '#11181C',
    background: AURA.bg,
    tint: AURA.amber,
    icon: AURA.muted,
    tabIconDefault: AURA.muted,
    tabIconSelected: AURA.amber,
  },
  dark: {
    text: AURA.white,
    background: AURA.bg,
    tint: AURA.amber,
    icon: AURA.muted,
    tabIconDefault: AURA.muted,
    tabIconSelected: AURA.amber,
  },
} as const;
