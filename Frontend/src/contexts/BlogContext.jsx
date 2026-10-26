import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storageService';
import { postService } from '../services/postService';
import { userService } from '../services/userService';
import { commentService } from '../services/commentService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const BlogContext = createContext(null);

export function BlogProvider({ children }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    storageService.init();
    setPosts(postService.getAllPosts());

    // Fetch users from backend API
    try {
      const apiUsers = await userService.getAllUsers();
      setUsers(apiUsers);
    } catch (err) {
      console.warn('Failed to fetch users from API, falling back to local storage:', err.message);
      setUsers(storageService.get(storageService.KEYS.USERS) || []);
    }

    setComments(commentService.getAllComments());
    setSiteSettings(storageService.get(storageService.KEYS.SITE_SETTINGS) || {});
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const getAuthor = useCallback(
    (authorId) => {
      return users.find((u) => u.id === authorId) || {
        id: authorId,
        name: 'Unknown Author',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        bio: 'Contributor to InkSpace',
      };
    },
    [users]
  );

  const createPost = async (postData) => {
    if (!user) throw new Error('You must be logged in to create a post');
    const newPost = postService.createPost({
      ...postData,
      authorId: user.id,
    });
    refreshData();
    toast.success(
      newPost.status === 'published' ? 'Article published successfully!' : 'Article draft saved.'
    );
    return newPost;
  };

  const updatePost = async (id, postData) => {
    const updated = postService.updatePost(id, postData);
    refreshData();
    toast.success('Post updated successfully');
    return updated;
  };

  const deletePost = async (id) => {
    postService.deletePost(id);
    refreshData();
    toast.success('Article deleted successfully');
    return true;
  };

  const toggleLike = (postId) => {
    if (!user) {
      toast.error('Please sign in or select a demo role to like articles');
      return;
    }
    const result = postService.toggleLike(postId, user.id);
    if (result) {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          const likes = p.likes || [];
          return {
            ...p,
            likes: result.liked ? [...likes, user.id] : likes.filter((id) => id !== user.id),
          };
        })
      );
      toast(result.liked ? 'Added to liked articles ❤️' : 'Removed like', {
        icon: result.liked ? '❤️' : '🤍',
      });
    }
  };

  const toggleBookmark = (postId) => {
    if (!user) {
      toast.error('Please sign in or select a demo role to bookmark articles');
      return;
    }
    const result = postService.toggleBookmark(postId, user.id);
    if (result) {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          const bookmarks = p.bookmarks || [];
          return {
            ...p,
            bookmarks: result.bookmarked ? [...bookmarks, user.id] : bookmarks.filter((id) => id !== user.id),
          };
        })
      );
      toast(result.bookmarked ? 'Saved to bookmarks 🔖' : 'Removed from bookmarks', {
        icon: result.bookmarked ? '🔖' : '📑',
      });
    }
  };

  const incrementViews = (postId) => {
    postService.incrementViewCount(postId);
  };

  const addComment = (postId, body, parentId = null) => {
    if (!user) {
      toast.error('Please sign in or select a demo role to post comments');
      return null;
    }
    const newComment = commentService.addComment({
      postId,
      userId: user.id,
      parentId,
      body,
    });
    refreshData();
    toast.success('Comment posted!');
    return newComment;
  };

  const updateComment = (id, newBody) => {
    if (!user) return;
    try {
      const updated = commentService.updateComment(id, newBody, user.id);
      refreshData();
      toast.success('Comment updated');
      return updated;
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteComment = (id) => {
    if (!user) return;
    try {
      commentService.deleteComment(id, user.id, user.role);
      refreshData();
      toast.success('Comment removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const setCommentStatus = (id, status) => {
    try {
      const updated = commentService.setCommentStatus(id, status);
      refreshData();
      toast.success(`Comment status updated to ${status}`);
      return updated;
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateUserRole = async (targetUserId, newRole) => {
    if (!user) return;
    try {
      const updated = await userService.updateUserRole(targetUserId, newRole, user.id);
      await refreshData();
      toast.success(`Updated role for ${updated.name} to ${newRole}`);
      return updated;
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      toast.error(message);
      throw err;
    }
  };

  const updateUserStatus = async (targetUserId, newStatus) => {
    if (!user) return;
    try {
      const updated = await userService.updateUserStatus(targetUserId, newStatus, user.id);
      await refreshData();
      toast.success(`User status changed to ${newStatus}`);
      return updated;
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      toast.error(message);
      throw err;
    }
  };

  const updateSiteSettings = (newSettings) => {
    const updated = { ...siteSettings, ...newSettings };
    storageService.set(storageService.KEYS.SITE_SETTINGS, updated);
    setSiteSettings(updated);
    toast.success('Site settings saved');
  };

  const resetAllData = () => {
    storageService.resetAll();
  };

  // Derived properties
  const publishedPosts = posts.filter((p) => p.status === 'published');
  const featuredPosts = publishedPosts.filter((p) => p.featured);

  const categories = Array.from(
    new Set(publishedPosts.flatMap((p) => p.categories || []))
  );

  const tags = Array.from(
    new Set(publishedPosts.flatMap((p) => p.tags || []))
  );

  const value = {
    posts,
    publishedPosts,
    featuredPosts: featuredPosts.length ? featuredPosts : publishedPosts.slice(0, 2),
    users,
    comments,
    categories,
    tags,
    siteSettings,
    loading,
    refreshData,
    getAuthor,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    toggleBookmark,
    incrementViews,
    addComment,
    updateComment,
    deleteComment,
    setCommentStatus,
    updateUserRole,
    updateUserStatus,
    updateSiteSettings,
    resetAllData,
  };

  return <BlogContext.Provider value={value}>{children}</BlogContext.Provider>;
}

export function useBlog() {
  const context = useContext(BlogContext);
  if (!context) {
    throw new Error('useBlog must be used within a BlogProvider');
  }
  return context;
}
