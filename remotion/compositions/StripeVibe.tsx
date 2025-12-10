import React, { useMemo } from 'react';
import { AbsoluteFill, Video, useCurrentFrame, useVideoConfig, interpolate, Easing, spring } from 'remotion';
import { VibeProps, SegmentType, ContainerMode, EnergyLevel, UIActionType } from '../../types';
import { SmartZoom } from '../components/SmartZoom';
import { ClickRipple } from '../components/ClickRipple';
import { Cursor } from '../components/Cursor';

export const StripeVibe: React.FC<VibeProps> = ({ videoSrc, beats, script, brandColor, sourceDuration }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // 1. Hook: Identify Current Script Segment
  const currentSegment = useMemo(() => {
    if (!script) return null;
    return script.segments.find(s => frame >= s.startFrame && frame < s.endFrame);
  }, [script, frame]);

  // 2. Hook: Beat Logic
  const { isHardBeat, kick, blurKick, activeBeatIndex } = useMemo(() => {
    let index = -1;
    for(let i = 0; i < beats.length; i++) {
        if (beats[i].frame <= frame) index = i;
    }
    const beatFrame = index >= 0 ? beats[index].frame : -100;
    const hard = index >= 0 ? beats[index].isHardBeat : false;
    
    // Tilt Kick (Rotation) - Controlled impact
    const k = interpolate(
        frame - beatFrame, 
        [0, 5, 20], 
        [hard ? 3 : 0.5, -0.5, 0], 
        { extrapolateRight: 'clamp', easing: Easing.ease }
    );

    const b = interpolate(
        frame - beatFrame,
        [0, 3, 10],
        [hard ? 3 : 0, 0, 0],
        { extrapolateRight: 'clamp' }
    );
    
    return { activeBeatIndex: index, isHardBeat: hard, kick: k, blurKick: b };
  }, [beats, frame]);

  // Fallback if no script is ready yet
  if (!currentSegment) {
      return (
        <AbsoluteFill style={{ backgroundColor: '#050505', justifyContent: 'center', alignItems: 'center' }}>
            <Video 
                src={videoSrc} 
                style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                muted
            />
        </AbsoluteFill>
      );
  }

  const segmentFrame = frame - currentSegment.startFrame;

  // Director Instructions
  const director = currentSegment.director || { cameraAngle: 0, zoomLevel: 1, bloomIntensity: 1 };
  const baseAngle = director.cameraAngle;

  const transitionSpring = spring({ frame: segmentFrame, fps, config: { damping: 14, stiffness: 80 } });
  const isIntro = currentSegment.type === SegmentType.INTRO;
  
  const transitionRotX = isIntro ? 0 : interpolate(transitionSpring, [0, 1], [10, 0]);
  const transitionY = isIntro ? 0 : interpolate(transitionSpring, [0, 1], [100, 0]);
  const transitionOpacity = isIntro ? 1 : interpolate(transitionSpring, [0, 0.5], [0, 1]);

  const startFrom = Math.floor(currentSegment.sourceStartTime * fps) % (sourceDuration * fps);

  // Responsive Background with Parallax
  const bgParallaxY = kick * 2; 
  
  // --- CONTAINER VARIATIONS & LOGIC ---
  const containerMode = currentSegment.containerMode || ContainerMode.BROWSER;
  const isLandscape = width > height;
  let cWidth = isLandscape ? width * 0.75 : width * 0.85;
  let cHeight = isLandscape ? height * 0.75 : height * 0.6;
  let borderRadius = 20;
  
  // ZOOM COMPENSATION: If we are in Glass/Slice mode, we need to pull back 
  // slightly so the crop isn't too aggressive on the UI content.
  let compensatedZoomLevel = director.zoomLevel;

  if (containerMode === ContainerMode.SLICE) {
      cWidth = isLandscape ? width * 0.35 : width * 0.6;
      cHeight = height * 0.8;
      borderRadius = 40;
      compensatedZoomLevel = 1.0; 
  } else if (containerMode === ContainerMode.FULL) {
      cWidth = width * 0.95;
      cHeight = height * 0.9;
      borderRadius = 16;
  } else if (containerMode === ContainerMode.GLASS) {
      // Glass mode is strictly for highlights/success modals in the script
      cWidth = width * 0.65;
      cHeight = cWidth * 0.6; // Wider aspect for modals
      borderRadius = 24;
      compensatedZoomLevel = 0.8; // Pull back to see full modal context
  }

  // --- GLASSMORPHISM & LIGHTING ---
  const glowPulse = interpolate(kick, [0, 4], [0.15, 0.25]); 
  const bloomBase = director.bloomIntensity * 0.3;
  
  const shadow = containerMode === ContainerMode.GLASS 
    ? `0 20px 80px -10px ${brandColor}${Math.floor((glowPulse + bloomBase) * 255).toString(16).padStart(2, '0')}` 
    : `0 40px 80px -20px rgba(0,0,0,0.6), 0 0 30px -5px ${brandColor}${Math.floor((glowPulse + bloomBase) * 100).toString(16).padStart(2, '0')}`;

  const border = containerMode === ContainerMode.GLASS
    ? `2px solid ${brandColor}60`
    : `1px solid rgba(255,255,255,0.15)`;

  const isSkeletonMode = currentSegment.actionType === UIActionType.LOADING;
  const skeletonOpacity = isSkeletonMode ? interpolate(segmentFrame, [0, 10], [0, 1]) : 0;
  const contentOpacity = isSkeletonMode ? interpolate(segmentFrame, [0, 10], [1, 0.1]) : 1;

  // --- INTENTIONAL VFX ---
  // Only ripple on Impact + HardBeat to prevent randomness
  const showRipple = (currentSegment.energy === EnergyLevel.IMPACT || currentSegment.actionType === UIActionType.CLICK) && isHardBeat;
  const beatObj = beats[activeBeatIndex] || { x: 50, y: 50 };
  const motionBlur = transitionSpring < 1 ? interpolate(transitionSpring, [0, 0.5, 1], [10, 5, 0]) : 0;

  // --- BACKGROUND DYNAMICS ---
  // Calmer background during Browser mode (Reading), Flashier during Hype/Glass
  const bgPulseSpeed = containerMode === ContainerMode.BROWSER ? 0.05 : 0.2;
  const t = frame / fps;
  const blob1X = Math.sin(t * bgPulseSpeed) * 20 + 50; 
  const blob1Y = Math.cos(t * (bgPulseSpeed * 1.5)) * 20 + 40;
  const blob2X = Math.cos(t * bgPulseSpeed) * 30 + 50;
  const blob2Y = Math.sin(t * (bgPulseSpeed * 2)) * 20 + 60;

  return (
    <AbsoluteFill 
        style={{ 
            backgroundColor: '#050505',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            perspective: '2000px',
            overflow: 'hidden'
        }}
    >
        {/* Animated Mesh Gradient Background with Brand Tint */}
        <AbsoluteFill style={{ overflow: 'hidden', zIndex: 0, background: `radial-gradient(circle at 50% -20%, ${brandColor}20, #000000 60%)` }}>
             <div className="absolute rounded-full blur-[120px] opacity-20" 
                style={{ left: `${blob1X}%`, top: `${blob1Y}%`, width: '60%', height: '60%', backgroundColor: brandColor, transform: 'translate(-50%, -50%)' }} />
             <div className="absolute rounded-full blur-[150px] opacity-15" 
                style={{ left: `${blob2X}%`, top: `${blob2Y}%`, width: '70%', height: '70%', backgroundColor: '#4338ca', transform: 'translate(-50%, -50%)' }} />
        </AbsoluteFill>

        {/* Parallax Grid Layer */}
        <div 
            className="absolute inset-0 opacity-15 z-0"
            style={{ 
                backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
                backgroundSize: '80px 80px',
                transform: `translateY(${bgParallaxY}px) perspective(500px) rotateX(60deg) scale(1.5)`,
                transformOrigin: 'bottom',
                maskImage: 'linear-gradient(to top, black, transparent)'
            }} 
        />
        
      {isIntro ? (
          <div className="text-white text-6xl font-bold tracking-tight z-10 mix-blend-overlay flex flex-col items-center gap-4">
              <span style={{ textShadow: `0 0 40px ${brandColor}` }}>{currentSegment.label}</span>
              <div className="w-24 h-1 rounded-full" style={{ backgroundColor: brandColor }} />
          </div>
      ) : (
          <div
            style={{
                width: cWidth,
                height: cHeight,
                transform: `
                    rotateY(${-5 + baseAngle + (kick * 0.1)}deg) 
                    rotateX(${5 - (kick * 0.2) + transitionRotX}deg) 
                    translateY(${transitionY}px)
                    translateZ(${isHardBeat && currentSegment.energy === EnergyLevel.IMPACT ? 40 : 0}px)
                `,
                transformStyle: 'preserve-3d',
                boxShadow: shadow,
                borderRadius: borderRadius,
                overflow: 'hidden',
                border: border,
                background: '#111',
                opacity: transitionOpacity,
                filter: `blur(${blurKick * 0.5 + motionBlur}px) contrast(1.1)`,
                zIndex: 10
            }}
          >
            {/* Header / Chrome - Only on Browser Mode */}
            {containerMode === ContainerMode.BROWSER && (
                <div className="absolute top-0 left-0 right-0 h-9 bg-[#1a1a1a]/95 backdrop-blur-md border-b border-white/5 flex items-center px-4 gap-2 z-20">
                    <div className="flex gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                    </div>
                    <div className="ml-4 flex-1 h-5 bg-black/40 rounded flex items-center px-3">
                         <div className="w-2 h-2 rounded-full bg-gray-600 mr-2" />
                    </div>
                </div>
            )}
            
            <div className="relative w-full h-full bg-gray-900">
                
                <div style={{ opacity: contentOpacity, transition: 'opacity 0.5s' }} className="w-full h-full">
                    {/* SmartZoom receives the COMPENSATED level to ensure nothing gets cropped in small windows */}
                    <SmartZoom beats={beats} energy={currentSegment.energy} zoomLevel={compensatedZoomLevel}>
                        <Video 
                            src={videoSrc} 
                            startFrom={startFrom}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                            muted
                        />
                        {/* Interactive Click Ripple - Only shows on semantic clicks */}
                        {showRipple && <ClickRipple beats={beats} x={beatObj.x || 50} y={beatObj.y || 50} color={brandColor} />}
                        
                        {/* Smooth Cursor Trail - Only shows if not loading */}
                        <Cursor 
                            startX={currentSegment.cursorStartX || 50} 
                            startY={currentSegment.cursorStartY || 50} 
                            endX={currentSegment.cursorEndX || 50} 
                            endY={currentSegment.cursorEndY || 50} 
                            duration={currentSegment.duration}
                            visible={!isSkeletonMode}
                        />
                    </SmartZoom>
                </div>

                {isSkeletonMode && (
                    <AbsoluteFill style={{ 
                        opacity: skeletonOpacity, 
                        background: '#111', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        padding: 60,
                        gap: 30,
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10
                    }}>
                        <div className="w-24 h-24 rounded-full border-4 border-t-transparent animate-spin mb-8" style={{ borderColor: `${brandColor}40`, borderTopColor: brandColor }} />
                        <div className="w-3/4 h-8 bg-gray-800 rounded animate-pulse" />
                    </AbsoluteFill>
                )}
                
                {/* Subtle Sheen */}
                <div 
                    className="absolute inset-0 pointer-events-none z-30"
                    style={{
                        background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.03) 45%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 55%, transparent 60%)',
                        transform: `translateX(${-100 + ((frame % 120) / 120) * 300}%)`,
                        mixBlendMode: 'overlay'
                    }}
                />
            </div>
          </div>
      )}
    </AbsoluteFill>
  );
};