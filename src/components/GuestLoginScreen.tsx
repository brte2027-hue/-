import React, { useState } from 'react';
import { GuestUser } from '../types';
import { ManagerFooter } from './ManagerFooter';
import { PWAInstallButton } from './PWAInstallButton';

interface GuestLoginScreenProps {
  initialUser: GuestUser | null;
  onLoginSuccess: (user: GuestUser) => void;
}

export function GuestLoginScreen({ initialUser, onLoginSuccess }: GuestLoginScreenProps) {
  const [name, setName] = useState(initialUser?.name ?? '');
  const [mobile, setMobile] = useState(initialUser?.mobile ?? '');
  const [sejo, setSejo] = useState(initialUser?.sejo ?? '');
  const [taluka, setTaluka] = useState(initialUser?.taluka ?? '');
  const [dist, setDist] = useState(initialUser?.dist ?? '');
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanSejo = sejo.trim();
    const cleanTaluka = taluka.trim();
    const cleanDist = dist.trim();
    const cleanCode = code.trim();

    if (!cleanName || cleanMobile.length !== 10 || !cleanSejo || !cleanTaluka || !cleanDist) {
      setError('કૃપા કરીને બધી વિગતો અને ૧૦ અંકનો માન્ય મોબાઈલ નંબર ભરો.');
      return;
    }

    if (cleanCode !== 'Rev2016') {
      setError('અમાન્ય ખાસ કોડ! આગળ વધવા માટે સાચો કોડ દાખલ કરો.');
      return;
    }

    setError('');
    const user: GuestUser = {
      name: cleanName,
      mobile: cleanMobile,
      sejo: cleanSejo,
      taluka: cleanTaluka,
      dist: cleanDist,
      verified: true,
    };
    onLoginSuccess(user);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-md lg:max-w-5xl mx-auto px-4 lg:px-8 py-6 lg:py-10 gap-6">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Top Brand Hero / Left Editorial Column on Desktop */}
        <header className="lg:col-span-5 flex flex-col gap-4 pt-2 lg:pt-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-light-surface-variant text-light-on-surface-variant text-[12px] leading-[16px] font-semibold">
              <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                bolt
              </span>
              <span>સ્માર્ટ &amp; સુપરફાસ્ટ ડિજિટલ સેવા</span>
            </span>
            <PWAInstallButton compact />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-extrabold text-light-primary text-balance">
              સરળ મહેસૂલી સેવા
            </h1>
            <p className="text-[14px] leading-[21px] lg:text-[16px] lg:leading-[25px] text-light-on-surface-variant text-pretty">
              કોઈ લાઈન નહીં, કોઈ ઝંઝટ નહીં — તમારા મહેસૂલી કામ હવે ચપટીમાં અને એકદમ સ્માર્ટ અંદાજમાં!
            </p>
          </div>

          {/* Desktop-only feature highlights + manager card for balanced 2-col layout */}
          <div className="hidden lg:flex flex-col gap-3 pt-4 border-t border-light-outline-variant/60">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-light-primary mt-0.5" aria-hidden="true">
                account_tree
              </span>
              <div>
                <p className="text-[14px] font-semibold text-light-on-surface">
                  વારસાઈ અને હયાતીમાં હક દાખલ પેઢીનામું
                </p>
                <p className="text-[13px] text-light-on-surface-variant">
                  પરિપત્ર તા. ૧૪/૦૫/૨૦૧૪ મુજબ ફેમિલી ટ્રી, પંચનામું અને QR કોડ સાથે તૈયાર દસ્તાવેજ.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[20px] text-light-secondary mt-0.5" aria-hidden="true">
                photo_camera
              </span>
              <div>
                <p className="text-[14px] font-semibold text-light-on-surface">
                  GPS સ્થળ અને સમય સાથેનો પાસપોર્ટ ફોટો
                </p>
                <p className="text-[13px] text-light-on-surface-variant">
                  અરજદારના ફોટા પર અક્ષાંશ-રેખાંશ અને તારીખ આપોઆપ ઉમેરાય છે.
                </p>
              </div>
            </div>
            <div className="pt-3">
              <ManagerFooter variant="compact" />
            </div>
          </div>
        </header>

        {/* Guest Login Card */}
        <main className="lg:col-span-7 flex flex-col justify-center">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-6 flex flex-col gap-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-surface-container-high">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
                  ગેસ્ટ લોગીન
                </h2>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  શરૂ કરવા માટે તમારી મૂળભૂત વિગત ભરો
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-light-surface-variant flex items-center justify-center text-light-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  person_check
                </span>
              </div>
            </div>

            {/* નામ */}
            <label className="flex flex-col gap-1">
              <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                નામ
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-outline text-[18px] pointer-events-none"
                >
                  person
                </span>
                <input
                  id="g-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="તમારું પૂરું નામ લખો"
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant pl-11 pr-3.5 py-2.5 text-[16px] leading-[24px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            </label>

            {/* મોબાઈલ નં. */}
            <label className="flex flex-col gap-1">
              <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                મોબાઈલ નં.
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-outline text-[18px] pointer-events-none"
                >
                  call
                </span>
                <input
                  id="g-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="૧૦ અંકનો મોબાઈલ નં."
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant pl-11 pr-3.5 py-2.5 font-mono text-[16px] leading-[24px] text-light-on-surface placeholder:font-body placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
                />
              </div>
            </label>

            {/* નોકરીનો સેજો */}
            <label className="flex flex-col gap-1">
              <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                નોકરીનો સેજો
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-outline text-[18px] pointer-events-none"
                >
                  location_on
                </span>
                <input
                  id="g-sejo"
                  type="text"
                  required
                  value={sejo}
                  onChange={(e) => setSejo(e.target.value)}
                  placeholder="દા.ત. રાનેર સેજો"
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant pl-11 pr-3.5 py-2.5 text-[16px] leading-[24px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            </label>

            {/* તાલુકો & જિલ્લો */}
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                  તાલુકો
                </span>
                <input
                  id="g-taluka"
                  type="text"
                  required
                  value={taluka}
                  onChange={(e) => setTaluka(e.target.value)}
                  placeholder="દા.ત. કાંકરેજ"
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] leading-[24px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                  જિલ્લો
                </span>
                <input
                  id="g-dist"
                  type="text"
                  required
                  value={dist}
                  onChange={(e) => setDist(e.target.value)}
                  placeholder="દા.ત. બનાસકાંઠા"
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] leading-[24px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>
            </div>

            {/* ખાસ કોડ */}
            <div className="flex flex-col gap-1">
              <label htmlFor="g-code" className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                ખાસ કોડ (Access Code)
              </label>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-outline text-[18px] pointer-events-none"
                >
                  key
                </span>
                <input
                  id="g-code"
                  type={showCode ? 'text' : 'password'}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="ખાસ કોડ દાખલ કરો"
                  className="w-full rounded-[14px] bg-light-surface-container-low border border-light-outline-variant pl-11 pr-11 py-2.5 font-mono text-[16px] leading-[24px] text-light-on-surface placeholder:font-body placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  aria-label={showCode ? 'કોડ છુપાવો' : 'કોડ બતાવો'}
                  className="absolute right-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-light-outline hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {showCode ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <p className="text-[12px] leading-[18px] text-light-error font-medium" role="alert">
                {error}
              </p>
            )}

            {/* Primary Login CTA */}
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary text-[15px] leading-[20px] font-semibold shadow-sm transition-all duration-150 hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                login
              </span>
              <span>લોગીન કરો</span>
            </button>
          </form>
        </main>
      </div>

      {/* Bottom Manager Attribution on Mobile */}
      <div className="lg:hidden">
        <ManagerFooter variant="compact" />
      </div>
    </div>
  );
}
