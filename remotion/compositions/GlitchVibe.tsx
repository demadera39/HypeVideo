
import React from 'react';
import { AbsoluteFill } from 'remotion';

export const GlitchVibe: React.FC<any> = () => {
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', color: '#fff' }}>
        <div>Glitch Mode is deprecated. Use Cron Mode.</div>
    </AbsoluteFill>
  );
};