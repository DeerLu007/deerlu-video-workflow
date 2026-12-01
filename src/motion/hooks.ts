import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const DEFAULT_SPRING = {damping: 100, stiffness: 150, mass: 0.8};

export const useEntrance = (delay = 0, distance = 28) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = spring({
    frame: frame - delay,
    fps,
    config: DEFAULT_SPRING,
  });

  return {
    progress,
    opacity: interpolate(progress, [0, 1], [0, 1]),
    translate: `0 ${interpolate(progress, [0, 1], [distance, 0])}px`,
  };
};

export const useStaggeredEntrance = (
  index: number,
  step = 5,
  distance = 28,
) => useEntrance(index * step, distance);

export const useSceneFade = (durationInFrames: number, fade = 8) => {
  const frame = useCurrentFrame();
  return interpolate(
    frame,
    [0, fade, Math.max(fade + 1, durationInFrames - fade), durationInFrames],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
};
