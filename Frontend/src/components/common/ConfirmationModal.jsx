import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isDanger = false,
  onConfirm,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090C]/80 backdrop-blur-md animate-fade-in">
      <div 
        className="bg-[#11141B] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#272A35] transition-all transform scale-100"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${isDanger ? 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20' : 'bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/20'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-serif-title text-[#F5F5F7]">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-[#71717A] hover:text-[#F5F5F7] p-1.5 rounded-lg hover:bg-[#171B24] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[#272A35]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#A1A1AA] hover:text-white hover:bg-[#171B24] rounded-xl border border-[#272A35] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-xl shadow-md transition-all ${
              isDanger
                ? 'bg-[#FB7185] hover:bg-[#e15b70] shadow-rose-900/40'
                : 'bg-[#8B5CF6] hover:bg-[#7C3AED] shadow-glow-purple'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
