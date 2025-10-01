"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import { useProjectManager, Project } from '@/hooks/useProjectManager';
import { useInstagramManager, InstagramPost } from '@/hooks/useInstagramManager';

interface DataContextType {
  // Projects
  projects: Project[];
  addProject: (project: Omit<Project, 'id'>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
  projectsLoading: boolean;
  
  // Instagram Posts
  posts: InstagramPost[];
  addPost: (postData: Omit<InstagramPost, 'id' | 'likedBy'>) => Promise<void>;
  updatePost: (id: string, postData: Partial<InstagramPost>) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  toggleLike: (postId: string, userId: string) => Promise<void>;
  addComment: (postId: string, author: string, text: string) => Promise<void>;
  deleteComment: (postId: string, commentId: string) => Promise<void>;
  updateComment: (postId: string, commentId: string, newText: string) => Promise<void>;
  postsLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const projectManager = useProjectManager();
  const instagramManager = useInstagramManager();

  const value: DataContextType = {
    ...projectManager,
    projectsLoading: projectManager.loading,
    ...instagramManager,
    postsLoading: instagramManager.loading,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}