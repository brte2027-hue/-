interface ManagerFooterProps {
  variant?: 'compact' | 'expanded';
}

const WHATSAPP_URL =
  'https://wa.me/919979911413?text=' +
  encodeURIComponent('નમસ્તે ભરતભાઈ, સરળ મહેસૂલી સેવા એપ અંગે સંપર્ક કરવો છે.');

export function ManagerFooter({ variant = 'compact' }: ManagerFooterProps) {
  if (variant === 'expanded') {
    return (
      <footer className="pt-2">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full rounded-[20px] bg-whatsapp-container border border-whatsapp/30 p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-lowest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-whatsapp-container">
              Managed By ભરત મોદી
            </span>
            <span className="text-[12px] leading-[18px] text-light-on-surface-variant">
              રાનેર સેજો, કાંકરેજ, જિ. બનાસકાંઠા
            </span>
            <span className="text-[12px] leading-[16px] font-medium text-on-whatsapp-container">
              WhatsApp પર મેસેજ મોકલો
            </span>
          </div>
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-whatsapp text-white shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              chat
            </span>
          </span>
        </a>
      </footer>
    );
  }

  return (
    <footer className="flex flex-col items-center gap-2 pb-2">
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full rounded-[16px] bg-whatsapp-container border border-whatsapp/25 px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
      >
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[12px] leading-[16px] font-semibold text-on-whatsapp-container">
            Managed By ભરત મોદી
          </span>
          <span className="text-[12px] leading-[18px] text-light-on-surface-variant truncate">
            રાનેર સેજો, કાંકરેજ, જિ. બનાસકાંઠા
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-whatsapp text-white text-[12px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            chat
          </span>
          <span>WhatsApp</span>
        </span>
      </a>
    </footer>
  );
}
