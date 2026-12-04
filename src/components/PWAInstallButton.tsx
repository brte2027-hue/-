import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-full bg-light-primary text-light-on-primary font-semibold shadow-sm transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-1.5 text-[12px] min-h-[36px]' : 'px-3.5 py-2 text-[13px] min-h-[40px]'
        }`}
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          install_mobile
        </span>
        <span>એપ ઇન્સ્ટોલ કરો</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-semibold transition-colors duration-150 hover:bg-light-surface-container-high whitespace-nowrap shrink-0 ${
            compact ? 'px-3 py-1.5 text-[12px] min-h-[36px]' : 'px-3.5 py-2 text-[13px] min-h-[40px]'
          }`}
        >
          <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
            add_to_home_screen
          </span>
          <span>એપ ઉમેરો</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-t-[24px] sm:rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-light-outline-variant rounded-full mx-auto sm:hidden" />
              <div className="flex items-start justify-between gap-2">
                <h3 id="ios-install-title" className="text-[18px] font-bold text-light-on-surface">
                  iPhone / iPad માં એપ ઉમેરો
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="બંધ કરો"
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-full bg-light-surface-container text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <ol className="text-[13px] leading-[22px] text-light-on-surface-variant flex flex-col gap-1.5 list-decimal pl-4">
                <li>
                  Safari બ્રાઉઝરમાં નીચે આવેલા <strong>Share</strong> બટન પર ટેપ કરો.
                </li>
                <li>
                  નીચે સ્ક્રોલ કરીને <strong>Add to Home Screen</strong> પસંદ કરો.
                </li>
                <li>
                  ઉપર જમણી બાજુ <strong>Add</strong> પર ટેપ કરો.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-1 w-full min-h-[42px] rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold"
              >
                સમજાઈ ગયું
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
