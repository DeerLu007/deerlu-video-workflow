import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ConfettiBurst} from './effects';
import {useEntrance} from './hooks';
import {MotionTheme, paperTheme, techTheme, varietyTheme} from './theme';

export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
  name?: string;
}> = ({children, delay = 0, style, name = 'Reveal'}) => {
  const frame = useCurrentFrame();
  return (
    <Interactive.Div
      name={name}
      style={{
        opacity: interpolate(frame, [delay, delay + 12], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        translate: interpolate(frame, [delay, delay + 20], ['0px 20px', '0px 0px'], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        }),
        ...style,
      }}
    >
      {children}
    </Interactive.Div>
  );
};

export const Panel: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  theme?: MotionTheme;
  background?: string;
}> = ({children, style, theme = techTheme, background}) => (
  <div
    style={{
      position: 'relative',
      border: `1px solid ${theme.line}`,
      borderRadius: 28,
      background:
        background ??
        'linear-gradient(145deg, rgba(20, 35, 64, 0.94), rgba(8, 15, 30, 0.9))',
      boxShadow: '0 28px 80px rgba(0, 0, 0, 0.3)',
      overflow: 'hidden',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Pill: React.FC<{
  children: React.ReactNode;
  color?: string;
  style?: React.CSSProperties;
  theme?: MotionTheme;
}> = ({children, color, style, theme = techTheme}) => {
  const tone = color ?? theme.mint;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 16px',
        border: `1px solid ${tone}40`,
        borderRadius: 999,
        backgroundColor: `${tone}12`,
        color: tone,
        fontFamily: theme.monoFamily,
        fontSize: 19,
        letterSpacing: 0.8,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: 99,
          backgroundColor: tone,
          boxShadow: `0 0 10px ${tone}`,
        }}
      />
      {children}
    </div>
  );
};

