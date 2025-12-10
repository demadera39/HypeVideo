
import { Beat, Script, ScriptSegment, SegmentType, VibeType, EnergyLevel, UIActionType, ContainerMode, DirectorInstructions } from '../types';
import { FPS } from '../constants';

export const generateScript = (
  beats: Beat[],
  targetDurationSeconds: number,
  sourceDurationSeconds: number,
  vibe: VibeType
): Script => {
  const fps = FPS;
  const totalFrames = Math.floor(targetDurationSeconds * fps);
  const segments: ScriptSegment[] = [];

  // --- NARRATIVE ARCHITECTURE ---
  const introSeconds = 2.5;
  const outroSeconds = 3;
  
  const bodyStartTime = introSeconds * fps;
  const bodyEndTime = totalFrames - (outroSeconds * fps);
  const bodyDuration = bodyEndTime - bodyStartTime;

  // FALLBACK
  if (bodyDuration <= 0) return createFallbackScript(totalFrames);

  // MANIFESTO TEXT MAP (Action -> Words)
  // Precision copy that matches the visual analysis
  const kineticMap: Record<UIActionType, string[]> = {
      [UIActionType.VIEW]: ["DATA", "INSIGHTS"],
      [UIActionType.TYPING]: ["INSTANT", "FIND"],
      [UIActionType.CLICK]: ["DEPLOY", "NOW"],
      [UIActionType.LOADING]: ["AI", "PROCESSING"],
      [UIActionType.SUCCESS]: ["LAUNCH", "COMPLETE"]
  };

  // --- INTRO (Bento Grid) ---
  segments.push({
    id: 'intro',
    type: SegmentType.INTRO,
    energy: EnergyLevel.STASIS,
    containerMode: ContainerMode.FULL,
    startFrame: 0,
    endFrame: bodyStartTime,
    sourceStartTime: 0,
    duration: bodyStartTime,
    label: "INTRO",
    playbackRate: 1,
    director: {
        cameraAngle: 0,
        zoomLevel: 1,
        bloomIntensity: 0
    }
  });

  // --- INTELLIGENT BODY GENERATION (The Director) ---
  // The phases simulate a real user flow. 
  // CRITICAL: Short Duration -> Small Container (Glass/Slice). Long Duration -> Large Container (Browser/Full)
  const phases = [
      { 
          type: UIActionType.VIEW, 
          energy: EnergyLevel.CINEMATIC, 
          dur: 0.3, 
          label: "PLATFORM OVERVIEW", 
          mode: ContainerMode.BROWSER, 
          instructions: { cameraAngle: 5, zoomLevel: 1.1, bloomIntensity: 0.5, particleEffect: 'NONE' },
          cursor: { startX: 10, startY: 90, endX: 50, endY: 50 } 
      },
      { 
          type: UIActionType.TYPING, 
          energy: EnergyLevel.FOCUS, 
          dur: 0.25, 
          label: "SMART EDITING", 
          mode: ContainerMode.SLICE, 
          instructions: { cameraAngle: 0, zoomLevel: 1.5, bloomIntensity: 1.0, particleEffect: 'NONE', focusElementId: '#email-input' },
          cursor: { startX: 50, startY: 50, endX: 60, endY: 52 } 
      },
      { 
          type: UIActionType.LOADING, 
          energy: EnergyLevel.ACCEL, 
          dur: 0.1, 
          label: "AI PROCESSING", 
          mode: ContainerMode.FULL, 
          instructions: { cameraAngle: 0, zoomLevel: 1.0, bloomIntensity: 2.0, particleEffect: 'NONE' },
          cursor: { startX: 60, startY: 52, endX: 60, endY: 52 } 
      },
      { 
          type: UIActionType.SUCCESS, 
          energy: EnergyLevel.IMPACT, 
          dur: 0.15, 
          label: "LAUNCH COMPLETE", 
          mode: ContainerMode.GLASS, 
          instructions: { cameraAngle: 15, zoomLevel: 1.2, bloomIntensity: 3.0, particleEffect: 'EXPLOSION' },
          cursor: { startX: 60, startY: 52, endX: 85, endY: 85 } 
      }, 
      { 
          type: UIActionType.VIEW, 
          energy: EnergyLevel.CINEMATIC, 
          dur: 0.20, 
          label: "LIVE RESULTS", 
          mode: ContainerMode.BROWSER, 
          instructions: { cameraAngle: -5, zoomLevel: 1.1, bloomIntensity: 0.5, particleEffect: 'NONE' },
          cursor: { startX: 85, startY: 85, endX: 20, endY: 20 } 
      }
  ];

  let currentFrame = bodyStartTime;
  let phaseIndex = 0;
  
  while (currentFrame < bodyEndTime) {
      const phase = phases[phaseIndex % phases.length];
      phaseIndex++;

      const minDuration = fps * 1.0; 
      let plannedDuration = (bodyDuration * phase.dur); 
      if (plannedDuration < minDuration) plannedDuration = minDuration;
      
      const targetEndFrame = currentFrame + plannedDuration;
      const closestBeat = findClosestBeat(beats, targetEndFrame);
      let actualEndFrame = closestBeat ? closestBeat.frame : targetEndFrame;
      
      if (actualEndFrame > bodyEndTime) actualEndFrame = bodyEndTime;
      if (actualEndFrame - currentFrame < fps) actualEndFrame = currentFrame + fps;

      let sourceBase = 0;
      let playbackRate = 1;

      switch (phase.type) {
          case UIActionType.VIEW: sourceBase = sourceDurationSeconds * 0.1; break;
          case UIActionType.TYPING: sourceBase = sourceDurationSeconds * 0.3; playbackRate = 1.2; break;
          case UIActionType.CLICK: sourceBase = sourceDurationSeconds * 0.5; break;
          case UIActionType.LOADING: sourceBase = sourceDurationSeconds * 0.55; playbackRate = 4; break;
          case UIActionType.SUCCESS: sourceBase = sourceDurationSeconds * 0.8; playbackRate = 0.8; break;
      }

      const sourceVariation = (phaseIndex * 2) % 10; 
      
      // Determine Primary Text using map, falling back to label if needed
      let words = kineticMap[phase.type];
      if (!words) {
         words = phase.label.split(" ");
      }

      segments.push({
          id: `seg-${phaseIndex}`,
          type: SegmentType.BODY,
          energy: phase.energy,
          actionType: phase.type,
          containerMode: phase.mode,
          startFrame: currentFrame,
          endFrame: actualEndFrame,
          sourceStartTime: sourceBase + sourceVariation,
          duration: actualEndFrame - currentFrame,
          label: phase.label,
          playbackRate: playbackRate,
          primaryText: words,
          director: phase.instructions as DirectorInstructions,
          cursorStartX: phase.cursor.startX,
          cursorStartY: phase.cursor.startY,
          cursorEndX: phase.cursor.endX,
          cursorEndY: phase.cursor.endY
      });

      currentFrame = actualEndFrame;
  }

  // --- OUTRO ---
  segments.push({
    id: 'outro',
    type: SegmentType.OUTRO,
    energy: EnergyLevel.STASIS,
    containerMode: ContainerMode.FULL,
    startFrame: bodyEndTime,
    endFrame: totalFrames,
    sourceStartTime: sourceDurationSeconds - 2,
    duration: totalFrames - bodyEndTime,
    label: "FINISH",
    playbackRate: 1,
    director: {
        cameraAngle: 0,
        zoomLevel: 1,
        bloomIntensity: 0
    }
  });

  return {
    segments,
    totalDurationInFrames: totalFrames
  };
};

function findClosestBeat(beats: Beat[], targetFrame: number): Beat | null {
    if (!beats.length) return null;
    return beats.reduce((prev, curr) => {
        return (Math.abs(curr.frame - targetFrame) < Math.abs(prev.frame - targetFrame) ? curr : prev);
    });
}

function createFallbackScript(totalFrames: number): Script {
    return {
      segments: [{
        id: 'main',
        type: SegmentType.BODY,
        energy: EnergyLevel.CINEMATIC,
        containerMode: ContainerMode.BROWSER,
        startFrame: 0,
        endFrame: totalFrames,
        sourceStartTime: 0,
        duration: totalFrames,
        playbackRate: 1
      }],
      totalDurationInFrames: totalFrames
    };
}