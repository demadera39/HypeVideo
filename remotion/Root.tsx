
import React from 'react';
import { AbsoluteFill, Audio } from 'remotion';
import { BentoVibe } from './compositions/BentoVibe';
import { CronVibe } from './compositions/CronVibe'; // Replaces Glitch
import { StripeVibe } from './compositions/StripeVibe';
import { KineticVibe } from './compositions/KineticVibe';
import { VibeType, Beat, Script } from '../types';

interface RootProps {
    vibe: VibeType;
    videoSrc: string;
    audioSrc: string;
    beats: Beat[];
    script?: Script;
    durationInFrames: number;
    showVideo?: boolean;
    showAudio?: boolean;
    brandColor: string;
    logoSrc: string | null;
    sourceDuration: number;
}

export const RemotionVideo: React.FC<RootProps> = ({ 
    vibe, 
    videoSrc, 
    audioSrc, 
    beats, 
    script,
    showVideo = true,
    showAudio = true,
    brandColor,
    logoSrc,
    sourceDuration
}) => {
    
    const contentOpacity = showVideo ? 1 : 0;
    const audioVolume = showAudio ? 1 : 0;

    const renderVibe = () => {
        // If no script is generated yet (initial load), we pass undefined, 
        // compositions should handle fallback or waiting.
        const commonProps = { videoSrc, beats, script, volume: 1, brandColor, logoSrc, sourceDuration };
        
        switch (vibe) {
            case VibeType.BENTO:
                return <BentoVibe {...commonProps} />;
            case VibeType.CRON:
                return <CronVibe {...commonProps} />;
            case VibeType.STRIPE:
                return <StripeVibe {...commonProps} />;
            case VibeType.KINETIC:
                return <KineticVibe {...commonProps} />;
            default:
                return <BentoVibe {...commonProps} />;
        }
    };

    return (
        <AbsoluteFill style={{ backgroundColor: '#000' }}>
            <AbsoluteFill style={{ opacity: contentOpacity }}>
                {renderVibe()}
            </AbsoluteFill>
            {audioSrc && <Audio src={audioSrc} volume={audioVolume} />}
        </AbsoluteFill>
    );
};