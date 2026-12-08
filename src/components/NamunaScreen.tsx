import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { GuestUser, IdType, NamunaDocId, NamunaFolderKey } from '../types';
import {
  createInitialNamunaDocData,
  NAMUNA_DOCS,
  NAMUNA_FOLDERS,
  NamunaCommonData,
  NamunaDirs,
  NamunaDocData,
  NamunaPanchPerson,
  NamunaPhotoPerson,
  renderNamunaToContainer,
  todayISOLocal,
  WATER_SOURCES,
} from '../utils/namunaEngine';
import { gn, ID_TYPES } from '../utils/pedhinamuEngine';
import { RearCameraGpsPhoto } from './RearCameraGpsPhoto';

interface NamunaScreenProps {
  user: GuestUser;
  initialFolder: NamunaFolderKey | null;
  initialDocId: NamunaDocId | null;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
  onBackHome: () => void;
}

type RowCol = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'tel' | 'date';
  options?: (string | [string, string])[];
};

const INPUT_CLASS =
  'w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none';

const N2A_COLS: RowCol[] = [
  { key: 'a', label: '૧ અનુ. નંબર' },
  { key: 'b', label: '૨ જમીનનું વર્ણન' },
  { key: 'c', label: '૩ આપેલ જમીનનું ક્ષેત્રફળ ચો.મી.' },
  { key: 'd', label: '૪ પટાની જાત અને શરતો' },
  { key: 'e', label: '૫ કબજા કિંમતની રકમ / સલામી' },
  { key: 'f', label: '૬ દર વર્ષે વસૂલ લેવાની રકમ' },
  { key: 'g', label: '૭ પટાની મુદત' },
  { key: 'h', label: '૮ મંજુરીનો હુકમ નંબર અને તારીખ' },
  { key: 'i', label: '૯ નમૂના નં. ૩ક-અ / નવા નમૂના નં. ૨ ની નીચેનો અનુ. નં.' },
  { key: 'j', label: '૧૦ પ્રથમ પટે રાખનારનું નામ' },
  { key: 'k', label: '૧૧ શેરો' },
];

const N2B_COLS: RowCol[] = [
  { key: 'a', label: '૧ અનુ. નંબર' },
  { key: 'b', label: '૨ (મૂળ પ્લોટ ધારકનું નામ) વેચનારનું નામ' },
  { key: 'c', label: '૩ (હક્ક ધારણ કરનારનું નામ) ખરીદનારનું નામ' },
  { key: 'd', label: '૪ સર્વે નંબર / ટી.પી. નંબર / એફ.પી. નંબર' },
  { key: 'e', label: '૫ પ્લોટ નંબર / ક્ષેત્રફળ' },
  { key: 'f', label: '૬ દસ્તાવેજ નંબર / તારીખ' },
  { key: 'g', label: '૭ નોંધની સ્થિતિ' },
];

const N12_CROP_COLS: RowCol[] = [
  { key: 'y', label: 'વર્ષ' },
  { key: 's', label: 'મોસમ' },
  { key: 'c', label: 'પાકનું નામ' },
  { key: 'a', label: 'પાકનો વિસ્તાર (હે.આરે.ચો.મી)' },
  { key: 'i', label: 'સિંચાઈનો સ્ત્રોત અને સિંચાઈનું સાધન' },
];

const N16A_COLS: RowCol[] = [
  { key: 'no', label: 'નમુના નં. ૧૬ ના રજીસ્ટરનો નંબર (મરજીયાત)' },
  { key: 'name', label: 'ખાતેદારનું નામ' },
  { key: 'place', label: 'સ્થળ (રેવન્યુ સર્વે નંબરની વિગત)' },
  { key: 'kind', label: 'પાકો કે કાચો', options: [['', '— પસંદ કરો —'], 'પાકો', 'કાચો'] },
  { key: 'use', label: 'શા કામ માટે ઉપયોગ થાય છે', options: ['ખેતીમાં પિયત માટે'] },
  {
    key: 'gov',
    label: 'સરકારી કે ખાનગી',
    options: [['', '— પસંદ કરો —'], 'સરકારી', 'ખાનગી', 'અન્ય'],
  },
  { key: 'rem', label: 'શેરો (વિગત લખાયેલ હોય તો જ ભરવી)' },
];

