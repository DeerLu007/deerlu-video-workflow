import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {MotionTheme, techTheme, varietyTheme} from './theme';

export const BrowserWindow: React.FC<{
  title: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  contentStyle?: React.CSSProperties;
  theme?: MotionTheme;
}> = ({title, children, style, contentStyle, theme = techTheme}) => (
  <div
    style={{
      border: '1px solid rgba(146, 167, 219, 0.22)',
      borderRadius: 26,
      overflow: 'hidden',
      background: '#F5F7FB',
      boxShadow:
        '0 34px 100px rgba(0,0,0,0.42), 0 0 0 1px rgba(255,255,255,0.04) inset',
      ...style,
    }}
  >
    <div
      style={{
        height: 60,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '0 18px',
        background: '#111A2D',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      {['#FF6B7A', '#FFC561', '#5EE08F'].map((dot) => (
        <span
          key={dot}
          style={{
            width: 11,
            height: 11,
            borderRadius: 99,
            backgroundColor: dot,
            opacity: 0.95,
          }}
        />
      ))}
      <div
        style={{
          marginLeft: 12,
          color: theme.muted,
          fontFamily: theme.monoFamily,
          fontSize: 17,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {title}
      </div>
    </div>
    <div style={{position: 'relative', ...contentStyle}}>{children}</div>
  </div>
);

export const PhoneFrame: React.FC<{
  children: React.ReactNode;
  width: number;
  style?: React.CSSProperties;
  glow?: string;
  theme?: MotionTheme;
}> = ({children, width, style, glow, theme = techTheme}) => {
  const height = width * (1602 / 720);
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        padding: 10,
        borderRadius: width * 0.11,
        backgroundColor: '#070B12',
        border: '2px solid rgba(196, 211, 250, 0.22)',
        boxShadow: `0 32px 96px rgba(0,0,0,0.55), 0 0 58px ${
          glow ?? theme.blue
        }2E`,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -6,
          top: height * 0.25,
          width: 4,
          height: 62,
          borderRadius: 9,
          backgroundColor: 'rgba(160, 179, 225, 0.28)',
        }}
      />
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: width * 0.086,
          overflow: 'hidden',
          backgroundColor: '#E8ECF5',
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const NotificationToast: React.FC<{
  title: string;
  body?: string;
  icon?: React.ReactNode;
  frame?: number;
  startFrame?: number;
  holdFrames?: number;
  width?: number;
  accent?: string;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  title,
  body,
  icon = '✓',
  frame,
  startFrame = 0,
  holdFrames = 60,
  width = 360,
  accent,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = (frame ?? current) - startFrame;
  const tone = accent ?? theme.mint;
  const enter = spring({
    frame: f,
    fps,
    config: {damping: 16, stiffness: 180, mass: 0.7},
  });
  const exit = interpolate(f, [holdFrames, holdFrames + 12], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const timer = interpolate(f, [8, holdFrames], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        opacity: Math.max(0, Math.min(1, enter)) * exit,
        transform: `translateY(${(1 - enter) * -28}px)`,
        width,
        borderRadius: 16,
        overflow: 'hidden',
        background: theme.panel,
        border: `1px solid ${theme.lineStrong ?? theme.line}`,
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4)',
        fontFamily: theme.fontFamily,
        ...style,
      }}
    >
      <div
        style={{
          padding: '14px 16px',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: `${tone}22`,
            color: tone,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div style={{minWidth: 0}}>
          <div style={{color: theme.ink, fontWeight: 700, fontSize: 16}}>
            {title}
          </div>
          {body ? (
            <div style={{color: theme.muted, fontSize: 13, marginTop: 2}}>
              {body}
            </div>
          ) : null}
        </div>
      </div>
      <div style={{height: 3, width: `${timer}%`, background: tone}} />
    </div>
  );
};

export const PiPMorphFrame: React.FC<{
  children: React.ReactNode;
  morphStart: number;
  morphEnd: number;
  canvasWidth?: number;
  canvasHeight?: number;
  targetRect?: {left: number; top: number; width: number; height: number};
  targetRadius?: number;
  ringColor?: string;
  badgeLabel?: string;
  shakeOffset?: {x: number; y: number};
  frame?: number;
  theme?: MotionTheme;
  zIndex?: number;
}> = ({
  children,
  morphStart,
  morphEnd,
  canvasWidth = 1920,
  canvasHeight = 1080,
  targetRect = {left: 1560, top: 44, width: 300, height: 300},
  targetRadius,
  ringColor,
  badgeLabel,
  shakeOffset = {x: 0, y: 0},
  frame,
  theme = techTheme,
  zIndex = 50,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
  const morph = interpolate(f, [morphStart, morphEnd], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const radiusTarget = targetRadius ?? targetRect.width / 2;
  const accent = ringColor ?? theme.mint;
  const boxLeft = interpolate(morph, [0, 1], [0, targetRect.left]) + shakeOffset.x;
  const boxTop = interpolate(morph, [0, 1], [0, targetRect.top]) + shakeOffset.y;
  const boxW = interpolate(morph, [0, 1], [canvasWidth, targetRect.width]);
  const boxH = interpolate(morph, [0, 1], [canvasHeight, targetRect.height]);
  const boxR = interpolate(morph, [0, 1], [0, radiusTarget]);
  const ringOpacity = interpolate(morph, [0.45, 1], [0, 1], clamp);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.24);

  return (
    <>
      {ringOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: boxLeft - 12,
            top: boxTop - 12,
            width: boxW + 24,
            height: boxH + 24,
            borderRadius: boxR + 12,
            background: `radial-gradient(circle, ${accent}40 0%, ${accent}00 72%)`,
            opacity: ringOpacity * (0.75 + 0.25 * pulse),
            pointerEvents: 'none',
            zIndex: zIndex - 1,
          }}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxW,
          height: boxH,
          borderRadius: boxR,
          overflow: 'hidden',
          zIndex,
          boxShadow:
            ringOpacity > 0.01
              ? `0 0 0 ${5 * ringOpacity}px ${accent}, 0 0 0 ${9 * ringOpacity}px rgba(255,255,255,0.9), 0 22px 54px rgba(10,16,30,${0.3 * ringOpacity})`
              : 'none',
        }}
      >
        {children}
      </div>
      {badgeLabel && ringOpacity > 0.05 ? (
        <div
          style={{
            position: 'absolute',
            left: boxLeft + boxW / 2,
            top: boxTop + boxH - 14,
            transform: `translate(-50%, 0) scale(${0.82 + 0.18 * ringOpacity})`,
            opacity: ringOpacity,
            zIndex: zIndex + 2,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 16px',
            borderRadius: 999,
            background: '#12161F',
            border: `2px solid ${accent}`,
            color: '#FFFFFF',
            fontFamily: theme.monoFamily,
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: 1.8,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: accent,
              opacity: 0.65 + 0.35 * pulse,
            }}
          />
          {badgeLabel}
        </div>
      ) : null}
    </>
  );
};

export const TerminalWindow: React.FC<{
  title?: string;
  cwd?: string;
  branch?: string;
  command?: string;
  statusText?: string;
  progress?: number;
  showSpinner?: boolean;
  children?: React.ReactNode;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  title = 'terminal',
  cwd = '~/project',
  branch = 'main',
  command,
  statusText,
  progress,
  showSpinner = false,
  children,
  frame,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const blink = Math.floor(f / 13) % 2 === 0;
  const spinner = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'][
    Math.floor(f / 3) % 10
  ];

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 22,
        border: `1px solid ${theme.lineStrong ?? theme.line}`,
        background: '#08080A',
        boxShadow: '0 34px 90px rgba(0,0,0,0.55)',
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          height: 50,
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '0 20px',
          borderBottom: `1px solid ${theme.line}`,
          background: '#101014',
        }}
      >
        {['#FF5F57', '#FEBC2E', '#28C840'].map((dot) => (
          <span
            key={dot}
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: dot,
              opacity: 0.9,
            }}
          />
        ))}
        <span
          style={{
            marginLeft: 10,
            fontFamily: theme.monoFamily,
            fontSize: 16,
            color: theme.muted,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {title}
        </span>
      </div>

      <div
        style={{
          padding: '24px 26px',
          fontFamily: theme.monoFamily,
          fontSize: 22,
          lineHeight: 1.55,
          color: '#E5E7EB',
        }}
      >
        <div style={{color: theme.mint}}>
          {cwd}{' '}
          {branch ? (
            <span style={{color: theme.muted}}>on {branch}</span>
          ) : null}
        </div>
        {command ? (
          <div style={{marginTop: 14}}>
            <span style={{color: theme.accent}}>❯</span> {command}
          </div>
        ) : null}
        {typeof progress === 'number' ? (
          <div
            style={{
              marginTop: 18,
              width: '100%',
              height: 11,
              borderRadius: 99,
              background: '#1B1B20',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.max(0, Math.min(100, progress))}%`,
                height: '100%',
                background: theme.mint,
                boxShadow: `0 0 16px ${theme.mint}88`,
              }}
            />
          </div>
        ) : null}
        {showSpinner || statusText ? (
          <div
            style={{
              marginTop: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontSize: 26,
              color: theme.mint,
            }}
          >
            {showSpinner ? <span>{spinner}</span> : null}
            {statusText ? <span>{statusText}</span> : null}
          </div>
        ) : null}
        {children}
        {!children && !showSpinner ? (
          <div style={{marginTop: 16}}>
            <span style={{color: theme.accent}}>❯</span>{' '}
            <span
              style={{
                display: 'inline-block',
                width: 13,
                height: 24,
                verticalAlign: 'middle',
                background: theme.mint,
                opacity: blink ? 1 : 0.08,
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const BrowserShowcase: React.FC<{
  url: string;
  secondaryUrl?: string;
  content: React.ReactNode;
  secondaryContent?: React.ReactNode;
  switchAtFrame?: number;
  dark?: boolean;
  accent?: string;
  width?: number;
  contentHeight?: number;
  zoomTo?: number;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  url,
  secondaryUrl,
  content,
  secondaryContent,
  switchAtFrame = 180,
  dark = false,
  accent,
  width = 1040,
  contentHeight = 520,
  zoomTo = 1.032,
  frame,
  theme = varietyTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  const tone = accent ?? theme.mint;
  const yellow = theme.yellow ?? '#FFD60A';
  const coral = theme.coral ?? '#FF3358';
  const arenaBg = theme.arenaBg ?? '#111426';
  const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

  const enter = spring({
    frame: Math.max(0, f),
    fps,
    config: {damping: 14, stiffness: 220, mass: 0.75},
  });
  const zoom = interpolate(f, [0, 320], [1, zoomTo], clamp);
  const showSecond = Boolean(secondaryContent && f >= switchAtFrame);
  const secondOpacity = secondaryContent
    ? interpolate(f, [switchAtFrame, switchAtFrame + 12], [0, 1], clamp)
    : 0;
  const activeUrl = showSecond && secondaryUrl ? secondaryUrl : url;

  return (
    <div
      style={{
        width,
        borderRadius: 22,
        overflow: 'hidden',
        background: dark ? arenaBg : theme.panel,
        border: dark ? `3px solid ${tone}` : `3.5px solid ${theme.ink}`,
        boxShadow: dark
          ? '0 18px 46px rgba(0,0,0,0.55)'
          : `8px 8px 0px ${theme.ink}`,
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px) scale(${interpolate(enter, [0, 1], [0.96, 1])})`,
        opacity: enter,
        ...style,
      }}
    >
      <div
        style={{
          height: 44,
          padding: '0 18px',
          background: dark ? '#111426' : theme.ink,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          borderBottom: `3px solid ${tone}`,
        }}
      >
        <div
          style={{width: 12, height: 12, borderRadius: '50%', background: coral}}
        />
        <div
          style={{width: 12, height: 12, borderRadius: '50%', background: yellow}}
        />
        <div
          style={{width: 12, height: 12, borderRadius: '50%', background: tone}}
        />
        <div
          style={{
            marginLeft: 12,
            padding: '4px 14px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.1)',
            fontFamily: theme.monoFamily,
            fontSize: 15,
            fontWeight: 700,
            color: '#FFFFFF',
            maxWidth: width - 160,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {activeUrl}
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: contentHeight,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${zoom})`,
            transformOrigin: '50% 0%',
          }}
        >
          {content}
        </div>
        {secondaryContent ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: secondOpacity,
              transform: `scale(${zoom})`,
              transformOrigin: '50% 0%',
            }}
          >
            {secondaryContent}
          </div>
        ) : null}
      </div>
    </div>
  );
};
