import { useEffect, useRef, useState } from "react";
import { Asset } from "@shared/schema";
import { Play, Pause, Scissors, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineProps {
  asset: Asset | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onTrim: (start: number, end: number) => void;
}

export function Timeline({ 
  asset, 
  isPlaying, 
  currentTime, 
  duration, 
  onPlayPause, 
  onSeek,
  onTrim
}: TimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(100); // Percentage

  // Update internal trim state when asset changes or duration is known
  useEffect(() => {
    if (duration > 0) {
      // Logic to sync trim handles with actual time could go here
    }
  }, [duration]);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!containerRef.current || !duration) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, x / rect.width));
    onSeek(percent * duration);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex flex-col h-full bg-black/40 backdrop-blur-md border-t border-white/10">
      {/* Tools */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-4">
          <button 
            onClick={onPlayPause}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-black hover:bg-gray-200 transition-colors"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          
          <div className="text-xs font-mono text-white/50 space-x-1">
            <span className="text-white">{formatTime(currentTime)}</span>
            <span>/</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors">
            <Scissors className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white hover:text-red-400 transition-colors">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tracks Area */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 relative timeline-track">
        {asset ? (
          <div 
            ref={containerRef}
            className="relative h-24 bg-secondary/50 rounded-xl overflow-hidden cursor-pointer group border border-white/5 hover:border-white/10 transition-colors"
            onClick={handleTimelineClick}
          >
            {/* Waveform Visualization Mock */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <div className="w-full h-1/2 flex items-center justify-around gap-0.5 px-2">
                {Array.from({ length: 50 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-full bg-white rounded-full"
                    style={{ height: `${Math.random() * 100}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Progress Indicator */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-primary z-30 pointer-events-none shadow-[0_0_10px_rgba(244,63,94,0.5)]"
              style={{ left: `${progressPercent}%` }}
            >
              <div className="absolute -top-1 -translate-x-1/2 w-3 h-3 bg-primary rounded-full" />
            </div>

            {/* Asset Content Label */}
            <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 rounded text-xs text-white/90 truncate max-w-[150px] font-medium border border-white/5">
              {asset.filename}
            </div>

            {/* Trim Handles (Visual only for Phase 1) */}
            <div className="absolute inset-y-0 left-0 w-4 bg-primary/20 border-r-2 border-primary cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute inset-y-0 right-0 w-4 bg-primary/20 border-l-2 border-primary cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        ) : (
          <div className="h-24 flex items-center justify-center border-2 border-dashed border-white/10 rounded-xl text-white/20 text-sm">
            Drag a video clip here to start editing
          </div>
        )}
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}
