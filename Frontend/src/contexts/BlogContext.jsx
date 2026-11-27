// contexts/BlogContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storageService';
import { postService } from '../services/postService';
import { userService } from '../services/userService';
import { commentService } from '../services/commentService';
import { adminService } from '../services/adminService';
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

  // Load only data the current session is authorized to access.
  const refreshData = useCallback(async () => {
    storageService.init();
    if (user?.role !== 'admin') setUsers([]);
    if (user?.role !== 'author' && user?.role !== 'admin') setComments([]);
    try {
      let fetchedPosts;
      if (user?.role === 'admin' || user?.role === 'author') {
        const firstPage = await postService.getAllPosts({ page: 1 });
        fetchedPosts = firstPage.posts;
        for (let page = 2; page <= firstPage.totalPages; page += 1) {
          const nextPage = await postService.getAllPosts({ page });
          fetchedPosts = fetchedPosts.concat(nextPage.posts);
        }
      } else {
        fetchedPosts = await postService.getPublishedPosts();
      }
      setPosts(fetchedPosts);

      if (user?.role === 'admin') {
        const [firstUsers, firstComments, settings] = await Promise.all([
          userService.getAllUsers({ page: 1 }),
          commentService.getAllComments({ page: 1 }),
          adminService.getSettings(),
        ]);
        const allUsers = firstUsers.users;
        for (let page = 2; page <= firstUsers.totalPages; page += 1) {
          const nextPage = await userService.getAllUsers({ page });
          allUsers.push(...nextPage.users);
        }
        const allComments = firstComments;
        for (let page = 2; page <= firstComments.totalPages; page += 1) {
          const nextPage = await commentService.getAllComments({ page });
          allComments.comments.push(...nextPage.comments);
        }
        setUsers(allUsers);
        setComments(allComments.comments);
        setSiteSettings(settings);
      } else {
        const authorIds = [...new Set(fetchedPosts.map((post) => post.authorId).filter(Boolean))];
        const profiles = await Promise.allSettled(
          authorIds.map((authorId) => userService.getUserById(authorId))
        );
        setUsers(
          profiles.flatMap((result) => {
            if (result.status === 'fulfilled') return [result.value];
            console.error('Unable to load a public author profile.', result.reason);
            return [];
          })
        );

        if (user?.role === 'author') {
          const ownPostIds = fetchedPosts
            .filter((post) => post.authorId === user.id)
            .map((post) => post.id);
          const postComments = await Promise.all(
            ownPostIds.map((postId) => commentService.getAllCommentsByPost(postId, true))
          );
          setComments(postComments.flat());
        }
        setSiteSettings(storageService.get(storageService.KEYS.SITE_SETTINGS) || {});
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData().catch((error) => {
      console.error('Unable to load blog data from the API.', error);
      toast.error(error.response?.data?.message || 'Unable to load blog data.');
    });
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
    const newPost = await postService.createPost(postData);
    await refreshData();
    toast.success(
      newPost.status === 'published'
        ? 'Article published successfully!'
        : newPost.status === 'pending approval'
          ? 'Article submitted for administrator approval.'
          : 'Article draft saved.'
    );
    return newPost;
  };

  const updatePost = async (id, postData) => {
    const updated = await postService.updatePost(id, postData);
    await refreshData();
    toast.success('Post updated successfully');
    return updated;
  };

  const setPostFeatured = async (id, featured) => {
    const updated = await postService.setPostFeatured(id, featured);
    await refreshData();
    return updated;
  };

  const setPostStatus = async (id, status, scheduledAt) => {
    const updated = await postService.setPostStatus(id, status, scheduledAt);
    await refreshData();
    return updated;
  };

  const deletePost = async (id) => {
    await postService.deletePost(id);
    await refreshData();
    toast.success('Article deleted successfully');
    return true;
  };

  const toggleLike = async (postId) => {
    if (!user) {
      toast.error('Please sign in to like articles');
      return;
    }
    const result = await postService.toggleLike(postId);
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

  const toggleBookmark = async (postId) => {
    if (!user) {
      toast.error('Please sign in to bookmark articles');
      return;
    }
    const result = await postService.toggleBookmark(postId);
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

  const incrementViews = useCallback((postId) => {
    postService.incrementViewCount(postId).catch((error) => {
      console.error('Unable to increment article views.', error);
    });
  }, []);

  const addComment = async (postId, body, parentId = null) => {
    if (!user) {
      toast.error('Please sign in to post comments');
      return null;
    }
    const newComment = await commentService.addComment({
      postId,
      parentId,
      body,
    });
    await refreshCommentsForPost(postId);
    toast.success('Comment posted!');
    return newComment;
  };

  const refreshCommentsForPost = useCallback(async (
    postId,
    includeHidden = user?.role === 'author' || user?.role === 'admin'
  ) => {
    const fetchedComments = await commentService.getAllCommentsByPost(postId, includeHidden);
    setComments((previous) => [
      ...previous.filter((comment) => comment.postId !== postId),
      ...fetchedComments,
    ]);
    return fetchedComments;
  }, [user]);

  const updateComment = async (id, newBody) => {
    if (!user) return;
    try {
      const currentComment = comments.find((comment) => comment.id === id);
      const updated = await commentService.updateComment(id, newBody);
      if (currentComment) {
        await refreshCommentsForPost(
          currentComment.postId,
          user.role === 'author' || user.role === 'admin'
        );
      }
      toast.success('Comment updated');
      return updated;
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteComment = async (id) => {
    if (!user) return;
    try {
      const currentComment = comments.find((comment) => comment.id === id);
      await commentService.deleteComment(id);
      if (currentComment) {
        await refreshCommentsForPost(
          currentComment.postId,
          user.role === 'author' || user.role === 'admin'
        );
      }
      toast.success('Comment removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const setCommentStatus = async (id, status) => {
    try {
      const currentComment = comments.find((comment) => comment.id === id);
      const updated = await commentService.setCommentStatus(id, status);
      if (currentComment) await refreshCommentsForPost(currentComment.postId, true);
      toast.success(`Comment status updated to ${status}`);
      return updated;
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateUserRole = async (targetUserId, newRole) => {
    if (!user) return;
    try {
      const updated = await userService.updateUserRole(targetUserId, newRole);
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
      const updated = await userService.updateUserStatus(targetUserId, newStatus);
      await refreshData();
      toast.success(`User status changed to ${newStatus}`);
      return updated;
    } catch (err) {
      const message = err.response?.data?.message || err.message;
      toast.error(message);
      throw err;
    }
  };

  const updateSiteSettings = async (newSettings) => {
    const updated = await adminService.updateSettings(newSettings);
    setSiteSettings(updated);
    toast.success('Site settings saved');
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
    refreshCommentsForPost,
    getAuthor,
    createPost,
    updatePost,
    setPostFeatured,
    setPostStatus,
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
