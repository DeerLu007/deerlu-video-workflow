import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import {useEntrance} from './hooks';
import {MotionTheme, techTheme, varietyTheme} from './theme';

export const SectionHeader: React.FC<{
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  theme?: MotionTheme;
  titleSize?: number;
  subtitleSize?: number;
  maxWidth?: number;
  delay?: number;
}> = ({
  eyebrow,
  title,
  subtitle,
  theme = techTheme,
  titleSize = 64,
  subtitleSize = 27,
  maxWidth = 920,
  delay = 0,
}) => {
  const entrance = useEntrance(delay, 20);
  return (
    <div style={{...entrance, position: 'relative', zIndex: 3}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          color: theme.accent,
          fontFamily: theme.monoFamily,
          fontSize: 21,
          letterSpacing: 3.4,
        }}
      >
        <div
          style={{
            width: 28,
            height: 2,
            backgroundColor: theme.mint,
            boxShadow: `0 0 12px ${theme.mint}`,
          }}
        />
        {eyebrow}
      </div>
      <div
        style={{
          marginTop: 18,
          color: theme.ink,
          fontSize: titleSize,
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: -1.6,
          maxWidth,
        }}
      >
        {title}
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 14,
            color: theme.muted,
            fontSize: subtitleSize,
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};

export type CaptionCue = {
  startFrame: number;
  durationInFrames: number;
  text: string;
};

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const CaptionText: React.FC<{
  text: string;
  keywords: string[];
  theme: MotionTheme;
}> = ({text, keywords, theme}) => {
  if (keywords.length === 0) return <>{text}</>;
  const expression = new RegExp(
    `(${keywords
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')})`,
    'g',
  );
  const keywordSet = new Set(keywords);
  return (
    <>
      {text.split(expression).map((piece, index) => {
        if (!piece) return null;
        const highlighted = keywordSet.has(piece);
        return (
          <span
            key={`${piece}-${index}`}
            style={{
              color: highlighted ? theme.mint : '#FFFFFF',
              fontWeight: highlighted ? 700 : 500,
              fontFamily: highlighted ? theme.monoFamily : theme.fontFamily,
            }}
          >
            {piece}
          </span>
        );
      })}
    </>
  );
};

const CaptionBox: React.FC<{
  text: string;
  durationInFrames: number;
  theme: MotionTheme;
  keywords: string[];
  bottom: number;
  maxWidth: number;
  fontSize: number;
}> = ({text, durationInFrames, theme, keywords, bottom, maxWidth, fontSize}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 7, Math.max(8, durationInFrames - 7), durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const y = interpolate(frame, [0, 10], [16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        translate: `0 ${y}px`,
      }}
    >
      <div
        style={{
          maxWidth,
          padding: '24px 34px 25px',
          borderRadius: 28,
          background:
            'linear-gradient(135deg, rgba(7, 13, 26, 0.94), rgba(13, 24, 45, 0.92))',
          border: '1px solid rgba(131, 158, 224, 0.22)',
          boxShadow:
            '0 24px 64px rgba(0,0,0,0.48), 0 0 0 1px rgba(255,255,255,0.03) inset',
          backdropFilter: 'blur(16px)',
          textAlign: 'center',
          fontSize,
          lineHeight: 1.38,
          letterSpacing: 0.4,
          textWrap: 'balance',
        }}
      >
        <CaptionText text={text} keywords={keywords} theme={theme} />
      </div>
    </div>
  );
};

