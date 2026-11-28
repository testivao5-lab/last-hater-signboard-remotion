import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FPS, SCENE_COUNT, sceneDur, sceneStart } from './lib/story';
import { SingleScenePass, Texture, TextureDefs, PRE_DISSOLVE_FRAMES } from './FilmView';
import { Subtitles } from './Subtitles';

const PRE = PRE_DISSOLVE_FRAMES;

const RemotionSceneSeq: React.FC<{ i: number; from: number }> = ({ i, from }) => {
  const local = useCurrentFrame();
  const gFrame = local + from;
  const fade = i === 0 ? 1 : interpolate(local, [0, PRE], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <SingleScenePass sceneIdx={i} gFrame={gFrame} opacity={1} />
        <Texture />
      </svg>
    </AbsoluteFill>
  );
};

export const Film: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1014' }}>
      <svg width={0} height={0}>
        <TextureDefs />
      </svg>
      {audio && <Audio src={staticFile('narration.wav')} />}
      {Array.from({ length: SCENE_COUNT }).map((_, i) => {
        const s0 = Math.round(sceneStart(i) * FPS);
        const dur = Math.round(sceneDur(i) * FPS);
        const from = i === 0 ? 0 : Math.max(0, s0 - PRE);
        const durationInFrames = Math.max(1, i === 0 ? dur : dur + PRE);
        return (
          <Sequence key={i} from={from} durationInFrames={durationInFrames}>
            <RemotionSceneSeq i={i} from={from} />
          </Sequence>
        );
      })}
      <Subtitles />
    </AbsoluteFill>
  );
};
