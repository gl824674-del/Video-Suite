import { useEffect, useRef, useState } from "react";
import { useRoute, Link } from "wouter";
import { useProject, useProjectAssets, useUploadAsset, useMagicEdit } from "@/hooks/use-projects";
import { Timeline } from "@/components/Timeline";
import { UploadZone } from "@/components/UploadZone";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Download, Wand2, Layers, Settings, Music, Type } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function Editor() {
  const [, params] = useRoute("/editor/:id");
  const projectId = parseInt(params?.id || "0");
  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: assets } = useProjectAssets(projectId);
  const uploadAsset = useUploadAsset();
  const magicEdit = useMagicEdit();
  const { toast } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  // For Phase 1, we just take the last uploaded video as the main track
  const activeAsset = assets?.find(a => a.type === 'video') || null;

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.play();
      else videoRef.current.pause();
    }
  }, [isPlaying]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleExport = () => {
    console.log("Exporting project...", { project, assets });
    toast({
      title: "Export Started",
      description: "Rendering your video... (Simulation)",
    });
    setTimeout(() => {
      toast({
        title: "Export Complete",
        description: "Your video has been saved to your device.",
        variant: "default",
      });
    }, 2000);
  };

  const handleMagicEdit = () => {
    if (!assets?.length) {
      toast({
        title: "No Assets",
        description: "Upload some videos first to use Magic Edit.",
        variant: "destructive"
      });
      return;
    }
    
    magicEdit.mutate({
      prompt: "Auto edit this vlog with upbeat pacing",
      assetIds: assets.map(a => a.id)
    }, {
      onSuccess: (data) => {
        toast({
          title: "Magic Edit Complete",
          description: `Generated ${data.cuts.length} smart cuts for you!`,
        });
        // In a real app, we would now update the timeline state with these cuts
      }
    });
  };

  if (projectLoading) {
    return <div className="h-screen flex items-center justify-center bg-background text-white/50">Loading Editor...</div>;
  }

  if (!project) {
    return <div className="h-screen flex items-center justify-center bg-background text-red-500">Project Not Found</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 flex items-center justify-between px-4 border-b border-white/5 bg-background/50 backdrop-blur-sm z-50">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-sm font-semibold text-white/90 truncate max-w-[150px] md:max-w-none">
            {project.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="hidden md:flex gap-2 border-white/10 bg-white/5 hover:bg-white/10 text-white"
            onClick={handleMagicEdit}
            disabled={magicEdit.isPending}
          >
            <Wand2 className={cn("w-4 h-4 text-purple-400", magicEdit.isPending && "animate-spin")} />
            {magicEdit.isPending ? "Analyzing..." : "Magic Edit"}
          </Button>
          
          <Button 
            size="sm" 
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 gap-2"
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left Sidebar (Desktop) / Bottom Tabs (Mobile) - For tools */}
        <aside className="hidden md:flex w-16 flex-col items-center py-4 gap-4 border-r border-white/5 bg-card">
          <ToolButton icon={Layers} label="Media" active />
          <ToolButton icon={Music} label="Audio" />
          <ToolButton icon={Type} label="Text" />
          <div className="flex-1" />
          <ToolButton icon={Settings} label="Settings" />
        </aside>

        {/* Canvas Area */}
        <main className="flex-1 flex flex-col relative bg-black/20">
          <div className="flex-1 flex items-center justify-center p-4 md:p-8 relative">
            {activeAsset ? (
              <div className="relative aspect-[9/16] md:aspect-video h-full max-h-[60vh] md:max-h-none md:h-auto md:w-full md:max-w-4xl bg-black rounded-lg overflow-hidden shadow-2xl shadow-black/50 ring-1 ring-white/10">
                <video
                  ref={videoRef}
                  src={activeAsset.url}
                  className="w-full h-full object-contain"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onClick={() => setIsPlaying(!isPlaying)}
                />
                
                {/* Play Overlay */}
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-transparent transition-colors cursor-pointer" onClick={() => setIsPlaying(true)}>
                    <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-lg transform hover:scale-110 transition-all">
                      <Play className="w-8 h-8 fill-white text-white ml-1" />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full max-w-md aspect-video bg-white/5 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center p-8">
                <UploadZone 
                  onUpload={(file) => uploadAsset.mutate({ projectId, file })} 
                  isUploading={uploadAsset.isPending}
                />
              </div>
            )}
          </div>

          {/* Timeline Area */}
          <div className="h-[30vh] min-h-[200px] bg-card border-t border-white/5 z-10 relative">
             {/* Magic Edit Floating Button (Mobile) */}
             <button 
                className="md:hidden absolute -top-12 right-4 bg-purple-600 text-white p-3 rounded-full shadow-lg shadow-purple-600/30 flex items-center justify-center"
                onClick={handleMagicEdit}
              >
                <Wand2 className="w-5 h-5" />
              </button>

            <Timeline
              asset={activeAsset}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              onPlayPause={() => setIsPlaying(!isPlaying)}
              onSeek={(time) => {
                if (videoRef.current) videoRef.current.currentTime = time;
                setCurrentTime(time);
              }}
              onTrim={(start, end) => console.log("Trim", start, end)}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function ToolButton({ icon: Icon, label, active }: { icon: any, label: string, active?: boolean }) {
  return (
    <button className={cn(
      "flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-200",
      active ? "text-primary bg-primary/10" : "text-white/50 hover:text-white hover:bg-white/5"
    )}>
      <Icon className="w-5 h-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}
