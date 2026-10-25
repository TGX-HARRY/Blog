import React, { useState, useEffect } from 'react';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import {
  Sliders,
  Save,
  RotateCcw,
  Download,
  CheckCircle2,
  AlertTriangle,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  useDocumentTitle('Platform Configuration — Platform Administration');
  const { siteSettings, updateSiteSettings, resetAllData, posts, users, comments } = useBlog();

  const [siteName, setSiteName] = useState(siteSettings.siteName || 'InkSpace');
  const [siteTagline, setSiteTagline] = useState(siteSettings.siteTagline || 'Modern Editorial & Developer Publication');
  const [siteDescription, setSiteDescription] = useState(siteSettings.siteDescription || '');
  const [postsPerPage, setPostsPerPage] = useState(siteSettings.postsPerPage || 6);
  const [allowRegistrations, setAllowRegistrations] = useState(
    siteSettings.allowRegistrations !== undefined ? siteSettings.allowRegistrations : true
  );
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    if (siteSettings) {
      setSiteName(siteSettings.siteName || 'InkSpace');
      setSiteTagline(siteSettings.siteTagline || 'Modern Editorial & Developer Publication');
      setSiteDescription(siteSettings.siteDescription || '');
      setPostsPerPage(siteSettings.postsPerPage || 6);
      setAllowRegistrations(siteSettings.allowRegistrations !== undefined ? siteSettings.allowRegistrations : true);
    }
  }, [siteSettings]);

  const handleSave = (e) => {
    e.preventDefault();
    updateSiteSettings({
      siteName: siteName.trim(),
      siteTagline: siteTagline.trim(),
      siteDescription: siteDescription.trim(),
      postsPerPage: Number(postsPerPage),
      allowRegistrations,
    });
  };

  const handleExportData = () => {
    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      siteSettings,
      users,
      posts,
      comments,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inkspace_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Platform backup exported as JSON!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-ink-200/80 dark:border-ink-800">
        <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
          Platform Configuration
        </h1>
        <p className="text-xs text-ink-500 mt-1">
          Configure branding, metadata preferences, pagination defaults, and data backups.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 bg-white dark:bg-ink-900 rounded-3xl p-6 sm:p-8 border border-ink-200/80 dark:border-ink-800 shadow-xs">
        {/* Branding Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 font-mono">
            Identity & Meta Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">
                Publication Brand Name
              </label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">
                Brand Tagline
              </label>
              <input
                type="text"
                value={siteTagline}
                onChange={(e) => setSiteTagline(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">
              Default Site Meta Description
            </label>
            <textarea
              value={siteDescription}
              onChange={(e) => setSiteDescription(e.target.value)}
              rows={2}
              className="w-full text-xs p-3 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 leading-relaxed"
            />
          </div>
        </div>

        {/* Discovery & Pagination */}
        <div className="pt-4 border-t border-ink-100 dark:border-ink-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 font-mono">
            Pagination & Member Permissions
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300 mb-1.5">
                Explore Page Items Per Page
              </label>
              <select
                value={postsPerPage}
                onChange={(e) => setPostsPerPage(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
              >
                <option value={3}>3 stories</option>
                <option value={6}>6 stories (recommended)</option>
                <option value={9}>9 stories</option>
                <option value={12}>12 stories</option>
              </select>
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2.5 text-xs font-semibold text-ink-700 dark:text-ink-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowRegistrations}
                  onChange={(e) => setAllowRegistrations(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded border-ink-300 focus:ring-purple-500"
                />
                <span>Allow Public Registrations</span>
              </label>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="pt-4 flex items-center justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>

      {/* Danger Zone & Data Export */}
      <div className="bg-white dark:bg-ink-900 rounded-3xl p-6 sm:p-8 border border-ink-200/80 dark:border-ink-800 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400 font-mono">
          Data Maintenance & Disaster Recovery
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-ink-50 dark:bg-ink-800/60 border border-ink-100 dark:border-ink-700">
          <div>
            <h4 className="text-xs font-bold text-ink-900 dark:text-white">
              Export Client Database (JSON)
            </h4>
            <p className="text-[11px] text-ink-500">
              Download a complete snapshot of all posts, users, comments, and settings.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 hover:bg-ink-100 text-ink-800 dark:text-ink-200 font-semibold text-xs shadow-xs transition-colors shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-purple-600" />
            <span>Export Snapshot</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60">
          <div>
            <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300">
              Factory Seed Reset
            </h4>
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              Restores all articles, comments, and users back to initial seed data.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow-sm transition-all shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Factory Reset</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={resetModalOpen}
        title="Reset All Platform Data"
        message="This will overwrite all modified articles, newly created comments, and user profiles with the original demo seed data. This action cannot be undone."
        confirmText="Confirm Factory Reset"
        isDanger={true}
        onConfirm={resetAllData}
        onClose={() => setResetModalOpen(false)}
      />
    </div>
  );
}
