import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isStandalonePwaMatch(
  matchesStandalone: boolean,
  matchesFullscreen: boolean,
  iosStandalone: boolean,
): boolean {
  return matchesStandalone || matchesFullscreen || iosStandalone;
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return isStandalonePwaMatch(
    window.matchMedia('(display-mode: standalone)').matches,
    window.matchMedia('(display-mode: fullscreen)').matches,
    (navigator as Navigator & { standalone?: boolean }).standalone === true,
  );
}

export function PwaInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isStandalonePwa()) return;
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (!promptEvent || dismissed) return null;

  const install = async () => {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') setPromptEvent(null);
  };

  return (
    <div
      className="fixed left-3 right-3 z-50 flex items-center gap-3 rounded-xl px-3 py-2.5"
      style={{
        bottom: 'calc(12px + env(safe-area-inset-bottom))',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <Download size={18} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
          Install OpenJarvis
        </div>
        <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          Add it to your Android home screen
        </div>
      </div>
      <button
        type="button"
        onClick={() => void install()}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
        style={{ background: 'var(--color-accent)', color: '#fff' }}
      >
        Install
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="p-1 cursor-pointer"
        style={{ color: 'var(--color-text-tertiary)' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
