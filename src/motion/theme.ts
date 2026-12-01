export type MotionTheme = {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  blue: string;
  mint: string;
  panel: string;
  line: string;
  lineStrong?: string;
  yellow?: string;
  coral?: string;
  arenaBg?: string;
  fontFamily?: string;
  monoFamily?: string;
};

export const techTheme: MotionTheme = {
  bg: '#060B16',
  ink: '#F5F7FF',
  muted: '#91A0C0',
  accent: '#9EB2FF',
  blue: '#5B7CFF',
  mint: '#5EEAD4',
  panel: '#0D172B',
  line: 'rgba(127, 154, 224, 0.18)',
  lineStrong: 'rgba(127, 154, 224, 0.34)',
  fontFamily:
    '"Noto Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif',
  monoFamily:
    '"Cascadia Code", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
};

export const paperTheme: MotionTheme = {
  bg: '#F4F0E7',
  ink: '#20241F',
  muted: '#6C7168',
  accent: '#3158F4',
  blue: '#3158F4',
  mint: '#C6D97C',
  panel: '#E9E6DC',
  line: '#CECFC3',
  lineStrong: '#B9BAAD',
  fontFamily: '"Microsoft YaHei", "Segoe UI", sans-serif',
  monoFamily: 'Bahnschrift, "Arial", sans-serif',
};

export const varietyTheme: MotionTheme = {
  bg: '#FFF7E6',
  ink: '#14151F',
  muted: '#555A6E',
  accent: '#2B6BFF',
  blue: '#2B6BFF',
  mint: '#00C28A',
  panel: '#FFFFFF',
  line: '#14151F',
  lineStrong: '#14151F',
  yellow: '#FFD60A',
  coral: '#FF3358',
  arenaBg: '#0F1120',
  fontFamily:
    '"Noto Sans SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif',
  monoFamily:
    '"Cascadia Code", "SFMono-Regular", Consolas, "Liberation Mono", monospace',
};
