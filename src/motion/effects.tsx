import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {MotionTheme, techTheme} from './theme';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

export const Burst: React.FC<{
  frame?: number;
  start: number;
  origin?: {x: number; y: number};
  count?: number;
  length?: number;
  lengthStep?: number;
  lengthMod?: number;
  verticalScale?: number;
  dotEvery?: number;
  dotSize?: number;
  barWidth?: number;
  barHeight?: number;
  barRadius?: number;
  zIndex?: number;
  colors?: [string, string, string];
  fadeIn?: number;
  fadeOut?: number;
  progressDuration?: number;
  animateScale?: boolean;
}> = ({
  frame,
  start,
  origin = {x: 540, y: 1080},
  count = 28,
  length = 260,
  lengthStep = 52,
  lengthMod = 5,
  verticalScale = 0.72,
  dotEvery = 3,
  dotSize = 12,
  barWidth = 4,
  barHeight = 46,
  barRadius = 4,
  zIndex = 6,
  colors = ['#EF6B45', '#276C95', '#F2B25C'],
  fadeIn = 2,
  fadeOut = 30,
  progressDuration = 26,
  animateScale = true,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const t = f - start;
  if (t < 0) return null;
  const p = interpolate(t, [0, progressDuration], [0, 1], {
    ...CLAMP,
    easing: EASE_OUT,
  });
  const fade = interpolate(t, [fadeIn, fadeOut], [1, 0], CLAMP);

  return (
    <div
      style={{
        position: 'absolute',
        left: origin.x,
        top: origin.y,
        width: 0,
        height: 0,
        zIndex,
        pointerEvents: 'none',
      }}
    >
      {Array.from({length: count}, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const len = length + (i % lengthMod) * lengthStep;
        const dot = i % dotEvery !== 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.cos(angle) * len * p,
              top: Math.sin(angle) * len * verticalScale * p,
              width: dot ? dotSize : barWidth,
              height: dot ? dotSize : barHeight,
              borderRadius: dot ? 99 : barRadius,
              background:
                i % 4 === 0
                  ? colors[0]
                  : i % 4 === 1
                    ? colors[1]
                    : colors[2],
              opacity: fade,
              transform: `rotate(${(angle * 180) / Math.PI + 90}deg)${
                animateScale ? ` scale(${1 - p * 0.35})` : ''
              }`,
            }}
          />
        );
      })}
    </div>
  );
};

export const Sparkle: React.FC<{
  x: number;
  y: number;
  delay: number;
  frame?: number;
  color?: string;
  width?: number;
  height?: number;
  shadow?: string;
}> = ({
  x,
  y,
  delay,
  frame,
  color = '#FFFFFF',
  width = 6,
  height = 30,
  shadow = '0 0 12px rgba(255,255,255,0.9)',
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const t = f - delay;
  const p = interpolate(t, [0, 10, 24], [0, 1, 0], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        background: color,
        borderRadius: 3,
        transform: `scale(${p}) rotate(35deg)`,
        opacity: p,
        boxShadow: shadow,
      }}
    />
  );
};

export const OrbitSparkles: React.FC<{
  frame?: number;
  center?: {x: number; y: number};
  count?: number;
  startFrame?: number;
  endFrame?: number;
  radiusBase?: number;
  radiusStep?: number;
  verticalScale?: number;
  progress?: [number, number, number];
  colors?: [string, string];
  sizeBase?: number;
  sizeStep?: number;
  shadow?: string;
}> = ({
  frame,
  center = {x: 540, y: 1370},
  count = 24,
  startFrame = 330,
  endFrame = 448,
  radiusBase = 70,
  radiusStep = 47,
  verticalScale = 0.8,
  progress = [0.18, 1, 1.14],
  colors = ['#ffbd69', '#63c7d1'],
  sizeBase = 6,
  sizeStep = 2,
  shadow = '0 0 15px rgba(71,183,201,.5)',
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  return (
    <>
      {Array.from({length: count}, (_, i) => {
        const angle = i * 2.399;
        const radius = radiusBase + ((i * radiusStep) % 290);
        const grow = interpolate(
          f,
          [startFrame, startFrame + 30, endFrame],
          progress,
          CLAMP,
        );
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.11 + i));
        const x =
          center.x + Math.cos(angle + f * 0.008) * radius * grow;
        const y =
          center.y +
          Math.sin(angle + f * 0.008) * radius * verticalScale * grow;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: sizeBase + (i % 4) * sizeStep,
              height: sizeBase + (i % 4) * sizeStep,
              borderRadius: '50%',
              background: i % 3 === 0 ? colors[0] : colors[1],
              opacity: f < startFrame ? 0 : twinkle,
              boxShadow: shadow,
            }}
          />
        );
      })}
    </>
  );
};

