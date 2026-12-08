import { useEffect, useMemo, useRef, useState } from 'react';
import { DiaryEntry, GuestUser } from '../types';
import { formatDiaryDay, renderDiaryToContainer, todayISOLocal } from '../utils/namunaEngine';
import { gn } from '../utils/pedhinamuEngine';

const DIARY_STORAGE_KEY = 'saral-diary';

function readDiary(): DiaryEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(DIARY_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeDiary(list: DiaryEntry[]): boolean {
  try {
    localStorage.setItem(DIARY_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function isoToDmy(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
}

function parseDmyToIso(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dtObj = new Date(y, mo - 1, d);
  if (dtObj.getFullYear() !== y || dtObj.getMonth() !== mo - 1 || dtObj.getDate() !== d) {
    return null;
  }
  return `${m[3]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

interface DiaryScreenProps {
  user: GuestUser;
  onBackHome: () => void;
}

export function DiaryScreen({ user, onBackHome }: DiaryScreenProps) {
  const [entries, setEntries] = useState<DiaryEntry[]>(() => readDiary());
  const [dateText, setDateText] = useState<string>(() => isoToDmy(todayISOLocal()));
  const [dayType, setDayType] = useState<'n' | 'h'>('n');
  const [seja, setSeja] = useState<string>(user.sejo || '');
  const [seja2, setSeja2] = useState<string>(user.extraSejo || '');
  const [village, setVillage] = useState<string>('');
  const [work, setWork] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [month, setMonth] = useState<string>(() => todayISOLocal().slice(0, 7));

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [readyTitle, setReadyTitle] = useState<string | null>(null);

  const nmoutRef = useRef<HTMLDivElement>(null);
  const savedZoomRef = useRef<string>('');
  const originalTitleRef = useRef<string>(typeof document !== 'undefined' ? document.title : '');

  const monthRows = useMemo(
    () =>
      entries
        .filter((x) => x.date && x.date.slice(0, 7) === month)
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id)),
    [entries, month]
  );

  useEffect(() => {
    const title0 = originalTitleRef.current;
    const cleanup = () => {
      document.body.classList.remove('pnm', 'preg', 'pdocs', 'pm-land', 'pm-port');
      document.getElementById('regpage')?.remove();
      document.title = title0;
      if (nmoutRef.current && savedZoomRef.current) {
        nmoutRef.current.style.zoom = savedZoomRef.current;
        savedZoomRef.current = '';
      }
    };
    window.addEventListener('afterprint', cleanup);
    return () => {
      window.removeEventListener('afterprint', cleanup);
      cleanup();
    };
  }, []);

  const clearPreview = () => {
    setReadyTitle(null);
    savedZoomRef.current = '';
    if (nmoutRef.current) {
      nmoutRef.current.innerHTML = '';
      nmoutRef.current.style.zoom = '';
    }
  };

  const handleSaveNote = () => {
    const isoDate = parseDmyToIso(dateText);
    if (!isoDate) {
      setStatusMsg({ kind: 'err', text: 'તારીખ DD/MM/YYYY મુજબ લખો' });
      return;
    }
    const hol = dayType === 'h';
    if (!hol && !work.trim()) {
      setStatusMsg({ kind: 'err', text: 'કામગીરીની વિગત ભરો' });
      return;
    }
    const next: DiaryEntry[] = [
      ...readDiary(),
      {
        id: Date.now(),
        date: isoDate,
        hol,
        seja: seja.trim(),
        seja2: seja2.trim(),
        village: hol ? '' : village.trim(),
        work: hol ? '' : work.trim(),
        note: hol ? '' : note.trim(),
      },
    ];
    if (!writeDiary(next)) {
      setStatusMsg({ kind: 'err', text: 'સ્ટોરેજ ભરાઈ ગયું છે' });
      return;
    }
    setEntries(next);
    setWork('');
    setVillage('');
    setNote('');
    setDayType('n');
    setStatusMsg({ kind: 'ok', text: 'આજની નોંધ સાચવાઈ ગઈ છે' });
    clearPreview();
  };

  const handleDeleteNote = (id: number) => {
    const next = readDiary().filter((x) => x.id !== id);
    if (writeDiary(next)) {
      setEntries(next);
      setConfirmDeleteId(null);
      clearPreview();
    }
  };

  const handleBuildMonthlyPdf = () => {
    if (!monthRows.length) {
      setStatusMsg({ kind: 'err', text: 'આ માસમાં કોઈ નોંધ નથી' });
      return;
    }
    if (!nmoutRef.current) return;
    setStatusMsg(null);
    nmoutRef.current.classList.remove('hidden');
    nmoutRef.current.classList.add('block');
    nmoutRef.current.scrollLeft = 0;
    const { docTitle } = renderDiaryToContainer(nmoutRef.current, month, monthRows, user);
    setReadyTitle(docTitle);
    setTimeout(() => {
      nmoutRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handlePrintPdf = () => {
    document.body.classList.remove('preg', 'pdocs', 'pm-land', 'pm-port', 'pnm');
    document.getElementById('regpage')?.remove();
    const styleEl = document.createElement('style');
    styleEl.id = 'regpage';
    styleEl.textContent =
      '@page{size:letter landscape;margin:0!important;@top-left{content:none!important}@top-center{content:none!important}@top-right{content:none!important}@bottom-left{content:none!important}@bottom-center{content:none!important}@bottom-right{content:none!important}}';
    document.head.append(styleEl);
    document.body.classList.add('pnm', 'pm-land');
    document.title = readyTitle || 'પ્રવાસ ડાયરી';
    if (nmoutRef.current) {
      savedZoomRef.current = nmoutRef.current.style.zoom || '';
      nmoutRef.current.style.zoom = '';
      nmoutRef.current.scrollLeft = 0;
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (nmoutRef.current) nmoutRef.current.scrollLeft = 0;
        document.documentElement.scrollLeft = 0;
        document.body.scrollLeft = 0;
        window.print();
      }, 120);
    });
  };

  return (
    <>
      <div className="no-print min-h-screen flex flex-col max-w-md lg:max-w-4xl mx-auto px-4 lg:px-8 py-4 lg:py-6 gap-4 pb-10">
        {/* Top Header */}
        <header className="sticky top-0 z-20 -mx-4 lg:-mx-8 px-4 lg:px-8 py-3 bg-light-background/95 backdrop-blur-sm border-b border-light-outline-variant/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="પાછળ જાઓ"
              title="પાછળ"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              aria-label="હોમ સ્ક્રીન પર જાઓ"
              title="હોમ"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant transition-colors hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                home
              </span>
            </button>
            <div className="flex flex-col min-w-0 pl-1">
              <h1 className="text-[20px] leading-[28px] font-bold text-light-on-surface truncate">
                મહેસૂલી તલાટીશ્રીની પ્રવાસ ડાયરી
              </h1>
              <span className="text-[12px] text-light-on-surface-variant truncate">
                {user.name} · {user.sejo}
              </span>
            </div>
          </div>
        </header>

        {/* Add Today's Note */}
        <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
          <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
            આજની નોંધ ઉમેરો
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                તારીખ (DD/MM/YYYY)
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                placeholder="DD/MM/YYYY"
                value={dateText}
                onChange={(e) => setDateText(e.target.value)}
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                દિવસનો પ્રકાર
              </span>
              <select
                value={dayType}
                onChange={(e) => setDayType(e.target.value as 'n' | 'h')}
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
              >
                <option value="n">સામાન્ય દિવસ</option>
                <option value="h">જાહેર રજા</option>
              </select>
            </label>
          </div>

          {dayType === 'n' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">સેજાનું નામ</span>
                  <input
                    type="text"
                    value={seja}
                    onChange={(e) => setSeja(e.target.value)}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    વધારાના સેજાનું નામ (મરજીયાત)
                  </span>
                  <input
                    type="text"
                    value={seja2}
                    onChange={(e) => setSeja2(e.target.value)}
                    placeholder="વધારાનો હવાલો હોય તો લખો"
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  મુલાકાત લીધેલ ગામનું નામ
                </span>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  કામગીરીની વિગત
                </span>
                <textarea
                  rows={3}
                  value={work}
                  onChange={(e) => setWork(e.target.value)}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">વિશેષ નોંધ</span>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                />
              </label>
            </>
          )}

          <button
            type="button"
            onClick={handleSaveNote}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-bold shadow-sm hover:bg-light-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              save
            </span>
            <span>નોંધ સાચવો</span>
          </button>

          {statusMsg && (
            <div
              role="status"
              className={`rounded-[12px] px-3.5 py-2.5 text-[13px] font-semibold ${
                statusMsg.kind === 'err'
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {statusMsg.text}
            </div>
          )}
        </section>

        {/* Monthly Records & PDF */}
        <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
          <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
            માસિક નોંધ અને PDF
          </h2>

          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">માસ</span>
            <input
              type="month"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                clearPreview();
              }}
              className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
            />
          </label>

          <div className="text-[14px] font-bold text-light-secondary tabular-nums">
            આ માસમાં કુલ નોંધ: {gn(monthRows.length)}
          </div>

          {monthRows.length > 0 && (
            <div className="flex flex-col gap-2.5">
              {monthRows.map((x) => (
                <div
                  key={x.id}
                  className="rounded-[14px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1.5"
                >
                  <div className="font-bold text-[14px] text-light-on-surface">
                    {formatDiaryDay(x.date)}
                    {x.hol ? ' • જાહેર રજા' : x.village ? ` • ${x.village}` : ''}
                  </div>
                  {!x.hol && (
                    <div className="text-[13px] text-light-on-surface-variant">
                      {x.seja2 ? `વધારાનો હવાલો : ${x.seja2} · ` : ''}
                      {x.work}
                      {x.note ? ` (${x.note})` : ''}
                    </div>
                  )}
                  <div className="pt-1">
                    {confirmDeleteId === x.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(x.id)}
                          className="px-3 py-1 rounded-full bg-light-error text-light-on-error text-[12px] font-bold"
                        >
                          હા, દૂર કરો
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1 rounded-full bg-light-surface-container-high text-light-on-surface text-[12px] font-semibold"
                        >
                          રદ કરો
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(x.id)}
                        className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[12px] font-semibold"
                      >
                        દૂર કરો
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleBuildMonthlyPdf}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-bold shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
              <span>માસિક PDF બનાવો (આડું)</span>
            </button>

            {readyTitle && (
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-success text-white text-[14px] font-bold shadow-sm hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>PDF સેવ કરો</span>
              </button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
          >
            ← પાછળ
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
          >
            ⌂ હોમ
          </button>
        </div>
      </div>

      {/* Printable / Preview Container for Diary Monthly PDF */}
      <div id="nmout" ref={nmoutRef} className={readyTitle ? 'block' : 'hidden'} />
    </>
  );
}
