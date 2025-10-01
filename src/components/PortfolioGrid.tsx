'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { useData } from '@/contexts/DataContext';
import { useAdmin } from '@/contexts/AdminContext';
import ProjectForm from './ProjectForm';
import ProjectLightbox from './ProjectLightbox';

export default function PortfolioGrid() {
  const dataContext = useData();
  const { projects = [], addProject, updateProject, deleteProject } = dataContext || {};
  const { isAdmin } = useAdmin();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');

  // Ensure projects is always an array
  const safeProjects = Array.isArray(projects) ? projects : [];

  const handleSaveProject = (projectData: any) => {
    if (formMode === 'edit' && editingProject && updateProject) {
      updateProject(editingProject.id, projectData);
    } else if (addProject) {
      addProject(projectData);
    }
    setIsFormOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project?') && deleteProject) {
      deleteProject(projectId);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {isAdmin && (
          <div className="mb-8 flex justify-end">
            <Button
              onClick={() => {
                setFormMode('add');
                setEditingProject(null);
                setIsFormOpen(true);
              }}
              className="bg-gradient-to-r from-pink-500 to-teal-500 hover:from-pink-600 hover:to-teal-600 text-white"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Project
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
          {safeProjects.map((project: any) => (
            <div
              key={project.id}
              className="aspect-square relative overflow-hidden group cursor-pointer transition-all duration-300 hover:scale-105"
              onClick={() => {
                setSelectedProject(project);
                setIsLightboxOpen(true);
              }}
            >
              <img
                src={project.thumbnail}
                alt={project.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all duration-300 flex items-center justify-center">
                <div className="text-white text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <h3 className="text-lg font-semibold mb-2">{project.title}</h3>
                  <div className="flex gap-2 justify-center">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProject(project);
                        setIsLightboxOpen(true);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingProject(project);
                            setFormMode('edit');
                            setIsFormOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={(e) => handleDeleteProject(project.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {safeProjects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No projects yet.</p>
            {isAdmin && (
              <Button
                onClick={() => {
                  setFormMode('add');
                  setEditingProject(null);
                  setIsFormOpen(true);
                }}
                className="mt-4 bg-gradient-to-r from-pink-500 to-teal-500 hover:from-pink-600 hover:to-teal-600 text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Project
              </Button>
            )}
          </div>
        )}

        {/* Project Lightbox */}
        {selectedProject && (
          <ProjectLightbox
            project={selectedProject}
            isOpen={isLightboxOpen}
            onClose={() => {
              setIsLightboxOpen(false);
              setSelectedProject(null);
            }}
            onEdit={isAdmin ? () => {
              setIsLightboxOpen(false);
              setSelectedProject(null);
              setEditingProject(selectedProject);
              setFormMode('edit');
              setIsFormOpen(true);
            } : undefined}
          />
        )}

        {/* Project Form - Only render for admins */}
        {isAdmin && (
          <ProjectForm
            isOpen={isFormOpen}
            onClose={() => setIsFormOpen(false)}
            onSave={handleSaveProject}
            project={editingProject || undefined}
            mode={formMode}
          />
        )}
      </div>
    </div>
  );
}