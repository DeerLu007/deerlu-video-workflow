import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {MotionTheme, techTheme, varietyTheme} from './theme';

export const TechBackground: React.FC<{
  frame?: number;
  theme?: MotionTheme;
  gridSize?: number;
  glowA?: string;
  glowB?: string;
}> = ({
  frame,
  theme = techTheme,
  gridSize = 54,
  glowA = 'rgba(77, 104, 255, 0.34)',
  glowB = 'rgba(42, 199, 186, 0.18)',
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  const seconds = f / fps;

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          backgroundImage: [
            `radial-gradient(circle at 18% 8%, ${glowA}, transparent 34%)`,
            `radial-gradient(circle at 88% 74%, ${glowB}, transparent 36%)`,
            'radial-gradient(circle at 52% 46%, rgba(17, 37, 91, 0.5), transparent 56%)',
            'linear-gradient(180deg, #070C18 0%, #060B16 55%, #08101F 100%)',
          ].join(','),
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(123, 151, 224, 0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(123, 151, 224, 0.09) 1px, transparent 1px)',
          backgroundSize: `${gridSize}px ${gridSize}px`,
          backgroundPosition: `${interpolate(seconds, [0, 100], [
            0,
            30,
          ])}px ${interpolate(seconds, [0, 100], [0, -24])}px`,
          opacity: 0.32,
          maskImage:
            'radial-gradient(circle at 50% 38%, rgba(0,0,0,0.92), transparent 76%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: 999,
          left: -310,
          top: 420,
          background:
            'radial-gradient(circle, rgba(71, 105, 255, 0.25) 0%, rgba(71, 105, 255, 0) 68%)',
          filter: 'blur(18px)',
          translate: `0 ${Math.sin(seconds * 0.7) * 50}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 640,
          height: 640,
          borderRadius: 999,
          right: -270,
          bottom: 110,
          background:
            'radial-gradient(circle, rgba(48, 224, 202, 0.16) 0%, rgba(48, 224, 202, 0) 70%)',
          filter: 'blur(23px)',
          translate: `0 ${Math.cos(seconds * 0.55) * 40}px`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 2000,
          height: 2,
          left: -450,
          top: 390,
          rotate: '-21deg',
          background:
            'linear-gradient(90deg, transparent, rgba(132, 158, 255, 0.18) 30%, rgba(94, 234, 212, 0.26) 50%, transparent 74%)',
          opacity: 0.52,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 2000,
          height: 1,
          left: -450,
          top: 870,
          rotate: '17deg',
          background:
            'linear-gradient(90deg, transparent, rgba(132, 158, 255, 0.09), transparent 72%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 44%, rgba(2, 5, 12, 0.54) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const DEFAULT_STAR_COLORS = ['#e4ff92', '#8ee9ff', '#f7f4c5'] as const;

export const StarField: React.FC<{
  frame?: number;
  count?: number;
  colors?: [string, string, string];
  zIndex?: number;
}> = ({
  frame,
  count = 34,
  colors = [...DEFAULT_STAR_COLORS],
  zIndex = 8,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex}}>
      {Array.from({length: count}, (_, i) => {
        const x = (i * 47 + 8) % 100;
        const y = 4 + ((i * 29) % 53);
        const size = 2 + (i % 4);
        const phase = i * 0.73;
        const color =
          i % 5 === 0 ? colors[0] : i % 3 === 0 ? colors[1] : colors[2];
        const pulse = 0.52 + 0.48 * Math.sin(f * 0.08 + phase);
        const drift = Math.sin(f * 0.012 + phase) * 0.55;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y + drift}%`,
              width: size * 2.8,
              height: size * 2.8,
              borderRadius: '50%',
              background: color,
              opacity: 0.22 + pulse * 0.68,
              boxShadow: `0 0 ${size * 8}px ${color}`,
              transform: `scale(${0.72 + pulse * 0.55})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const WaterSparkles: React.FC<{
  frame?: number;
  count?: number;
  colors?: [string, string];
  zIndex?: number;
}> = ({frame, count = 24, colors = ['#f2e893', '#72c9d1'], zIndex = 9}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        zIndex,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
      }}
    >
      {Array.from({length: count}, (_, i) => {
        const left = -8 + ((i * 31) % 114);
        const top = 59 + ((i * 17) % 37);
        const width = 70 + ((i * 41) % 180);
        const rotate = -8 + ((i * 23) % 23);
        const phase = i * 0.42;
        const shimmer =
          0.18 + 0.22 * (0.5 + 0.5 * Math.sin(f * 0.11 + phase));
        const shift = Math.sin(f * 0.035 + phase) * 12;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${left}%`,
              top: `${top}%`,
              width,
              height: 3 + (i % 3),
              borderRadius: 99,
              background: i % 4 === 0 ? colors[0] : colors[1],
              opacity: shimmer,
              filter: 'blur(1px)',
              transform: `translateX(${shift}px) rotate(${rotate}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const GrainOverlay: React.FC<{
  frame?: number;
  gridSize?: number;
  opacity?: number;
  background?: string;
}> = ({
  frame,
  gridSize = 56,
  opacity = 0.16,
  background = 'radial-gradient(ellipse at 72% 42%, rgba(66, 93, 125, .2), transparent 54%), linear-gradient(120deg, #0a0c10 0%, #171b24 62%, #10131a 100%)',
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  return (
    <AbsoluteFill
      style={{pointerEvents: 'none', opacity, mixBlendMode: 'screen'}}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)',
          backgroundSize: `${gridSize}px ${gridSize}px`,
          transform: `translate(${(f % gridSize) * -0.3}px, ${
            (f % gridSize) * -0.22
          }px)`,
        }}
      />
      <div style={{position: 'absolute', inset: 0, background}} />
    </AbsoluteFill>
  );
};

export const ScanlineRadar: React.FC<{
  frame?: number;
  period?: number;
  color?: string;
  trailHeight?: number;
  opacity?: number;
  zIndex?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  frame,
  period = 72,
  color,
  trailHeight = 56,
  opacity = 1,
  zIndex = 10,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const tone = color ?? theme.mint;
  const progress = (((f % period) + period) % period) / period;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity,
        zIndex,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `calc(${progress * 118}% - ${trailHeight}px)`,
          height: trailHeight,
          background: `linear-gradient(180deg, transparent 0%, ${tone}38 93%, ${tone} 100%)`,
          boxShadow: `0 2px 16px ${tone}88`,
        }}
      />
    </AbsoluteFill>
  );
};

export const VarietyBackdrop: React.FC<{
  variant?: 'studio' | 'arena';
  marqueeText?: string;
  showMarquee?: boolean;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  variant = 'studio',
  marqueeText = '★ NEO-POP STUDIO · MOTION LIBRARY · VARIETY STAGE ★',
  showMarquee = true,
  frame,
  theme = varietyTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const yellow = theme.yellow ?? '#FFD60A';
  const coral = theme.coral ?? '#FF3358';
  const arenaBg = theme.arenaBg ?? '#0F1120';

  if (variant === 'arena') {
    const pulseA = 0.85 + 0.15 * Math.sin(f * 0.06);
    const pulseB = 0.85 + 0.15 * Math.cos(f * 0.05);
    return (
      <AbsoluteFill
        style={{
          background: arenaBg,
          overflow: 'hidden',
          pointerEvents: 'none',
          ...style,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -180,
            top: -120,
            width: 820,
            height: 820,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(43,107,255,${0.22 * pulseA}) 0%, transparent 66%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -180,
            bottom: -140,
            width: 860,
            height: 860,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(255,51,88,${0.18 * pulseB}) 0%, transparent 66%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(rgba(255, 255, 255, 0.07) 1.5px, transparent 1.5px)',
            backgroundSize: '38px 38px',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 7,
            background: `linear-gradient(90deg, ${theme.mint}, ${yellow}, ${coral}, ${theme.blue})`,
          }}
        />
      </AbsoluteFill>
    );
  }

  const drift1 = Math.sin(f * 0.03) * 14;
  const drift2 = Math.cos(f * 0.025) * 12;
  const spin = (f * 0.45) % 360;
  const marqueeX = -((f * 2.2) % 920);

  return (
    <AbsoluteFill
      style={{
        background: theme.bg,
        overflow: 'hidden',
        pointerEvents: 'none',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -140,
          top: -140,
          width: 720,
          height: 720,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 214, 10, 0.34) 0%, transparent 66%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -140,
          bottom: -160,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(43, 107, 255, 0.16) 0%, transparent 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '42%',
          bottom: -220,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(0, 194, 138, 0.14) 0%, transparent 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(20, 21, 31, 0.11) 2px, transparent 2px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 44,
          bottom: 130 + drift1,
          width: 34,
          height: 34,
          borderRadius: 8,
          background: yellow,
          border: `3px solid ${theme.ink}`,
          transform: `rotate(${spin}deg)`,
          opacity: 0.78,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 68,
          bottom: 190 + drift2,
          width: 26,
          height: 26,
          borderRadius: '50%',
          background: coral,
          border: `3px solid ${theme.ink}`,
          opacity: 0.72,
        }}
      />
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        style={{
          position: 'absolute',
          left: 1120,
          top: 90 + drift2 * 0.5,
          transform: `rotate(${-spin * 0.6}deg)`,
          opacity: 0.75,
        }}
      >
        <path
          d="M22 2 L27 16 L41 22 L27 28 L22 42 L17 28 L3 22 L17 16 Z"
          fill={theme.mint}
          stroke={theme.ink}
          strokeWidth="2.5"
        />
      </svg>
      {showMarquee ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 34,
            background: theme.ink,
            borderBottom: `3px solid ${yellow}`,
            display: 'flex',
            alignItems: 'center',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              whiteSpace: 'nowrap',
              transform: `translateX(${marqueeX}px)`,
              fontFamily: theme.monoFamily,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: 2,
              color: yellow,
            }}
          >
            <span style={{paddingRight: 48}}>{marqueeText}</span>
            <span style={{paddingRight: 48}}>{marqueeText}</span>
            <span style={{paddingRight: 48}}>{marqueeText}</span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
