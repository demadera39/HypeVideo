
import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from 'remotion';

interface CursorProps {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    duration: number;
    visible?: boolean;
}

export const Cursor: React.FC<CursorProps> = ({ startX, startY, endX, endY, duration, visible = true }) => {
    const frame = useCurrentFrame();
    
    // Simulate natural mouse movement (ease-in-out)
    const progress = interpolate(frame, [0, duration], [0, 1], { 
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.45, 0, 0.55, 1) // Standard easing
    });

    const x = interpolate(progress, [0, 1], [startX, endX]);
    const y = interpolate(progress, [0, 1], [startY, endY]);
    
    if (!visible) return null;

    return (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 60 }}>
            <div 
                style={{
                    position: 'absolute',
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-2px, -2px)', // Tip at point
                    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'
                }}
            >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 3L10.07 19.97L12.58 12.58L19.97 10.07L3 3Z" fill="black"/>
                    <path d="M3 3L10.07 19.97L12.58 12.58L19.97 10.07L3 3Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                </svg>
            </div>
            
            {/* Click Halo (Only at end of movement if it's a click action - handled by parent logic usually, but we can add a trail here) */}
        </AbsoluteFill>
    );
};