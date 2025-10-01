"use client";

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: Date;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  caption: string;
  likes: number;
  comments: Comment[];
  projectUrl?: string;
  likedBy: string[];
}

const defaultPosts: Omit<InstagramPost, 'id' | 'comments' | 'likedBy'>[] = [
  {
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    caption: "Data visualization dashboard showing sales trends and customer insights for Q4 analysis.",
    likes: 124,
    projectUrl: "/projects/sales-dashboard",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
    caption: "Interactive Power BI report analyzing customer behavior patterns and market segmentation.",
    likes: 89,
    projectUrl: "/projects/customer-analysis",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80",
    caption: "Python data analysis project revealing key insights from social media engagement metrics.",
    likes: 215,
    projectUrl: "/projects/social-analytics",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&q=80",
    caption: "Machine learning model for predictive analytics in retail forecasting and inventory optimization.",
    likes: 167,
    projectUrl: "/projects/ml-forecasting",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800&q=80",
    caption: "Statistical analysis of healthcare data revealing treatment effectiveness and patient outcomes.",
    likes: 143,
    projectUrl: "/projects/healthcare-stats",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    caption: "Financial data modeling and risk assessment dashboard for investment portfolio optimization.",
    likes: 178,
    projectUrl: "/projects/financial-modeling",
  },
];

export function useInstagramManager() {
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    try {
      // Fetch posts with comments
      const { data: postsData, error: postsError } = await supabase
        .from('instagram_posts')
        .select(`
          *,
          comments (
            id,
            author,
            text,
            created_at
          )
        `)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      const formattedPosts: InstagramPost[] = postsData.map(post => ({
        id: post.id,
        imageUrl: post.image_url,
        caption: post.caption,
        likes: post.likes,
        projectUrl: post.project_url || undefined,
        likedBy: post.liked_by || [],
        comments: post.comments.map((comment: any) => ({
          id: comment.id,
          author: comment.author,
          text: comment.text,
          timestamp: new Date(comment.created_at),
        })),
      }));

      setPosts(formattedPosts);

      // If no posts exist, add default ones
      if (formattedPosts.length === 0) {
        for (const defaultPost of defaultPosts) {
          await supabase
            .from('instagram_posts')
            .insert({
              image_url: defaultPost.imageUrl,
              caption: defaultPost.caption,
              likes: defaultPost.likes,
              project_url: defaultPost.projectUrl,
              liked_by: [],
            });
        }
        // Refetch after adding defaults
        fetchPosts();
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();

    // Subscribe to realtime changes
    const postsSubscription = supabase
      .channel('instagram_posts_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'instagram_posts' },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    const commentsSubscription = supabase
      .channel('comments_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'comments' },
        () => {
          fetchPosts();
        }
      )
      .subscribe();

    return () => {
      postsSubscription.unsubscribe();
      commentsSubscription.unsubscribe();
    };
  }, [fetchPosts]);

  const addPost = useCallback(async (postData: Omit<InstagramPost, 'id' | 'likedBy'>) => {
    try {
      const { error } = await supabase
        .from('instagram_posts')
        .insert({
          image_url: postData.imageUrl,
          caption: postData.caption,
          likes: postData.likes,
          project_url: postData.projectUrl,
          liked_by: [],
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error adding post:', error);
      throw error;
    }
  }, []);

  const updatePost = useCallback(async (id: string, postData: Partial<InstagramPost>) => {
    try {
      const { error } = await supabase
        .from('instagram_posts')
        .update({
          image_url: postData.imageUrl,
          caption: postData.caption,
          likes: postData.likes,
          project_url: postData.projectUrl,
          liked_by: postData.likedBy,
        })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating post:', error);
      throw error;
    }
  }, []);

  const deletePost = useCallback(async (id: string) => {
    try {
      const { error } = await supabase
        .from('instagram_posts')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting post:', error);
      throw error;
    }
  }, []);

  const toggleLike = useCallback(async (postId: string, userId: string) => {
    try {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      const isLiked = post.likedBy.includes(userId);
      const newLikedBy = isLiked 
        ? post.likedBy.filter(id => id !== userId)
        : [...post.likedBy, userId];

      const { error } = await supabase
        .from('instagram_posts')
        .update({
          liked_by: newLikedBy,
          likes: newLikedBy.length
        })
        .eq('id', postId);

      if (error) throw error;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  }, [posts]);

  const addComment = useCallback(async (postId: string, author: string, text: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          author,
          text,
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }, []);

  const deleteComment = useCallback(async (postId: string, commentId: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  }, []);

  const updateComment = useCallback(async (postId: string, commentId: string, newText: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ text: newText })
        .eq('id', commentId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  }, []);

  return {
    posts,
    addPost,
    updatePost,
    deletePost,
    toggleLike,
    addComment,
    deleteComment,
    updateComment,
    loading,
  };
}