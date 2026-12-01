import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  Arrow,
  AudioWaveform,
  BrowserWindow,
  Burst,
  CalloutBadge,
  CaptionTrack,
  CardFlip3D,
  Check,
  CompareSplitBar,
  CountUpNumber,
  CursorClick,
  DashedPath,
  FocusBracket,
  KineticSplitTitle,
  MarkerHighlight,
  NotificationToast,
  OrbitSparkles,
  Panel,
  PhoneFrame,
  Pill,
  ProgressBar,
  Reveal,
  ScanlineRadar,
  SectionHeader,
  SlideWipeTransition,
  Sparkle,
  StepFlowTimeline,
  Tag,
  TechBackground,
  TextScramble,
  TypewriterText,
  techTheme,
} from './index';

const cardStyle = {
  height: 620,
  padding: 24,
  boxSizing: 'border-box' as const,
};

const CatalogChrome: React.FC<{
  frame: number;
  pageLabel: string;
  children: React.ReactNode;
}> = ({frame, pageLabel, children}) => (
  <AbsoluteFill
    style={{
      fontFamily: techTheme.fontFamily,
      color: techTheme.ink,
      overflow: 'hidden',
    }}
  >
    <TechBackground frame={frame} />

    <div style={{position: 'absolute', left: 90, top: 76, width: 980}}>
      <Reveal delay={0}>
        <div
          style={{
            fontFamily: techTheme.monoFamily,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 3.4,
            color: techTheme.accent,
          }}
        >
          MOTION LIBRARY · {pageLabel}
        </div>
      </Reveal>
      <Reveal delay={8}>
        <div
          style={{
            marginTop: 16,
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: -2.4,
          }}
        >
          <MarkerHighlight
            frame={frame}
            start={14}
            color={techTheme.mint}
            underlineColor="rgba(94,234,212,0.18)"
          >
            动效
          </MarkerHighlight>
          收纳库
        </div>
      </Reveal>
      <Reveal delay={16}>
        <div
          style={{
            marginTop: 14,
            fontSize: 24,
            color: techTheme.muted,
            letterSpacing: 0.4,
          }}
        >
          所有可复用组件与特效统一从{' '}
          <span style={{color: techTheme.accent}}>src/motion</span> 取用
        </div>
      </Reveal>
    </div>

    <div
      style={{
        position: 'absolute',
        right: 90,
        top: 96,
        display: 'flex',
        gap: 10,
      }}
    >
      <Reveal delay={24}>
        <Pill>52 COMPONENTS</Pill>
      </Reveal>
      <Reveal delay={30}>
        <Pill color={techTheme.blue}>4 HOOKS</Pill>
      </Reveal>
    </div>

    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 300,
        display: 'flex',
        gap: 28,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

const PageOne: React.FC<{frame: number}> = ({frame}) => (
  <CatalogChrome frame={frame} pageLabel="V2 · CORE (1/2)">
    <Panel style={{...cardStyle, width: 500}}>
      <SectionHeader
        eyebrow="COMPONENT 01"
        title="Reveal / Stagger"
        subtitle="统一入场节奏与层级"
        titleSize={34}
        subtitleSize={18}
        delay={20}
      />
      <div style={{marginTop: 28}}>
        <Reveal delay={32} style={{display: 'flex'}}>
          <Tag active style={{display: 'inline-block', width: 170}}>
            Reveal
          </Tag>
        </Reveal>
        <Reveal delay={40}>
          <div style={{display: 'flex', gap: 10, marginTop: 16}}>
            <Pill>useEntrance</Pill>
            <Pill color={techTheme.blue}>stagger</Pill>
          </div>
        </Reveal>
        <Reveal delay={48}>
          <div
            style={{
              marginTop: 26,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              color: techTheme.muted,
              fontSize: 22,
            }}
          >
            <Check size={34} color={techTheme.mint} />
            同一套 spring 参数，逐项延迟即可
          </div>
        </Reveal>
        <Reveal delay={56}>
          <div
            style={{
              marginTop: 20,
              fontSize: 26,
              color: techTheme.ink,
              lineHeight: 1.5,
            }}
          >
            标题强调用
            <MarkerHighlight frame={frame} start={60}>
              马克笔
            </MarkerHighlight>
            ，正文保持克制。
          </div>
        </Reveal>
      </div>
      <DashedPath
        width={430}
        height={90}
        d="M 10 68 C 90 8, 230 96, 420 30"
        style={{left: 16, bottom: 20}}
        color={techTheme.blue}
      />
      <Arrow x={330} y={520} width={110} color={techTheme.mint} />
    </Panel>

    <Panel style={{...cardStyle, width: 620}}>
      <SectionHeader
        eyebrow="COMPONENT 02"
        title="Devices / Containers"
        subtitle="手机、浏览器与内容容器"
        titleSize={34}
        subtitleSize={18}
        delay={24}
      />
      <div style={{display: 'flex', gap: 24, marginTop: 24}}>
        <Reveal delay={36}>
          <PhoneFrame width={188}>
            <div
              style={{
                width: '100%',
                height: '100%',
                padding: 20,
                boxSizing: 'border-box',
                background:
                  'linear-gradient(165deg, #0B1220 0%, #142440 58%, #0A1426 100%)',
                color: '#F5F7FF',
                fontFamily: techTheme.monoFamily,
              }}
            >
              <div style={{fontSize: 10, letterSpacing: 2, color: '#5EEAD4'}}>
                MOBILE / 9:16
              </div>
              <div
                style={{
                  marginTop: 26,
                  fontSize: 30,
                  fontWeight: 800,
                  lineHeight: 1.2,
                }}
              >
                Motion
                <br />
                Library
              </div>
              <div
                style={{
                  marginTop: 22,
                  height: 1,
                  background: 'rgba(158,178,255,0.25)',
                }}
              />
              <div
                style={{
                  marginTop: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {['Reveal', 'PhoneFrame', 'Burst'].map((name, index) => (
                  <div
                    key={name}
                    style={{
                      border: '1px solid rgba(158,178,255,0.24)',
                      borderRadius: 8,
                      padding: '9px 10px',
                      fontSize: 11,
                      color: index === 2 ? '#5EEAD4' : '#C9D4F2',
                    }}
                  >
                    {name}
                  </div>
                ))}
              </div>
            </div>
          </PhoneFrame>
        </Reveal>
        <Reveal delay={44} style={{flex: 1}}>
          <BrowserWindow
            title="motion.local / catalog"
            style={{width: 330}}
            contentStyle={{height: 200}}
          >
            <div
              style={{
                height: 200,
                padding: 18,
                boxSizing: 'border-box',
                background: '#0B1220',
                color: '#DCE6FF',
                fontFamily: techTheme.monoFamily,
              }}
            >
              <div style={{fontSize: 10, letterSpacing: 2, color: '#5EEAD4'}}>
                DESKTOP / 16:9
              </div>
              <div style={{marginTop: 20, fontSize: 19, fontWeight: 700}}>
                BrowserWindow
              </div>
              <div
                style={{
                  marginTop: 12,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                }}
              >
                {Array.from({length: 9}, (_, index) => (
                  <div
                    key={index}
                    style={{
                      height: 26,
                      borderRadius: 5,
                      background:
                        index === 4
                          ? 'rgba(94,234,212,0.35)'
                          : 'rgba(158,178,255,0.12)',
                      border: '1px solid rgba(158,178,255,0.12)',
                    }}
                  />
                ))}
              </div>
            </div>
          </BrowserWindow>
        </Reveal>
      </div>
    </Panel>

    <Panel style={{...cardStyle, width: 540}}>
      <SectionHeader
        eyebrow="COMPONENT 03"
        title="Particles / FX"
        subtitle="粒子、闪光与爆发"
        titleSize={34}
        subtitleSize={18}
        delay={28}
      />
      <div style={{position: 'relative', height: 360, marginTop: 12}}>
        <OrbitSparkles
          frame={frame}
          center={{x: 246, y: 220}}
          count={20}
          startFrame={20}
          endFrame={300}
          radiusBase={42}
          radiusStep={28}
          verticalScale={0.72}
          sizeBase={5}
          sizeStep={2}
        />
        <Burst
          frame={frame}
          start={86}
          origin={{x: 246, y: 230}}
          count={26}
          length={150}
          lengthStep={28}
          verticalScale={0.7}
          dotSize={9}
          barHeight={30}
          progressDuration={22}
        />
        <Sparkle x={92} y={76} delay={40} frame={frame} />
        <Sparkle x={420} y={118} delay={48} frame={frame} />
        <Sparkle x={390} y={292} delay={56} frame={frame} height={24} />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 4,
            textAlign: 'center',
            fontFamily: techTheme.monoFamily,
            fontSize: 17,
            letterSpacing: 2,
            color: techTheme.accent,
          }}
        >
          BURST · SPARKLE · ORBIT
        </div>
      </div>
    </Panel>
  </CatalogChrome>
);

const PageTwo: React.FC<{frame: number}> = ({frame}) => {
  const local = Math.max(0, frame - 150);

  return (
    <CatalogChrome frame={frame} pageLabel="V2 · PRACTICAL (2/2)">
      <Panel style={{...cardStyle, width: 540}}>
        <SectionHeader
          eyebrow="COMPONENT 04"
          title="Data / Progress"
          subtitle="计数、进度条、对比与步骤推进"
          titleSize={34}
          subtitleSize={18}
          delay={0}
        />
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
            <CountUpNumber
              frame={local}
              startFrame={4}
              duration={36}
              from={0}
              to={98.6}
              decimals={1}
              suffix="%"
              fontSize={56}
              color={techTheme.mint}
            />
            <span style={{color: techTheme.muted, fontSize: 18}}>
              CountUpNumber
            </span>
          </div>
          <ProgressBar
            frame={local}
            startFrame={10}
            label="Accuracy 进度填充"
            value={92}
          />
          <CompareSplitBar
            frame={local}
            startFrame={18}
            before={{label: '旧流程', value: 135, unit: ' 行'}}
            after={{label: '动效复用', value: 10, unit: ' 行'}}
            badgeText="-92.6%"
          />
          <StepFlowTimeline
            frame={local}
            startFrame={16}
            stepDuration={18}
            steps={['目标', '执行', '验证', '交付']}
            style={{marginTop: 6}}
          />
        </div>
      </Panel>

      <Panel style={{...cardStyle, width: 580}}>
        <SectionHeader
          eyebrow="COMPONENT 05"
          title="Focus / Callout"
          subtitle="取景锁定、引线标注、光标与通知"
          titleSize={34}
          subtitleSize={18}
          delay={0}
        />
        <div
          style={{
            position: 'relative',
            height: 410,
            marginTop: 14,
            borderRadius: 18,
            background: '#08101F',
            border: `1px solid ${techTheme.line}`,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 36,
              top: 52,
              width: 240,
              height: 76,
              borderRadius: 12,
              background: 'rgba(91,124,255,0.16)',
              border: '1px solid rgba(91,124,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: techTheme.monoFamily,
              fontSize: 16,
            }}
          >
            --concurrency=4
          </div>
          <FocusBracket
            frame={local}
            startFrame={8}
            rect={{x: 36, y: 52, w: 240, h: 76}}
            label="FocusBracket"
          />
          <CalloutBadge
            frame={local}
            startFrame={20}
            anchor={{x: 170, y: 235}}
            title="CalloutBadge"
            sub="三段式联动引线标注"
          />
          <CursorClick
            frame={local}
            startFrame={14}
            clickFrame={44}
            from={{x: 60, y: 340}}
            to={{x: 240, y: 112}}
          />
          <NotificationToast
            frame={local}
            startFrame={26}
            holdFrames={90}
            width={280}
            title="导出完成"
            body="MotionCatalog.mp4 · 1080p"
            style={{position: 'absolute', right: 18, bottom: 18}}
          />
        </div>
      </Panel>

      <Panel style={{...cardStyle, width: 540}}>
        <ScanlineRadar frame={local} period={72} opacity={0.65} />
        <SectionHeader
          eyebrow="COMPONENT 06"
          title="Kinetic / Audio"
          subtitle="弹射标题、打字机、解码、翻牌与波形"
          titleSize={34}
          subtitleSize={18}
          delay={0}
        />
        <div
          style={{
            marginTop: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <KineticSplitTitle
            frame={local}
            startFrame={6}
            words={['一套动效', '全片通用']}
            accentIndex={1}
            fontSize={38}
          />
          <TypewriterText
            frame={local}
            startFrame={10}
            text="remotion render MotionCatalog"
            fontSize={20}
          />
          <TextScramble
            frame={local}
            startFrame={14}
            duration={36}
            text="MOTION ENGINE V2"
            fontSize={24}
          />
          <CardFlip3D
            frame={local}
            flipFrame={42}
            duration={24}
            width="100%"
            height={110}
            front={
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: '#111C34',
                  border: `1px solid ${techTheme.lineStrong}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                CardFlip3D · 正面（痛点）
              </div>
            }
            back={
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: `linear-gradient(135deg, ${techTheme.blue}, #111C34)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                CardFlip3D · 背面（复用方案）
              </div>
            }
          />
          <AudioWaveform frame={local} bars={28} height={60} />
        </div>
      </Panel>
    </CatalogChrome>
  );
};

export const MotionCatalog: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      <SlideWipeTransition
        frame={frame}
        startFrame={145}
        duration={20}
        sceneA={<PageOne frame={frame} />}
        sceneB={<PageTwo frame={frame} />}
      />

      <CaptionTrack
        cues={[
          {
            startFrame: 0,
            durationInFrames: 150,
            text: '所有可复用动效统一收纳在 src/motion，按需组合。',
          },
          {
            startFrame: 150,
            durationInFrames: 150,
            text: '新增 data / focus 等 16 个高频组件，配套 docs/motion-visualizer.html 预览。',
          },
        ]}
        keywords={['src/motion', 'data', 'focus', 'docs/motion-visualizer.html']}
        theme={techTheme}
        bottom={24}
        maxWidth={1280}
        fontSize={28}
      />
    </AbsoluteFill>
  );
};
