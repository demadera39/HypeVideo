import { analyzeAudioBeats as managerAnalyze } from './beatManager';

// Re-export for backward compatibility, though the app should use beatManager directly.
export const analyzeAudioBeats = managerAnalyze;