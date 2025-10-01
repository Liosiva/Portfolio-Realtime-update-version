"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight, X, Edit } from "lucide-react";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";

interface Project {
  id: string;
  title: string;
  thumbnail: string;
  images: string[];
  tools: string[];
  description: string;
  concept: string;
  designStory?: string;
}

interface ProjectLightboxProps {
  isOpen?: boolean;
  onClose?: () => void;
  onEdit?: () => void;
  project?: Project;
}

export default function ProjectLightbox({ project, isOpen, onClose }: ProjectLightboxProps) {
  // Safe admin check with fallback
  let isAdmin = false;
  try {
    const { useAdmin } = require("@/contexts/AdminContext");
    const adminContext = useAdmin();
    isAdmin = adminContext?.isAdmin || false;
  } catch (error) {
    // AdminProvider not available, default to false
    isAdmin = false;
  }

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedProject, setEditedProject] = useState(project);

  const handlePrevImage = () => {
    if (project?.images && project.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + project.images.length) % project.images.length);
    }
  };

  const handleNextImage = () => {
    if (project?.images && project.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % project.images.length);
    }
  };

  const handleSave = async () => {
    // Save logic here
  };

  const handleDelete = async () => {
    // Delete logic here
  };

  // Handle keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "ArrowLeft") {
        handlePrevImage();
      } else if (e.key === "ArrowRight") {
        handleNextImage();
      } else if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!project) return null;

  // Use project.images if available, otherwise fallback to thumbnail or default
  const images = project.images || (project.thumbnail ? [project.thumbnail] : ["https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80"]);
  const currentImage = images[currentImageIndex] || images[0] || "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80";
  const tools = project.tools || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={currentImage}
                alt={project.title}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                      index === currentImageIndex ? 'border-pink-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${project.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Project details */}
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{project.title}</h2>
                <p className="text-gray-600 mt-1">{project.description}</p>
              </div>
              <div className="flex gap-2">
                {isAdmin && (
                  <Button
                    variant="outline"
                    onClick={() => setIsEditMode(!isEditMode)}
                    className="flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    {isEditMode ? "Cancel" : "Edit"}
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Close
                </Button>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                TOOLS USED
              </h3>
              <div className="flex flex-wrap gap-2">
                {tools.map((tool, index) => (
                  <Badge
                    key={index}
                    variant="outline"
                    className="bg-gray-100 hover:bg-gray-200"
                  >
                    {tool}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator className="my-6" />

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">Concept</h3>
                <p className="text-gray-600">{project.concept}</p>
              </div>

              {project.designStory && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Design Story</h3>
                  <p className="text-gray-600">{project.designStory}</p>
                </div>
              )}
            </div>

            {/* Action buttons - Only show for admins */}
            {isAdmin && (
              <div className="flex justify-end gap-2 mt-8 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setIsEditMode(!isEditMode)}
                  className="flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit Project
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}