export const CaptionTrack: React.FC<{
  cues: CaptionCue[];
  keywords?: string[];
  theme?: MotionTheme;
  bottom?: number;
  maxWidth?: number;
  fontSize?: number;
  zIndex?: number;
}> = ({
  cues,
  keywords = [],
  theme = techTheme,
  bottom = 210,
  maxWidth = 900,
  fontSize = 43,
  zIndex = 30,
}) => (
  <AbsoluteFill style={{zIndex, pointerEvents: 'none'}}>
    {cues.map((cue, index) => (
      <Sequence
        key={`${cue.startFrame}-${index}`}
        from={cue.startFrame}
        durationInFrames={cue.durationInFrames}
        layout="none"
      >
        <CaptionBox
          text={cue.text}
          durationInFrames={cue.durationInFrames}
          theme={theme}
          keywords={keywords}
          bottom={bottom}
          maxWidth={maxWidth}
          fontSize={fontSize}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const TypewriterText: React.FC<{
  text: string;
  frame?: number;
  startFrame?: number;
  framesPerChar?: number;
  showCursor?: boolean;
  cursorBlinkFrames?: number;
  cursorColor?: string;
  fontSize?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  text,
  frame,
  startFrame = 0,
  framesPerChar = 2,
  showCursor = true,
  cursorBlinkFrames = 12,
  cursorColor,
  fontSize = 26,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const count = Math.max(
    0,
    Math.min(text.length, Math.floor((f - startFrame) / Math.max(1, framesPerChar))),
  );
  const cursorVisible = Math.floor(f / cursorBlinkFrames) % 2 === 0;

  return (
    <div
      style={{
        fontFamily: theme.monoFamily,
        fontSize,
        color: theme.ink,
        display: 'inline-flex',
        alignItems: 'center',
        ...style,
      }}
    >
      <span>{text.slice(0, count)}</span>
      {showCursor ? (
        <span
          style={{
            display: 'inline-block',
            width: Math.max(8, Math.round(fontSize * 0.38)),
            height: '1.1em',
            marginLeft: 4,
            background: cursorColor ?? theme.mint,
            opacity: cursorVisible ? 1 : 0,
          }}
        />
      ) : null}
    </div>
  );
};

export const KineticSplitTitle: React.FC<{
  words: string[];
  frame?: number;
  startFrame?: number;
  stagger?: number;
  accentIndex?: number;
  accentColor?: string;
  fontSize?: number;
  gap?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  words,
  frame,
  startFrame = 0,
  stagger = 5,
  accentIndex = -1,
  accentColor,
  fontSize = 56,
  gap = 14,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const highlight = accentColor ?? theme.mint;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap,
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.15,
        ...style,
      }}
    >
      {words.map((word, index) => {
        const start = startFrame + index * stagger;
        const y = interpolate(f, [start, start + 18], [115, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const opacity = interpolate(f, [start, start + 10], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <span
            key={`${word}-${index}`}
            style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 4}}
          >
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${y}%)`,
                opacity,
                color: index === accentIndex ? highlight : theme.ink,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const DEFAULT_SCRAMBLE_GLYPHS = '01#/$%&*+<>[]';

export const TextScramble: React.FC<{
  text: string;
  frame?: number;
  startFrame?: number;
  duration?: number;
  charset?: string;
  color?: string;
  fontSize?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  text,
  frame,
  startFrame = 0,
  duration = 36,
  charset = DEFAULT_SCRAMBLE_GLYPHS,
  color,
  fontSize = 34,
  theme = techTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const revealed = Math.floor(
    interpolate(f, [startFrame, startFrame + duration], [0, text.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const output = text
    .split('')
    .map((ch, idx) => {
      if (ch === ' ' || idx < revealed) return ch;
      const hash =
        Math.abs(idx * 31 + Math.floor(f / 2) * 17) % Math.max(1, charset.length);
      return charset[hash];
    })
    .join('');

  return (
    <span
      style={{
        fontFamily: theme.monoFamily,
        fontSize,
        letterSpacing: 2,
        fontWeight: 700,
        color: color ?? theme.mint,
        ...style,
      }}
    >
      {output}
    </span>
  );
};

export type VarietyCaptionCue = {
  text: string;
  startFrame: number;
  endFrame: number;
};

export type KeywordColorRule = {
  pattern: string;
  color: string;
};

function renderVarietyHighlighted(
  text: string,
  rules: KeywordColorRule[],
): React.ReactNode[] {
  if (!rules.length) return [text];
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let keyIdx = 0;

  while (cursor < text.length) {
    let best: {index: number; length: number; color: string} | null = null;
    for (const rule of rules) {
      if (!rule.pattern) continue;
      const idx = text.indexOf(rule.pattern, cursor);
      if (idx !== -1) {
        if (
          !best ||
          idx < best.index ||
          (idx === best.index && rule.pattern.length > best.length)
        ) {
          best = {index: idx, length: rule.pattern.length, color: rule.color};
        }
      }
    }

    if (!best) {
      nodes.push(<span key={keyIdx++}>{text.slice(cursor)}</span>);
      break;
    }

    if (best.index > cursor) {
      nodes.push(<span key={keyIdx++}>{text.slice(cursor, best.index)}</span>);
    }
    nodes.push(
      <span key={keyIdx++} style={{color: best.color}}>
        {text.slice(best.index, best.index + best.length)}
      </span>,
    );
    cursor = best.index + best.length;
  }

  return nodes;
}

export const VarietyCaptionBar: React.FC<{
  cues?: VarietyCaptionCue[];
  text?: string;
  keywordRules?: KeywordColorRule[];
  bottom?: number;
  fontSize?: number;
  maxWidth?: number;
  borderColor?: string;
  frame?: number;
  theme?: MotionTheme;
  style?: React.CSSProperties;
}> = ({
  cues,
  text,
  keywordRules = [],
  bottom = 52,
  fontSize = 40,
  maxWidth = 1700,
  borderColor,
  frame,
  theme = varietyTheme,
  style,
}) => {
  const current = useCurrentFrame();
  const f = frame ?? current;
  const activeText =
    text ??
    cues?.find((c) => f >= c.startFrame && f < c.endFrame)?.text ??
    null;

  if (!activeText) return null;

  const pillBorder = borderColor ?? theme.yellow ?? '#FFD60A';

  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
        ...style,
      }}
    >
      <div
        style={{
          maxWidth,
          padding: '14px 38px',
          borderRadius: 999,
          background: theme.ink,
          border: `3.5px solid ${pillBorder}`,
          boxShadow: '6px 6px 0px rgba(20, 21, 31, 0.45)',
          fontFamily: theme.fontFamily,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.25,
          color: '#FFFFFF',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {renderVarietyHighlighted(activeText, keywordRules)}
      </div>
    </div>
  );
};
