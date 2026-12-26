import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function InstallPrompt() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <footer className="safe-bottom mx-auto mt-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 pt-5 text-xs text-[var(--ink-muted)] sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span>Works offline</span>
          <span aria-hidden="true">·</span>
          <span>Records saved on this device</span>
        </div>

        {isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>Install App</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Smartphone className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>{isIOS ? 'Add to iPhone' : 'Install on iPhone'}</span>
          </button>
        )}
      </footer>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[3px] sm:items-center"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="panel-elevation safe-bottom w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="ios-install-title"
                  className="text-lg font-bold tracking-tight text-[var(--ink)]"
                >
                  Add Numera to iPhone
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Runs full-screen from your Home Screen and works offline.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close instructions"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            <ol className="mt-5 space-y-4 text-sm text-[var(--ink-secondary)]">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--ink)] font-mono text-xs font-semibold">
                  1
                </span>
                <span>
                  Open this page in <strong className="text-[var(--ink)]">Safari</strong> on your iPhone.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--accent)]">
                  <Share className="h-4 w-4" strokeWidth={2} />
                </span>
                <span>
                  Tap the <strong className="text-[var(--ink)]">Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--accent)]">
                  <PlusSquare className="h-4 w-4" strokeWidth={2} />
                </span>
                <span>
                  Scroll down, tap <strong className="text-[var(--ink)]">Add to Home Screen</strong>, then tap <strong className="text-[var(--ink)]">Add</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full rounded-xl bg-[var(--accent)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
