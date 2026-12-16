import React from 'react';
import { Composition } from 'remotion';
import { Tutorial } from './Tutorial';
import type { TimelineProps } from '../lib/types';

const placeholder: TimelineProps = {
  fps: 30,
  width: 1920,
  height: 1080,
  totalFrames: 150,
  video: {
    id: '0.0',
    title: 'Título do vídeo',
    moduleNumber: '0',
    moduleName: 'Módulo',
    device: 'desktop',
    viewport: { width: 1440, height: 810 },
  },
  intro: { from: 0, duration: 96 },
  steps: [],
  outro: { from: 96, duration: 54 },
};

export const Root: React.FC = () => (
  <Composition
    id="Tutorial"
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component={Tutorial as any}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={150}
    defaultProps={placeholder as unknown as Record<string, unknown>}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, (props as unknown as TimelineProps).totalFrames) })}
  />
);
