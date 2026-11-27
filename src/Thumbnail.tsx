import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SingleScenePass, Texture, TextureDefs } from './FilmView';

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#0e1014' }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <TextureDefs />
      <SingleScenePass sceneIdx={3} gFrame={1150} opacity={1} />
      <Texture />
      <g transform="translate(960 940)">
        <rect x={-620} y={-78} width={1240} height={116} rx={18} fill="#122b1d" fillOpacity={0.92} stroke="#ffe054" strokeWidth={5} />
        <text
          x={0}
          y={-2}
          textAnchor="middle"
          fontFamily="'Noto Sans Bengali', 'Hind Siliguri', sans-serif"
          fontSize={68}
          fontWeight={800}
          fill="#ffe054"
          stroke="#0a1a10"
          strokeWidth={6}
          paintOrder="stroke"
        >
          বোর্ডটা সুন্দর, নামটা কই?
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
