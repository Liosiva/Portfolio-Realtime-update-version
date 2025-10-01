"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Image as ImageIcon } from 'lucide-react';
import { InstagramPost, Comment } from '@/hooks/useInstagramManager';

interface InstagramPostFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (postData: Omit<InstagramPost, 'id' | 'likedBy'>) => void;
  post?: InstagramPost;
  mode: 'add' | 'edit';
}

export default function InstagramPostForm({
  isOpen,
  onClose,
  onSave,
  post,
  mode
}: InstagramPostFormProps) {
  const [formData, setFormData] = useState({
    imageUrl: '',
    caption: '',
    likes: 0,
    comments: [] as Comment[],
    projectUrl: ''
  });

  const imageFileRef = useRef<HTMLInputElement>(null);

  // Convert file to base64 data URL
  const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataURL = await fileToDataURL(file);
        setFormData(prev => ({
          ...prev,
          imageUrl: dataURL
        }));
      } catch (error) {
        console.error('Error uploading image:', error);
      }
    }
  };

  useEffect(() => {
    if (post && mode === 'edit') {
      setFormData({
        imageUrl: post.imageUrl,
        caption: post.caption,
        likes: post.likes,
        comments: post.comments || [],
        projectUrl: post.projectUrl || ''
      });
    } else {
      setFormData({
        imageUrl: '',
        caption: '',
        likes: 0,
        comments: [] as Comment[],
        projectUrl: ''
      });
    }
  }, [post, mode, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleChange = (field: string, value: string | number | any[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'edit' ? 'Edit Instagram Post' : 'Add New Instagram Post'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Image</label>
            <div className="space-y-2">
              <Input
                value={formData.imageUrl}
                onChange={(e) => handleChange('imageUrl', e.target.value)}
                placeholder="Enter image URL or upload from device"
                required
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => imageFileRef.current?.click()}
                  className="flex items-center gap-2"
                >
                  <ImageIcon className="w-4 h-4" />
                  Upload from Device
                </Button>
                <input
                  ref={imageFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Caption</label>
            <Textarea
              value={formData.caption}
              onChange={(e) => handleChange('caption', e.target.value)}
              placeholder="Write a caption for your post..."
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Initial Likes</label>
              <Input
                type="number"
                value={formData.likes}
                onChange={(e) => handleChange('likes', parseInt(e.target.value) || 0)}
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Comments Count</label>
              <Input
                type="number"
                value={formData.comments.length}
                disabled
                className="bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">Comments are managed by visitors</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Project URL (Optional)</label>
            <Input
              value={formData.projectUrl}
              onChange={(e) => handleChange('projectUrl', e.target.value)}
              placeholder="/projects/project-name"
            />
          </div>

          {formData.imageUrl && (
            <div>
              <label className="block text-sm font-medium mb-1">Preview</label>
              <div className="w-32 h-32 rounded-md overflow-hidden border">
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1">
              {mode === 'edit' ? 'Update Post' : 'Add Post'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}