
import React, { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';
import { Beat } from '../../types';

interface ClickRippleProps {
    beats: Beat[];
    x: number;
    y: number;
    color: string;
}

export const ClickRipple: React.FC<ClickRippleProps> = ({ beats, x, y, color }) => {
    const frame = useCurrentFrame();

    // Find the most recent hard beat to trigger the ripple
    const activeRipple = useMemo(() => {
        // Look back up to 15 frames for a beat start
        for (let i = 0; i < beats.length; i++) {
            const beatFrame = beats[i].frame;
            // Only trigger on beats that have occurred recently
            if (frame >= beatFrame && frame < beatFrame + 20 && beats[i].isHardBeat) {
                return { startFrame: beatFrame };
            }
        }
        return null;
    }, [beats, frame]);

    if (!activeRipple) return null;

    const progress = frame - activeRipple.startFrame;
    
    // Ring Animation
    // Exponential expansion for a "shockwave" feel
    const scale = interpolate(progress, [0, 15], [0.5, 2.5], { easing: Easing.out(Easing.exp) });
    const opacity = interpolate(progress, [0, 5, 15], [0, 0.8, 0]);
    const strokeWidth = interpolate(progress, [0, 15], [10, 0]);

    return (
        <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
            <div 
                style={{
                    position: 'absolute',
                    left: `${x}%`,
                    top: `${y}%`,
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    border: `${strokeWidth}px solid ${color}`,
                    transform: `translate(-50%, -50%) scale(${scale})`,
                    opacity: opacity,
                    boxShadow: `0 0 20px ${color}`,
                    zIndex: 50
                }}
            />
            {/* Core Flash */}
            <div 
                 style={{
                    position: 'absolute',
                    left: `${x}%`,
                    top: `${y}%`,
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    backgroundColor: color,
                    transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 5], [1.5, 0])})`,
                    opacity: interpolate(progress, [0, 5], [1, 0]),
                    zIndex: 51
                }}
            />
        </AbsoluteFill>
    );
};