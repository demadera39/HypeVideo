import React, { useMemo } from 'react';
import { AbsoluteFill, Video, spring, useCurrentFrame, useVideoConfig, interpolate, Img } from 'remotion';
import { VibeProps, SegmentType, EnergyLevel } from '../../types';
import { SmartZoom } from '../components/SmartZoom';

export const BentoVibe: React.FC<VibeProps> = ({ videoSrc, beats, script, brandColor, logoSrc, sourceDuration }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // --- HOOKS ---
  const currentSegment = useMemo(() => {
    if (!script) return null;
    return script.segments.find(s => frame >= s.startFrame && frame < s.endFrame) || script.segments[script.segments.length - 1];
  }, [script, frame]);

  const activeBeatIndex = useMemo(() => {
    let index = -1;
    for(let i = 0; i < beats.length; i++) {
        if (beats[i].frame <= frame) index = i;
        else break;
    }
    return index;
  }, [beats, frame]);

  // Fallback rendering
  if (!currentSegment) {
       return (
        <AbsoluteFill style={{ backgroundColor: '#050505', alignItems: 'center', justifyContent: 'center' }}>
             <Video src={videoSrc} style={{ width: '100%', height: '100%', objectFit: 'contain' }} muted />
        </AbsoluteFill>
       )
  }

  const segmentFrame = frame - currentSegment.startFrame;
  const isIntro = currentSegment.type === SegmentType.INTRO;
  const isOutro = currentSegment.type === SegmentType.OUTRO;
  
  const isImpact = currentSegment.energy === EnergyLevel.IMPACT;
  const isAccel = currentSegment.energy === EnergyLevel.ACCEL;
  
  const currentBeat = activeBeatIndex >= 0 ? beats[activeBeatIndex] : { isHardBeat: false, frame: 0 };
  const framesSinceBeat = frame - currentBeat.frame;
  const isHardBeat = currentBeat.isHardBeat;

  // --- TIME REMAPPING ---
  const playbackRate = currentSegment.playbackRate || 1;
  const sourceTimeOffset = segmentFrame * playbackRate;
  const rawSourceTime = currentSegment.sourceStartTime + (sourceTimeOffset / fps);
  const startFrom = Math.floor(rawSourceTime * fps) % (sourceDuration * fps);

  // --- DIRECTOR INFO ---
  const zoomLevel = currentSegment.director?.zoomLevel || 1.0;

  // --- BACKGROUND ANIMATION (Breathing Orbs) ---
  const t = frame / fps;
  const orb1X = Math.sin(t * 0.5) * 10;
  const orb1Y = Math.cos(t * 0.3) * 10;
  const orb2X = Math.sin(t * 0.4 + Math.PI) * 15;
  const orb2Y = Math.cos(t * 0.6 + Math.PI) * 15;
  const pulse = Math.sin(t * 2) * 0.1 + 1; // Slight size pulse

  // --- BENTO GRID INTRO (Dark Mode) ---
  if (isIntro) {
      const introSpring = spring({ frame: segmentFrame, fps, config: { damping: 15, stiffness: 60 } });
      const gridScale = interpolate(introSpring, [0, 1], [0.95, 1]);
      const gridOpacity = interpolate(segmentFrame, [0, 10], [0, 1]);
      
      const stagger1 = spring({ frame: segmentFrame - 5, fps, config: { damping: 12 } });
      const stagger2 = spring({ frame: segmentFrame - 10, fps, config: { damping: 12 } });

      return (
        <AbsoluteFill style={{ backgroundColor: '#050505', alignItems: 'center', justifyContent: 'center' }}>
             {/* Background for Intro - Tinted with Brand Color */}
            <AbsoluteFill style={{ overflow: 'hidden', zIndex: 0, background: `radial-gradient(circle at 50% 120%, ${brandColor}15, #000000 70%)` }}>
                <div 
                    className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] rounded-full opacity-10 blur-[120px]" 
                    style={{ backgroundColor: brandColor, transform: `translate(${orb1X}%, ${orb1Y}%) scale(${pulse})` }} 
                />
                 <div 
                    className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full opacity-5 blur-[100px]" 
                    style={{ backgroundColor: '#fff', transform: `translate(${orb2X}%, ${orb2Y}%)` }} 
                />
            </AbsoluteFill>

            <div 
                style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gridTemplateRows: '1.2fr 0.8fr', 
                    gap: 20, 
                    width: width * 0.85, 
                    height: height * 0.7,
                    transform: `scale(${gridScale})`,
                    opacity: gridOpacity,
                    zIndex: 10,
                    position: 'relative'
                }}
            >
                {/* 1. Main Brand Card */}
                <div 
                    className="row-span-2 rounded-[24px] border border-gray-800 bg-[#0A0A0A] p-8 flex flex-col justify-center relative overflow-hidden"
                    style={{ opacity: introSpring }}
                >
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                    {logoSrc ? (
                        <Img src={logoSrc} style={{ width: '60%', objectFit: 'contain', marginBottom: 20, filter: 'brightness(100) grayscale(1)' }} />
                    ) : (
                        <div className="text-7xl font-bold tracking-tighter mb-4 text-white">APP</div>
                    )}
                     <h2 className="text-gray-500 font-medium tracking-wide uppercase text-sm mt-4 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        Feature Preview
                    </h2>
                </div>

                {/* 2. Video Preview Top */}
                <div 
                    className="rounded-[24px] overflow-hidden relative border border-gray-800 bg-[#0A0A0A] group"
                    style={{ transform: `translateY(${interpolate(stagger1, [0, 1], [50, 0])}px)`, opacity: stagger1 }}
                >
                     <Video src={videoSrc} startFrom={fps * 5} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} muted />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                     <div className="absolute bottom-6 left-6 text-white font-bold text-2xl tracking-tight">Dashboard</div>
                </div>

                {/* 3. CTA Card */}
                <div 
                    className="rounded-[24px] border border-gray-800 bg-[#0A0A0A] flex flex-col justify-center px-8 relative overflow-hidden"
                    style={{ transform: `translateY(${interpolate(stagger2, [0, 1], [50, 0])}px)`, opacity: stagger2 }}
                >
                     <div className="absolute inset-0 opacity-10" style={{ backgroundColor: brandColor }} />
                     <h2 className="text-gray-400 font-medium text-sm mb-1">Status</h2>
                     <h2 className="text-white font-bold text-3xl z-10 relative">
                        Launch <span style={{ color: brandColor }}>Ready</span>
                     </h2>
                </div>
            </div>
        </AbsoluteFill>
      );
  }

  // --- MAIN BODY ---
  const scale = (isImpact && isHardBeat)
    ? interpolate(framesSinceBeat, [0, 5], [1.02, 1], { extrapolateRight: 'clamp' }) 
    : 1;

  const showProgressBar = isAccel;

  return (
    <AbsoluteFill style={{ backgroundColor: '#050505' }}>
        {/* Background Glows (Animated) */}
        <AbsoluteFill style={{ overflow: 'hidden', background: `radial-gradient(circle at 50% 120%, ${brandColor}15, #000000 70%)` }}>
            <div 
                className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full opacity-10 blur-[150px]" 
                style={{ 
                    backgroundColor: brandColor,
                    transform: `translate(${orb1X}%, ${orb1Y}%) scale(${pulse})`
                }} 
            />
            <div 
                className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full opacity-10 blur-[150px]" 
                style={{ 
                    backgroundColor: brandColor,
                    transform: `translate(${orb2X}%, ${orb2Y}%)`
                }} 
            />
        </AbsoluteFill>

        <div className="flex items-center justify-center w-full h-full z-10">
            <div
                style={{
                    width: width * 0.9, 
                    height: height * 0.8,
                    borderRadius: 24,
                    boxShadow: `0 40px 100px -30px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.1)`,
                    overflow: 'hidden',
                    transform: `scale(${scale})`,
                    backgroundColor: '#111',
                    position: 'relative',
                }}
            >
                <SmartZoom beats={beats} energy={currentSegment.energy} zoomLevel={zoomLevel}>
                    <Video 
                        src={videoSrc}
                        startFrom={startFrom} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        muted
                    />
                </SmartZoom>
                
                {/* Dark Chrome UI */}
                <div className="absolute top-0 left-0 right-0 h-10 bg-black/80 backdrop-blur-md border-b border-white/5 flex items-center px-5 gap-2 z-10">
                    <div className="w-3 h-3 rounded-full bg-white/20" />
                    <div className="w-3 h-3 rounded-full bg-white/20" />
                    <div className="w-3 h-3 rounded-full bg-white/20" />
                </div>
                
                {/* Speed Lines */}
                {isAccel && (
                    <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.2, pointerEvents: 'none' }}>
                         <div className="w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px]" />
                    </AbsoluteFill>
                )}
            </div>
        </div>

        {/* LOADING INDICATOR */}
        {showProgressBar && (
             <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur border border-white/10 px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 z-50">
                 <div className="text-xs font-bold text-white tracking-widest">PROCESSING</div>
                 <div className="w-32 h-1 bg-gray-800 rounded-full overflow-hidden">
                     <div 
                        className="h-full bg-white" 
                        style={{ width: `${interpolate(segmentFrame, [0, currentSegment.duration], [0, 100])}%` }} 
                     />
                 </div>
             </div>
        )}

        {isOutro && (
            <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(30px)', zIndex: 50 }}>
                 <div className="text-center" style={{ transform: `scale(${spring({ frame: segmentFrame, fps, config: { stiffness: 100 } })})` }}>
                     {logoSrc ? <Img src={logoSrc} style={{ height: 100, marginBottom: 30, objectFit: 'contain', filter: 'brightness(100) grayscale(1)' }} /> : null}
                     <div 
                        className="px-10 py-4 rounded-full text-black font-bold text-xl shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform"
                        style={{ backgroundColor: '#FFF' }}
                     >
                        Get Started
                     </div>
                 </div>
            </AbsoluteFill>
        )}
    </AbsoluteFill>
  );
};