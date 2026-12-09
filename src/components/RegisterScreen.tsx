import { useEffect, useMemo, useRef, useState } from 'react';
import { GuestUser, RegisterEntry } from '../types';
import { exportElementsToPdf, PdfReadyResult } from '../utils/pdfExport';
import { dt, gn } from '../utils/pedhinamuEngine';
import {
  buildRegisterHTML,
  getYearRows,
  mergeBackupEntries,
  readRegister,
  todayISO,
  writeRegister,
} from '../utils/register';

interface RegisterScreenProps {
  user: GuestUser;
  onBackHome: () => void;
  onPdfReady: (result: PdfReadyResult) => void;
}

export function RegisterScreen({ user, onBackHome, onPdfReady }: RegisterScreenProps) {
  const [entries, setEntries] = useState<RegisterEntry[]>(() => readRegister());
  const nowYear = todayISO().slice(0, 4);

  const years = useMemo(() => {
    const set = new Set<string>([nowYear]);
    entries.forEach((x) => {
      if (x.date && x.date.length >= 4) set.add(x.date.slice(0, 4));
    });
    return [...set].sort().reverse();
  }, [entries, nowYear]);

  const [selectedYear, setSelectedYear] = useState<string>(nowYear);
  const effectiveYear = years.includes(selectedYear) ? selectedYear : nowYear;

  const yearEntries = useMemo(
    () => getYearRows(entries, effectiveYear),
    [entries, effectiveYear]
  );

  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);

  const regoutRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cleanupRegisterPrint = () => {
    document.body.classList.remove('preg', 'pm-land', 'pm-port');
    document.getElementById('regpage')?.remove();
  };

  useEffect(() => {
    return () => {
      cleanupRegisterPrint();
    };
  }, []);

  const persistEntries = (next: RegisterEntry[]) => {
    if (!writeRegister(next)) {
      setStatusMsg({ kind: 'err', text: 'રજીસ્ટરમાં નોંધ સાચવી શકાઈ નથી' });
      return false;
    }
    setEntries(next);
    return true;
  };

  const handleRemarkChange = (key: string, value: string) => {
    const next = entries.map((item) => (item.key === key ? { ...item, remark: value } : item));
    setEntries(next);
    writeRegister(next);
  };

  const handleRemarkBlur = (key: string, value: string) => {
    const trimmed = value.trim();
    const next = entries.map((item) => (item.key === key ? { ...item, remark: trimmed } : item));
    persistEntries(next);
  };

  const handleConfirmDelete = (key: string) => {
    const next = entries.filter((item) => item.key !== key);
    persistEntries(next);
    setConfirmDeleteKey(null);
  };

  const handlePrintRegisterPdf = async () => {
    if (!yearEntries.length) {
      setStatusMsg({ kind: 'err', text: 'આ વર્ષમાં કોઈ નોંધ નથી' });
      return;
    }
    setStatusMsg(null);
    cleanupRegisterPrint();
    setPdfProgress('PDF તૈયાર થઈ રહી છે…');

    try {
      const result = await exportElementsToPdf({
        title: `પેઢીનામા રજીસ્ટર - ${effectiveYear}`,
        holderId: 'regout',
        onProgress: setPdfProgress,
        source: (holder) => {
          const tmp = document.createElement('div');
          tmp.innerHTML = buildRegisterHTML(effectiveYear, entries, user);
          const h1 = tmp.querySelector('h1');
          const sub = tmp.querySelector('.sub');
          const tbl = tmp.querySelector('table');
          const rows = tbl ? [...tbl.tBodies[0].rows] : [];
          const pages: HTMLElement[] = [];

          const mk = (first: boolean) => {
            const q = document.createElement('div');
            q.className = 'regpg';
            if (first) {
              if (h1) q.append(h1);
              if (sub) q.append(sub);
            }
            if (tbl) {
              const t = tbl.cloneNode(false) as HTMLTableElement;
              const cg = tbl.querySelector('colgroup');
              if (cg) t.append(cg.cloneNode(true));
              if (tbl.tHead) t.append(tbl.tHead.cloneNode(true));
              t.append(document.createElement('tbody'));
              q.append(t);
            }
            holder.append(q);
            pages.push(q);
            return q;
          };

          let q = mk(true);
          rows.forEach((r) => {
            const tb = q.querySelector('tbody');
            if (!tb) return;
            tb.append(r);
            if (q.scrollHeight > q.clientHeight + 1 && tb.rows.length > 1) {
              r.remove();
              q = mk(false);
              q.querySelector('tbody')?.append(r);
            }
          });

          pages.forEach((pp, i) =>
            pp.insertAdjacentHTML('beforeend', `<div class="pno">Page ${i + 1} of ${pages.length}</div>`)
          );
          return pages;
        },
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

  const handleBackup = () => {
    const name = `pedhinamu-register-${todayISO()}.json`;
    const latest = readRegister();
    const text = JSON.stringify(latest);
    const win = window as unknown as { AndroidApp?: { saveFile?: (n: string, t: string) => void } };
    if (win.AndroidApp?.saveFile) {
      win.AndroidApp.saveFile(name, text);
      setStatusMsg({ kind: 'ok', text: `બેકઅપ ફાઈલ સાચવાઈ: ${name}` });
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMsg({ kind: 'ok', text: `બેકઅપ ફાઈલ ડાઉનલોડ થઈ: ${name}` });
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const jsonText = await file.text();
      const latest = readRegister();
      const { entries: merged, added } = mergeBackupEntries(latest, jsonText);
      if (persistEntries(merged)) {
        setStatusMsg({ kind: 'ok', text: `${gn(added)} નોંધ ઉમેરાઈ` });
      }
    } catch {
      setStatusMsg({ kind: 'err', text: 'આ સાચી બેકઅપ ફાઈલ નથી' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <div className="no-print min-h-screen flex flex-col max-w-md lg:max-w-4xl mx-auto pb-10">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 bg-light-background/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                cleanupRegisterPrint();
                onBackHome();
              }}
              aria-label="પાછળ જાઓ"
              title="પાછળ"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-150 hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                cleanupRegisterPrint();
                onBackHome();
              }}
              aria-label="હોમ સ્ક્રીન પર જાઓ"
              title="હોમ"
              className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant transition-colors duration-150 hover:bg-light-surface-container-high shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                home
              </span>
            </button>
            <div className="flex flex-col min-w-0 pl-1">
              <h1 className="text-[20px] leading-[28px] font-bold text-light-on-surface truncate">
                પેઢીનામા રજીસ્ટર
              </h1>
              <span className="text-[12px] leading-[18px] text-light-on-surface-variant truncate">
                {user.sejo} · {user.taluka}, {user.dist}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-light-secondary-container text-light-on-secondary-container text-[11px] leading-[16px] font-semibold shrink-0 whitespace-nowrap tabular-nums">
            કુલ: {gn(yearEntries.length)}
          </span>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-5 flex flex-col gap-4">
          {/* Year Filter + PDF Export Card */}
          <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold text-light-on-surface">
                વર્ષ (જાન્યુઆરી થી ડીસેમ્બર)
              </span>
              <select
                value={effectiveYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setStatusMsg(null);
                }}
                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface font-semibold focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center justify-between text-[13px] font-bold text-light-on-surface">
              <span>કુલ પેઢીનામાં : {gn(yearEntries.length)}</span>
            </div>

            <button
              type="button"
              onClick={handlePrintRegisterPdf}
              disabled={Boolean(pdfProgress)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-bold shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                picture_as_pdf
              </span>
              <span>{pdfProgress || 'રજીસ્ટરની PDF બનાવો (A4 આડું)'}</span>
            </button>
          </section>

          {/* Status Message */}
          {statusMsg && (
            <div
              role="status"
              className={`rounded-[14px] border px-4 py-3 text-[13px] font-semibold ${
                statusMsg.kind === 'err'
                  ? 'bg-light-error-container border-light-error/30 text-light-on-error-container'
                  : 'bg-success-container border-success/30 text-on-success-container'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* Entries List */}
          <div className="flex flex-col gap-3">
            {yearEntries.length === 0 ? (
              <div className="rounded-[20px] bg-light-surface-container border border-light-outline-variant/60 p-6 text-center text-[14px] text-light-on-surface-variant">
                વર્ષ {effectiveYear} માટે હજુ કોઈ નોંધ રજીસ્ટરમાં નથી.
                <br />
                પેઢીનામું PDF સેવ કરશો એટલે અહીં આપમેળે નોંધ ઉમેરાશે.
              </div>
            ) : (
              yearEntries.map((item, idx) => {
                const isConfirming = confirmDeleteKey === item.key;
                return (
                  <div
                    key={item.key}
                    className="rounded-[18px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="text-[15px] font-bold text-light-on-surface">
                          {idx + 1}. {item.app.name} — {dt(item.date)}
                        </span>
                        <span className="text-[12px] text-light-on-surface-variant">
                          {item.type} • {item.use} • {item.app.village} •{' '}
                          <span className="font-mono font-semibold">{item.code}</span>
                        </span>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={item.remark}
                      maxLength={150}
                      onChange={(e) => handleRemarkChange(item.key, e.target.value)}
                      onBlur={(e) => handleRemarkBlur(item.key, e.target.value)}
                      placeholder="રીમાર્ક લખો"
                      className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-[14px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />

                    {!isConfirming ? (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(item.key)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container text-light-error text-[12px] font-semibold hover:bg-light-error-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            delete
                          </span>
                          <span>નોંધ કાઢી નાખો</span>
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-[12px] bg-light-error-container/70 border border-light-error/30 p-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-light-on-error-container">
                          {item.app.name} ની નોંધ કાઢી નાખવી છે?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface text-[12px] font-semibold border border-light-outline-variant"
                          >
                            રદ કરો
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item.key)}
                            className="px-3 py-1 rounded-full bg-light-error text-white text-[12px] font-semibold"
                          >
                            હા, કાઢો
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Backup & Restore Card */}
          <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
            <div className="flex flex-col gap-1">
              <h2 className="text-[16px] font-bold text-light-on-surface">બેકઅપ</h2>
              <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                નોંધ ફક્ત આ ફોનમાં સચવાય છે. સમયાંતરે બેકઅપ લઈ સુરક્ષિત રાખો.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleBackup}
                className="flex-1 min-w-[160px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[13px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>બેકઅપ ફાઈલ સાચવો</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 min-w-[160px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container-high text-light-on-surface text-[13px] font-semibold hover:bg-light-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  upload_file
                </span>
                <span>બેકઅપ પાછો લાવો</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleRestoreFile}
                className="hidden"
              />
            </div>
          </section>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                cleanupRegisterPrint();
                onBackHome();
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
            >
              <span>← પાછળ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                cleanupRegisterPrint();
                onBackHome();
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                home
              </span>
              <span>હોમ</span>
            </button>
          </div>
        </main>
      </div>

      {/* Top-level A4 Landscape Register print container outside .no-print wrapper */}
      <div id="regout" ref={regoutRef} />
    </>
  );
}
