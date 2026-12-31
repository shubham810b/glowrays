import React from 'react';
import { X, Smartphone, Download, Share2, Terminal } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  canPromptInstall: boolean;
  onTriggerInstall: () => Promise<void>;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  canPromptInstall,
  onTriggerInstall
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[32px] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#153D2A] text-white">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase text-[#111312]">
                Glowrays Mobile App
              </h2>
              <p className="text-xs text-[#6E7370]">Install PWA or build Android APK</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F5F4] text-[#111312]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {canPromptInstall && (
            <button
              type="button"
              onClick={async () => {
                await onTriggerInstall();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#153D2A] py-3.5 text-xs font-extrabold text-white shadow-md transition hover:bg-[#0D2B1D]"
            >
              <Download className="h-4 w-4" />
              <span>Install Glowrays App Now</span>
            </button>
          )}

          <div className="rounded-2xl bg-[#F4F5F4] p-4 text-xs text-[#111312]">
            <p className="flex items-center gap-1.5 font-extrabold">
              <Share2 className="h-3.5 w-3.5 text-[#153D2A]" />
              <span>Install on Phone (Zero Play Store Required)</span>
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-[#555A57]">
              <li>
                <strong>Android Chrome:</strong> Open site → Tap ⋮ menu →{' '}
                <em>Install app / Add to Home screen</em>.
              </li>
              <li>
                <strong>iPhone Safari:</strong> Open site → Tap Share icon →{' '}
                <em>Add to Home Screen</em>.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-4 text-xs text-[#111312]">
            <p className="flex items-center gap-1.5 font-extrabold">
              <Terminal className="h-3.5 w-3.5 text-[#A93C11]" />
              <span>Android Studio APK Wrapper Ready</span>
            </p>
            <p className="mt-1 text-[11px] text-[#555A57]">
              This project also includes Capacitor config (`capacitor.config.ts`) so you can wrap and export a native Android APK anytime in Android Studio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
