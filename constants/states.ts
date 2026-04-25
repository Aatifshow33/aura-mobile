export type PatternType = 'breathe' | 'pulse-fast' | 'wave' | 'flicker' | 'dim' | 'steady';

export interface AuraState {
  id: string;
  name: string;
  word: string;
  color: string;
  bgColor: string;
  borderColor: string;
  pattern: PatternType;
  speed: number;
  hrv: number;
  spo2: string;
  eda: number;
  temp: string;
}

export const STATES: AuraState[] = [
  {
    id: 'amber',
    name: 'Amber',
    word: 'Focus',
    color: '#c9a96e',
    bgColor: '#1a1507',
    borderColor: 'rgba(201,169,110,0.3)',
    pattern: 'steady',
    speed: 1.2,
    hrv: 68,
    spo2: '98%',
    eda: 0.4,
    temp: '36.8°',
  },
  {
    id: 'arctic',
    name: 'Arctic',
    word: 'Calm',
    color: '#6eb5c9',
    bgColor: '#071318',
    borderColor: 'rgba(110,181,201,0.3)',
    pattern: 'breathe',
    speed: 0.4,
    hrv: 92,
    spo2: '99%',
    eda: 0.1,
    temp: '36.4°',
  },
  {
    id: 'violet',
    name: 'Violet',
    word: 'Stress',
    color: '#9b72cf',
    bgColor: '#100b18',
    borderColor: 'rgba(155,114,207,0.3)',
    pattern: 'pulse-fast',
    speed: 2.8,
    hrv: 44,
    spo2: '97%',
    eda: 1.8,
    temp: '37.2°',
  },
  {
    id: 'ember',
    name: 'Ember',
    word: 'Anxiety',
    color: '#cf6868',
    bgColor: '#180a0a',
    borderColor: 'rgba(207,104,104,0.3)',
    pattern: 'flicker',
    speed: 3.5,
    hrv: 38,
    spo2: '96%',
    eda: 2.4,
    temp: '37.5°',
  },
  {
    id: 'sage',
    name: 'Sage',
    word: 'Joy',
    color: '#72cf9b',
    bgColor: '#081510',
    borderColor: 'rgba(114,207,155,0.3)',
    pattern: 'wave',
    speed: 1.6,
    hrv: 78,
    spo2: '99%',
    eda: 0.9,
    temp: '36.6°',
  },
  {
    id: 'pearl',
    name: 'Pearl',
    word: 'Neutral',
    color: '#b8b8b8',
    bgColor: '#111111',
    borderColor: 'rgba(184,184,184,0.2)',
    pattern: 'dim',
    speed: 0.8,
    hrv: 62,
    spo2: '98%',
    eda: 0.3,
    temp: '36.7°',
  },
];

export function getLEDBrightness(
  pattern: PatternType,
  speed: number,
  time: number,
  ledIndex: number,
  ledCount: number,
): number {
  const i = ledIndex;
  const N = ledCount;
  const t = time;

  switch (pattern) {
    case 'breathe':
      return 0.3 + 0.7 * ((Math.sin(t * speed * Math.PI * 2) + 1) / 2);
    case 'pulse-fast':
      return Math.pow(
        (Math.sin(t * speed * Math.PI * 2 + (i / N) * Math.PI) + 1) / 2,
        2,
      );
    case 'wave':
      return (
        Math.max(
          0,
          Math.sin(t * speed * Math.PI * 2 - (i / N) * Math.PI * 4),
        ) *
          0.8 +
        0.2
      );
    case 'flicker':
      return Math.random() > 0.15 ? 0.3 + 0.5 * Math.random() : 0.05;
    case 'dim':
      return 0.15 + 0.1 * Math.sin(t * speed + (i / N) * 2);
    default: // steady
      return 0.5 + 0.3 * Math.sin(t * 0.8 + (i / N) * Math.PI * 2);
  }
}
