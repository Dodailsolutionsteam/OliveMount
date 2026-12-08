'use client';

import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaRegister() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-2xl border border-[#0D326D]/20 bg-white px-4 py-3 shadow-xl">
      <div className="text-xs">
        <p className="font-semibold text-[#0D326D]">Install Olivemount App</p>
        <p className="text-[#475569]">Fast access to admissions & portals</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          setDeferredPrompt(null);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D326D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14438E]"
      >
        <Download className="h-3.5 w-3.5" /> Install
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="rounded-lg p-1 text-[#475569] hover:bg-neutral-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
