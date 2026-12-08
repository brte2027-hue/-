import { useState } from 'react';
import { GuestUser } from '../types';

interface ManagerFooterProps {
  variant?: 'compact' | 'expanded';
  user?: Partial<GuestUser> | null;
}

function buildWhatsAppUrl(user?: Partial<GuestUser> | null, feedback?: string): string {
  const lines: string[] = ['નમસ્તે, સરળ મહેસૂલી સેવા એપ'];
  const hasDetails = Boolean(
    user &&
      (user.name?.trim() ||
        user.mobile?.trim() ||
        user.sejo?.trim() ||
        user.extraSejo?.trim() ||
        user.taluka?.trim() ||
        user.dist?.trim())
  );

  if (hasDetails && user) {
    lines.push('', '--- ગેસ્ટ લોગીન વિગતો ---');
    lines.push(`નામ: ${user.name?.trim() || '-'}`);
    lines.push(`મોબાઈલ નં.: ${user.mobile?.trim() || '-'}`);
    lines.push(`નોકરીનો સેજો: ${user.sejo?.trim() || '-'}`);
    lines.push(`વધારાનો હવાલો: ${user.extraSejo?.trim() || '-'}`);
    lines.push(`તાલુકો: ${user.taluka?.trim() || '-'}`);
    lines.push(`જિલ્લો: ${user.dist?.trim() || '-'}`);
  }

  lines.push('', 'આપના પ્રતિભાવ/સુચનો:', feedback?.trim() || '');
  return 'https://wa.me/919979911413?text=' + encodeURIComponent(lines.join('\n'));
}

export function ManagerFooter({ variant = 'compact', user }: ManagerFooterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const cleanFeedback = feedback.trim();
  const whatsappUrl = buildWhatsAppUrl(user, cleanFeedback);

  const hasGuestDetails = Boolean(
    user &&
      (user.name?.trim() ||
        user.mobile?.trim() ||
        user.sejo?.trim() ||
        user.extraSejo?.trim() ||
        user.taluka?.trim() ||
        user.dist?.trim())
  );

  const renderFeedbackPanel = () =>
    isOpen && (
      <div className="w-full rounded-[18px] bg-light-surface-container-lowest border border-whatsapp/35 p-3.5 sm:p-4 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] leading-[18px] font-bold text-light-on-surface">
            આપના પ્રતિભાવ / સૂચન લખો
          </span>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setError('');
            }}
            aria-label="વિભાગ બંધ કરો"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {hasGuestDetails && (
          <p className="text-[11px] leading-[16px] text-light-on-surface-variant bg-light-surface-container-low rounded-[10px] px-3 py-2">
            વોટ્સએપ મેસેજમાં તમારી ગેસ્ટ લોગીન વિગતો (નામ, મોબાઈલ નં., સેજો, વધારાનો હવાલો, તાલુકો, જિલ્લો) પ્રથમ આપમેળે જોડાશે.
          </p>
        )}

        <textarea
          rows={3}
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            if (error) setError('');
          }}
          placeholder="તમારા પ્રતિભાવ કે સૂચન અહીં લખો..."
          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[14px] leading-[20px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-whatsapp focus:ring-1 focus:ring-whatsapp focus:outline-none"
        />

        {error && (
          <p role="alert" className="text-[12px] font-medium text-light-error">
            {error}
          </p>
        )}

        <div className="flex items-center gap-2">
          {cleanFeedback ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setIsOpen(false);
                setFeedback('');
                setError('');
              }}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-whatsapp text-white text-[13px] font-bold shadow-sm hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
              <span>WhatsApp પર મોકલો</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setError('કૃપા કરીને આપના પ્રતિભાવ કે સૂચન લખો.')}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-whatsapp text-white text-[13px] font-bold shadow-sm hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
              <span>WhatsApp પર મોકલો</span>
            </button>
          )}
        </div>
      </div>
    );

  if (variant === 'expanded') {
    return (
      <footer className="pt-2 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => {
            setIsOpen((v) => !v);
            setError('');
          }}
          aria-expanded={isOpen}
          className="w-full text-left rounded-[20px] bg-whatsapp-container border border-whatsapp/30 p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-lowest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-whatsapp-container">
              Managed By Rise Empire
            </span>
            <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
              આપના પ્રતિભાવ/સુચનો આપો
            </span>
            <span className="text-[12px] leading-[16px] font-medium text-on-whatsapp-container">
              {isOpen ? 'નીચે પ્રતિભાવ લખી WhatsApp પર મોકલો' : 'પ્રતિભાવ લખવા અહીં ક્લિક કરો'}
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-whatsapp text-white shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isOpen ? 'expand_less' : 'chat'}
            </span>
          </span>
        </button>
        {renderFeedbackPanel()}
      </footer>
    );
  }

  return (
    <footer className="flex flex-col items-center gap-2.5 pb-2">
      <button
        type="button"
        onClick={() => {
          setIsOpen((v) => !v);
          setError('');
        }}
        aria-expanded={isOpen}
        className="w-full text-left rounded-[16px] bg-whatsapp-container border border-whatsapp/25 px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
      >
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[12px] leading-[16px] font-semibold text-on-whatsapp-container">
            Managed By Rise Empire
          </span>
          <span className="text-[12px] leading-[18px] font-medium text-light-on-surface truncate">
            આપના પ્રતિભાવ/સુચનો આપો
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-whatsapp text-white text-[12px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {isOpen ? 'expand_less' : 'chat'}
          </span>
          <span>WhatsApp</span>
        </span>
      </button>
      {renderFeedbackPanel()}
    </footer>
  );
}
