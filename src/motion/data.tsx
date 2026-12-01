import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {MotionTheme, techTheme, varietyTheme} from './theme';

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const CountUpNumber: React.FC<{
  to: number;
  from?: number;
  frame?: number;
  startFrame?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  to,
  from = 0,
  frame,
  startFrame = 0,
  duration = 36,
  decimals = 0,
  prefix = '',
  suffix = '',
  fontSize = 68,
  color,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const value = interpolate(f, [startFrame, startFrame + duration], [from, to], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span
      style={{
        fontFamily: theme.monoFamily,
        fontSize,
        fontWeight: 800,
        fontVariantNumeric: 'tabular-nums',
        color: color ?? theme.ink,
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const ProgressBar: React.FC<{
  label: string;
  value: number;
  frame?: number;
  startFrame?: number;
  duration?: number;
  height?: number;
  color?: string;
  showPercent?: boolean;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  label,
  value,
  frame,
  startFrame = 0,
  duration = 34,
  height = 12,
  color,
  showPercent = true,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const tone = color ?? theme.mint;
  const clampedTarget = Math.max(0, Math.min(100, value));
  const pct = interpolate(
    f,
    [startFrame, startFrame + duration],
    [0, clampedTarget],
    {
      ...CLAMP,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    },
  );

  return (
    <div style={{width: '100%', fontFamily: theme.fontFamily, ...style}}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <span style={{color: theme.ink, fontWeight: 700}}>{label}</span>
        {showPercent ? (
          <span
            style={{
              fontFamily: theme.monoFamily,
              fontVariantNumeric: 'tabular-nums',
              color: tone,
              fontWeight: 700,
            }}
          >
            {Math.round(pct)}%
          </span>
        ) : null}
      </div>
      <div
        style={{
          height,
          borderRadius: 99,
          background: theme.lineStrong ?? theme.line,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 99,
            background: `linear-gradient(90deg, ${theme.blue}, ${tone})`,
            boxShadow: `0 0 18px ${tone}88`,
          }}
        />
      </div>
    </div>
  );
};

export type CompareMetric = {
  label: string;
  value: number;
  unit?: string;
};

export const CompareSplitBar: React.FC<{
  before: CompareMetric;
  after: CompareMetric;
  badgeText?: string;
  frame?: number;
  startFrame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  before,
  after,
  badgeText,
  frame,
  startFrame = 0,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  const maxVal = Math.max(before.value, after.value, 1);

  const p1 = interpolate(f, [startFrame, startFrame + 24], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const p2 = interpolate(f, [startFrame + 14, startFrame + 38], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const pop = spring({
    frame: f - (startFrame + 28),
    fps,
    config: {damping: 14, stiffness: 180, mass: 0.7},
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        fontFamily: theme.fontFamily,
        ...style,
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: theme.muted,
            marginBottom: 6,
          }}
        >
          <span>{before.label}</span>
          <span style={{fontFamily: theme.monoFamily}}>
            {Math.round(before.value * p1)}
            {before.unit ?? ''}
          </span>
        </div>
        <div style={{height: 14, borderRadius: 99, background: theme.line}}>
          <div
            style={{
              height: '100%',
              width: `${(before.value / maxVal) * 100 * p1}%`,
              borderRadius: 99,
              background: theme.muted,
            }}
          />
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: theme.ink,
            fontWeight: 700,
            marginBottom: 6,
          }}
        >
          <span>{after.label}</span>
          <span style={{fontFamily: theme.monoFamily, color: theme.mint}}>
            {Math.round(after.value * p2)}
            {after.unit ?? ''}
          </span>
        </div>
        <div style={{height: 14, borderRadius: 99, background: theme.line}}>
          <div
            style={{
              height: '100%',
              width: `${(after.value / maxVal) * 100 * p2}%`,
              borderRadius: 99,
              background: theme.mint,
              boxShadow: `0 0 14px ${theme.mint}66`,
            }}
          />
        </div>
      </div>

      {badgeText ? (
        <div
          style={{
            alignSelf: 'flex-end',
            transform: `scale(${pop})`,
            padding: '6px 14px',
            borderRadius: 99,
            background: `${theme.mint}22`,
            color: theme.mint,
            fontFamily: theme.monoFamily,
            fontWeight: 700,
          }}
        >
          {badgeText}
        </div>
      ) : null}
    </div>
  );
};

export const StepFlowTimeline: React.FC<{
  steps: string[];
  frame?: number;
  startFrame?: number;
  stepDuration?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  steps,
  frame,
  startFrame = 0,
  stepDuration = 24,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame ?? current;
  const total = Math.max(1, (steps.length - 1) * stepDuration);
  const progress = interpolate(f, [startFrame, startFrame + total], [0, 1], CLAMP);

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontFamily: theme.fontFamily,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 20,
          right: 20,
          top: 18,
          height: 3,
          background: theme.lineStrong ?? theme.line,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 18,
          height: 3,
          width: `calc((100% - 40px) * ${progress})`,
          background: theme.mint,
          boxShadow: `0 0 12px ${theme.mint}`,
        }}
      />
      {steps.map((label, i) => {
        const hitFrame = startFrame + i * stepDuration;
        const active = f >= hitFrame;
        const pop = spring({
          frame: f - hitFrame,
          fps,
          config: {damping: 14, stiffness: 200, mass: 0.7},
        });
        return (
          <div
            key={`${label}-${i}`}
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 99,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: theme.monoFamily,
                background: active ? theme.mint : theme.panel,
                color: active ? '#060B16' : theme.muted,
                border: `2px solid ${
                  active ? theme.mint : theme.lineStrong ?? theme.line
                }`,
                transform: `scale(${0.86 + (active ? pop * 0.14 : 0)})`,
                fontWeight: 800,
              }}
            >
              {i + 1}
            </div>
            <span
              style={{
                color: active ? theme.ink : theme.muted,
                fontWeight: active ? 700 : 500,
              }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export type PipelineRibbonStep = {
  num: string;
  label: string;
  color?: string;
};

export const PipelineRibbon: React.FC<{
  steps: PipelineRibbonStep[];
  activeStep: number;
  dark?: boolean;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({steps, activeStep, dark = false, theme = varietyTheme, style}) => {
  const yellow = theme.yellow ?? '#FFD60A';
  const paletteCycle = [
    theme.mint,
    theme.blue,
    yellow,
    theme.coral ?? '#FF3358',
    theme.accent,
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        ...style,
      }}
    >
      {steps.map((st, idx) => {
        const stepNo = idx + 1;
        const isActive = stepNo === activeStep;
        const isDone = stepNo < activeStep;
        const accentColor = st.color ?? paletteCycle[idx % paletteCycle.length];
        const lightTextOnActive = accentColor === yellow;

        return (
          <div
            key={st.num}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 14,
              padding: '0 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              background: isActive
                ? accentColor
                : isDone
                  ? dark
                    ? '#1F2640'
                    : '#D9FFF2'
                  : dark
                    ? '#15182B'
                    : theme.panel,
              border:
                dark && !isActive
                  ? '2px solid rgba(255,255,255,0.18)'
                  : `3.5px solid ${theme.ink}`,
              boxShadow: isActive ? `5px 5px 0px ${theme.ink}` : 'none',
              transform: isActive ? 'translateY(-2px)' : 'none',
            }}
          >
            <span
              style={{
                fontFamily: theme.monoFamily,
                fontSize: 16,
                fontWeight: 900,
                color: isActive
                  ? lightTextOnActive
                    ? theme.ink
                    : '#FFFFFF'
                  : dark
                    ? '#A8B0C9'
                    : theme.muted,
              }}
            >
              {isDone ? '✓' : st.num}
            </span>
            <span
              style={{
                fontFamily: theme.fontFamily,
                fontSize: 20,
                fontWeight: 900,
                color: isActive
                  ? lightTextOnActive
                    ? theme.ink
                    : '#FFFFFF'
                  : dark
                    ? '#FFFFFF'
                    : theme.ink,
                whiteSpace: 'nowrap',
              }}
            >
              {st.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
