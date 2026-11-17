import React, { useEffect, useState } from 'react';
import { X, RefreshCw, Loader2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

// -------------------------------------------------------------
// inside AvatarSelectionModal (keep the import block unchanged)
// -------------------------------------------------------------
const fetchAvatars = async () => {
  if (!apiBase) {
    toast.error('Avatar API URL not configured.');
    return;
  }

  setLoading(true);
  try {
    // RoboHash needs a seed plus optional query params.
    //  • size=300x300 gives a reasonably‑sized square avatar
    //  • set=set1 picks the “set 1” style (you can change to set2 / set3)
    const query = '?set=set1';
    const newAvatars = Array.from({ length: 6 }, () => `${apiBase}${randomSeed()}${query}`);
    setAvatars(newAvatars);
  } catch (e) {
    console.error(e);
    toast.error('Failed to load avatars.');
  } finally {
    setLoading(false);
  }
};

/**
 * AvatarSelectionModal – shows a grid of avatar images fetched from an Avatar API.
 *
 * Props:
 *   isOpen: boolean – Whether the modal is visible.
 *   onClose: () => void – Called when the user closes the modal.
 *   currentAvatar: string – Currently selected avatar URL (used for initial highlight).
 *   onSelect: (url: string) => void – Callback with the chosen avatar URL.
 */
export default function AvatarSelectionModal({
  isOpen,
  onClose,
  currentAvatar,
  onSelect,
}) {
  const [avatars, setAvatars] = useState([]);
  const [selected, setSelected] = useState(currentAvatar || '');
  const [loading, setLoading] = useState(false);

  const apiBase = import.meta.env.VITE_AVATAR_API_URL;

  // Helper: generate a random seed string
  const randomSeed = () => Math.random().toString(36).substring(2, 10);

  const fetchAvatars = async () => {
    if (!apiBase) {
      toast.error('Avatar API URL not configured.');
      return;
    }
    setLoading(true);
    try {
      // Generate 6 random avatar URLs
      const newAvatars = Array.from({ length: 6 }, () => `${apiBase}${randomSeed()}`);
      setAvatars(newAvatars);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load avatars.');
    } finally {
      setLoading(false);
    }
  };

  const handleLocalFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      // Add to the top of the avatar list so it appears in the grid
      setAvatars((prev) => [url, ...prev]);
      setSelected(url);
      onSelect(url);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchAvatars();
      setSelected(currentAvatar || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl w-11/12 max-w-lg p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-ink-500 hover:text-ink-900 dark:hover:text-white"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-xl font-semibold mb-4 text-ink-900 dark:text-white">
          Choose an Avatar
        </h2>
        <div className="flex justify-between items-center mb-3">
          <button
            onClick={fetchAvatars}
            disabled={loading}
            className="flex items-center gap-1 text-sm text-brand-600 hover:text-brand-800 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => document.getElementById('avatar-upload-input').click()}
            className="flex items-center gap-1 text-sm text-brand-600 hover:text-brand-800"
          >
            <Upload className="w-4 h-4" />
            Upload Image
          </button>
          {loading && <Loader2 className="w-5 h-5 animate-spin text-brand-600" />}
        </div>
        {/* Hidden file input for local uploads */}
        <input
          id="avatar-upload-input"
          type="file"
          accept="image/*"
          onChange={handleLocalFile}
          className="hidden"
        />
        <div className="grid grid-cols-3 gap-4">
          {avatars.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => {
                setSelected(url);
                onSelect(url);
              }}
              className={`border-2 rounded-xl overflow-hidden ${selected === url ? 'border-brand-500' : 'border-transparent'} focus:outline-none`}
            >
              <img src={url} alt="avatar" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-xl bg-ink-200 dark:bg-ink-700 text-ink-800 dark:text-ink-200 hover:bg-ink-300 dark:hover:bg-ink-600"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

