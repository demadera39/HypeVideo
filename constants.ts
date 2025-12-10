
import { VibeType, AspectRatio, MusicTrack } from './types';

export const FPS = 30;

export const DURATIONS = [
  { label: '15s (Teaser)', value: 15 },
  { label: '30s (Ad)', value: 30 },
  { label: '45s (Reel)', value: 45 },
  { label: '60s (Full)', value: 60 },
  { label: '90s (Long)', value: 90 },
  { label: '2m (Max)', value: 120 },
];

export const ASPECT_RATIOS: Record<AspectRatio, { width: number; height: number; label: string; icon: string }> = {
  '1:1': { width: 1080, height: 1080, label: 'Square (1:1)', icon: 'square' },
  '16:9': { width: 1920, height: 1080, label: 'Landscape (16:9)', icon: 'monitor' },
  '9:16': { width: 1080, height: 1920, label: 'Portrait (9:16)', icon: 'smartphone' },
  '4:5': { width: 1080, height: 1350, label: 'Social (4:5)', icon: 'instagram' },
};

// Default setup
export const COMPOSITION_WIDTH = 1080;
export const COMPOSITION_HEIGHT = 1080;

// Placeholder assets
export const DEMO_VIDEO_URL = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
export const DEMO_AUDIO_URL = "https://storage.googleapis.com/media-session/sintel/snow-fight.mp3";

// Reliable Google Storage / CDN links to prevent CORS and loading errors
export const MUSIC_TRACKS: MusicTrack[] = [
    { id: 'track1', name: 'Corporate Energy', category: 'Tech', src: 'https://storage.googleapis.com/media-session/sintel/snow-fight.mp3' }, 
    { id: 'track2', name: 'Deep Focus', category: 'Deep', src: 'https://storage.googleapis.com/media-session/big-buck-bunny/prelude.mp3' }, 
    { id: 'track3', name: 'Chill Hop', category: 'Chill', src: 'https://storage.googleapis.com/media-session/elephants-dream/the-wires.mp3' },
    { id: 'track4', name: 'Upbeat Pop', category: 'Upbeat', src: 'https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/win.ogg' }, 
    { id: 'track5', name: 'Cinematic Build', category: 'Cinematic', src: 'https://commondatastorage.googleapis.com/codeskulptor-assets/Epoq-Lepidoptera.ogg' }, 
    { id: 'track6', name: 'Trap Beat', category: 'Trap', src: 'https://commondatastorage.googleapis.com/codeskulptor-assets/music/Race1.ogg' } 
];

export const VIBE_DETAILS = {
  [VibeType.BENTO]: {
    name: "Bento Grid",
    description: "Clean, Apple-style. Organized and trustworthy.",
    color: "bg-gray-100 text-gray-900",
    icon: "grid"
  },
  [VibeType.CRON]: {
    name: "Cron Mode",
    description: "Dark, technical, engineering-first aesthetic. Monospaced elegance.",
    color: "bg-slate-900 text-green-400",
    icon: "zap"
  },
  [VibeType.STRIPE]: {
    name: "Stripe-ish",
    description: "Modern SaaS. 3D tilts and gradients.",
    color: "bg-indigo-600 text-white",
    icon: "layers"
  },
  [VibeType.KINETIC]: {
    name: "Kinetic Bold",
    description: "Split-screen typography. Viral social style.",
    color: "bg-yellow-400 text-black",
    icon: "smartphone"
  }
};