import React, { useRef, useState } from 'react';

interface DocProofSlotsProps {
  label: string;
  docs: (string | null)[];
  onChange: (nextDocs: (string | null)[]) => void;
}

function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function SingleSlot({
  index,
  src,
  onSelect,
  onRemove,
}: {
  index: number;
  src: string | null;
  onSelect: (dataUrl: string) => void;
  onRemove: () => void;
}) {
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await shrinkImage(file);
      setErrorMsg('');
      onSelect(resized);
    } catch {
      setErrorMsg('ફોટો ખુલ્યો નહીં, ફરી લો');
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <span className="font-medium text-light-on-surface">ફોટો {index + 1}:</span>
        <button
          type="button"
          onClick={() => camRef.current?.click()}
          className="px-3 py-1.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container-highest"
        >
          📷 કેમેરા
        </button>
        <button
          type="button"
          onClick={() => galRef.current?.click()}
          className="px-3 py-1.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container-highest"
        >
          ગેલેરી
        </button>
        {src && (
          <button
            type="button"
            onClick={onRemove}
            className="px-3 py-1.5 rounded-full bg-light-error-container text-light-on-error-container text-[12px] font-semibold"
          >
            ફોટો કાઢો
          </button>
        )}
      </div>
      <input
        ref={camRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {src && (
        <img
          src={src}
          alt={`પુરાવો ફોટો ${index + 1}`}
          className="w-[105px] rounded-[8px] border border-light-outline-variant"
        />
      )}
      {errorMsg && <span className="text-[12px] text-light-error">{errorMsg}</span>}
    </div>
  );
}

export function DocProofSlots({ label, docs, onChange }: DocProofSlotsProps) {
  const slots: [string | null, string | null] = [docs[0] ?? null, docs[1] ?? null];

  const updateSlot = (idx: 0 | 1, val: string | null) => {
    const next: [string | null, string | null] = [slots[0], slots[1]];
    next[idx] = val;
    onChange(next);
  };

  return (
    <div className="rounded-[12px] border border-dashed border-light-outline bg-light-surface-container-low/60 p-3 flex flex-col gap-2.5">
      <div className="text-[13px] font-semibold text-light-on-surface-variant">
        {label} - ૨ ફોટો (મરજિયાત)
      </div>
      <SingleSlot
        index={0}
        src={slots[0]}
        onSelect={(d) => updateSlot(0, d)}
        onRemove={() => updateSlot(0, null)}
      />
      <SingleSlot
        index={1}
        src={slots[1]}
        onSelect={(d) => updateSlot(1, d)}
        onRemove={() => updateSlot(1, null)}
      />
    </div>
  );
}
