import React, { useState } from 'react';
import { GuestUser } from '../types';
import { ManagerFooter } from './ManagerFooter';
import { PWAInstallButton } from './PWAInstallButton';

interface GuestLoginScreenProps {
  initialUser: GuestUser | null;
  isEditing?: boolean;
  onCancelEdit?: () => void;
  onLoginSuccess: (user: GuestUser) => void;
}

export function GuestLoginScreen({
  initialUser,
  isEditing = false,
  onCancelEdit,
  onLoginSuccess,
}: GuestLoginScreenProps) {
  const [showLoginForm, setShowLoginForm] = useState<boolean>(isEditing);
  const [name, setName] = useState(initialUser?.name ?? '');
  const [mobile, setMobile] = useState(initialUser?.mobile ?? '');
  const [sejo, setSejo] = useState(initialUser?.sejo ?? '');
  const [extraSejo, setExtraSejo] = useState(initialUser?.extraSejo ?? '');
  const [taluka, setTaluka] = useState(initialUser?.taluka ?? '');
  const [dist, setDist] = useState(initialUser?.dist ?? '');
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');

  const currentFooterUser: Partial<GuestUser> = {
    name,
    mobile,
    sejo,
    extraSejo,
    taluka,
    dist,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanSejo = sejo.trim();
    const cleanExtraSejo = extraSejo.trim();
    const cleanTaluka = taluka.trim();
    const cleanDist = dist.trim();
    const cleanCode = code.trim();

    if (!cleanName || cleanMobile.length !== 10 || !cleanSejo || !cleanTaluka || !cleanDist) {
      setError('કૃપા કરીને બધી વિગતો અને ૧૦ અંકનો માન્ય મોબાઈલ નંબર ભરો.');
      return;
    }

    if (!isEditing && cleanCode !== 'Rev2016') {
      setError('અમાન્ય ખાસ કોડ! આગળ વધવા માટે સાચો કોડ દાખલ કરો.');
      return;
    }

    setError('');
    const user: GuestUser = {
      name: cleanName,
      mobile: cleanMobile,
      sejo: cleanSejo,
      extraSejo: cleanExtraSejo,
      taluka: cleanTaluka,
      dist: cleanDist,
      verified: true,
    };
    onLoginSuccess(user);
  };

  if (!showLoginForm && !isEditing) {
    return (
      <div className="min-h-screen flex flex-col justify-between max-w-md lg:max-w-3xl mx-auto px-4 lg:px-8 py-6 lg:py-10 gap-6">
        <div className="flex flex-col gap-5">
          {/* Top Brand Header */}
          <header className="flex flex-col gap-3 pt-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-light-surface-variant text-light-on-surface-variant text-[12px] leading-[16px] font-semibold">
                <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                  bolt
                </span>
                <span>સ્માર્ટ &amp; સુપરફાસ્ટ ડિજિટલ સેવા</span>
              </span>
              <PWAInstallButton compact />
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-[28px] leading-[36px] lg:text-[36px] lg:leading-[44px] font-extrabold text-light-primary text-balance">
                સરળ મહેસૂલી સેવા
              </h1>
              <p className="text-[14px] leading-[21px] lg:text-[16px] lg:leading-[25px] text-light-on-surface-variant text-pretty">
                કોઈ લાઈન નહીં, કોઈ ઝંઝટ નહીં — તમારા મહેસૂલી કામ હવે ચપટીમાં અને એકદમ સ્માર્ટ અંદાજમાં!
              </p>
            </div>
          </header>

          {/* Features Window Card */}
          <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-6 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container-high">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px] text-light-primary" aria-hidden="true">
                  new_releases
                </span>
                <h2 className="text-[17px] leading-[24px] font-bold text-light-on-surface">
                  એપમાં ઉપલબ્ધ સુવિધાઓ
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-light-secondary">૭ સેવાઓ</span>
            </div>

            <ul className="flex flex-col gap-3.5 text-[14px] leading-[20px] text-light-on-surface">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                  account_tree
                </span>
                <span>
                  <strong>ડિજિટલ પેઢીનામું અને વાર્ષિક રજીસ્ટર:</strong> ફેમિલી ટ્રી, પંચનામું, સ્વ-ઘોષણા (પરિશિષ્ટ), QR સુરક્ષા કોડ, GPS ફોટો અને વાર્ષિક રજીસ્ટર PDF + બેકઅપ.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                  description
                </span>
                <span>
                  <strong>ગામ નમૂના નં. ૨ અને ૧૨:</strong> નમૂના નં. ૨ નો ઉતારો (આડું PDF), હક્કપત્રક નકલ અને નમૂના નં. ૧૨ વાવેતરનો દાખલો.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                  water_drop
                </span>
                <span>
                  <strong>ગામ નમૂના નં. ૧૬:</strong> પાણીના સાધનોનું પત્રક, પિયતનો દાખલો અને નવીન બોર/કૂવો નોંધણી અરજી (પંચરોજકામ, એકરારનામું, GPS ફોટો).
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[20px] text-light-secondary shrink-0 mt-0.5" aria-hidden="true">
                  explore
                </span>
                <span>
                  <strong>ચતુર્દિશાનો દાખલો અને પ્રવાસ ડાયરી:</strong> જમીનની ચતુર્દિશાનો દાખલો તથા તલાટી દૈનિક પ્રવાસ નોંધ અને માસિક આડું PDF.
                </span>
              </li>
            </ul>
          </section>

          {/* Primary Login Button directly under Features Window */}
          <button
            type="button"
            onClick={() => {
              setShowLoginForm(true);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            className="w-full min-h-[52px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary text-[16px] leading-[22px] font-bold shadow-sm transition-all duration-150 hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              login
            </span>
            <span>લોગીન કરો</span>
          </button>
        </div>

        <ManagerFooter variant="compact" user={currentFooterUser} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-md lg:max-w-2xl mx-auto px-4 lg:px-8 py-6 lg:py-10 gap-6">
      <div className="flex flex-col gap-5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (isEditing && onCancelEdit) {
                  onCancelEdit();
                } else {
                  setShowLoginForm(false);
                }
              }}
              aria-label="પાછળ જાઓ"
              title="પાછળ"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            {isEditing && onCancelEdit && (
              <button
                type="button"
                onClick={onCancelEdit}
                aria-label="હોમ સ્ક્રીન પર જાઓ"
                title="હોમ"
                className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant transition-colors hover:bg-light-surface-container-high shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  home
                </span>
              </button>
            )}
            <div className="flex flex-col min-w-0 pl-1">
              <h1 className="font-display text-[22px] leading-[30px] font-extrabold text-light-primary truncate">
                સરળ મહેસૂલી સેવા
              </h1>
              <span className="text-[12px] text-light-on-surface-variant truncate">
                {isEditing ? 'ગેસ્ટ વિગતો સુધારો' : 'સ્માર્ટ & સુપરફાસ્ટ ડિજિટલ સેવા'}
              </span>
            </div>
          </div>
          <PWAInstallButton compact />
        </header>

        {/* Guest Login / Edit Card */}
        <main className="flex flex-col justify-center">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-6 flex flex-col gap-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-surface-container-high">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-[20px] leading-[28px] font-bold text-light-on-surface">
                  {isEditing ? 'ગેસ્ટ વિગતો એડિટ કરો' : 'ગેસ્ટ લોગીન'}
                </h2>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  {isEditing ? 'તમારી નોકરી અને સંપર્ક વિગતો સુધારીને સાચવો' : 'શરૂ કરવા માટે તમારી મૂળભૂત વિગત ભરો'}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-light-surface-variant flex items-center justify-center text-light-primary shrink-0">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  {isEditing ? 'edit' : 'person_check'}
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

            {/* વધારાનો હવાલો */}
            <label className="flex flex-col gap-1">
              <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
                વધારાનો હવાલો (મરજીયાત)
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3.5 text-light-outline text-[18px] pointer-events-none"
                >
                  add_location_alt
                </span>
                <input
                  id="g-extra-sejo"
                  type="text"
                  value={extraSejo}
                  onChange={(e) => setExtraSejo(e.target.value)}
                  placeholder="વધારાના હવાલાના સેજાનું નામ"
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

            {/* ખાસ કોડ (ફક્ત નવા લોગીન માટે) */}
            {!isEditing && (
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
            )}

            {error && (
              <p className="text-[12px] leading-[18px] text-light-error font-medium" role="alert">
                {error}
              </p>
            )}

            {/* Primary Login / Save CTA */}
            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-light-primary text-light-on-primary text-[15px] leading-[20px] font-semibold shadow-sm transition-all duration-150 hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isEditing ? 'save' : 'login'}
              </span>
              <span>{isEditing ? 'વિગતો સાચવો' : 'લોગીન કરો'}</span>
            </button>
          </form>
        </main>
      </div>

      <ManagerFooter variant="compact" user={currentFooterUser} />
    </div>
  );
}
