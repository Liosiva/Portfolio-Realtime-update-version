import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface Project {
  id: string;
  title: string;
  thumbnail: string;
  images: string[];
  tools: string[];
  description: string;
  concept: string;
  designStory?: string;
}

const defaultProjects: Omit<Project, 'id'>[] = [
  {
    title: "Brand Identity - Eco Cafe",
    thumbnail: "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=1200&q=80",
      "https://images.unsplash.com/photo-1583623733044-f9a7d2b4be0a?w=1200&q=80",
    ],
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Figma"],
    description: "Complete brand identity design for an eco-friendly coffee shop.",
    concept: "The concept focused on sustainability and organic elements while maintaining a modern, clean aesthetic.",
    designStory: "This project began with extensive research into sustainable design practices."
  },
  {
    title: "Mobile App UI Design",
    thumbnail: "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=600&q=80",
    images: [
      "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=1200&q=80",
      "https://images.unsplash.com/photo-1556155092-490a1ba16284?w=1200&q=80",
    ],
    tools: ["Figma", "Adobe XD", "Sketch"],
    description: "UI/UX design for a fitness tracking mobile application.",
    concept: "Created an intuitive interface that motivates users through gamification elements.",
    designStory: "The design process involved extensive user research and iterative prototyping."
  }
];

export const useProjectManager = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedProjects: Project[] = data.map(project => ({
        id: project.id,
        title: project.title,
        thumbnail: project.thumbnail,
        images: project.images,
        tools: project.tools,
        description: project.description,
        concept: project.concept,
        designStory: project.design_story || undefined,
      }));

      setProjects(formattedProjects);

      // If no projects exist, add default ones
      if (formattedProjects.length === 0) {
        for (const defaultProject of defaultProjects) {
          await supabase
            .from('projects')
            .insert({
              title: defaultProject.title,
              thumbnail: defaultProject.thumbnail,
              images: defaultProject.images,
              tools: defaultProject.tools,
              description: defaultProject.description,
              concept: defaultProject.concept,
              design_story: defaultProject.designStory,
            });
        }
        // Refetch after adding defaults
        fetchProjects();
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();

    // Subscribe to realtime changes
    const subscription = supabase
      .channel('projects_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'projects' },
        () => {
          fetchProjects();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProjects]);

  const addProject = useCallback(async (project: Omit<Project, 'id'>) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          title: project.title,
          thumbnail: project.thumbnail,
          images: project.images,
          tools: project.tools,
          description: project.description,
          concept: project.concept,
          design_story: project.designStory,
        })
        .select()
        .single();

      if (error) throw error;

      const newProject: Project = {
        id: data.id,
        title: data.title,
        thumbnail: data.thumbnail,
        images: data.images,
        tools: data.tools,
        description: data.description,
        concept: data.concept,
        designStory: data.design_story || undefined,
      };

      return newProject;
    } catch (error) {
      console.error('Error adding project:', error);
      throw error;
    }
  }, []);

  const updateProject = useCallback(async (id: string, updates: Partial<Project>) => {
    try {
      const { error } = await supabase
        .from('projects')
        .update({
          title: updates.title,
          thumbnail: updates.thumbnail,
          images: updates.images,
          tools: updates.tools,
          description: updates.description,
          concept: updates.concept,
          design_story: updates.designStory,
        })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  }, []);

  const deleteProject = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting project:', error);
      throw error;
    }
  }, []);

  const getProject = useCallback((id: string) => {
    return projects.find(project => project.id === id);
  }, [projects]);

  return {
    projects,
    addProject,
    updateProject,
    deleteProject,
    getProject,
    loading,
  };
};