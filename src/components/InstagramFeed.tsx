"use client";

import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Heart, MessageCircle, ExternalLink, Instagram, Plus, Edit, Trash2, Send, X } from "lucide-react";
import { useAdmin } from "@/contexts/AdminContext";
import { useInstagramManager, Comment } from "@/hooks/useInstagramManager";
import InstagramPostForm from "./InstagramPostForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface InstagramFeedProps {
  title?: string;
  subtitle?: string;
  instagramUrl?: string;
}

export default function InstagramFeed({
  title = "Project Highlights",
  subtitle = "Selected works from my data analysis portfolio",
  instagramUrl = "https://www.instagram.com/liosiva_1006?igsh=MTRmNXI1bjU2anB4ZQ==",
}: InstagramFeedProps) {
  // Safely use the admin context with error handling
  let isAdmin = false;
  try {
    const adminContext = useAdmin();
    isAdmin = adminContext.isAdmin;
  } catch (error) {
    // If AdminProvider is not available, default to non-admin mode
    isAdmin = false;
  }
  const { posts, addPost, updatePost, deletePost, toggleLike, addComment, deleteComment, updateComment } = useInstagramManager();
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add');
  const [newComment, setNewComment] = useState('');
  const [visitorName, setVisitorName] = useState('');
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState('');

  // Generate a simple user ID for likes (in real app, use proper auth)
  const getUserId = () => {
    let userId = localStorage.getItem('visitorId');
    if (!userId) {
      userId = 'visitor_' + Date.now();
      localStorage.setItem('visitorId', userId);
    }
    return userId;
  };

  const openAddForm = () => {
    setEditingPost(null);
    setFormMode('add');
    setIsFormOpen(true);
  };

  const openEditForm = (post: any) => {
    setEditingPost(post);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleSavePost = (postData: any) => {
    if (formMode === 'edit' && editingPost) {
      updatePost(editingPost.id, postData);
    } else {
      addPost(postData);
    }
    setIsFormOpen(false);
    setEditingPost(null);
  };

  const handleDeletePost = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this post?')) {
      deletePost(postId);
    }
  };

  const handleLike = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const userId = getUserId();
    toggleLike(postId, userId);
  };

  const handleAddComment = (postId: string) => {
    if (newComment.trim() && visitorName.trim()) {
      addComment(postId, visitorName.trim(), newComment.trim());
      setNewComment('');
      // Save visitor name for future comments
      localStorage.setItem('visitorName', visitorName.trim());
    }
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    if (confirm('Are you sure you want to delete this comment?')) {
      deleteComment(postId, commentId);
    }
  };

  const handleEditComment = (postId: string, commentId: string, currentText: string) => {
    setEditingComment(commentId);
    setEditCommentText(currentText);
  };

  const handleSaveEditComment = (postId: string, commentId: string) => {
    if (editCommentText.trim()) {
      updateComment(postId, commentId, editCommentText.trim());
      setEditingComment(null);
      setEditCommentText('');
    }
  };

  const handleCancelEditComment = () => {
    setEditingComment(null);
    setEditCommentText('');
  };

  // Load saved visitor name
  React.useEffect(() => {
    const savedName = localStorage.getItem('visitorName');
    if (savedName) {
      setVisitorName(savedName);
    }
  }, []);

  return (
    <section className="py-16 px-4 md:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            {/* Only show add button for admins */}
            {isAdmin && (
              <Button
                onClick={openAddForm}
                size="sm"
                className="bg-pink-500 hover:bg-pink-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Post
              </Button>
            )}
          </div>
          <p className="text-gray-600 dark:text-gray-400">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {posts.map((post) => {
            const userId = getUserId();
            const isLiked = post.likedBy?.includes(userId) || false;
            
            return (
              <Card
                key={post.id}
                className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-300 group"
              >
                <div className="relative">
                  <div
                    className="aspect-square w-full bg-cover bg-center cursor-pointer"
                    style={{ backgroundImage: `url(${post.imageUrl})` }}
                    onClick={() => setSelectedPost(post)}
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-opacity duration-300 flex items-center justify-center opacity-0 hover:opacity-100">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:text-white hover:bg-white/20"
                        onClick={() => setSelectedPost(post)}
                      >
                        <ExternalLink className="h-6 w-6" />
                      </Button>
                      {/* Only show edit and delete buttons for admins */}
                      {isAdmin && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-white hover:text-white hover:bg-blue-500/80"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditForm(post);
                            }}
                          >
                            <Edit className="h-5 w-5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-white hover:text-white hover:bg-red-500/80"
                            onClick={(e) => handleDeletePost(post.id, e)}
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <p className="text-sm overflow-hidden text-ellipsis mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{post.caption}</p>
                  <div className="flex items-center justify-between text-gray-500 text-sm">
                    <div className="flex items-center space-x-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`flex items-center p-0 h-auto hover:bg-transparent ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                        onClick={(e) => handleLike(post.id, e)}
                      >
                        <Heart className={`h-4 w-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{post.likes}</span>
                      </Button>
                      <div className="flex items-center">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        <span>{post.comments?.length || 0}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs p-0 h-auto hover:bg-transparent hover:text-pink-500"
                      onClick={() => setSelectedPost(post)}
                    >
                      View Project
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Button
            className="bg-gradient-to-r from-pink-500 to-teal-400 hover:from-pink-600 hover:to-teal-500 text-white"
            onClick={() => window.open(instagramUrl, "_blank")}
          >
            <Instagram className="mr-2 h-5 w-5" />
            Follow me on Instagram
          </Button>
        </div>
      </div>

      {/* Post Detail Dialog with Comments */}
      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        {selectedPost && (
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl">Project Details</DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                From my data analysis portfolio
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="aspect-square w-full bg-cover bg-center rounded-md overflow-hidden">
                <img
                  src={selectedPost.imageUrl}
                  alt="Project"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-4">
                <p className="text-base">{selectedPost.caption}</p>
                
                {/* Like and Comment Stats */}
                <div className="flex items-center space-x-4 text-gray-500 border-b pb-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`flex items-center p-0 h-auto hover:bg-transparent ${selectedPost.likedBy?.includes(getUserId()) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                    onClick={(e) => handleLike(selectedPost.id, e)}
                  >
                    <Heart className={`h-5 w-5 mr-2 ${selectedPost.likedBy?.includes(getUserId()) ? 'fill-current' : ''}`} />
                    <span>{selectedPost.likes} likes</span>
                  </Button>
                  <div className="flex items-center">
                    <MessageCircle className="h-5 w-5 mr-2" />
                    <span>{selectedPost.comments?.length || 0} comments</span>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedPost.comments?.map((comment: Comment) => (
                    <div key={comment.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-sm">{comment.author}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-500">
                            {new Date(comment.timestamp).toLocaleDateString()}
                          </span>
                          {/* Only show edit/delete for admins */}
                          {isAdmin && (
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-gray-400 hover:text-blue-500"
                                onClick={() => handleEditComment(selectedPost.id, comment.id, comment.text)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
                                onClick={() => handleDeleteComment(selectedPost.id, comment.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                      {editingComment === comment.id ? (
                        <div className="space-y-2">
                          <Textarea
                            value={editCommentText}
                            onChange={(e) => setEditCommentText(e.target.value)}
                            className="text-sm min-h-[60px]"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveEditComment(selectedPost.id, comment.id)}
                              className="h-7 px-3 text-xs"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleCancelEditComment}
                              className="h-7 px-3 text-xs"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-700">{comment.text}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Comment Form */}
                <div className="space-y-3 border-t pt-4">
                  <Input
                    placeholder="Your name"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="text-sm"
                  />
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="text-sm min-h-[80px] flex-1"
                    />
                    <Button
                      onClick={() => handleAddComment(selectedPost.id)}
                      disabled={!newComment.trim() || !visitorName.trim()}
                      className="self-end"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {selectedPost.projectUrl && (
                  <Button
                    className="w-full bg-gradient-to-r from-pink-500 to-teal-400 hover:from-pink-600 hover:to-teal-500 text-white"
                    onClick={() =>
                      (window.location.href = selectedPost.projectUrl || "#")
                    }
                  >
                    View Full Project
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>

      {/* Instagram Post Form - Only render for admins */}
      {isAdmin && (
        <InstagramPostForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSavePost}
          post={editingPost || undefined}
          mode={formMode}
        />
      )}
    </section>
  );
}