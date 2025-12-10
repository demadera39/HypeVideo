
export enum VibeType {
  BENTO = 'BENTO',
  CRON = 'CRON', // Replaces GLITCH
  STRIPE = 'STRIPE',
  KINETIC = 'KINETIC'
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:5';

export interface Beat {
  time: number; // in seconds
  frame: number; // in frames (based on 30fps)
  isHardBeat?: boolean; // New: detects strong transients
  x?: number; // Spatial Intelligence: X coordinate (0-100)
  y?: number; // Spatial Intelligence: Y coordinate (0-100)
}

export enum SegmentType {
  INTRO = 'INTRO',
  BODY = 'BODY',
  OUTRO = 'OUTRO'
}

// Sophisticated Energy Levels for UX-focused editing
export enum EnergyLevel {
  CINEMATIC = 'CINEMATIC', // Slow drift, establishing shot (Dashboard views)
  FOCUS = 'FOCUS',         // Steady, high zoom, no shake (Form inputs, Reading)
  ACCEL = 'ACCEL',         // Fast forward, wide shot (Loading bars, Long scrolls)
  IMPACT = 'IMPACT',       // The "Click" moment, synced to hard beat
  HYPE = 'HYPE',           // Kinetic energy, transitions (only used sparingly)
  STASIS = 'STASIS'        // Static holds (Intro/Outro)
}

export enum UIActionType {
  VIEW = 'VIEW',
  TYPING = 'TYPING',
  CLICK = 'CLICK',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS'
}

// New: Visual Styles for the video container
export enum ContainerMode {
  BROWSER = 'BROWSER', // Standard Mac Window
  GLASS = 'GLASS',     // Floating frosted glass, no header
  SLICE = 'SLICE',     // Vertical slice (mobile feel)
  FULL = 'FULL'        // Full bleed, no border
}

// "The Linear Look" Director Instructions
export interface DirectorInstructions {
    cameraAngle: number; // e.g., 15 degrees for isometric
    zoomLevel: number; // e.g., 1.5x
    bloomIntensity: number; // 0 to 5 (neon glow)
    particleEffect?: 'EXPLOSION' | 'SPARKLE' | 'NONE';
    focusElementId?: string; // Simulated DOM ID
}

export interface ScriptSegment {
  id: string;
  type: SegmentType;
  energy: EnergyLevel; 
  actionType?: UIActionType; 
  containerMode?: ContainerMode; // Controls the visual shell
  director?: DirectorInstructions; // The high-end manifest data
  startFrame: number;
  endFrame: number;
  sourceStartTime: number; 
  duration: number; 
  label?: string; 
  primaryText?: string[]; 
  playbackRate?: number; 
  cursorStartX?: number; // For smooth cursor animation
  cursorStartY?: number;
  cursorEndX?: number;
  cursorEndY?: number;
}

export interface Script {
  segments: ScriptSegment[];
  totalDurationInFrames: number;
}

export interface VibeProps {
  videoSrc: string;
  beats: Beat[];
  script?: Script;
  volume: number;
  brandColor: string;
  logoSrc: string | null;
  sourceDuration: number;
  sheenIntensity?: number;
}

export interface AppState {
  videoSrc: string | null;
  audioSrc: string | null;
  vibe: VibeType;
  aspectRatio: AspectRatio;
  isAnalyzing: boolean;
  beats: Beat[];
  script: Script | null;
  durationSeconds: number; 
  sourceDuration: number; 
  showVideo: boolean;
  showAudio: boolean;
  brandColor: string;
  logoSrc: string | null;
}

export interface MusicTrack {
  id: string;
  name: string;
  src: string;
  category: string;
}