export const Tag: React.FC<{
  children: React.ReactNode;
  active?: boolean;
  style?: React.CSSProperties;
  theme?: MotionTheme;
}> = ({children, active, style, theme = paperTheme}) => (
  <div
    style={{
      padding: '12px 23px',
      fontSize: 28,
      border: `1px solid ${active ? theme.blue : theme.line}`,
      background: active ? '#E5EAFE' : theme.bg,
      color: active ? theme.blue : theme.muted,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Check: React.FC<{size?: number; color?: string}> = ({
  size = 44,
  color = '#33714C',
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill={color} />
    <path
      d="M11 20l6 6 13-14"
      fill="none"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Arrow: React.FC<{
  x: number;
  y: number;
  width?: number;
  color?: string;
  theme?: MotionTheme;
}> = ({x, y, width = 150, color, theme = paperTheme}) => (
  <svg
    width={width}
    height="40"
    style={{position: 'absolute', left: x, top: y}}
  >
    <path
      d={`M 0 20 H ${width - 10} M ${width - 26} 6 L ${width - 10} 20 L ${
        width - 26
      } 34`}
      fill="none"
      stroke={color ?? theme.blue}
      strokeWidth="3"
    />
  </svg>
);

export const ModelChip: React.FC<{
  x: number;
  y: number;
  size?: number;
  label?: string;
  sub?: string;
  theme?: MotionTheme;
}> = ({
  x,
  y,
  size = 230,
  label = 'MODEL',
  sub = '理解与决策',
  theme = paperTheme,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      height: size * 0.8,
      background: theme.blue,
      borderRadius: 28,
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 18px 50px #3158F418',
    }}
  >
    <div
      style={{
        fontFamily: theme.monoFamily,
        fontWeight: 600,
        fontSize: size * 0.205,
        letterSpacing: 1,
      }}
    >
      {label}
    </div>
    <div style={{fontSize: size * 0.115, marginTop: 14}}>{sub}</div>
  </div>
);

export const MarkerHighlight: React.FC<{
  children: React.ReactNode;
  frame?: number;
  start: number;
  color?: string;
  underlineColor?: string;
  height?: number;
  bottom?: number;
}> = ({
  children,
  frame,
  start,
  color = '#EF6B45',
  underlineColor = 'rgba(239,107,69,0.22)',
  height = 38,
  bottom = 12,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const grow = interpolate(f, [start, start + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span
        style={{
          position: 'absolute',
          left: -8,
          right: -8,
          bottom,
          height,
          borderRadius: 20,
          background: underlineColor,
          transform: `rotate(-1.4deg) scaleX(${grow})`,
          transformOrigin: 'left center',
        }}
      />
      <span style={{position: 'relative', color}}>{children}</span>
    </span>
  );
};

export const DashedPath: React.FC<{
  width: number;
  height: number;
  d: string;
  color?: string;
  style?: React.CSSProperties;
  theme?: MotionTheme;
}> = ({width, height, d, color, style, theme = techTheme}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      style={{position: 'absolute', ...style}}
    >
      <path
        d={d}
        stroke={color ?? theme.mint}
        strokeWidth={3}
        strokeDasharray="9 11"
        strokeDashoffset={-frame * 1.8}
        strokeLinecap="round"
        opacity={0.8}
      />
    </svg>
  );
};

export const useSectionEntrance = () => useEntrance(0, 20);

export const CardFlip3D: React.FC<{
  front: React.ReactNode;
  back: React.ReactNode;
  frame?: number;
  flipFrame?: number;
  duration?: number;
  width?: number | string;
  height?: number | string;
  perspective?: number;
  borderRadius?: number;
  style?: React.CSSProperties;
}> = ({
  front,
  back,
  frame,
  flipFrame = 36,
  duration = 26,
  width = 340,
  height = 200,
  perspective = 900,
  borderRadius = 20,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const deg = interpolate(f, [flipFrame, flipFrame + duration], [0, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const faceStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    backfaceVisibility: 'hidden',
    borderRadius,
    overflow: 'hidden',
  };

  return (
    <div style={{width, height, perspective, ...style}}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          transform: `rotateY(${deg}deg)`,
        }}
      >
        <div style={faceStyle}>{front}</div>
        <div style={{...faceStyle, transform: 'rotateY(180deg)'}}>{back}</div>
      </div>
    </div>
  );
};

export const SlideWipeTransition: React.FC<{
  sceneA: React.ReactNode;
  sceneB: React.ReactNode;
  frame?: number;
  startFrame?: number;
  duration?: number;
  edgeColor?: string;
  edgeWidth?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  sceneA,
  sceneB,
  frame,
  startFrame = 30,
  duration = 22,
  edgeColor,
  edgeWidth = 4,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const tone = edgeColor ?? theme.mint;
  const pct = interpolate(f, [startFrame, startFrame + duration], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      {pct < 100 ? (
        <AbsoluteFill style={{zIndex: 1, isolation: 'isolate'}}>
          {sceneA}
        </AbsoluteFill>
      ) : null}
      {pct > 0 ? (
        <AbsoluteFill
          style={{
            zIndex: 2,
            isolation: 'isolate',
            clipPath: `inset(0 ${100 - pct}% 0 0)`,
          }}
        >
          {sceneB}
        </AbsoluteFill>
      ) : null}
      {pct > 0.5 && pct < 99.5 ? (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${pct}%`,
            width: edgeWidth,
            zIndex: 3,
            background: tone,
            boxShadow: `0 0 24px ${tone}`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const FlingOut: React.FC<{
  children: React.ReactNode;
  startFrame: number;
  duration?: number;
  windupFrames?: number;
  dx?: number;
  dy?: number;
  spinDeg?: number;
  frame?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  startFrame,
  duration = 18,
  windupFrames = 5,
  dx = -1400,
  dy = -720,
  spinDeg = -520,
  frame,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
  const windup =
    windupFrames > 0
      ? interpolate(f, [startFrame - windupFrames, startFrame], [0, 1], clamp)
      : 0;
  const fling = interpolate(f, [startFrame, startFrame + duration], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.32, 0, 0.72, 0.08),
  });
  const tx = -Math.sign(dx || 1) * windup * 46 + fling * dx;
  const ty = fling * dy;
  const rot = -Math.sign(spinDeg || 1) * windup * 12 + fling * spinDeg;
  const opacity = interpolate(fling, [0.76, 1], [1, 0], clamp);

  return (
    <div
      style={{
        transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${1 + fling * 0.14})`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const POP_CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const PopCard: React.FC<{
  children: React.ReactNode;
  bg?: string;
  accentBorder?: string;
  radius?: number;
  shadow?: 'lg' | 'sm';
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  children,
  bg,
  accentBorder,
  radius = 22,
  shadow = 'lg',
  theme = varietyTheme,
  style,
}) => {
  const borderCol = accentBorder ?? theme.ink;
  const shadowVal =
    shadow === 'lg' ? `8px 8px 0px ${theme.ink}` : `5px 5px 0px ${theme.ink}`;
  return (
    <div
      style={{
        background: bg ?? theme.panel,
        border: `3.5px solid ${borderCol}`,
        borderRadius: radius,
        boxShadow: shadowVal,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const VarietyStamp: React.FC<{
  text: string;
  subtext?: string;
  bg?: string;
  color?: string;
  rotateDeg?: number;
  startFrame?: number;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  text,
  subtext,
  bg,
  color = '#FFFFFF',
  rotateDeg = -3.5,
  startFrame = 0,
  frame,
  theme = varietyTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  const s = spring({
    frame: Math.max(0, f - startFrame),
    fps,
    config: {damping: 14, stiffness: 220, mass: 0.75},
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 26px',
        borderRadius: 16,
        background: bg ?? theme.coral ?? '#FF3358',
        border: `3.5px solid ${theme.ink}`,
        boxShadow: `5px 5px 0px ${theme.ink}`,
        transform: `rotate(${rotateDeg}deg) scale(${interpolate(s, [0, 1], [1.3, 1])})`,
        opacity: f >= startFrame ? s : 0,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: theme.fontFamily,
          fontSize: 30,
          fontWeight: 900,
          color,
          lineHeight: 1.15,
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      {subtext ? (
        <div
          style={{
            marginTop: 4,
            fontFamily: theme.fontFamily,
            fontSize: 16,
            fontWeight: 800,
            color,
            opacity: 0.92,
            whiteSpace: 'nowrap',
          }}
        >
          {subtext}
        </div>
      ) : null}
    </div>
  );
};

export const VarietyTransitionCard: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  accent?: string;
  durationFrames?: number;
  showConfetti?: boolean;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  eyebrow,
  title,
  subtitle,
  accent,
  durationFrames = 45,
  showConfetti = true,
  frame,
  theme = varietyTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  if (f >= durationFrames) return null;

  const tone = accent ?? theme.blue;
  const yellow = theme.yellow ?? '#FFD60A';
  const arenaBg = theme.arenaBg ?? '#0F1120';
  const enter = spring({
    frame: Math.max(0, f),
    fps,
    config: {damping: 14, stiffness: 220, mass: 0.75},
  });
  const fadeOut = interpolate(
    f,
    [Math.max(0, durationFrames - 6), durationFrames],
    [1, 0],
    POP_CLAMP,
  );
  const stripeShift = interpolate(f, [0, durationFrames], [-160, 40], {
    ...POP_CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        background: arenaBg,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        opacity: fadeOut,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -180 + stripeShift,
          top: -200,
          width: 340,
          height: 1500,
          background: yellow,
          transform: 'rotate(14deg)',
          opacity: 0.92,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -180 - stripeShift,
          top: -200,
          width: 340,
          height: 1500,
          background: tone,
          transform: 'rotate(14deg)',
          opacity: 0.9,
        }}
      />
      {showConfetti ? (
        <ConfettiBurst
          frame={f}
          startFrame={3}
          duration={Math.min(36, durationFrames)}
        />
      ) : null}
      <PopCard
        theme={theme}
        radius={28}
        style={{
          padding: '44px 72px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          transform: `rotate(-1.5deg) translateY(${interpolate(enter, [0, 1], [32, 0])}px) scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
          opacity: enter,
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: '6px 20px',
            borderRadius: 999,
            background: tone,
            border: `2.5px solid ${theme.ink}`,
            fontFamily: theme.monoFamily,
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 3,
            color: tone === yellow ? theme.ink : '#FFFFFF',
            marginBottom: 20,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            fontFamily: theme.fontFamily,
            fontSize: 72,
            fontWeight: 900,
            color: theme.ink,
            letterSpacing: 1.5,
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              marginTop: 18,
              padding: '8px 24px',
              borderRadius: 12,
              background: '#FFF3B0',
              border: `2px solid ${theme.ink}`,
              fontFamily: theme.fontFamily,
              fontSize: 26,
              fontWeight: 800,
              color: theme.ink,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </PopCard>
    </AbsoluteFill>
  );
};

export const ChapterSlamCard: React.FC<{
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  accent?: string;
  durationFrames?: number;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  index,
  eyebrow,
  title,
  subtitle,
  accent,
  durationFrames = 45,
  frame,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  if (f >= durationFrames) return null;

  const tone = accent ?? theme.mint;
  const slam = spring({
    frame: Math.max(0, f - 2),
    fps,
    config: {damping: 12, stiffness: 240},
  });
  const lineW = interpolate(f, [4, 16], [0, 1], {
    ...POP_CLAMP,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const fadeOut = interpolate(
    f,
    [Math.max(0, durationFrames - 6), durationFrames],
    [1, 0],
    POP_CLAMP,
  );
  const numX = interpolate(f, [0, durationFrames], [60, -20], POP_CLAMP);

  return (
    <AbsoluteFill
      style={{
        background: '#090D16',
        overflow: 'hidden',
        fontFamily: theme.fontFamily,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 2px, transparent 2px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 58% 48% at 50% 50%, ${tone}33 0%, ${tone}0D 42%, transparent 74%)`,
          opacity: slam * fadeOut,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(calc(-50% + ${numX}px), -54%)`,
          fontFamily: theme.monoFamily,
          fontSize: 540,
          fontWeight: 900,
          color: 'rgba(255,255,255,0.04)',
          letterSpacing: -24,
          userSelect: 'none',
          opacity: fadeOut,
        }}
      >
        {index}
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: fadeOut,
          transform: `scale(${0.86 + 0.14 * slam})`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 28px',
            borderRadius: 999,
            background: `${tone}22`,
            border: `2.5px solid ${tone}`,
            color: tone,
            fontFamily: theme.monoFamily,
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 4,
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: tone,
              boxShadow: `0 0 14px ${tone}`,
            }}
          />
          {eyebrow}
        </div>
        <div
          style={{
            marginTop: 32,
            fontSize: 132,
            fontWeight: 900,
            color: '#FFFFFF',
            letterSpacing: 4,
            lineHeight: 1.08,
            textShadow: `0 18px 60px ${tone}55`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 28,
            width: 520 * lineW,
            height: 10,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${tone}, #FFE360, ${theme.mint})`,
            boxShadow: `0 0 28px ${tone}99`,
          }}
        />
        {subtitle ? (
          <div
            style={{
              marginTop: 30,
              fontFamily: theme.monoFamily,
              fontSize: 32,
              fontWeight: 700,
              color: '#CBD5E1',
              letterSpacing: 2,
              opacity: interpolate(f, [7, 15], [0, 1], POP_CLAMP),
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
