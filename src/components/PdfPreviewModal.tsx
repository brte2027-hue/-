import { useEffect, useState } from 'react';
import { PdfReadyResult, savePdfBlob } from '../utils/pdfExport';
import { gn } from '../utils/pedhinamuEngine';

interface PdfPreviewModalProps {
  result: PdfReadyResult | null;
  onClose: () => void;
}

export function PdfPreviewModal({ result, onClose }: PdfPreviewModalProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    setShowPreview(false);
    setDownloading(false);

    if (!result) {
      setPreviewUrls([]);
      return;
    }

    const urls = result.jpgPages.map((jpg) =>
      URL.createObjectURL(new Blob([jpg.slice()], { type: 'image/jpeg' }))
    );
    setPreviewUrls(urls);

    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [result]);

  useEffect(() => {
    if (!result) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [result, onClose]);

  if (!result) return null;

  const kb = Math.round(result.blob.size / 1024);
  const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await savePdfBlob(result.blob, result.title);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-ready-title"
      className="no-print fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-y-auto p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-[560px] rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-xl">
        <h3 id="pdf-ready-title" className="text-[18px] leading-[26px] font-bold text-light-on-surface">
          PDF તૈયાર છે
        </h3>

        <p className="text-[13px] leading-[19px] text-light-on-surface-variant break-words">
          {result.title} • {gn(result.pageCount)} પાનાં • A4 • 300 DPI • {sizeLabel}
        </p>

        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-primary text-[15px] font-bold transition-colors hover:bg-light-surface-container-low"
        >
          {showPreview ? '🙈 Preview બંધ કરો' : '👁 PDF Preview'}
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-bold shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60"
        >
          {downloading ? 'ડાઉનલોડ થઈ રહી છે…' : '⬇ PDF Download'}
        </button>

        {showPreview && previewUrls.length > 0 && (
          <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto rounded-[14px] bg-light-surface-container-low p-2.5 border border-light-outline-variant">
            {previewUrls.map((url, idx) => (
              <img
                key={url}
                src={url}
                alt={`પાનું ${gn(idx + 1)}`}
                className="w-full h-auto border border-light-outline-variant rounded-[8px] bg-white"
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[15px] font-semibold transition-colors hover:bg-light-surface-container-highest"
        >
          ✕ બંધ કરો
        </button>
      </div>
    </div>
  );
}
