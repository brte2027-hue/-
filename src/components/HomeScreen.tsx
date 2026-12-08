import { GuestUser, NamunaDocId, NamunaFolderKey, PedhinamuFormData } from '../types';
import { formatGujaratiDate, toGujaratiDigits } from '../utils/gujarati';
import { ManagerFooter } from './ManagerFooter';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  user: GuestUser;
  savedRecords: PedhinamuFormData[];
  hasDraft: boolean;
  onEditProfile: () => void;
  onLogout: () => void;
  onOpenPedhinamu: (resumeDraft?: boolean) => void;
  onOpenRegister: () => void;
  onOpenNamunaFolder: (folder: NamunaFolderKey) => void;
  onOpenNamunaDoc: (docId: NamunaDocId) => void;
  onOpenDiary: () => void;
  onViewSavedCertificate: (record: PedhinamuFormData) => void;
  onDeleteSavedRecord: (id: string) => void;
}

export function HomeScreen({
  user,
  savedRecords,
  hasDraft,
  onEditProfile,
  onLogout,
  onOpenPedhinamu,
  onOpenRegister,
  onOpenNamunaFolder,
  onOpenNamunaDoc,
  onOpenDiary,
  onViewSavedCertificate,
  onDeleteSavedRecord,
}: HomeScreenProps) {
  return (
    <div className="min-h-screen flex flex-col justify-between max-w-md lg:max-w-5xl mx-auto px-4 lg:px-8 py-4 lg:py-8 gap-6">
      {/* Top App Header */}
      <header className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="self-start inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-light-surface-variant text-light-on-surface-variant text-[11px] leading-[16px] font-semibold">
              <span className="material-symbols-outlined text-[13px] text-light-primary" aria-hidden="true">
                auto_awesome
              </span>
              <span>ઝડપી • સ્માર્ટ • ડિજિટલ મહેસૂલ</span>
            </span>
            <h1 className="font-display text-[28px] leading-[36px] lg:text-[34px] lg:leading-[42px] font-extrabold text-light-primary">
              સરળ મહેસૂલી સેવા
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
                {user.name} · {user.sejo}
                {user.extraSejo ? ` (વધારાનો હવાલો: ${user.extraSejo})` : ''} · {user.taluka},{' '}
                {user.dist}
              </p>
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] leading-[16px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  edit
                </span>
                <span>વિગતો એડિટ કરો</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[11px] leading-[16px] font-semibold hover:bg-light-error hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-error"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  logout
                </span>
                <span>લોગઆઉટ</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onEditProfile}
              aria-label="વિગતો એડિટ કરો"
              title="વિગતો એડિટ કરો"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-150 hover:bg-light-surface-container-high shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                account_circle
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Services Bento Grid */}
      <main className="flex-1 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
            મહેસૂલી સેવાઓ
          </h2>
          <span className="text-[12px] leading-[16px] font-semibold text-light-on-surface-variant">
            ૭ સેવાઓ
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          {/* Featured Hero Service Card: પેઢીનામું */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="h-full rounded-[20px] bg-light-surface-container-lowest border border-light-primary/30 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low">
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-[16px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      account_tree
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-success-container text-on-success-container text-[11px] leading-[16px] font-semibold">
                    <span>લાઈવ • તૈયાર</span>
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
                    પેઢીનામું
                  </h3>
                  <p className="text-[14px] leading-[21px] text-light-on-surface-variant text-pretty">
                    વારસાઈ અને હયાતીમાં હક દાખલ માટે ફેમિલી ટ્રી, GPS ફોટો અને QR કોડ સાથેનું પેઢીનામું મિનિટોમાં તૈયાર કરો.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-surface-container-high">
                <span className="text-[11px] leading-[16px] font-semibold text-light-on-surface-variant">
                  પરિપત્ર તા. ૧૪/૦૫/૨૦૧૪ મુજબ
                </span>
                <div className="flex items-center gap-3">
                  {hasDraft && (
                    <button
                      type="button"
                      onClick={() => onOpenPedhinamu(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[13px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>અધૂરો ડ્રાફ્ટ ખોલો</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenPedhinamu(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-[13px] leading-[18px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <span>{hasDraft ? 'નવું બનાવો' : 'ખોલો'}</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Bento Column: પેઢીનામા રજીસ્ટર + ગામ નમૂના નં. ૨ & ગામ નમૂના નં. ૧૬ */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 items-stretch">
            {/* પેઢીનામા રજીસ્ટર */}
            <button
              type="button"
              onClick={onOpenRegister}
              className="col-span-2 text-left rounded-[20px] bg-light-surface-container-lowest border border-light-secondary/35 p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-[14px] bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    menu_book
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h3 className="text-[17px] leading-[24px] font-bold text-light-on-surface truncate">
                    પેઢીનામા રજીસ્ટર
                  </h3>
                  <p className="text-[12px] leading-[17px] text-light-on-surface-variant truncate">
                    વર્ષવાર નોંધ, રીમાર્ક અને A4 આડું PDF
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[11px] font-semibold shrink-0">
                <span>ખોલો</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </span>
            </button>

            {/* ગામ નમૂના નં. ૨ */}
            <button
              type="button"
              onClick={() => onOpenNamunaFolder('n2')}
              className="text-left h-full rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-4 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="w-10 h-10 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    description
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-success-container text-on-success-container text-[11px] leading-[16px] font-semibold shrink-0">
                  લાઈવ
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-[17px] leading-[24px] font-bold text-light-on-surface">
                  ગામ નમૂના નં. ૨
                </h3>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant text-balance">
                  ઉતારો / હકપત્રક રજીસ્ટરની નકલ
                </p>
              </div>
            </button>

            {/* ગામ નમૂના નં. ૧૬ */}
            <button
              type="button"
              onClick={() => onOpenNamunaFolder('n16')}
              className="text-left h-full rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-4 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="w-10 h-10 rounded-[14px] bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    water_drop
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-success-container text-on-success-container text-[11px] leading-[16px] font-semibold shrink-0">
                  લાઈવ
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-[17px] leading-[24px] font-bold text-light-on-surface">
                  ગામ નમૂના નં. ૧૬
                </h3>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  પાણીના સાધનો / પિયત / નોંધણી અરજી
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Additional Live Revenue Services Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
          {/* ગામ નમૂના નં. ૧૨ */}
          <button
            type="button"
            onClick={() => onOpenNamunaDoc('n12')}
            className="text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[14px] bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  eco
                </span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h3 className="text-[16px] leading-[22px] font-bold text-light-on-surface truncate">
                  ગામ નમૂના નં. ૧૨
                </h3>
                <p className="text-[12px] leading-[17px] text-light-on-surface-variant truncate">
                  વાવેતરનો દાખલો
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          {/* ચતુર્દિશાનો દાખલો */}
          <button
            type="button"
            onClick={() => onOpenNamunaDoc('chat')}
            className="text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[14px] bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  explore
                </span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h3 className="text-[16px] leading-[22px] font-bold text-light-on-surface truncate">
                  ચતુર્દિશાનો દાખલો
                </h3>
                <p className="text-[12px] leading-[17px] text-light-on-surface-variant truncate">
                  ખેતરની ચારે દિશાની વિગત
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0" aria-hidden="true">
              arrow_forward
            </span>
          </button>

          {/* મહેસૂલી તલાટીશ્રીની પ્રવાસ ડાયરી */}
          <button
            type="button"
            onClick={onOpenDiary}
            className="text-left rounded-[20px] bg-light-surface-container-lowest border border-light-secondary/35 p-4 flex items-center justify-between gap-3 shadow-sm transition-colors duration-150 hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[14px] bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  edit_calendar
                </span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <h3 className="text-[16px] leading-[22px] font-bold text-light-on-surface truncate">
                  તલાટી પ્રવાસ ડાયરી
                </h3>
                <p className="text-[12px] leading-[17px] text-light-on-surface-variant truncate">
                  રોજની નોંધ અને માસિક PDF
                </p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        {/* Saved Pedhinamu Certificates History (appears when records exist) */}
        {savedRecords.length > 0 && (
          <section className="flex flex-col gap-3 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                તૈયાર કરેલા પેઢીનામા
              </h2>
              <span className="text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                {toGujaratiDigits(savedRecords.length)} રેકોર્ડ
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {savedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onViewSavedCertificate(rec)}
                    className="flex-1 text-left min-w-0 flex flex-col gap-0.5 hover:opacity-80"
                  >
                    <span className="text-[15px] font-bold text-light-on-surface truncate">
                      {rec.app.name || 'અરજદાર'} — {rec.village || 'ગામ'}
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant truncate tabular-nums">
                      {rec.type === 'hayati' ? 'હયાતીમાં હક દાખલ' : 'વારસાઈ'} ·{' '}
                      {formatGujaratiDate(rec.createdAt)} · {rec.id}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewSavedCertificate(rec)}
                      aria-label="પેઢીનામું જુઓ"
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        visibility
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedRecord(rec.id)}
                      aria-label="રેકોર્ડ કાઢી નાખો"
                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full bg-light-surface-container text-light-error hover:bg-light-error-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Bottom Manager Card (Clickable WhatsApp Link) */}
      <ManagerFooter variant="expanded" user={user} />
    </div>
  );
}