function getDocTabs(docId: NamunaDocId): string[] {
  switch (docId) {
    case 'n2a':
    case 'n2b':
      return ['પ્રારંભિક વિગત', 'અરજદાર', 'વિગત', 'PDF'];
    case 'n12':
      return ['પ્રારંભિક વિગત', 'અરજદાર', 'જમીન / પાક', 'પંચ-૧', 'પંચ-૨', 'PDF'];
    case 'n16a':
      return ['પ્રારંભિક વિગત', 'અરજદાર', 'સાધનોની વિગત', 'PDF'];
    case 'n16b':
    case 'chat':
      return ['પ્રારંભિક વિગત', 'અરજદાર', 'વિગત', 'PDF'];
    case 'n16c':
      return [
        'પ્રારંભિક વિગત',
        'અરજદાર',
        'સાધન / જમીન',
        'ચતુર્દિશા',
        'પંચ-૧',
        'પંચ-૨',
        'સ્થળનો ફોટો',
        'PDF',
      ];
  }
}

export function NamunaScreen({
  user,
  initialFolder,
  initialDocId,
  backHandlerRef,
  onBackHome,
}: NamunaScreenProps) {
  const [folder, setFolder] = useState<NamunaFolderKey | null>(initialFolder);
  const [activeDocId, setActiveDocId] = useState<NamunaDocId | null>(initialDocId);

  const [common, setCommon] = useState<NamunaCommonData>(() => ({
    seja: user.sejo || '',
    village: '',
    taluka: user.taluka || '',
    dist: user.dist || '',
    name: '',
    mobile: '',
    date: todayISOLocal(),
  }));

  const [docData, setDocData] = useState<NamunaDocData>(() =>
    initialDocId ? createInitialNamunaDocData(initialDocId) : {}
  );
  const [appPhoto, setAppPhoto] = useState<NamunaPhotoPerson>({});
  const [step, setStep] = useState<number>(0);
  const [renderedReady, setRenderedReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const nmoutRef = useRef<HTMLDivElement>(null);
  const savedZoomRef = useRef<string>('');
  const tabNavRef = useRef<HTMLElement>(null);
  const originalTitleRef = useRef<string>(typeof document !== 'undefined' ? document.title : '');

  useEffect(() => {
    setCommon((prev) => ({
      ...prev,
      seja: prev.seja || user.sejo || '',
      taluka: prev.taluka || user.taluka || '',
      dist: prev.dist || user.dist || '',
    }));
  }, [user.sejo, user.taluka, user.dist]);

  useEffect(() => {
    setFolder(initialFolder);
    setActiveDocId(initialDocId);
    setDocData(initialDocId ? createInitialNamunaDocData(initialDocId) : {});
    setAppPhoto({});
    setStep(0);
    setRenderedReady(false);
    setErrorMsg('');
    savedZoomRef.current = '';
    if (nmoutRef.current) {
      nmoutRef.current.innerHTML = '';
      nmoutRef.current.style.zoom = '';
    }
  }, [initialFolder, initialDocId]);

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
    setRenderedReady(false);
    setErrorMsg('');
    savedZoomRef.current = '';
    if (nmoutRef.current) {
      nmoutRef.current.innerHTML = '';
      nmoutRef.current.style.zoom = '';
    }
  };

  const openDocument = (id: NamunaDocId) => {
    setActiveDocId(id);
    setDocData(createInitialNamunaDocData(id));
    setAppPhoto({});
    setStep(0);
    clearPreview();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackAction = (): boolean => {
    if (!activeDocId) {
      onBackHome();
      return true;
    }
    if (step > 0) {
      setStep((s) => Math.max(0, s - 1));
      window.scrollTo({ top: 0, behavior: 'instant' });
      return true;
    }
    if (folder) {
      clearPreview();
      setActiveDocId(null);
      setStep(0);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return true;
    }
    onBackHome();
    return true;
  };

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = handleBackAction;
    return () => {
      backHandlerRef.current = null;
    };
  });

  const tabs = useMemo(() => (activeDocId ? getDocTabs(activeDocId) : []), [activeDocId]);
  const docMeta = activeDocId ? NAMUNA_DOCS[activeDocId] : null;
  const activeTabName = tabs[step] || '';

  useEffect(() => {
    if (!tabNavRef.current) return;
    const btn = tabNavRef.current.children[step] as HTMLElement | undefined;
    btn?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }, [step, activeDocId]);

  const updateCommon = (patch: Partial<NamunaCommonData>) => {
    setCommon((prev) => ({ ...prev, ...patch }));
    clearPreview();
  };

  const updateDoc = (patch: Partial<NamunaDocData>) => {
    setDocData((prev) => ({ ...prev, ...patch }));
    clearPreview();
  };

  const updateDirs = (patch: Partial<NamunaDirs>) => {
    setDocData((prev) => ({
      ...prev,
      dirs: { e: '', w: '', n: '', s: '', ...(prev.dirs || {}), ...patch },
    }));
    clearPreview();
  };

  const updatePanch = (which: 'p1' | 'p2', patch: Partial<NamunaPanchPerson>) => {
    setDocData((prev) => ({
      ...prev,
      [which]: { ...(prev[which] || {}), ...patch },
    }));
    clearPreview();
  };

  const handleBuildPdf = () => {
    if (!activeDocId || !docMeta || !nmoutRef.current) return;
    const miss: string[] = [];
    if (!common.village.trim()) miss.push('ગામનું નામ');
    if (!common.taluka.trim()) miss.push('તાલુકો');
    if (!common.dist.trim()) miss.push('જીલ્લો');
    if (!common.seja.trim()) miss.push('સેજાનું નામ');
    if (miss.length > 0) {
      setErrorMsg('ભરવાનું બાકી: ' + miss.join(', '));
      setRenderedReady(false);
      return;
    }
    setErrorMsg('');
    nmoutRef.current.classList.remove('hidden');
    nmoutRef.current.classList.add('block');
    nmoutRef.current.scrollLeft = 0;
    renderNamunaToContainer(nmoutRef.current, activeDocId, common, docData, appPhoto);
    setRenderedReady(true);
    setTimeout(() => {
      nmoutRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handlePrintPdf = () => {
    if (!docMeta) return;
    document.body.classList.remove('preg', 'pdocs', 'pm-land', 'pm-port', 'pnm');
    document.getElementById('regpage')?.remove();
    const styleEl = document.createElement('style');
    styleEl.id = 'regpage';
    styleEl.textContent = `@page{size:letter ${
      docMeta.land ? 'landscape' : 'portrait'
    };margin:0!important;@top-left{content:none!important}@top-center{content:none!important}@top-right{content:none!important}@bottom-left{content:none!important}@bottom-center{content:none!important}@bottom-right{content:none!important}}`;
    document.head.append(styleEl);
    document.body.classList.add('pnm', docMeta.land ? 'pm-land' : 'pm-port');
    const cleanTitle =
      [docMeta.fname, common.village, common.name]
        .filter(Boolean)
        .map((x) => String(x).trim())
        .join(' - ')
        .replace(/[\\/:*?"<>|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || docMeta.fname;
    document.title = cleanTitle;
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

  // Folder sub-menu view (e.g., નમૂનો ૨ / નમૂનો ૧૬)
  if (!activeDocId && folder) {
    const folderInfo = NAMUNA_FOLDERS[folder];
    return (
      <div className="no-print min-h-screen flex flex-col max-w-md lg:max-w-4xl mx-auto px-4 lg:px-8 py-4 lg:py-6 gap-5 pb-10">
        <header className="sticky top-0 z-20 -mx-4 lg:-mx-8 px-4 lg:px-8 py-3 bg-light-background/95 backdrop-blur-sm border-b border-light-outline-variant/60 flex items-center gap-2">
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
              {folderInfo.title}
            </h1>
            <span className="text-[12px] text-light-on-surface-variant truncate">
              સરળ મહેસૂલી સેવા
            </span>
          </div>
        </header>

        <div className="flex flex-col gap-3">
          {folderInfo.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openDocument(item.id)}
              className="group text-left rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm transition-all duration-150 hover:border-light-primary hover:shadow-md active:scale-[0.99]"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-[14px] bg-light-primary-container/15 text-light-primary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                    description
                  </span>
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[16px] leading-[22px] font-bold text-light-on-surface">
                    {item.title}
                  </span>
                  <span className="text-[13px] leading-[18px] text-light-on-surface-variant">
                    {item.subtitle}
                  </span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[20px] text-light-on-surface-variant group-hover:text-light-primary shrink-0"
                aria-hidden="true"
              >
                chevron_right
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const renderRowsEditor = (
    rows: Record<string, string>[],
    cols: RowCol[],
    addLabel: string,
    onRowsChange: (next: Record<string, string>[]) => void,
    defaults?: Record<string, string>
  ) => (
    <div className="flex flex-col gap-3">
      {rows.map((row, idx) => (
        <div
          key={idx}
          className="rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-bold text-light-secondary">ક્રમ {gn(idx + 1)}</span>
            <button
              type="button"
              onClick={() => onRowsChange(rows.filter((_, i) => i !== idx))}
              className="px-3 py-1 rounded-full bg-light-error-container text-light-on-error-container text-[12px] font-semibold"
            >
              દૂર કરો
            </button>
          </div>
          {cols.map((col) => (
            <label key={col.key} className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">{col.label}</span>
              {col.options ? (
                <select
                  value={
                    row[col.key] ??
                    (Array.isArray(col.options[0]) ? col.options[0][0] : col.options[0])
                  }
                  onChange={(e) => {
                    const next = rows.map((item, i) =>
                      i === idx ? { ...item, [col.key]: e.target.value } : item
                    );
                    onRowsChange(next);
                  }}
                  className={INPUT_CLASS}
                >
                  {col.options.map((opt) => {
                    const [val, lbl] = Array.isArray(opt) ? opt : [opt, opt];
                    return (
                      <option key={val} value={val}>
                        {lbl}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type={col.type || 'text'}
                  value={row[col.key] || ''}
                  onChange={(e) => {
                    const next = rows.map((item, i) =>
                      i === idx ? { ...item, [col.key]: e.target.value } : item
                    );
                    onRowsChange(next);
                  }}
                  className={INPUT_CLASS}
                />
              )}
            </label>
          ))}
        </div>
      ))}

      <button
        type="button"
        onClick={() => onRowsChange([...rows, { ...(defaults || {}) }])}
        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-high text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-highest transition-colors"
      >
        {addLabel}
      </button>
    </div>
  );

  const renderDirFields = () => {
    const dirs = docData.dirs || { e: '', w: '', n: '', s: '' };
    const entries: { key: keyof NamunaDirs; label: string }[] = [
      { key: 'e', label: 'પૂર્વ તરફ (સ.નં./ખાતેદારનું ખેતર/રસ્તો/સીમાડાની વિગત)' },
      { key: 'w', label: 'પશ્ચિમ તરફ (સ.નં./ખાતેદારનું ખેતર/રસ્તો/સીમાડાની વિગત)' },
      { key: 'n', label: 'ઉત્તર તરફ (સ.નં./ખાતેદારનું ખેતર/રસ્તો/સીમાડાની વિગત)' },
      { key: 's', label: 'દક્ષિણ તરફ (સ.નં./ખાતેદારનું ખેતર/રસ્તો/સીમાડાની વિગત)' },
    ];
    return (
      <div className="flex flex-col gap-3">
        {entries.map((item) => (
          <label key={item.key} className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">{item.label}</span>
            <input
              type="text"
              value={dirs[item.key]}
              onChange={(e) => updateDirs({ [item.key]: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        ))}
      </div>
    );
  };

  const renderPanchForm = (which: 'p1' | 'p2', photoToo: boolean) => {
    const p = docData[which] || {};
    return (
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">પૂરું નામ</span>
          <input
            type="text"
            value={p.name || ''}
            onChange={(e) => updatePanch(which, { name: e.target.value })}
            className={INPUT_CLASS}
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">ઉંમર</span>
            <input
              type="number"
              value={p.age || ''}
              onChange={(e) => updatePanch(which, { age: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">ધંધો / વ્યવસાય</span>
            <input
              type="text"
              value={p.job || ''}
              onChange={(e) => updatePanch(which, { job: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">રહેવાસી (ગામ)</span>
          <input
            type="text"
            value={p.addr || ''}
            onChange={(e) => updatePanch(which, { addr: e.target.value })}
            className={INPUT_CLASS}
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">તાલુકો</span>
            <input
              type="text"
              value={p.taluka || ''}
              onChange={(e) => updatePanch(which, { taluka: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">જીલ્લો</span>
            <input
              type="text"
              value={p.dist || ''}
              onChange={(e) => updatePanch(which, { dist: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">
            મોબાઈલ નંબર (મરજીયાત)
          </span>
          <input
            type="tel"
            value={p.mobile || ''}
            onChange={(e) => updatePanch(which, { mobile: e.target.value })}
            className={INPUT_CLASS}
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">ઓળખકાર્ડનો પ્રકાર</span>
            <select
              value={p.idtype || ''}
              onChange={(e) => updatePanch(which, { idtype: e.target.value as IdType })}
              className={INPUT_CLASS}
            >
              <option value="">-- પસંદ કરો --</option>
              {Object.entries(ID_TYPES).map(([k, val]) => (
                <option key={k} value={k}>
                  {val[0]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">
              ઓળખકાર્ડ નંબર (મરજીયાત)
            </span>
            <input
              type="text"
              value={p.idno || ''}
              onChange={(e) => updatePanch(which, { idno: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        </div>
        {photoToo && (
          <RearCameraGpsPhoto
            label="પંચનો લાઈવ ફોટો (પાછળના કેમેરાથી, GPS સાથે)"
            photo={p.photo}
            geo={p.geo}
            onChange={(photo, geo) => updatePanch(which, { photo, geo })}
          />
        )}
      </div>
    );
  };

  return (
    <>
      <div className="no-print min-h-screen flex flex-col max-w-md lg:max-w-4xl mx-auto pb-28 lg:pb-12">
        {/* Sticky Header & Step Tabs */}
        <header className="sticky top-0 z-20 bg-light-background/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-4 lg:px-8 py-3 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleBackAction}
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
                <h1 className="text-[18px] leading-[24px] font-bold text-light-on-surface truncate">
                  {docMeta?.title || ''}
                </h1>
                <span className="text-[12px] text-light-on-surface-variant truncate">
                  સરળ મહેસૂલી સેવા
                </span>
              </div>
            </div>

            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-success-container text-on-success-container text-[11px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
              QR સુરક્ષિત
            </span>
          </div>

          <nav
            ref={tabNavRef}
            aria-label="દસ્તાવેજ સ્ટેપ્સ"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {tabs.map((label, idx) => {
              const active = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setStep(idx);
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] leading-[16px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                  }`}
                >
                  {gn(idx + 1)}. {label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Active Step Card */}
        <main className="flex-1 px-4 lg:px-8 py-4 lg:py-6 flex flex-col gap-4">
          <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm">
            {activeTabName === 'પ્રારંભિક વિગત' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સેજાનું નામ</span>
                  <input
                    type="text"
                    value={common.seja}
                    onChange={(e) => updateCommon({ seja: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">ગામનું નામ</span>
                  <input
                    type="text"
                    value={common.village}
                    onChange={(e) => updateCommon({ village: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">તાલુકાનું નામ</span>
                  <input
                    type="text"
                    value={common.taluka}
                    onChange={(e) => updateCommon({ taluka: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">જીલ્લાનું નામ</span>
                  <input
                    type="text"
                    value={common.dist}
                    onChange={(e) => updateCommon({ dist: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">તારીખ</span>
                  <input
                    type="date"
                    value={common.date}
                    onChange={(e) => updateCommon({ date: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
              </>
            )}

            {activeTabName === 'અરજદાર' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">અરજદારનું નામ</span>
                  <input
                    type="text"
                    value={common.name}
                    onChange={(e) => updateCommon({ name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    મોબાઈલ નંબર (મરજીયાત)
                  </span>
                  <input
                    type="tel"
                    value={common.mobile}
                    onChange={(e) => updateCommon({ mobile: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                {docMeta?.photoApp && (
                  <RearCameraGpsPhoto
                    label="અરજદારનો લાઈવ ફોટો (પાછળના કેમેરાથી, GPS સાથે)"
                    photo={appPhoto.photo}
                    geo={appPhoto.geo}
                    onChange={(photo, geo) => {
                      setAppPhoto({ photo, geo });
                      clearPreview();
                    }}
                  />
                )}
              </>
            )}

            {activeDocId === 'n2a' &&
              activeTabName === 'વિગત' &&
              renderRowsEditor(docData.rows || [], N2A_COLS, '+ નવી પંક્તિ', (rows) =>
                updateDoc({ rows })
              )}

            {activeDocId === 'n2b' &&
              activeTabName === 'વિગત' &&
              renderRowsEditor(docData.rows || [], N2B_COLS, '+ નવી પંક્તિ', (rows) =>
                updateDoc({ rows })
              )}

            {activeDocId === 'n12' && activeTabName === 'જમીન / પાક' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    સર્વે નંબરનો પ્રકાર
                  </span>
                  <select
                    value={docData.skind || 'નવો'}
                    onChange={(e) =>
                      updateDoc({ skind: e.target.value as 'નવો' | 'જુનો' })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="નવો">નવો</option>
                    <option value="જુનો">જુનો</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સર્વે નંબર</span>
                  <input
                    type="text"
                    value={docData.sno || ''}
                    onChange={(e) => updateDoc({ sno: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                {(docData.skind || 'નવો') === 'નવો' && (
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-light-on-surface">
                      જુનો સર્વે નંબર
                    </span>
                    <input
                      type="text"
                      value={docData.sold || ''}
                      onChange={(e) => updateDoc({ sold: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>
                )}
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    કુલ ક્ષેત્રફળ (હે.આર.ચો.મી)
                  </span>
                  <input
                    type="text"
                    value={docData.area || ''}
                    onChange={(e) => updateDoc({ area: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    હાલના ખાતેદારોના નામ
                  </span>
                  <input
                    type="text"
                    value={docData.owners || ''}
                    onChange={(e) => updateDoc({ owners: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <h2 className="text-[16px] font-bold text-light-on-surface pt-2">પાકની વિગતો</h2>
                {renderRowsEditor(docData.crops || [], N12_CROP_COLS, '+ પાક ઉમેરો', (crops) =>
                  updateDoc({ crops })
                )}
              </>
            )}

            {activeDocId === 'n12' && activeTabName === 'પંચ-૧' && (
              <>
                <label className="flex items-start gap-2.5 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!docData.usePhoto}
                    onChange={(e) => updateDoc({ usePhoto: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-light-primary shrink-0"
                  />
                  <span className="text-[13px] font-semibold text-light-on-surface leading-snug">
                    પંચોના ફોટા લેવા (મરજીયાત; ફોટો ન લો તો ફોટાની જગ્યાએ ઓળખકાર્ડની વિગત છપાશે)
                  </span>
                </label>
                {renderPanchForm('p1', !!docData.usePhoto)}
              </>
            )}

            {activeDocId === 'n12' &&
              activeTabName === 'પંચ-૨' &&
              renderPanchForm('p2', !!docData.usePhoto)}

            {activeDocId === 'n16a' && activeTabName === 'સાધનોની વિગત' && (
              <>
                {renderRowsEditor(
                  docData.rows || [],
                  N16A_COLS,
                  '+ ખાતેદાર ઉમેરો',
                  (rows) => updateDoc({ rows }),
                  { kind: '', use: 'ખેતીમાં પિયત માટે', gov: '' }
                )}
                <label className="flex flex-col gap-1 pt-2">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    તૈયાર કર્યા તારીખ
                  </span>
                  <input
                    type="date"
                    value={docData.prep || todayISOLocal()}
                    onChange={(e) => updateDoc({ prep: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    ટેબલ નીચેનું લખાણ (આધાર)
                  </span>
                  <select
                    value={docData.basis || ''}
                    onChange={(e) => updateDoc({ basis: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="">— પસંદ કરો —</option>
                    <option value="અસલ રજીસ્ટર પરથી ખરી નકલ">અસલ રજીસ્ટર પરથી ખરી નકલ</option>
                    <option value="સ્થળ ખાત્રીના આધારે">સ્થળ ખાત્રીના આધારે</option>
                    <option value="અસલ રજીસ્ટર પરથી ખરી નકલ / સ્થળ ખાત્રીના આધારે">
                      અસલ રજીસ્ટર પરથી ખરી નકલ / સ્થળ ખાત્રીના આધારે
                    </option>
                  </select>
                </label>
              </>
            )}

            {activeDocId === 'n16b' && activeTabName === 'વિગત' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    ખાતેદારનું નામ (શ્રી)
                  </span>
                  <input
                    type="text"
                    value={docData.owner || ''}
                    onChange={(e) => updateDoc({ owner: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સર્વે નં.</span>
                  <input
                    type="text"
                    value={docData.sno || ''}
                    onChange={(e) => updateDoc({ sno: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    હાલ પિયત કયા સાધનમાંથી થાય છે
                  </span>
                  <select
                    value={docData.src || WATER_SOURCES[0]}
                    onChange={(e) => updateDoc({ src: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    {WATER_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">પિયતનું સાધન</span>
                  <select
                    value={docData.mode || 'own'}
                    onChange={(e) => updateDoc({ mode: e.target.value as 'own' | 'other' })}
                    className={INPUT_CLASS}
                  >
                    <option value="own">આ જ સર્વે નંબરમાં સાધન છે</option>
                    <option value="other">
                      લાગુ સર્વે નંબરમાં સાધન છે (આ સર્વે નં. માં પિયતનું સાધન નથી)
                    </option>
                  </select>
                </label>
                {docData.mode === 'other' && (
                  <div className="rounded-[16px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        લાગુ સર્વેનું ગામ
                      </span>
                      <input
                        type="text"
                        value={docData.v2 || ''}
                        onChange={(e) => updateDoc({ v2: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          તાલુકો
                        </span>
                        <input
                          type="text"
                          value={docData.t2 || ''}
                          onChange={(e) => updateDoc({ t2: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          જીલ્લો
                        </span>
                        <input
                          type="text"
                          value={docData.j2 || ''}
                          onChange={(e) => updateDoc({ j2: e.target.value })}
                          className={INPUT_CLASS}
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        ખાતેદારનું નામ (શ્રી)
                      </span>
                      <input
                        type="text"
                        value={docData.o2 || ''}
                        onChange={(e) => updateDoc({ o2: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        સર્વે નં.
                      </span>
                      <input
                        type="text"
                        value={docData.s2 || ''}
                        onChange={(e) => updateDoc({ s2: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">સાધન</span>
                      <select
                        value={docData.src2 || WATER_SOURCES[0]}
                        onChange={(e) => updateDoc({ src2: e.target.value })}
                        className={INPUT_CLASS}
                      >
                        {WATER_SOURCES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    ખાત્રી કેવી રીતે કરી
                  </span>
                  <select
                    value={docData.ver || 'રેકર્ડથી ખાત્રી કરી/સ્થળ ખાત્રી કરી'}
                    onChange={(e) => updateDoc({ ver: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="રેકર્ડથી ખાત્રી કરી">રેકર્ડથી ખાત્રી કરી</option>
                    <option value="સ્થળ ખાત્રી કરી">સ્થળ ખાત્રી કરી</option>
                    <option value="રેકર્ડથી ખાત્રી કરી/સ્થળ ખાત્રી કરી">
                      રેકર્ડથી ખાત્રી કરી/સ્થળ ખાત્રી કરી
                    </option>
                  </select>
                </label>
              </>
            )}

            {activeDocId === 'n16c' && activeTabName === 'સાધન / જમીન' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સાધન</span>
                  <select
                    value={docData.src || WATER_SOURCES[0]}
                    onChange={(e) => updateDoc({ src: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    {WATER_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-light-on-surface">ખાતા નંબર</span>
                    <input
                      type="text"
                      value={docData.khata || ''}
                      onChange={(e) => updateDoc({ khata: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-light-on-surface">સર્વે નંબર</span>
                    <input
                      type="text"
                      value={docData.sno || ''}
                      onChange={(e) => updateDoc({ sno: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    ક્ષેત્રફળ (હે-આરે-ચો.મી)
                  </span>
                  <input
                    type="text"
                    value={docData.area || ''}
                    onChange={(e) => updateDoc({ area: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    સાધન કઈ દિશાએ આવેલ છે (દિશાનું નામ)
                  </span>
                  <input
                    type="text"
                    value={docData.dir || ''}
                    onChange={(e) => updateDoc({ dir: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">
                    કરવામાં આવ્યાની તારીખ (દિવસ/મહિના/વર્ષ પહેલા)
                  </span>
                  <input
                    type="text"
                    value={docData.when || ''}
                    onChange={(e) => updateDoc({ when: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">ઊંડાઈ (ફૂટ)</span>
                  <input
                    type="text"
                    value={docData.depth || ''}
                    onChange={(e) => updateDoc({ depth: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">પાણીની સ્થિતિ</span>
                  <select
                    value={docData.water || 'પિયત લાયક પાણી થઈ આવેલ છે'}
                    onChange={(e) => updateDoc({ water: e.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="પિયત લાયક પાણી થઈ આવેલ છે">પિયત લાયક પાણી થઈ આવેલ છે</option>
                    <option value="પિયત લાયક પાણી સંગ્રહ કરેલ છે">
                      પિયત લાયક પાણી સંગ્રહ કરેલ છે
                    </option>
                  </select>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-light-on-surface">
                      અરજદારની ઉંમર (ઉ.વ.)
                    </span>
                    <input
                      type="number"
                      value={docData.age || ''}
                      onChange={(e) => updateDoc({ age: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-bold text-light-on-surface">
                      અરજદારનો ધંધો
                    </span>
                    <input
                      type="text"
                      value={docData.job || ''}
                      onChange={(e) => updateDoc({ job: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
              </>
            )}

            {activeDocId === 'n16c' && activeTabName === 'ચતુર્દિશા' && renderDirFields()}

            {activeDocId === 'n16c' && activeTabName === 'પંચ-૧' && renderPanchForm('p1', true)}

            {activeDocId === 'n16c' && activeTabName === 'પંચ-૨' && renderPanchForm('p2', true)}

            {activeDocId === 'n16c' && activeTabName === 'સ્થળનો ફોટો' && (
              <>
                <p className="text-[13px] text-light-on-surface-variant">
                  સાધનના સ્થળનો લાઈવ લોકેશન સાથેનો ફોટો (પાછળના કેમેરાથી).
                </p>
                <RearCameraGpsPhoto
                  label="સ્થળનો ફોટો"
                  photo={docData.site?.photo}
                  geo={docData.site?.geo}
                  onChange={(photo, geo) => updateDoc({ site: { photo, geo } })}
                />
              </>
            )}

            {activeDocId === 'chat' && activeTabName === 'વિગત' && (
              <>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">ખાતેદાર શ્રી</span>
                  <input
                    type="text"
                    value={docData.owner || ''}
                    onChange={(e) => updateDoc({ owner: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સર્વે નંબર</span>
                  <input
                    type="text"
                    value={docData.sno || ''}
                    onChange={(e) => updateDoc({ sno: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </label>
                {renderDirFields()}
              </>
            )}

            {activeTabName === 'PDF' && (
              <>
                <p className="text-[13px] text-light-on-surface-variant">
                  બધી વિગત ભર્યા પછી &quot;PDF તૈયાર કરો&quot; દબાવો. નીચે પ્રિવ્યુ આવશે, પછી &quot;PDF સેવ
                  કરો&quot;.
                </p>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-[13px] font-semibold"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleBuildPdf}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-bold shadow-sm hover:bg-light-primary-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                      description
                    </span>
                    <span>PDF તૈયાર કરો</span>
                  </button>

                  {renderedReady && (
                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-success text-white text-[15px] font-bold shadow-sm hover:opacity-90 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                        download
                      </span>
                      <span>PDF સેવ કરો</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </section>

          {/* Desktop Navigation Row */}
          <div className="hidden lg:flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleBackAction}
              className="min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-high text-light-on-surface text-[15px] font-semibold hover:bg-light-surface-container-highest transition-colors"
            >
              ← પાછળ
            </button>
            {step < tabs.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  setStep((s) => Math.min(tabs.length - 1, s + 1));
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
              >
                આગળ વધો →
              </button>
            )}
          </div>
        </main>

        {/* Mobile Sticky Bottom Bar */}
        <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackAction}
              className="min-h-[48px] px-5 py-3 rounded-full bg-light-surface-container-high text-light-on-surface text-[15px] font-semibold hover:bg-light-surface-container-highest transition-colors"
            >
              ← પાછળ
            </button>
            {step < tabs.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStep((s) => Math.min(tabs.length - 1, s + 1));
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
              >
                આગળ વધો →
              </button>
            ) : (
              <button
                type="button"
                onClick={renderedReady ? handlePrintPdf : handleBuildPdf}
                className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[15px] font-semibold shadow-sm transition-colors ${
                  renderedReady
                    ? 'bg-success text-white hover:opacity-90'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                <span>{renderedReady ? 'PDF સેવ કરો' : 'PDF તૈયાર કરો'}</span>
              </button>
            )}
          </div>
        </footer>
      </div>

      {/* Printable & Preview Container */}
      <div
        id="nmout"
        ref={nmoutRef}
        className={renderedReady ? 'block pb-24 lg:pb-10' : 'hidden'}
      />
    </>
  );
}
