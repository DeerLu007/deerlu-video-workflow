import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MotionCatalog} from './motion/MotionCatalog';

export const RemotionRoot: React.FC = () => (
  <>
    {/* 内置动效库双幕预览合成 */}
    <Composition
      id="MotionCatalog"
      component={MotionCatalog}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
    />

    {/* 在下方注册你的新视频项目 Composition（阶段 5 自动或手动添加） */}
  </>
);

registerRoot(RemotionRoot);
