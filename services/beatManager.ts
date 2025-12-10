
import { Beat } from '../types';
import { FPS } from '../constants';

/**
 * Enhanced Beat Manager
 * Analyzes audio for energy peaks to determine cut points.
 * Includes a robust fallback mechanism if analysis fails.
 */

export const analyzeAudioBeats = async (audioUrl: string): Promise<Beat[]> => {
  let audioContext: AudioContext | null = null;
  
  try {
    const response = await fetch(audioUrl, { mode: 'cors' });
    
    if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.status} ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    
    // Create context only when needed
    const CtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!CtxClass) {
        throw new Error("AudioContext not supported");
    }
    audioContext = new CtxClass();
    
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const rawData = audioBuffer.getChannelData(0); // Use first channel
    const sampleRate = audioBuffer.sampleRate;
    const beats: Beat[] = [];
    
    // Algorithm Settings - Tuned for "Pop" & "Hype"
    // Reduced interval to allow for fast drum rolls/fills
    const minBeatInterval = 0.15; 
    
    // Reduced window size for sharper transient detection (10ms)
    // This helps isolate the exact moment of "impact"
    const windowSize = Math.floor(sampleRate * 0.010); 
    
    let lastBeatTime = -minBeatInterval; 
    
    // 1. Calculate RMS for noise floor
    let sumSquares = 0;
    // Sparse sampling for RMS is fine
    for (let i = 0; i < rawData.length; i += 100) {
        sumSquares += rawData[i] * rawData[i];
    }
    const rms = Math.sqrt(sumSquares / (rawData.length / 100));
    
    // Dynamic Threshold: Lower multiplier to catch subtle beats (hi-hats, etc)
    // We rely on the local peak check to filter noise.
    const thresholdFloor = Math.max(0.02, rms * 0.9); 

    // 2. Scan for peaks
    const step = Math.floor(sampleRate * 0.005); // 5ms step for high resolution overlap
    
    for (let i = 0; i < rawData.length - windowSize; i += step) { 
        const time = i / sampleRate;
        
        // Skip if too close to last beat
        if (time - lastBeatTime < minBeatInterval) continue;

        // Calculate local energy
        let localEnergy = 0;
        for (let j = 0; j < windowSize; j++) {
            localEnergy += Math.abs(rawData[i + j]);
        }
        localEnergy /= windowSize;

        // Peak Detect
        if (localEnergy > thresholdFloor) {
            // Check for local maximum to ensure we are at the top of the transient
            let isLocalMax = true;
            // Look ahead slightly longer to ensure it's a real peak not just a rising edge
            const lookAheadSteps = 12; 
            
            for(let k=1; k<=lookAheadSteps; k++) {
                const nextIdx = i + (k * step);
                if(nextIdx >= rawData.length) break;
                
                let nextEnergy = 0;
                for (let j = 0; j < windowSize; j++) {
                    nextEnergy += Math.abs(rawData[nextIdx + j]);
                }
                nextEnergy /= windowSize;
                
                if (nextEnergy > localEnergy) {
                    isLocalMax = false;
                    break;
                }
            }

            if(isLocalMax) {
                // Hard Beat Detection:
                // Use a tighter threshold relative to RMS. 
                // 1.5x RMS usually indicates a kick drum or strong snare.
                const isHard = localEnergy > (rms * 1.5);
                
                beats.push({
                    time: time,
                    frame: Math.round(time * FPS),
                    isHardBeat: isHard
                });
                lastBeatTime = time;
            }
        }
    }

    // Safety fallback
    if (beats.length < 8) {
       console.warn("Low beat count detected, filling with synthetic beats.");
       return getFallbackBeats(audioBuffer.duration);
    }

    return beats.sort((a, b) => a.time - b.time);

  } catch (error) {
    console.warn("Audio analysis failed, using fallback logic.", error);
    return getFallbackBeats(30); 
  } finally {
    if (audioContext && audioContext.state !== 'closed') {
        try {
            audioContext.close();
        } catch (e) { /* Ignore */ }
    }
  }
};

const getFallbackBeats = (duration: number): Beat[] => {
    const beats: Beat[] = [];
    const bpm = 120;
    const interval = 60 / bpm; 
    
    for (let t = 0; t < duration; t += interval) {
        beats.push({
            time: t,
            frame: Math.round(t * FPS),
            isHardBeat: t % (interval * 4) < 0.1 // Make every 4th beat hard
        });
    }
    return beats;
};