import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Video, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onUpload: (file: File) => void;
  isUploading: boolean;
  className?: string;
  mini?: boolean;
}

export function UploadZone({ onUpload, isUploading, className, mini = false }: UploadZoneProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': [],
      'image/*': []
    },
    maxFiles: 1,
    disabled: isUploading
  });

  if (mini) {
    return (
      <div 
        {...getRootProps()} 
        className={cn(
          "w-full h-full flex flex-col items-center justify-center cursor-pointer transition-colors",
          isDragActive ? "bg-primary/10" : "hover:bg-white/5",
          className
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud className="w-5 h-5 text-white/50 mb-1" />
        <span className="text-[10px] text-white/40 font-medium uppercase tracking-wider">Import</span>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300",
        isDragActive 
          ? "border-primary bg-primary/5 scale-[1.01]" 
          : "border-white/10 hover:border-white/20 hover:bg-white/5",
        className
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center py-12 text-center p-6">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110",
          isDragActive ? "bg-primary text-white" : "bg-white/5 text-white/40"
        )}>
          {isUploading ? (
            <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <UploadCloud className="w-8 h-8" />
          )}
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-1">
          {isUploading ? "Uploading Asset..." : "Add Media"}
        </h3>
        <p className="text-sm text-muted-foreground max-w-[200px]">
          Drag and drop video or images here, or click to browse
        </p>
        
        <div className="flex gap-3 mt-6">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 text-xs text-white/50">
            <Video className="w-3 h-3" /> MP4, MOV
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 text-xs text-white/50">
            <ImageIcon className="w-3 h-3" /> PNG, JPG
          </div>
        </div>
      </div>
    </div>
  );
}
