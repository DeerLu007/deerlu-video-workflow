import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {MotionTheme, techTheme} from './theme';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const FocusBracket: React.FC<{
  rect: {x: number; y: number; w: number; h: number};
  label?: string;
  frame?: number;
  startFrame?: number;
  color?: string;
  strokeWidth?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  rect,
  label,
  frame,
  startFrame = 0,
  color,
  strokeWidth = 4,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = (frame ?? current) - startFrame;
  const tone = color ?? theme.mint;
  const gap = interpolate(f, [0, 14], [24, 0], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const opacity = interpolate(f, [0, 8], [0, 1], CLAMP);
  const pulse = 1 + Math.sin(Math.max(0, f - 14) * 0.14) * 0.015;
  const arm = Math.min(rect.w, rect.h) * 0.24;
  const pad = 32;

  return (
    <div
      style={{
        position: 'absolute',
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        opacity,
        transform: `scale(${pulse})`,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {label ? (
        <div
          style={{
            position: 'absolute',
            top: -32,
            left: 0,
            padding: '3px 10px',
            borderRadius: 6,
            background: tone,
            color: '#060B16',
            fontFamily: theme.monoFamily,
            fontSize: 13,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
      ) : null}
      <svg
        width={rect.w + pad * 2}
        height={rect.h + pad * 2}
        style={{
          position: 'absolute',
          left: -pad,
          top: -pad,
          overflow: 'visible',
        }}
      >
        {(
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ] as const
        ).map(([sx, sy], i) => {
          const cx = pad + (sx > 0 ? rect.w : 0) + sx * gap;
          const cy = pad + (sy > 0 ? rect.h : 0) + sy * gap;
          return (
            <path
              key={i}
              d={`M ${cx - sx * arm} ${cy} H ${cx} V ${cy - sy * arm}`}
              fill="none"
              stroke={tone}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
    </div>
  );
};

export const CalloutBadge: React.FC<{
  anchor: {x: number; y: number};
  title: string;
  sub?: string;
  frame?: number;
  startFrame?: number;
  color?: string;
  direction?: 'right' | 'left';
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  anchor,
  title,
  sub,
  frame,
  startFrame = 0,
  color,
  direction = 'right',
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = (frame ?? current) - startFrame;
  const tone = color ?? theme.mint;
  const dir = direction === 'right' ? 1 : -1;
  const lineDraw = interpolate(f, [4, 20], [1, 0], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const cardOp = interpolate(f, [16, 26], [0, 1], CLAMP);
  const cardX = interpolate(f, [16, 28], [-12 * dir, 0], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const ringP = f >= 0 ? (f % 45) / 45 : 0;

  return (
    <div
      style={{
        position: 'absolute',
        left: anchor.x,
        top: anchor.y,
        fontFamily: theme.fontFamily,
        pointerEvents: 'none',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -14,
          top: -14,
          width: 28,
          height: 28,
          borderRadius: 99,
          border: `2px solid ${tone}`,
          opacity: f >= 0 ? 1 - ringP : 0,
          transform: `scale(${0.5 + ringP * 1.1})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -6,
          top: -6,
          width: 12,
          height: 12,
          borderRadius: 99,
          background: tone,
          boxShadow: `0 0 16px ${tone}`,
          opacity: f >= 0 ? 1 : 0,
        }}
      />
      <svg
        width="110"
        height="60"
        style={{
          position: 'absolute',
          left: 0,
          top: -48,
          overflow: 'visible',
        }}
      >
        <path
          d={`M 0 48 L ${36 * dir} 12 H ${100 * dir}`}
          fill="none"
          stroke={tone}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="130"
          strokeDashoffset={130 * lineDraw}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: direction === 'right' ? 104 : undefined,
          right: direction === 'left' ? 104 : undefined,
          top: -64,
          opacity: cardOp,
          transform: `translateX(${cardX}px)`,
          padding: '10px 16px',
          borderRadius: 12,
          background: theme.panel,
          border: `1px solid ${tone}66`,
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)',
          whiteSpace: 'nowrap',
        }}
      >
        <div style={{color: theme.ink, fontWeight: 700, fontSize: 16}}>
          {title}
        </div>
        {sub ? (
          <div style={{color: theme.muted, fontSize: 13, marginTop: 2}}>
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const SpotlightMask: React.FC<{
  from: {x: number; y: number};
  to?: {x: number; y: number};
  radius?: number;
  frame?: number;
  startFrame?: number;
  moveDuration?: number;
  dimOpacity?: number;
  ringColor?: string;
  zIndex?: number;
  theme?: MotionTheme;
}> = ({
  from,
  to,
  radius = 120,
  frame,
  startFrame = 0,
  moveDuration = 36,
  dimOpacity = 0.72,
  ringColor,
  zIndex = 12,
  theme = techTheme,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const target = to ?? from;
  const t = interpolate(f, [startFrame, startFrame + moveDuration], [0, 1], {
    ...CLAMP,
    easing: Easing.inOut(Easing.cubic),
  });
  const x = from.x + (target.x - from.x) * t;
  const y = from.y + (target.y - from.y) * t;
  const tone = ringColor ?? theme.mint;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle ${radius}px at ${x}px ${y}px, transparent 58%, rgba(4, 8, 18, ${dimOpacity}) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: radius * 1.55,
          height: radius * 1.55,
          borderRadius: 999,
          border: `1.5px solid ${tone}99`,
          boxShadow: `0 0 24px ${tone}44`,
          transform: 'translate(-50%, -50%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const CursorClick: React.FC<{
  from: {x: number; y: number};
  to: {x: number; y: number};
  frame?: number;
  startFrame?: number;
  clickFrame?: number;
  size?: number;
  rippleColor?: string;
  zIndex?: number;
  theme?: MotionTheme;
}> = ({
  from,
  to,
  frame,
  startFrame = 0,
  clickFrame = 28,
  size = 28,
  rippleColor,
  zIndex = 20,
  theme = techTheme,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const tone = rippleColor ?? theme.mint;
  const move = interpolate(
    f,
    [startFrame, Math.max(startFrame + 1, clickFrame - 4)],
    [0, 1],
    {
      ...CLAMP,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );
  const x = from.x + (to.x - from.x) * move;
  const y = from.y + (to.y - from.y) * move;
  const press = interpolate(
    f,
    [clickFrame, clickFrame + 3, clickFrame + 9],
    [1, 0.82, 1],
    CLAMP,
  );
  const ripple = interpolate(f, [clickFrame, clickFrame + 20], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex,
        pointerEvents: 'none',
      }}
    >
      {f >= clickFrame ? (
        <div
          style={{
            position: 'absolute',
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: 99,
            border: `2.5px solid ${tone}`,
            opacity: 1 - ripple,
            transform: `scale(${0.3 + ripple * 1.4})`,
          }}
        />
      ) : null}
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        style={{
          transform: `scale(${press})`,
          transformOrigin: 'top left',
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))',
        }}
      >
        <path
          d="M4 3L20 11L12.5 13.2L10 20.5L4 3Z"
          fill="#FFFFFF"
          stroke="#0B1220"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const ActionCallout: React.FC<{
  title: string;
  body: string;
  accent?: string;
  delay?: number;
  width?: number;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  title,
  body,
  accent,
  delay = 0,
  width = 360,
  frame,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = (frame ?? current) - delay;
  const tone = accent ?? theme.mint;
  const opacity = interpolate(f, [0, 10], [0, 1], CLAMP);
  const y = interpolate(f, [0, 12], [12, 0], {
    ...CLAMP,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        width,
        padding: '16px 18px 17px',
        borderRadius: 14,
        border: `1px solid ${tone}55`,
        background: 'rgba(5,9,16,0.86)',
        boxShadow: '0 18px 50px rgba(0,0,0,0.35)',
        opacity,
        transform: `translateY(${y}px)`,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          color: tone,
          fontFamily: theme.monoFamily,
          fontSize: 14,
          letterSpacing: 1.1,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            background: tone,
            boxShadow: `0 0 12px ${tone}`,
          }}
        />
        {title}
      </div>
      <div
        style={{
          marginTop: 7,
          color: theme.ink,
          fontFamily: theme.fontFamily,
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1.45,
        }}
      >
        {body}
      </div>
    </div>
  );
};

export const ScreenshotZoom: React.FC<{
  children: React.ReactNode;
  naturalWidth: number;
  naturalHeight: number;
  x: number;
  y: number;
  scale: number;
  toX?: number;
  toY?: number;
  toScale?: number;
  startFrame?: number;
  duration?: number;
  width: number;
  height: number;
  radius?: number;
  frame?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  naturalWidth,
  naturalHeight,
  x,
  y,
  scale,
  toX,
  toY,
  toScale,
  startFrame = 0,
  duration = 40,
  width,
  height,
  radius = 14,
  frame,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const p = interpolate(f, [startFrame, startFrame + Math.max(1, duration)], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const curX = toX !== undefined ? interpolate(p, [0, 1], [x, toX]) : x;
  const curY = toY !== undefined ? interpolate(p, [0, 1], [y, toY]) : y;
  const curScale =
    toScale !== undefined ? interpolate(p, [0, 1], [scale, toScale]) : scale;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        overflow: 'hidden',
        borderRadius: radius,
        background: '#0A0A0C',
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: naturalWidth * curScale,
          height: naturalHeight * curScale,
          left: -curX * curScale,
          top: -curY * curScale,
        }}
      >
        {children}
      </div>
    </div>
  );
};
