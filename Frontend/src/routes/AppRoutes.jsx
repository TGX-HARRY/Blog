import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

// Public Pages
import HomePage from '../pages/public/HomePage';
import ExplorePage from '../pages/public/ExplorePage';
import CategoryPage from '../pages/public/CategoryPage';
import TagPage from '../pages/public/TagPage';
import PostDetailPage from '../pages/public/PostDetailPage';
import AuthorProfilePage from '../pages/public/AuthorProfilePage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import VerifyEmailPage from '../pages/auth/VerifyEmailPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Dashboard Pages
import DashboardOverview from '../pages/dashboard/DashboardOverview';
import MyPostsPage from '../pages/dashboard/MyPostsPage';
import PostEditorPage from '../pages/dashboard/PostEditorPage';
import CommentManagerPage from '../pages/dashboard/CommentManagerPage';
import AuthorSettingsPage from '../pages/dashboard/AuthorSettingsPage';

// Admin Pages
import AdminOverview from '../pages/admin/AdminOverview';
import AdminPostsPage from '../pages/admin/AdminPostsPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminCommentsPage from '../pages/admin/AdminCommentsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

// 404
import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/category/:category" element={<CategoryPage />} />
        <Route path="/tag/:tag" element={<TagPage />} />
        <Route path="/post/:slug" element={<PostDetailPage />} />
        <Route path="/author/:id" element={<AuthorProfilePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Author Dashboard Routes (Protected: Author or Admin) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredRole="author">
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="posts" element={<MyPostsPage />} />
        <Route path="posts/new" element={<PostEditorPage />} />
        <Route path="posts/:id/edit" element={<PostEditorPage />} />
        <Route path="comments" element={<CommentManagerPage />} />
        <Route path="settings" element={<AuthorSettingsPage />} />
      </Route>

      {/* Admin Panel Routes (Protected: Admin Only) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="posts" element={<AdminPostsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="comments" element={<AdminCommentsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