export const AudioWaveform: React.FC<{
  frame?: number;
  bars?: number;
  barWidth?: number;
  gap?: number;
  height?: number;
  speed?: number;
  colorA?: string;
  colorB?: string;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  frame,
  bars = 24,
  barWidth = 6,
  gap = 5,
  height = 72,
  speed = 0.24,
  colorA,
  colorB,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const topColor = colorA ?? theme.mint;
  const bottomColor = colorB ?? theme.blue;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap,
        height,
        ...style,
      }}
    >
      {Array.from({length: bars}, (_, i) => {
        const env = Math.sin((i / Math.max(1, bars - 1)) * Math.PI);
        const wave =
          0.25 +
          0.75 *
            Math.abs(
              Math.sin(f * speed + i * 0.62) *
                Math.cos(f * speed * 0.43 - i * 0.31),
            );
        const barHeight = Math.max(8, height * wave * (0.35 + env * 0.65));
        return (
          <div
            key={i}
            style={{
              width: barWidth,
              height: barHeight,
              borderRadius: 99,
              background: `linear-gradient(180deg, ${topColor}, ${bottomColor})`,
            }}
          />
        );
      })}
    </div>
  );
};

export const CameraShake: React.FC<{
  children: React.ReactNode;
  startFrame: number;
  endFrame: number;
  peakFrame?: number;
  intensityX?: number;
  intensityY?: number;
  rotateDeg?: number;
  scale?: number;
  frame?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  startFrame,
  endFrame,
  peakFrame,
  intensityX = 24,
  intensityY = 18,
  rotateDeg = 1.4,
  scale = 1.03,
  frame,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const active = f >= startFrame && f < endFrame;
  const peak = peakFrame ?? Math.round((startFrame + endFrame) / 2);
  const env = active
    ? interpolate(
        f,
        [startFrame, Math.min(startFrame + 4, peak), peak, Math.max(peak, endFrame - 6), endFrame],
        [1.1, 0.72, 1.3, 0.85, 0],
        CLAMP,
      )
    : 0;

  const dx = active
    ? (Math.sin(f * 2.9) * intensityX + Math.cos(f * 5.3) * (intensityX * 0.58)) * env
    : 0;
  const dy = active
    ? (Math.cos(f * 3.4) * intensityY + Math.sin(f * 6.1) * (intensityY * 0.58)) * env
    : 0;
  const rot = active ? Math.sin(f * 2.3) * rotateDeg * env : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: active
          ? `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${scale})`
          : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const GlitchScanlines: React.FC<{
  active?: boolean;
  frame?: number;
  count?: number;
  accentA?: string;
  accentB?: string;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  active = true,
  frame,
  count = 3,
  accentA = 'rgba(239, 68, 68, 0.45)',
  accentB = 'rgba(34, 211, 238, 0.45)',
  opacity = 1,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  if (!active || opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        ...style,
      }}
    >
      {Array.from({length: count}, (_, i) => {
        const topPct = ((f * (17 + i * 11) + i * 31) % 86) + 7;
        const height = 10 + (i % 3) * 6;
        const dx = Math.sin(f * (3.1 + i * 1.3)) * (36 + i * 12);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${topPct}%`,
              height,
              background:
                i % 2 === 0
                  ? `linear-gradient(90deg, transparent, ${accentA}, ${accentB}, transparent)`
                  : 'rgba(255,255,255,0.16)',
              transform: `translateX(${dx}px)`,
            }}
          />
        );
      })}
    </div>
  );
};

const DEFAULT_CONFETTI_COLORS = [
  '#FFD60A',
  '#FF3358',
  '#00C28A',
  '#2B6BFF',
  '#7C3AED',
];

export const ConfettiBurst: React.FC<{
  startFrame: number;
  originX?: number;
  originY?: number;
  width?: number;
  height?: number;
  duration?: number;
  count?: number;
  colors?: string[];
  strokeColor?: string;
  frame?: number;
  zIndex?: number;
}> = ({
  startFrame,
  originX = 960,
  originY = 540,
  width = 1920,
  height = 1080,
  duration = 42,
  count = 18,
  colors = DEFAULT_CONFETTI_COLORS,
  strokeColor = '#14151F',
  frame,
  zIndex = 45,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const local = f - startFrame;
  if (local < 0 || local > duration) return null;

  const t = local / Math.max(1, duration);
  const opacity = interpolate(t, [0, 0.15, 0.75, 1], [0, 1, 1, 0], CLAMP);

  const pieces = Array.from({length: count}, (_, i) => {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 + (i % 3) * 0.12;
    const speed = 260 + (i % 4) * 110;
    const dist = speed * Math.pow(t, 0.65);
    const x = originX + Math.cos(angle) * dist;
    const y = originY + Math.sin(angle) * dist + 140 * t * t;
    const rot = (i * 45 + local * 10) % 360;
    const color = colors[i % colors.length];
    const size = 14 + (i % 3) * 6;
    return {x, y, rot, color, size, isRect: i % 2 === 0};
  });

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex,
        opacity,
      }}
    >
      {pieces.map((p, idx) =>
        p.isRect ? (
          <rect
            key={idx}
            x={-p.size / 2}
            y={-p.size / 3}
            width={p.size}
            height={p.size * 0.65}
            rx={3}
            fill={p.color}
            stroke={strokeColor}
            strokeWidth={2}
            transform={`translate(${p.x}, ${p.y}) rotate(${p.rot})`}
          />
        ) : (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={p.size * 0.42}
            fill={p.color}
            stroke={strokeColor}
            strokeWidth={2}
          />
        ),
      )}
    </svg>
  );
};
