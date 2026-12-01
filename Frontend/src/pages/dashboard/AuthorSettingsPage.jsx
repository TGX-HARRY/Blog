import React, { useEffect, useState } from 'react';
import AvatarSelectionModal from '../../components/profile/AvatarSelectionModal';
import UserAvatar from '../../components/common/UserAvatar';
import { uploadService } from '../../services/uploadService';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  User,
  Mail,
  Camera,
  Save,
  Twitter,
  Github,
  Linkedin,
  Globe,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuthorSettingsPage() {
  useDocumentTitle('Author Profile Settings — InkSpace');
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [twitter, setTwitter] = useState(user?.socialLinks?.twitter || '');
  const [github, setGithub] = useState(user?.socialLinks?.github || '');
  const [linkedin, setLinkedin] = useState(user?.socialLinks?.linkedin || '');
  const [website, setWebsite] = useState(user?.socialLinks?.website || '');
  const [saving, setSaving] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setAvatarUrl(user.avatarUrl || '');
      setTwitter(user.socialLinks?.twitter || '');
      setGithub(user.socialLinks?.github || '');
      setLinkedin(user.socialLinks?.linkedin || '');
      setWebsite(user.socialLinks?.website || '');
    }
  }, [user]);

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaving(true);
    try {
      const { url } = await uploadService.uploadImage(file);
      setAvatarUrl(url);
      toast.success('Avatar uploaded. Save your profile to apply it.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Avatar upload failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        bio: bio.trim(),
        avatarUrl,
        socialLinks: {
          twitter: twitter.trim(),
          github: github.trim(),
          linkedin: linkedin.trim(),
          website: website.trim(),
        },
      });
    } catch {
      // error toast handled in updateProfile
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="pb-4 border-b border-ink-200/80 dark:border-ink-800">
        <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
          Author Profile Settings
        </h1>
        <p className="text-xs text-ink-500 mt-1">
          Customize your editorial byline, bio, and social presence across InkSpace.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-ink-900 rounded-3xl p-6 sm:p-8 border border-ink-200/80 dark:border-ink-800 shadow-xs">
        {/* Avatar Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-ink-100 dark:border-ink-800">
          <div className="relative group">
            <UserAvatar
              src={avatarUrl}
              alt={`${name || 'User'} avatar preview`}
              name={name}
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-brand-500/20"
            />
            <label className="absolute inset-0 bg-ink-950/40 rounded-2xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-5 h-5" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarFile}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-2 flex-1 text-center sm:text-left">
            <h3 className="text-sm font-bold text-ink-900 dark:text-white">Profile Photo</h3>
            <p className="text-xs text-ink-400">Click the image to upload a local file or choose from a preset collection.</p>
            <button
              type="button"
              onClick={() => setShowAvatarModal(true)}
              className="px-3 py-1.5 text-xs bg-brand-600 text-white rounded-xl hover:bg-brand-500"
            >
              Choose from collection
            </button>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">Account Email (Read-only)</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={user?.email || ''}
                disabled
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-100/60 dark:bg-ink-800/40 text-ink-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Biography */}
        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">
            Author Biography (Rendered on your article footers and public profile)
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="Share your engineering focus, current research, or philosophical viewpoint..."
            className="w-full text-xs p-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed resize-y"
          />
        </div>

        {/* Social Links */}
        <div className="pt-2 border-t border-ink-100 dark:border-ink-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400 font-mono">Social & External Links</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-ink-700 dark:text-ink-300 mb-1">Twitter / X Profile</label>
              <div className="relative">
                <Twitter className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="https://twitter.com/username"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-ink-700 dark:text-ink-300 mb-1">GitHub Profile</label>
              <div className="relative">
                <Github className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-ink-700 dark:text-ink-300 mb-1">LinkedIn Profile</label>
              <div className="relative">
                <Linkedin className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-ink-700 dark:text-ink-300 mb-1">Personal Website / Blog</label>
              <div className="relative">
                <Globe className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yoursite.com"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-md transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Avatar Selection Modal */}
      <AvatarSelectionModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        currentAvatar={avatarUrl}
        onSelect={(url) => setAvatarUrl(url)}
      />
    </div>
  );
}
