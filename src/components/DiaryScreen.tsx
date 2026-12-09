import { useEffect, useMemo, useRef, useState } from 'react';
import { DiaryEntry, DiaryVisit, GuestUser } from '../types';
import {
  formatDiaryDay,
  getDiaryEntryVisits,
  renderDiaryToContainer,
  todayISOLocal,
} from '../utils/namunaEngine';
import { exportElementsToPdf, PdfReadyResult } from '../utils/pdfExport';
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

interface DiaryScreenProps {
  user: GuestUser;
  onBackHome: () => void;
  onPdfReady: (result: PdfReadyResult) => void;
}

export function DiaryScreen({ user, onBackHome, onPdfReady }: DiaryScreenProps) {
  const createVisit = (prev?: DiaryVisit): DiaryVisit => ({
    seja: prev ? prev.seja : user.sejo || '',
    village: '',
    work: '',
  });

  const [entries, setEntries] = useState<DiaryEntry[]>(() => readDiary());
  const [date, setDate] = useState<string>(() => todayISOLocal());
  const [hol, setHol] = useState<boolean>(false);
  const [holNote, setHolNote] = useState<string>('');
  const [visits, setVisits] = useState<DiaryVisit[]>(() => [
    { seja: user.sejo || '', village: '', work: '' },
  ]);
  const [note, setNote] = useState<string>('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [month, setMonth] = useState<string>(() => todayISOLocal().slice(0, 7));

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [readyTitle, setReadyTitle] = useState<string | null>(null);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);

  const formSectionRef = useRef<HTMLElement>(null);
  const nmoutRef = useRef<HTMLDivElement>(null);

  const monthRows = useMemo(
    () =>
      entries
        .filter((x) => x.date && x.date.slice(0, 7) === month)
        .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id)),
    [entries, month]
  );

  useEffect(() => {
    return () => {
      document.body.classList.remove('pnm', 'preg', 'pdocs', 'pm-land', 'pm-port');
      document.getElementById('regpage')?.remove();
    };
  }, []);

  const clearPreview = () => {
    setReadyTitle(null);
    if (nmoutRef.current) {
      nmoutRef.current.innerHTML = '';
      nmoutRef.current.style.zoom = '';
    }
  };

  const resetForm = (keepDate?: string) => {
    setDate(keepDate || todayISOLocal());
    setHol(false);
    setHolNote('');
    setVisits([{ seja: user.sejo || '', village: '', work: '' }]);
    setNote('');
    setEditingId(null);
  };

  const updateVisit = (index: number, patch: Partial<DiaryVisit>) => {
    setVisits((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  };

  const handleSaveNote = () => {
    if (!date) {
      setStatusMsg({ kind: 'err', text: 'તારીખ પસંદ કરો' });
      return;
    }

    const cleanedVisits = hol
      ? []
      : visits
          .map((v) => ({
            seja: v.seja.trim(),
            village: v.village.trim(),
            work: v.work.trim(),
          }))
          .filter((v) => v.seja || v.village || v.work);

    if (!hol && !cleanedVisits.some((v) => v.work)) {
      setStatusMsg({ kind: 'err', text: 'કામગીરીની વિગત ભરો' });
      return;
    }

    const rec: DiaryEntry = {
      id: editingId || Date.now(),
      date,
      hol,
      holNote: hol ? holNote.trim() : '',
      note: hol ? '' : note.trim(),
      visits: cleanedVisits,
    };

    const existing = readDiary();
    const next = editingId ? existing.map((x) => (x.id === editingId ? rec : x)) : [...existing, rec];

    if (!writeDiary(next)) {
      setStatusMsg({ kind: 'err', text: 'સ્ટોરેજ ભરાઈ ગયું છે' });
      return;
    }

    setEntries(next);
    const savedDate = date;
    const wasEditing = editingId !== null;
    resetForm(savedDate);
    setMonth(savedDate.slice(0, 7));
    setStatusMsg({
      kind: 'ok',
      text: wasEditing ? 'નોંધમાં સુધારો સાચવાઈ ગયો છે' : 'આજની નોંધ સાચવાઈ ગઈ છે',
    });
    clearPreview();
  };

  const handleStartEdit = (x: DiaryEntry) => {
    const v = getDiaryEntryVisits(x);
    setEditingId(x.id);
    setDate(x.date);
    setHol(!!x.hol);
    setHolNote(x.holNote || '');
    setVisits(
      x.hol
        ? [{ seja: user.sejo || '', village: '', work: '' }]
        : v.map((q) => ({ seja: q.seja || '', village: q.village || '', work: q.work || '' }))
    );
    setNote(x.note || '');
    setStatusMsg(null);
    setConfirmDeleteId(null);
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleDeleteNote = (id: number) => {
    const next = readDiary().filter((x) => x.id !== id);
    if (writeDiary(next)) {
      setEntries(next);
      setConfirmDeleteId(null);
      if (editingId === id) {
        resetForm();
      }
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

  const handleSavePdf = async () => {
    if (!nmoutRef.current) return;
    const pages = [...nmoutRef.current.querySelectorAll<HTMLElement>('.nmp')];
    if (!pages.length) {
      setStatusMsg({ kind: 'err', text: 'પહેલાં "માસિક PDF બનાવો (આડું)" દબાવો' });
      return;
    }
    setStatusMsg(null);
    setPdfProgress('PDF તૈયાર થઈ રહી છે…');
    try {
      const result = await exportElementsToPdf({
        title: readyTitle || 'પ્રવાસ ડાયરી',
        holderId: 'nmout',
        source: pages,
        onProgress: setPdfProgress,
      });
      onPdfReady(result);
    } catch (e) {
      setStatusMsg({
        kind: 'err',
        text: `PDF બનાવવામાં ભૂલ: ${e instanceof Error ? e.message : String(e)}`,
      });
    } finally {
      setPdfProgress(null);
    }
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

        {/* Add / Edit Note */}
        <section
          ref={formSectionRef}
          className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm"
        >
          <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
            {editingId ? 'નોંધમાં સુધારો કરો' : 'આજની નોંધ ઉમેરો'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                તારીખ (કેલેન્ડરમાંથી પસંદ કરો)
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                દિવસનો પ્રકાર
              </span>
              <select
                value={hol ? 'h' : 'n'}
                onChange={(e) => setHol(e.target.value === 'h')}
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
              >
                <option value="n">સામાન્ય દિવસ</option>
                <option value="h">જાહેર રજા</option>
              </select>
            </label>
          </div>

          {hol ? (
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                જાહેર રજાની વિગત
              </span>
              <input
                type="text"
                value={holNote}
                onChange={(e) => setHolNote(e.target.value)}
                placeholder="દા.ત. ઉતરાયણ, રવિવાર, બીજો શનિવાર"
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
              />
            </label>
          ) : (
            <>
              <div className="flex flex-col gap-3">
                {visits.map((v, i) => (
                  <div
                    key={i}
                    className="rounded-[14px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-bold text-light-secondary">
                        મુલાકાત {gn(i + 1)}
                      </span>
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() => setVisits((prev) => prev.filter((_, idx) => idx !== i))}
                          className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[12px] font-semibold"
                        >
                          આ મુલાકાત દૂર કરો
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          મુલાકાત લીધેલ સેજાનું નામ
                        </span>
                        <input
                          type="text"
                          value={v.seja}
                          onChange={(e) => updateVisit(i, { seja: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 text-[15px] text-light-on-surface"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          મુલાકાત લીધેલ ગામનું નામ
                        </span>
                        <input
                          type="text"
                          value={v.village}
                          onChange={(e) => updateVisit(i, { village: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 text-[15px] text-light-on-surface"
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        કામગીરીની વિગત
                      </span>
                      <textarea
                        rows={3}
                        value={v.work}
                        onChange={(e) => updateVisit(i, { work: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3.5 py-2 text-[15px] text-light-on-surface"
                      />
                    </label>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setVisits((prev) => [...prev, createVisit(prev[prev.length - 1])])
                }
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
              >
                + અન્ય મુલાકાત ઉમેરો
              </button>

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

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveNote}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-bold shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                save
              </span>
              <span>{editingId ? 'સુધારો સાચવો' : 'નોંધ સાચવો'}</span>
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  const keep = date;
                  resetForm(keep);
                  setStatusMsg(null);
                }}
                className="min-h-[46px] inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
              >
                રદ કરો
              </button>
            )}
          </div>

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
              {monthRows.map((x) => {
                const v = getDiaryEntryVisits(x);
                const title =
                  formatDiaryDay(x.date) +
                  (x.hol ? ` • જાહેર રજા${x.holNote ? ` - ${x.holNote}` : ''}` : '');
                const body = x.hol
                  ? ''
                  : v
                      .map(
                        (q) =>
                          [q.seja, q.village].filter(Boolean).join(' / ') +
                          (q.work ? `: ${q.work}` : '')
                      )
                      .join(' | ') + (x.note ? ` (${x.note})` : '');

                return (
                  <div
                    key={x.id}
                    className="rounded-[14px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1.5"
                  >
                    <div className="font-bold text-[14px] text-light-on-surface">{title}</div>
                    {body && <div className="text-[13px] text-light-on-surface-variant">{body}</div>}
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(x)}
                        className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold"
                      >
                        સુધારો કરો
                      </button>

                      {confirmDeleteId === x.id ? (
                        <>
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
                        </>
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
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleBuildMonthlyPdf}
              disabled={Boolean(pdfProgress)}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-bold shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
              <span>માસિક PDF બનાવો (આડું)</span>
            </button>

            {readyTitle && (
              <button
                type="button"
                onClick={handleSavePdf}
                disabled={Boolean(pdfProgress)}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-success text-white text-[14px] font-bold shadow-sm hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>{pdfProgress || 'PDF સેવ કરો'}</span>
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

      {/* Preview Container for Diary Monthly PDF */}
      <div id="nmout" ref={nmoutRef} className={readyTitle ? 'block' : 'hidden'} />
    </>
  );
}
