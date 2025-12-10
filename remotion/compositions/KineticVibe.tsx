import React, { useMemo } from 'react';
import { AbsoluteFill, Video, useCurrentFrame, useVideoConfig, interpolate, Easing, spring, random } from 'remotion';
import { VibeProps, SegmentType, EnergyLevel } from '../../types';
import { SmartZoom } from '../components/SmartZoom';

export const KineticVibe: React.FC<VibeProps> = ({ videoSrc, beats, script, brandColor, sourceDuration }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const currentSegment = useMemo(() => {
    if (!script) return null;
    return script.segments.find(s => frame >= s.startFrame && frame < s.endFrame);
  }, [script, frame]);

  const { isHardBeat, framesSinceBeat, currentBeatIndex } = useMemo(() => {
    let index = -1;
    for(let i = 0; i < beats.length; i++) {
        if (beats[i].frame <= frame) index = i;
    }
    const b = index >= 0 ? beats[index] : { isHardBeat: false, frame: 0 };
    return { isHardBeat: b.isHardBeat, framesSinceBeat: frame - b.frame, currentBeatIndex: index };
  }, [beats, frame]);

  if (!currentSegment) {
       return (
        <AbsoluteFill style={{ backgroundColor: brandColor, alignItems: 'center', justifyContent: 'center' }}>
             <Video src={videoSrc} style={{ width: '80%', height: '80%', objectFit: 'cover' }} muted />
        </AbsoluteFill>
       );
  }
  
  const segmentFrame = frame - currentSegment.startFrame;
  const startFrom = Math.floor(currentSegment.sourceStartTime * fps) % (sourceDuration * fps);

  // Layout Logic
  const isLandscape = width > height;
  const isIntro = currentSegment.type === SegmentType.INTRO;
  
  // Slide In Animation for Panels
  const slideIn = interpolate(segmentFrame, [0, 15], [100, 0], { easing: Easing.bezier(0.2, 0, 0.2, 1), extrapolateRight: 'clamp' });
  const reverseSlideIn = interpolate(segmentFrame, [0, 15], [-100, 0], { easing: Easing.bezier(0.2, 0, 0.2, 1), extrapolateRight: 'clamp' });
  
  // Layout flip
  const segmentIndex = script ? script.segments.indexOf(currentSegment) : 0;
  const isTextLeft = segmentIndex % 2 === 0;

  // Background Pattern
  const bgPattern = `repeating-linear-gradient(45deg, ${brandColor}, ${brandColor} 10px, #000 10px, #000 20px)`;

  // Text Selection
  const textArray = currentSegment.primaryText || [currentSegment.label || ""];

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', color: 'white' }}>
        
        {isIntro ? (
             <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', backgroundColor: brandColor }}>
                 <h1 className="text-9xl font-black uppercase italic tracking-tighter text-black transform -rotate-2">
                     {currentSegment.label}
                 </h1>
             </AbsoluteFill>
        ) : (
            <AbsoluteFill style={{ display: 'flex', flexDirection: isLandscape ? 'row' : 'column' }}>
                
                {/* 1. TEXT PANEL (KINETIC TYPOGRAPHY) */}
                <div style={{ 
                    flex: 1, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    padding: 40,
                    overflow: 'hidden',
                    position: 'relative',
                    backgroundColor: '#111',
                    transform: isLandscape 
                        ? `translateX(${isTextLeft ? reverseSlideIn : slideIn}%)`
                        : `translateY(${reverseSlideIn}%)`,
                    zIndex: 20,
                    order: isTextLeft ? 0 : 1,
                    borderRight: isLandscape && isTextLeft ? `4px solid ${brandColor}` : 'none',
                    borderLeft: isLandscape && !isTextLeft ? `4px solid ${brandColor}` : 'none',
                }}>
                    {/* Diagonal Stripe BG behind text */}
                    <div className="absolute inset-0 opacity-10" style={{ background: bgPattern }} />
                    
                    <div style={{ zIndex: 30, textAlign: 'center', width: '100%' }}>
                         {textArray.map((word, wordIndex) => (
                             <div key={wordIndex} className="overflow-hidden mb-1 leading-none">
                                <h1 className="text-7xl xl:text-8xl font-black uppercase flex justify-center flex-wrap gap-1 leading-none">
                                    {word.split('').map((char, charIndex) => {
                                        
                                        // 1. Entrance Stagger
                                        const delay = (wordIndex * 5) + (charIndex * 2);
                                        const charSpring = spring({
                                            frame: segmentFrame - delay,
                                            fps,
                                            config: { stiffness: 200, damping: 15 }
                                        });
                                        const charY = interpolate(charSpring, [0, 1], [100, 0]);
                                        const charOpacity = interpolate(charSpring, [0, 1], [0, 1]);

                                        // 2. Beat Jitter - CONSTANT low jitter + Hard beat spike
                                        let jitterX = 0;
                                        let jitterY = 0;
                                        const seed = currentBeatIndex * 100 + wordIndex * 10 + charIndex + frame;
                                        
                                        // Base nervous energy
                                        const baseJitter = 1;
                                        jitterX += (random(seed) - 0.5) * baseJitter;
                                        jitterY += (random(seed + 0.1) - 0.5) * baseJitter;

                                        // Beat Spike
                                        if (isHardBeat) {
                                            const amp = interpolate(framesSinceBeat, [0, 4], [15, 0], { extrapolateRight: 'clamp' });
                                            jitterX += (random(seed + 0.2) - 0.5) * amp;
                                            jitterY += (random(seed + 0.3) - 0.5) * amp;
                                        }

                                        return (
                                            <span 
                                                key={charIndex} 
                                                style={{ 
                                                    display: 'inline-block',
                                                    transform: `translateY(${charY}%) translate(${jitterX}px, ${jitterY}px)`,
                                                    opacity: charOpacity,
                                                    textShadow: isHardBeat ? `2px 2px 0px ${brandColor}` : 'none',
                                                    color: isHardBeat ? '#FFF' : '#DDD'
                                                }}
                                            >
                                                {char}
                                            </span>
                                        );
                                    })}
                                </h1>
                             </div>
                         ))}
                         <div className="mt-8 h-2 w-32 bg-white mx-auto animate-pulse" style={{ backgroundColor: brandColor }} />
                     </div>
                </div>

                {/* 2. VIDEO PANEL */}
                <div style={{ 
                    flex: 1, 
                    padding: 0, 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    backgroundColor: brandColor,
                    transform: isLandscape 
                        ? `translateX(${isTextLeft ? slideIn : reverseSlideIn}%)`
                        : `translateY(${slideIn}%)`,
                    zIndex: 10,
                     order: isTextLeft ? 1 : 0
                }}>
                    <div 
                        style={{
                            width: '85%',
                            height: '85%',
                            boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
                            borderRadius: 0,
                            overflow: 'hidden',
                            border: '8px solid black'
                        }}
                    >
                        <SmartZoom beats={beats} energy={currentSegment.energy} zoomLevel={currentSegment.director?.zoomLevel || 1.0}>
                            <Video 
                                src={videoSrc} 
                                startFrom={startFrom} 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                muted 
                            />
                        </SmartZoom>
                    </div>
                </div>

            </AbsoluteFill>
        )}
    </AbsoluteFill>
  );
};