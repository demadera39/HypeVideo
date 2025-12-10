import React, { useMemo } from 'react';
import { AbsoluteFill, Video, useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { VibeProps, SegmentType } from '../../types';
import { SmartZoom } from '../components/SmartZoom';

export const CronVibe: React.FC<VibeProps> = ({ videoSrc, beats, script, brandColor, sourceDuration }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const currentSegment = useMemo(() => {
    if (!script) return null;
    return script.segments.find(s => frame >= s.startFrame && frame < s.endFrame);
  }, [script, frame]);

  if (!currentSegment) {
       return (
        <AbsoluteFill style={{ backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
             <Video src={videoSrc} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(100%)' }} muted />
        </AbsoluteFill>
       );
  }
  
  const segmentFrame = frame - currentSegment.startFrame;
  const startFrom = Math.floor(currentSegment.sourceStartTime * fps) % (sourceDuration * fps);
  
  const isIntro = currentSegment.type === SegmentType.INTRO;
  
  // Minimalist Slide Transition
  const slideY = isIntro ? 0 : interpolate(segmentFrame, [0, 15], [50, 0], { easing: Easing.out(Easing.ease) });
  const opacity = isIntro ? 1 : interpolate(segmentFrame, [0, 15], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', fontFamily: '"JetBrains Mono", monospace' }}>
        {/* Background Grid - Dark & Technical */}
        <AbsoluteFill style={{ 
            backgroundImage: `linear-gradient(#111 1px, transparent 1px), linear-gradient(90deg, #111 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
            opacity: 0.5
        }} />

        {isIntro ? (
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
                <div className="flex flex-col gap-4 text-left">
                     <div className="text-sm text-gray-500 mb-2">
                        <span className="text-blue-500">function</span> <span className="text-yellow-400">init</span>() {'{'}
                     </div>
                     <h1 className="text-6xl font-bold tracking-tight text-white mb-4">
                        {currentSegment.label || "SYSTEM_READY"}
                     </h1>
                     <div className="h-1 bg-gray-800 w-full overflow-hidden rounded-full">
                         <div 
                            className="h-full bg-white" 
                            style={{ width: `${interpolate(segmentFrame, [0, currentSegment.duration], [0, 100])}%` }} 
                        />
                     </div>
                     <div className="text-sm text-gray-500 mt-2">{'}'}</div>
                </div>
            </AbsoluteFill>
        ) : (
            <AbsoluteFill style={{ 
                padding: 40, 
                opacity: opacity, 
                transform: `translateY(${slideY}px)` 
            }}>
                <div 
                    className="w-full h-full relative rounded-lg overflow-hidden border border-gray-800 bg-[#050505] shadow-2xl"
                    style={{
                         boxShadow: `0 0 0 1px #333, 0 20px 50px rgba(0,0,0,0.5)`
                    }}
                >
                     {/* Window Controls */}
                    <div className="h-8 bg-[#0A0A0A] border-b border-gray-800 flex items-center px-4 justify-between">
                        <div className="flex gap-2">
                             <div className="w-3 h-3 rounded-full border border-gray-600" />
                             <div className="w-3 h-3 rounded-full border border-gray-600" />
                             <div className="w-3 h-3 rounded-full border border-gray-600" />
                        </div>
                        <div className="text-[10px] text-gray-500 tracking-widest uppercase">
                            {currentSegment.label}
                        </div>
                    </div>

                    <SmartZoom beats={beats} energy={currentSegment.energy} zoomLevel={1.0}>
                        <Video 
                            src={videoSrc} 
                            startFrom={startFrom} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(100%) contrast(1.1)' }} 
                            muted 
                        />
                    </SmartZoom>
                    
                    {/* Status Bar */}
                    <div className="absolute bottom-0 left-0 right-0 h-6 bg-[#0A0A0A] border-t border-gray-800 flex items-center px-4 text-[10px] text-gray-500 justify-between">
                         <div className="flex gap-4">
                             <span>main*</span>
                             <span>Ln {Math.floor(frame / 30)}, Col 1</span>
                         </div>
                         <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full" style={{ backgroundColor: brandColor }} />
                             <span style={{ color: brandColor }}>Connected</span>
                         </div>
                    </div>
                </div>
            </AbsoluteFill>
        )}
    </AbsoluteFill>
  );
};