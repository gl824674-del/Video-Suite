import { Link } from "wouter";
import { useProjects, useDeleteProject } from "@/hooks/use-projects";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Video, MoreVertical, Trash2, Edit2, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
              My Projects
            </h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your video stories
            </p>
          </div>
          <div className="w-full md:w-auto">
            <CreateProjectDialog />
          </div>
        </div>

        {/* Project Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : projects?.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {projects?.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                onDelete={() => deleteProject.mutate(project.id)} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectCard({ project, onDelete }: { project: any, onDelete: () => void }) {
  return (
    <div className="group relative bg-card hover:bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300 hover:-translate-y-1 overflow-hidden shadow-lg shadow-black/20">
      <Link href={`/editor/${project.id}`} className="block h-full">
        {/* Thumbnail Area */}
        <div className="aspect-[9/16] sm:aspect-video bg-black/40 relative overflow-hidden">
          {project.thumbnailUrl ? (
            <img 
              src={project.thumbnailUrl} 
              alt={project.name} 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Video className="w-8 h-8 text-white/20 group-hover:text-primary transition-colors" />
              </div>
            </div>
          )}
          
          {/* Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
        </div>

        <div className="p-4 relative">
          <h3 className="font-semibold text-lg text-white truncate pr-6">{project.name}</h3>
          <div className="flex items-center gap-2 mt-2 text-xs text-white/40">
            <Clock className="w-3 h-3" />
            <span>Edited {formatDistanceToNow(new Date(project.updatedAt))} ago</span>
          </div>
        </div>
      </Link>

      {/* Actions Menu */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-sm">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-card border-white/10">
            <DropdownMenuItem asChild>
              <Link href={`/editor/${project.id}`} className="cursor-pointer">
                <Edit2 className="w-4 h-4 mr-2" />
                Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={(e) => {
                e.preventDefault();
                onDelete();
              }}
              className="text-red-500 focus:text-red-500 cursor-pointer"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full py-20 flex flex-col items-center justify-center text-center">
      <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 animate-float">
        <Video className="w-10 h-10 text-white/20" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">No Projects Yet</h2>
      <p className="text-muted-foreground max-w-sm mx-auto mb-8">
        Start creating your masterpiece by creating a new project. You can edit videos, add effects, and more.
      </p>
      <CreateProjectDialog />
    </div>
  );
}
