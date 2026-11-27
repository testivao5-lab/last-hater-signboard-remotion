import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person } from './art/Person';

export const Profile: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#163826' }}>
    <svg width={900} height={900} viewBox="0 0 900 900">
      <circle cx={450} cy={450} r={420} fill="#1f4d34" stroke="#ffe054" strokeWidth={12} />
      <Person
        a={{ id: 'J', x: 450, y: 1120, scale: 1.35, expr: 'smile', brush: true, brushPaint: '#ffe054' }}
        t={1.2}
        instanceId="profile-j"
      />
    </svg>
  </AbsoluteFill>
);
