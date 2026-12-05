import { useState } from 'react';
import { GuestUser, PedhinamuFormData } from '../types';
import { formatGujaratiDate, toGujaratiDigits } from '../utils/gujarati';
import { ManagerFooter } from './ManagerFooter';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  user: GuestUser;
  savedRecords: PedhinamuFormData[];
  hasDraft: boolean;
  onEditProfile: () => void;
  onOpenPedhinamu: (resumeDraft?: boolean) => void;
  onOpenRegister: () => void;
  onViewSavedCertificate: (record: PedhinamuFormData) => void;
  onDeleteSavedRecord: (id: string) => void;
}

type UpcomingModalInfo = {
  title: string;
  subtitle: string;
  details: string;
} | null;

export function HomeScreen({
  user,
  savedRecords,
  hasDraft,
  onEditProfile,
  onOpenPedhinamu,
  onOpenRegister,
  onViewSavedCertificate,
  onDeleteSavedRecord,
}: HomeScreenProps) {
  const [upcomingModal, setUpcomingModal] = useState<UpcomingModalInfo>(null);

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
            <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
              {user.name} · {user.sejo} · {user.taluka}, {user.dist}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onEditProfile}
              aria-label="ગેસ્ટ પ્રોફાઈલ બદલો"
              title="ગેસ્ટ પ્રોફાઈલ બદલો"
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
            ૪ સેવાઓ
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

          {/* Secondary Bento Column: પેઢીનામા રજીસ્ટર + નમૂનો ૨ & નમૂનો ૧૬ */}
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

            {/* નમૂનો ૨ */}
            <button
              type="button"
              onClick={() =>
                setUpcomingModal({
                  title: 'ગામ નમૂનો નં. ૨',
                  subtitle: 'બિન-ખેતી / આકારણી રજિસ્ટર વિગત',
                  details:
                    'ગામ નમૂનો નં. ૨ (સનદ, બિન-ખેતી હુકમ અને મહેસૂલી આકારણીની વિગત) માટેનું ડિજિટલ મોડ્યુલ હાલમાં વિકાસ હેઠળ છે અને ટૂંક સમયમાં ઉપલબ્ધ થશે.',
                })
              }
              className="text-left h-full rounded-[20px] bg-light-surface-container border border-light-outline-variant/60 p-4 flex flex-col justify-between gap-4 transition-colors duration-150 hover:bg-light-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="w-10 h-10 rounded-[14px] bg-light-surface-container-high text-light-on-surface-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    description
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-warning-container text-on-warning-container text-[11px] leading-[16px] font-semibold shrink-0">
                  અપકમિંગ
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                  નમૂનો ૨
                </h3>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant text-balance">
                  ગામ નમૂનો નં. ૨ ની આકારણી વિગત
                </p>
              </div>
            </button>

            {/* નમૂનો ૧૬ */}
            <button
              type="button"
              onClick={() =>
                setUpcomingModal({
                  title: 'ગામ નમૂનો નં. ૧૬',
                  subtitle: 'વારસાઈ / મહેસૂલી નોંધણી વિગત',
                  details:
                    'ગામ નમૂનો નં. ૧૬ ની ડિજિટલ વિગતો અને ઓટો-રિપોર્ટ મોડ્યુલ ટૂંક સમયમાં અહીં લાઈવ કરવામાં આવશે.',
                })
              }
              className="text-left h-full rounded-[20px] bg-light-surface-container border border-light-outline-variant/60 p-4 flex flex-col justify-between gap-4 transition-colors duration-150 hover:bg-light-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="w-10 h-10 rounded-[14px] bg-light-surface-container-high text-light-on-surface-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    fact_check
                  </span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-warning-container text-on-warning-container text-[11px] leading-[16px] font-semibold shrink-0">
                  અપકમિંગ
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                  નમૂનો ૧૬
                </h3>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  ગામ નમૂનો નં. ૧૬ ની વિગત
                </p>
              </div>
            </button>
          </div>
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
      <ManagerFooter variant="expanded" />

      {/* Upcoming Service Modal */}
      {upcomingModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setUpcomingModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upcoming-modal-title"
            className="w-full max-w-md rounded-t-[24px] sm:rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-light-outline-variant rounded-full mx-auto sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="self-start px-2 py-0.5 rounded-md bg-warning-container text-on-warning-container text-[11px] font-semibold">
                  ટૂંક સમયમાં ઉપલબ્ધ
                </span>
                <h3 id="upcoming-modal-title" className="text-[20px] font-bold text-light-on-surface">
                  {upcomingModal.title}
                </h3>
                <p className="text-[13px] font-medium text-light-on-surface-variant">
                  {upcomingModal.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUpcomingModal(null)}
                aria-label="બંધ કરો"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-full bg-light-surface-container text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <p className="text-[14px] leading-[22px] text-light-on-surface-variant">
              {upcomingModal.details}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setUpcomingModal(null)}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold"
              >
                ઠીક છે
              </button>
              <button
                type="button"
                onClick={() => {
                  setUpcomingModal(null);
                  onOpenPedhinamu(false);
                }}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold"
              >
                પેઢીનામું ખોલો
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
