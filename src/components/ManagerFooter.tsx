import { GuestUser } from '../types';

interface ManagerFooterProps {
  variant?: 'compact' | 'expanded';
  user?: Partial<GuestUser> | null;
}

function buildWhatsAppUrl(user?: Partial<GuestUser> | null): string {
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
    if (user.name?.trim()) lines.push(`નામ: ${user.name.trim()}`);
    if (user.mobile?.trim()) lines.push(`મોબાઈલ નં.: ${user.mobile.trim()}`);
    if (user.sejo?.trim()) lines.push(`નોકરીનો સેજો: ${user.sejo.trim()}`);
    if (user.extraSejo?.trim()) lines.push(`વધારાનો હવાલો: ${user.extraSejo.trim()}`);
    if (user.taluka?.trim()) lines.push(`તાલુકો: ${user.taluka.trim()}`);
    if (user.dist?.trim()) lines.push(`જિલ્લો: ${user.dist.trim()}`);
  }

  lines.push('', 'આપના પ્રતિભાવ/સુચનો:', '');
  return 'https://wa.me/919979911413?text=' + encodeURIComponent(lines.join('\n'));
}

export function ManagerFooter({ variant = 'compact', user }: ManagerFooterProps) {
  const whatsappUrl = buildWhatsAppUrl(user);

  if (variant === 'expanded') {
    return (
      <footer className="pt-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full rounded-[20px] bg-whatsapp-container border border-whatsapp/30 p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-lowest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-whatsapp-container">
              Managed By Rise Empire
            </span>
            <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
              આપના પ્રતિભાવ/સુચનો આપો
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
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full rounded-[16px] bg-whatsapp-container border border-whatsapp/25 px-4 py-3 flex items-center justify-between gap-3 transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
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
            chat
          </span>
          <span>WhatsApp</span>
        </span>
      </a>
    </footer>
  );
}
