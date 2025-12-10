import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { RemotionVideo } from './remotion/Root';
import { VibeType, Beat, AspectRatio, Script, MusicTrack } from './types';
import { FPS, DURATIONS, DEMO_VIDEO_URL, DEMO_AUDIO_URL, VIBE_DETAILS, ASPECT_RATIOS, MUSIC_TRACKS } from './constants';
import { analyzeAudioBeats } from './services/beatManager';
import { analyzeVideoMotion } from './services/videoAnalysis';
import { generateScript } from './services/scriptGenerator';
import { Waveform } from './components/Waveform';
import { Button } from './components/Button';
import { Upload, Music, Play, Pause, Smartphone, Layers, Zap, Grid, Download, FileVideo, CheckCircle, Loader2, Monitor, Instagram, Square, Sparkles, Video as VideoIcon, Volume2, Palette, Image as ImageIcon, Eye, EyeOff, VolumeX, Clock } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [videoSrc, setVideoSrc] = useState<string>(DEMO_VIDEO_URL);
  const [audioSrc, setAudioSrc] = useState<string>(DEMO_AUDIO_URL);
  const [selectedTrackId, setSelectedTrackId] = useState<string>('track1');
  const [vibe, setVibe] = useState<VibeType>(VibeType.BENTO);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [beats, setBeats] = useState<Beat[]>([]);
  
  const [durationSeconds, setDurationSeconds] = useState<number>(15);
  const [sourceDuration, setSourceDuration] = useState<number>(30); // Default fallback

  // Initialize script immediately with fallback to prevent blank screen
  const [script, setScript] = useState<Script | undefined>(() => 
    generateScript([], 15, 30, VibeType.BENTO)
  );
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  // Branding
  const [brandColor, setBrandColor] = useState<string>('#8B5CF6'); // Violet
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  
  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [showVideo, setShowVideo] = useState(true);
  const [showAudio, setShowAudio] = useState(true);
  
  // Export State
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [showExportSuccess, setShowExportSuccess] = useState(false);

  // Refs
  const videoInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const playerRef = useRef<PlayerRef>(null);

  // Initial Analysis
  useEffect(() => {
    const vid = document.createElement('video');
    vid.src = videoSrc;
    vid.onloadedmetadata = () => {
        setSourceDuration(vid.duration || 30);
        runFullAnalysis(audioSrc, videoSrc, vid.duration || 30);
    };
  }, []); 
  
  // Re-generate script when core narrative params change
  useEffect(() => {
    // Only trigger if we have some data or user explicitly changed params
    setIsGeneratingScript(true);
    // Short timeout to allow UI to update
    setTimeout(() => {
        const newScript = generateScript(beats, durationSeconds, sourceDuration, vibe);
        setScript(newScript);
        setIsGeneratingScript(false);
    }, 100);
  }, [beats, durationSeconds, sourceDuration, vibe]);

  // Handle Duration Change: Seek to 0 and auto-play
  useEffect(() => {
      if(playerRef.current) {
          playerRef.current.seekTo(0);
      }
  }, [durationSeconds]);

  const runFullAnalysis = async (aUrl: string, vUrl: string, vDuration: number) => {
    setIsAnalyzing(true);
    try {
        // 1. Audio Analysis
        const audioBeats = await analyzeAudioBeats(aUrl);
        
        // 2. Video Analysis (Simulated Intelligence)
        const enrichedBeats = await analyzeVideoMotion(vUrl, audioBeats);
        
        setBeats(enrichedBeats);
        // Script generation triggered by useEffect
    } catch (e) {
        console.error("Analysis failed", e);
    } finally {
        setIsAnalyzing(false);
    }
  };

  // --- Handlers ---
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      
      const vid = document.createElement('video');
      vid.src = url;
      vid.onloadedmetadata = () => {
          setSourceDuration(vid.duration);
          runFullAnalysis(audioSrc, url, vid.duration);
      };
      
      e.target.value = ''; // Reset input
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioSrc(url);
      setSelectedTrackId('custom');
      runFullAnalysis(url, videoSrc, sourceDuration);
      e.target.value = ''; 
    }
  };

  const handleTrackSelect = (track: MusicTrack) => {
      setAudioSrc(track.src);
      setSelectedTrackId(track.id);
      runFullAnalysis(track.src, videoSrc, sourceDuration);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setLogoSrc(url);
      e.target.value = '';
    }
  };

  const togglePlayback = () => {
      if (playerRef.current) {
          if (isPlaying) {
              playerRef.current.pause();
          } else {
              playerRef.current.play();
          }
          setIsPlaying(!isPlaying);
      }
  };

  const handleExport = () => {
      setIsExporting(true);
      setExportProgress(0);
      let p = 0;
      const interval = setInterval(() => {
          p += Math.random() * 5;
          if (p >= 100) {
              p = 100;
              clearInterval(interval);
              setIsExporting(false);
              setShowExportSuccess(true);
              setTimeout(() => setShowExportSuccess(false), 3000);
          }
          setExportProgress(p);
      }, 200);
  };

  // Drag & Drop
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const onDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) {
          if (file.type.startsWith('video/')) {
              const url = URL.createObjectURL(file);
              setVideoSrc(url);
              const vid = document.createElement('video');
              vid.src = url;
              vid.onloadedmetadata = () => {
                  setSourceDuration(vid.duration);
                  runFullAnalysis(audioSrc, url, vid.duration);
              };
          } else if (file.type.startsWith('audio/')) {
              const url = URL.createObjectURL(file);
              setAudioSrc(url);
              runFullAnalysis(url, videoSrc, sourceDuration);
          }
      }
  };

  // --- Render Helpers ---
  const currentRatio = ASPECT_RATIOS[aspectRatio];
  const playerWidth = currentRatio.width;
  const playerHeight = currentRatio.height;

  return (
    <div className="flex flex-col h-screen bg-white text-gray-900 overflow-hidden font-sans">
      
      {/* HEADER */}
      <header className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0 z-50 relative">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex items-center justify-center filter drop-shadow-sm">
             {/* Custom H+Play Logo */}
             <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="4" width="8" height="32" rx="4" className="fill-cyan-400" />
                <rect x="28" y="4" width="8" height="32" rx="4" className="fill-purple-500" />
                <path d="M12 20H28" stroke="#a855f7" strokeWidth="4" strokeLinecap="round" />
                <path d="M18 14L26 20L18 26V14Z" className="fill-orange-500" />
             </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">HypeVideo</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <Button variant="secondary" onClick={() => videoInputRef.current?.click()}>
              <Upload size={16} /> New Project
           </Button>
           <div className="w-px h-6 bg-gray-200" />
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                  JD
              </div>
           </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <div className="flex flex-1 overflow-hidden" onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
        
        {/* LEFT: PREVIEW AREA */}
        <div className="flex-1 bg-gray-50 flex flex-col relative">
            
            {/* Drag Overlay */}
            {isDragging && (
                <div className="absolute inset-0 z-50 bg-blue-500/10 backdrop-blur-sm border-4 border-blue-500 border-dashed m-4 rounded-xl flex items-center justify-center">
                    <div className="text-blue-600 font-bold text-xl">Drop video or audio here</div>
                </div>
            )}

            {/* Toolbar */}
            <div className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-6 shrink-0">
                 <div className="flex items-center gap-2">
                     {Object.entries(ASPECT_RATIOS).map(([key, config]) => {
                         const Icon = config.icon === 'square' ? Square : config.icon === 'monitor' ? Monitor : config.icon === 'smartphone' ? Smartphone : Instagram;
                         return (
                             <button 
                                key={key}
                                onClick={() => setAspectRatio(key as AspectRatio)}
                                className={`p-2 rounded-md transition-colors flex items-center gap-2 text-sm font-medium ${aspectRatio === key ? 'bg-black text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                             >
                                 <Icon size={16} />
                                 {key}
                             </button>
                         )
                     })}
                 </div>
                 
                 <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                     {DURATIONS.map(d => (
                         <button
                            key={d.value}
                            disabled={isAnalyzing || isGeneratingScript}
                            onClick={() => setDurationSeconds(d.value)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${durationSeconds === d.value ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                         >
                             {d.label}
                         </button>
                     ))}
                 </div>
            </div>

            {/* Video Player Container */}
            <div className="flex-1 flex items-center justify-center p-8 overflow-hidden relative">
                <div 
                    className="relative shadow-2xl rounded-lg overflow-hidden bg-black transition-all duration-500 ease-in-out"
                    style={{
                        aspectRatio: `${playerWidth} / ${playerHeight}`,
                        maxHeight: '100%',
                        maxWidth: '100%',
                        width: 'auto',
                        height: 'auto'
                    }}
                >
                    {isGeneratingScript ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 text-white gap-4">
                            <Loader2 className="animate-spin text-purple-500" size={48} />
                            <div className="text-center">
                                <h3 className="font-bold text-lg">Generating Narrative...</h3>
                                <p className="text-gray-400 text-sm">Director AI is analyzing visuals & beats</p>
                            </div>
                        </div>
                    ) : null}

                    <Player
                        ref={playerRef}
                        component={RemotionVideo}
                        durationInFrames={Math.ceil(durationSeconds * FPS)}
                        compositionWidth={playerWidth}
                        compositionHeight={playerHeight}
                        fps={FPS}
                        controls={false} // Custom controls
                        autoPlay={false}
                        loop
                        inputProps={{
                            videoSrc,
                            audioSrc,
                            beats,
                            script,
                            vibe,
                            durationInFrames: Math.ceil(durationSeconds * FPS),
                            showVideo,
                            showAudio,
                            brandColor,
                            logoSrc,
                            sourceDuration
                        }}
                        style={{ width: '100%', height: '100%' }}
                    />
                </div>
            </div>

            {/* Playback Controls */}
            <div className="h-20 bg-white border-t border-gray-200 px-8 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setShowVideo(!showVideo)}
                        className={`p-2 rounded-full transition-colors ${showVideo ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}
                    >
                        {showVideo ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>
                    <button 
                        onClick={() => setShowAudio(!showAudio)}
                        className={`p-2 rounded-full transition-colors ${showAudio ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}
                    >
                        {showAudio ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={togglePlayback}
                        className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg"
                    >
                        {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
                    </button>
                </div>

                <div className="flex items-center gap-4">
                     <Button 
                        onClick={handleExport} 
                        disabled={isExporting}
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-none"
                    >
                        {isExporting ? <Loader2 className="animate-spin" /> : <Download size={18} />}
                        {isExporting ? `Exporting ${Math.floor(exportProgress)}%` : 'Generate Video'}
                     </Button>
                </div>
            </div>

            {/* Timeline Viz */}
            <div className="h-24 bg-gray-50 border-t border-gray-200 px-6 py-2 shrink-0">
                <div className="flex justify-between items-center mb-1">
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`} />
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Beat Intelligence</span>
                    </div>
                    <span className="text-xs text-gray-400">{beats.length} cuts detected</span>
                </div>
                <Waveform beats={beats} height={40} color={brandColor} />
            </div>
        </div>

        {/* RIGHT: SETTINGS PANEL */}
        <div className="w-80 border-l border-gray-200 bg-white flex flex-col overflow-y-auto">
            
            {/* VIBE SELECTOR */}
            <div className="p-6 border-b border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Sparkles size={14} /> Vibe Style
                </h3>
                <div className="space-y-3">
                    {Object.entries(VIBE_DETAILS).map(([key, detail]) => {
                        const isSelected = vibe === key;
                        const Icon = detail.icon === 'grid' ? Grid : detail.icon === 'zap' ? Zap : detail.icon === 'layers' ? Layers : Smartphone;
                        
                        return (
                            <button
                                key={key}
                                onClick={() => setVibe(key as VibeType)}
                                className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-200 group ${isSelected ? 'border-black bg-gray-50' : 'border-transparent hover:bg-gray-50'}`}
                            >
                                <div className="flex items-center gap-3 mb-1">
                                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-black text-white' : 'bg-white text-gray-400 border border-gray-200'}`}>
                                        <Icon size={16} />
                                    </div>
                                    <span className={`font-bold ${isSelected ? 'text-gray-900' : 'text-gray-600'}`}>{detail.name}</span>
                                </div>
                                <p className="text-xs text-gray-500 pl-[52px] leading-relaxed">{detail.description}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* BRANDING */}
            <div className="p-6 border-b border-gray-100">
                 <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Palette size={14} /> Brand Identity
                </h3>
                
                <div className="mb-4">
                    <label className="text-xs font-medium text-gray-700 mb-2 block">Accent Color</label>
                    <div className="flex gap-2 items-center">
                        <input 
                            type="color" 
                            value={brandColor}
                            onChange={(e) => setBrandColor(e.target.value)}
                            className="w-8 h-8 rounded cursor-pointer border-none p-0 bg-transparent"
                        />
                        <span className="text-xs text-gray-500 font-mono">{brandColor}</span>
                    </div>
                </div>

                <div>
                    <label className="text-xs font-medium text-gray-700 mb-2 block">Brand Logo</label>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border border-gray-200 flex items-center justify-center bg-gray-50 overflow-hidden">
                            {logoSrc ? (
                                <img src={logoSrc} alt="Logo" className="w-full h-full object-contain" />
                            ) : (
                                <ImageIcon size={20} className="text-gray-400" />
                            )}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => logoInputRef.current?.click()}>
                            Upload
                        </Button>
                    </div>
                </div>
            </div>

            {/* SOURCE FILES */}
            <div className="p-6">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <FileVideo size={14} /> Source Files
                </h3>

                <div className="space-y-3">
                    <div className="p-3 border border-gray-200 rounded-lg flex items-center justify-between group hover:border-gray-300 transition-colors">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center text-gray-500">
                                <VideoIcon size={16} />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-sm font-medium text-gray-900 truncate">Uploaded Video</span>
                                <span className="text-xs text-gray-500">SCREEN RECORDING</span>
                            </div>
                        </div>
                        <Button variant="secondary" className="px-2 h-8 text-xs" onClick={() => videoInputRef.current?.click()}>
                            Replace
                        </Button>
                    </div>

                    <div className="space-y-2">
                         <div className="flex items-center justify-between">
                            <h4 className="text-xs font-medium text-gray-700">Soundtrack</h4>
                             <Button variant="outline" className="px-2 h-6 text-[10px]" onClick={() => audioInputRef.current?.click()}>
                                Upload Own
                             </Button>
                         </div>
                         <div className="grid grid-cols-1 gap-2">
                             {MUSIC_TRACKS.map(track => (
                                 <button
                                    key={track.id}
                                    onClick={() => handleTrackSelect(track)}
                                    className={`flex items-center p-2 rounded-lg text-left transition-all ${selectedTrackId === track.id ? 'bg-black text-white' : 'hover:bg-gray-100'}`}
                                 >
                                     <div className={`w-6 h-6 rounded flex items-center justify-center mr-3 ${selectedTrackId === track.id ? 'bg-white/20' : 'bg-gray-200'}`}>
                                        {selectedTrackId === track.id ? <Volume2 size={12} /> : <Play size={10} className="text-gray-500" />}
                                     </div>
                                     <div className="flex-1">
                                         <div className="text-xs font-bold">{track.name}</div>
                                         <div className={`text-[10px] ${selectedTrackId === track.id ? 'text-gray-400' : 'text-gray-500'}`}>{track.category}</div>
                                     </div>
                                 </button>
                             ))}
                         </div>
                    </div>
                </div>
            </div>

        </div>
      </div>

      {/* Hidden Inputs */}
      <input type="file" ref={videoInputRef} onChange={handleVideoUpload} accept="video/*" className="hidden" />
      <input type="file" ref={audioInputRef} onChange={handleAudioUpload} accept="audio/*" className="hidden" />
      <input type="file" ref={logoInputRef} onChange={handleLogoUpload} accept="image/*" className="hidden" />
      
      {/* Toast Notification */}
      {showExportSuccess && (
          <div className="fixed top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 z-[100]">
              <CheckCircle className="text-green-400" size={20} />
              <span className="font-medium">Video generated successfully!</span>
          </div>
      )}
    </div>
  );
};

export default App;