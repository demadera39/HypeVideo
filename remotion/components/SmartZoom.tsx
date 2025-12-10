
import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, spring, random } from 'remotion';
import { Beat, EnergyLevel } from '../../types';

interface SmartZoomProps {
    children: React.ReactNode;
    beats: Beat[];
    energy?: EnergyLevel;
    zoomLevel?: number; // Base zoom level from Director Instructions
}

export const SmartZoom: React.FC<SmartZoomProps> = ({ children, beats, energy = EnergyLevel.CINEMATIC, zoomLevel = 1.0 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    
    // Beat tracking
    const nextBeatIndex = beats.findIndex(b => b.frame > frame);
    let currentBeatIndex = nextBeatIndex === -1 ? beats.length - 1 : nextBeatIndex - 1;
    if (currentBeatIndex < 0) currentBeatIndex = 0;
    
    const currentBeat = beats[currentBeatIndex] || { frame: 0, x: 50, y: 50, isHardBeat: false };
    const framesSinceBeat = frame - currentBeat.frame;
    
    // Targets
    const targetX = currentBeat.x ?? 50;
    const targetY = currentBeat.y ?? 50;

    let scale = 1;
    let originX = 50;
    let originY = 50;
    let translateX = 0;
    let translateY = 0;

    // --- INTELLIGENT CAMERA MODES ---

    switch (energy) {
        case EnergyLevel.FOCUS:
            // TIGHT FOCUS: Used for Form Inputs, Typing.
            // Strict lock on the element with deep zoom.
            scale = 1.5 * zoomLevel; 
            originX = targetX;
            originY = targetY;
            break;

        case EnergyLevel.ACCEL:
            // WIDE CONTEXT: Used for Loading bars / Fast Forward.
            // Pull back to see the full UI.
            scale = 1.0; 
            originX = 50;
            originY = 50;
            break;

        case EnergyLevel.IMPACT:
            // BOOMBASTIC ZOOM:
            // Strong spring kick on entry/beat
            const kickSpring = spring({
                frame: framesSinceBeat,
                fps,
                config: { damping: 12, stiffness: 180, mass: 0.6 }
            });
            scale = interpolate(kickSpring, [0, 1], [1.05 * zoomLevel, 1.25 * zoomLevel]);
            originX = targetX;
            originY = targetY;
            break;

        case EnergyLevel.HYPE:
             // KINETIC ENERGY:
             // Snappy movement that "dances" with the beat.
             const hypeSpring = spring({
                 frame: framesSinceBeat,
                 fps,
                 config: { damping: 10, stiffness: 150 }
             });
             
             // Base scale is dynamic based on Director, plus a beat pulse
             const beatPulse = currentBeat.isHardBeat ? interpolate(hypeSpring, [0, 1], [0, 0.15]) : 0;
             scale = (1.05 * zoomLevel) + beatPulse;
             
             // Snap to target but allow some handheld shake on hard beats
             originX = targetX;
             originY = targetY;
             
             if (currentBeat.isHardBeat) {
                 const shakeSeed = currentBeatIndex * 123;
                 const shakeX = (random(shakeSeed) - 0.5) * 2;
                 const shakeY = (random(shakeSeed + 1) - 0.5) * 2;
                 const shakeDamp = interpolate(framesSinceBeat, [0, 5], [1, 0], { extrapolateRight: 'clamp' });
                 translateX = shakeX * shakeDamp;
                 translateY = shakeY * shakeDamp;
             }
             break;

        case EnergyLevel.CINEMATIC:
        default:
            // DIRECTED DRIFT: Smooth Trajectory Optimization
            // Uses a gentle scaling factor
            scale = 1.1 * zoomLevel; 
            
            const time = frame / fps;
            
            // Smoother, slower frequencies for "High-End Production" feel
            const driftX = Math.sin(time * 0.4) * 1.5; 
            const driftY = Math.cos(time * 0.35) * 1.5;

            // Bias towards the detected target (if any)
            const biasX = (targetX - 50) * 0.15;
            const biasY = (targetY - 50) * 0.15;

            originX = 50 + driftX + biasX;
            originY = 50 + driftY + biasY;
            break;
    }

    // Safety Clamps
    if (!Number.isFinite(scale)) scale = 1;
    if (!Number.isFinite(originX)) originX = 50;
    if (!Number.isFinite(originY)) originY = 50;

    return (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    transform: `scale(${scale}) translate(${translateX}%, ${translateY}%)`,
                    transformOrigin: `${originX}% ${originY}%`,
                    // Using Exponential Out for that "Magnetic Snap" feel in FOCUS mode
                    transition: energy === EnergyLevel.FOCUS 
                        ? 'transform 0.6s cubic-bezier(0.19, 1, 0.22, 1)' 
                        : 'transform 1s cubic-bezier(0.19, 1, 0.22, 1)', 
                    willChange: 'transform'
                }}
            >
                {children}
            </div>
        </AbsoluteFill>
    );
};