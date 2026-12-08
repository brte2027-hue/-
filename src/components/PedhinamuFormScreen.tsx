import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ApplicantData,
  DeceasedData,
  HeirNode,
  OtherDetails,
  PanchData,
  PedhinamuFormData,
  PedhinamuType,
  PedhinamuUseType,
} from '../types';
import { createEmptyHeir, toGujaratiDigits } from '../utils/gujarati';
import {
  gn,
  noKids,
  normalizeUseType,
  PedhinamuLayoutMode,
  renderPedhinamuToContainer,
  renderProofsToContainer,
  serials,
  validatePedhinamu,
} from '../utils/pedhinamuEngine';
import { savePedhinamuToRegister } from '../utils/register';
import { DeathFields } from './DeathFields';
import { DocProofSlots } from './DocProofSlots';
import { FamilyTreeDiagram } from './FamilyTreeDiagram';
import { HeirEditor } from './HeirEditor';
import { IdFields } from './IdFields';
import { RearCameraGpsPhoto } from './RearCameraGpsPhoto';

interface PedhinamuFormScreenProps {
  formData: PedhinamuFormData;
  onChange: (updated: PedhinamuFormData) => void;
  onBackHome: () => void;
  onSaveRecord: (completed: PedhinamuFormData) => void;
}

const STEPS = [
  { id: 0, label: 'પ્રાથમિક વિગત' },
  { id: 1, label: 'અરજદાર' },
  { id: 2, label: 'અવસાન પામનાર' },
  { id: 3, label: 'વારસદાર' },
  { id: 4, label: 'પંચો' },
  { id: 5, label: 'અન્ય વિગત' },
  { id: 6, label: 'PDF' },
];

export function PedhinamuFormScreen({
  formData,
  onChange,
  onBackHome,
  onSaveRecord,
}: PedhinamuFormScreenProps) {
  const [step, setStep] = useState<number>(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [renderedCode, setRenderedCode] = useState<string>('');
  const [layoutMode, setLayoutMode] = useState<PedhinamuLayoutMode>('auto');
  const [renderMeta, setRenderMeta] = useState<{ pageCount: number; page1Landscape: boolean } | null>(null);
  const [showProofsPreview, setShowProofsPreview] = useState<boolean>(false);

  const outRef = useRef<HTMLDivElement>(null);
  const docsRef = useRef<HTMLDivElement>(null);
  const renderedDataRef = useRef<PedhinamuFormData | null>(null);
  const originalTitleRef = useRef<string>(typeof document !== 'undefined' ? document.title : '');

  const isHayati = formData.type === 'hayati';

  const usableSteps = useMemo(
    () => STEPS.filter((s) => !(s.id === 2 && isHayati)),
    [isHayati]
  );

  const activeStep = usableSteps.some((s) => s.id === step) ? step : usableSteps[0].id;
  const currentIdx = usableSteps.findIndex((s) => s.id === activeStep);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStep]);

  useEffect(() => {
    const title0 = originalTitleRef.current;
    const onAfterPrint = () => {
      document.body.classList.remove('pdocs', 'preg', 'pm-land', 'pm-port');
      document.getElementById('regpage')?.remove();
      document.title = title0;
    };
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('afterprint', onAfterPrint);
      document.body.classList.remove('pdocs', 'preg', 'pm-land', 'pm-port');
      document.getElementById('regpage')?.remove();
      document.title = title0;
    };
  }, []);

  const markDirty = (updated: PedhinamuFormData) => {
    setRenderedCode('');
    setRenderMeta(null);
    setShowProofsPreview(false);
    renderedDataRef.current = null;
    if (outRef.current) outRef.current.innerHTML = '';
    if (docsRef.current) docsRef.current.innerHTML = '';
    onChange(updated);
  };

  const handleGlobalField = (
    field: 'seja' | 'village' | 'taluka' | 'dist',
    rawValue: string
  ) => {
    const v = rawValue;
    const trimmed = v.trim();
    if (field === 'seja') {
      markDirty({
        ...formData,
        seja: v,
      });
    } else if (field === 'village') {
      markDirty({
        ...formData,
        village: v,
        app: { ...formData.app, addr: trimmed },
        p1: { ...formData.p1, addr: trimmed },
        p2: { ...formData.p2, addr: trimmed },
        oth: { ...formData.oth, place: trimmed },
      });
    } else if (field === 'taluka') {
      markDirty({
        ...formData,
        taluka: v,
        app: { ...formData.app, taluka: trimmed },
        p1: { ...formData.p1, taluka: trimmed },
        p2: { ...formData.p2, taluka: trimmed },
      });
    } else {
      markDirty({
        ...formData,
        dist: v,
        app: { ...formData.app, dist: trimmed },
        p1: { ...formData.p1, dist: trimmed },
        p2: { ...formData.p2, dist: trimmed },
      });
    }
  };

  const updateApp = (patch: Partial<ApplicantData>) => {
    markDirty({ ...formData, app: { ...formData.app, ...patch } });
  };

  const updateDead = (patch: Partial<DeceasedData>) => {
    markDirty({ ...formData, dead: { ...formData.dead, ...patch } });
  };

  const updatePanch = (which: 'p1' | 'p2', patch: Partial<PanchData>) => {
    markDirty({ ...formData, [which]: { ...formData[which], ...patch } });
  };

  const updateOth = (patch: Partial<OtherDetails>) => {
    markDirty({ ...formData, oth: { ...formData.oth, ...patch } });
  };

  const addHeir = () => {
    markDirty({
      ...formData,
      heirs: [...formData.heirs, createEmptyHeir(false)],
    });
  };

  const updateHeirInTree = (list: HeirNode[], id: string, updated: HeirNode): HeirNode[] =>
    list.map((h) => {
      if (h.id === id) return updated;
      if (h.kids.length) return { ...h, kids: updateHeirInTree(h.kids, id, updated) };
      return h;
    });

  const removeHeirInTree = (list: HeirNode[], id: string): HeirNode[] =>
    list
      .filter((h) => h.id !== id)
      .map((h) => (h.kids.length ? { ...h, kids: removeHeirInTree(h.kids, id) } : h));

  const addKidInTree = (list: HeirNode[], parentId: string): HeirNode[] =>
    list.map((h) => {
      if (h.id === parentId) {
        return { ...h, kids: [...h.kids, createEmptyHeir(h.fam === 'nochild')] };
      }
      if (h.kids.length) return { ...h, kids: addKidInTree(h.kids, parentId) };
      return h;
    });

  const updateHeir = (id: string, updated: HeirNode) => {
    markDirty({
      ...formData,
      heirs: updateHeirInTree(formData.heirs, id, updated),
    });
  };

  const removeHeir = (id: string) => {
    markDirty({
      ...formData,
      heirs: removeHeirInTree(formData.heirs, id),
    });
  };

  const addKidToParent = (parentId: string) => {
    markDirty({
      ...formData,
      heirs: addKidInTree(formData.heirs, parentId),
    });
  };

  const subHeirBlocks = useMemo(() => {
    const map = serials(formData.heirs);
    const list: { parent: HeirNode; serialNo: number }[] = [];
    map.forEach((n, h) => {
      if (h.dead && !noKids(h)) {
        list.push({ parent: h, serialNo: n });
      }
    });
    return list;
  }, [formData.heirs]);

  const runRenderPedhinamu = (modeOverride?: PedhinamuLayoutMode) => {
    const errs = validatePedhinamu(formData);
    setErrors(errs);
    setShowProofsPreview(false);
    document.body.classList.remove('pdocs', 'preg', 'pm-land', 'pm-port');
    document.getElementById('regpage')?.remove();

    if (outRef.current) {
      outRef.current.innerHTML = '';
      outRef.current.classList.remove('hidden');
      outRef.current.scrollLeft = 0;
    }
    setRenderedCode('');
    setRenderMeta(null);
    renderedDataRef.current = null;

    if (errs.length === 0 && outRef.current) {
      const completed: PedhinamuFormData = {
        ...formData,
        createdAt: new Date().toISOString(),
      };
      const result = renderPedhinamuToContainer(outRef.current, completed, {
        layoutMode: modeOverride ?? layoutMode,
      });
      renderedDataRef.current = completed;
      setRenderedCode(result.code);
      setRenderMeta({ pageCount: result.pageCount, page1Landscape: result.page1Landscape });
      onSaveRecord(completed);
      setTimeout(() => {
        outRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleMakePedhinamu = () => runRenderPedhinamu();

  const getFileBase = (d: PedhinamuFormData) =>
    [d.app.name, d.village.trim() || d.app.addr]
      .filter(Boolean)
      .map((x) => String(x).trim())
      .join(' - ')
      .replace(/[\\/:*?"<>|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'પેઢીનામું';

  const doPrint = (mode: 'all' | 'land' | 'port', printTitle: string) => {
    setShowProofsPreview(false);
    document.body.classList.remove('pdocs', 'preg', 'pm-land', 'pm-port');
    document.getElementById('regpage')?.remove();
    if (mode === 'land' || mode === 'port') {
      document.body.classList.add('pm-' + mode);
    }
    const pageMarginClear =
      'margin:0!important;@top-left{content:none!important}@top-center{content:none!important}@top-right{content:none!important}@bottom-left{content:none!important}@bottom-center{content:none!important}@bottom-right{content:none!important}';
    const styleEl = document.createElement('style');
    styleEl.id = 'regpage';
    styleEl.textContent =
      mode === 'land'
        ? `@page{size:letter landscape;${pageMarginClear}}`
        : `@page{size:letter portrait;${pageMarginClear}}`;
    document.head.append(styleEl);
    if (outRef.current) {
      outRef.current.classList.remove('hidden');
      outRef.current.scrollLeft = 0;
    }
    if (docsRef.current) {
      docsRef.current.classList.add('hidden');
    }
    document.title = printTitle;
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (outRef.current) outRef.current.scrollLeft = 0;
        document.documentElement.scrollLeft = 0;
        document.body.scrollLeft = 0;
        window.print();
      }, 120);
    });
  };

  const handlePrintPedhinamu = () => {
    const dataForSave = renderedDataRef.current || formData;
    savePedhinamuToRegister(dataForSave, renderedCode);
    const isLand = !!renderMeta?.page1Landscape;
    const base = getFileBase(dataForSave);
    doPrint(isLand ? 'land' : 'all', base + (isLand ? ' - પાનું ૧' : ''));
  };

  const handlePrintPage2 = () => {
    const dataForSave = renderedDataRef.current || formData;
    savePedhinamuToRegister(dataForSave, renderedCode);
    doPrint('port', getFileBase(dataForSave) + ' - પાનું ૨');
  };

  const handleMakeProofs = () => {
    if (!docsRef.current) return;
    document.body.classList.remove('preg', 'pm-land', 'pm-port');
    document.getElementById('regpage')?.remove();
    docsRef.current.classList.remove('hidden');
    docsRef.current.scrollLeft = 0;
    const res = renderProofsToContainer(docsRef.current, formData, renderedCode);
    if (!res.ok) {
      docsRef.current.classList.add('hidden');
      setErrors([res.error || 'પહેલાં "પેઢીનામું તૈયાર કરો" દબાવો (અરજી આ PDF ના પહેલા પાને આવશે)']);
      setShowProofsPreview(false);
      return;
    }
    setErrors([]);
    setShowProofsPreview(true);
    const styleEl = document.createElement('style');
    styleEl.id = 'regpage';
    styleEl.textContent =
      '@page{size:letter portrait;margin:0!important;@top-left{content:none!important}@top-center{content:none!important}@top-right{content:none!important}@bottom-left{content:none!important}@bottom-center{content:none!important}@bottom-right{content:none!important}}';
    document.head.append(styleEl);
    document.body.classList.add('pdocs');
    document.title = getFileBase(formData) + ' - અરજી';
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (docsRef.current) docsRef.current.scrollLeft = 0;
        document.documentElement.scrollLeft = 0;
        document.body.scrollLeft = 0;
        window.print();
      }, 120);
    });
  };

  const moveStep = (delta: number) => {
    const next = usableSteps[currentIdx + delta];
    if (next) setStep(next.id);
  };

  return (
    <>
      <div
        className={`no-print flex flex-col max-w-md lg:max-w-6xl mx-auto ${
          activeStep === 6 ? 'pb-4 lg:pb-6' : 'min-h-screen'
        }`}
      >
      {/* Sticky Header */}
      <header className="no-print sticky top-0 z-20 bg-light-background/95 backdrop-blur-sm border-b border-light-outline-variant/60 px-4 lg:px-8 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => (currentIdx > 0 ? moveStep(-1) : onBackHome())}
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
              onClick={onBackHome}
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
                વારસાઈ પેઢીનામું
              </h1>
              <span className="text-[12px] leading-[18px] text-light-on-surface-variant truncate">
                સરળ મહેસૂલી સેવા
              </span>
            </div>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-success-container text-on-success-container text-[11px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
            QR સુરક્ષિત
          </span>
        </div>

        {/* Step Navigation Tabs */}
        <nav aria-label="પેઢીનામું સ્ટેપ્સ" className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {usableSteps.map((s, idx) => {
            const active = s.id === activeStep;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] leading-[16px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-light-surface-container-high'
                }`}
              >
                {gn(idx + 1)}. {s.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 px-4 lg:px-8 py-4 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start ${
          activeStep === 6 ? 'pb-4 lg:pb-6' : 'pb-28 lg:pb-12'
        }`}
      >
        <div className={`${activeStep === 6 ? 'lg:col-span-12' : 'lg:col-span-7'} flex flex-col gap-4`}>
          {/* STEP 0: પ્રાથમિક વિગત */}
          {activeStep === 0 && (
            <div className="no-print flex flex-col gap-4">
              <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">સેજાનું નામ</span>
                  <input
                    type="text"
                    value={formData.seja || ''}
                    onChange={(e) => handleGlobalField('seja', e.target.value)}
                    placeholder="દા.ત. રાનેર સેજો"
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">ગામનું નામ</span>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => handleGlobalField('village', e.target.value)}
                    placeholder="દા.ત. રાનેર"
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">તાલુકાનું નામ</span>
                  <input
                    type="text"
                    value={formData.taluka}
                    onChange={(e) => handleGlobalField('taluka', e.target.value)}
                    placeholder="કાંકરેજ"
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-bold text-light-on-surface">જીલ્લાનું નામ</span>
                  <input
                    type="text"
                    value={formData.dist}
                    onChange={(e) => handleGlobalField('dist', e.target.value)}
                    placeholder="બનાસકાંઠા"
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </section>

              <section className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-2.5 shadow-sm">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[14px] font-bold text-light-on-surface">
                    પેઢીનામાનો પ્રકાર
                  </span>
                  <select
                    value={formData.type}
                    onChange={(e) => {
                      const nextType = e.target.value as PedhinamuType;
                      markDirty({ ...formData, type: nextType });
                      setStep(0);
                    }}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  >
                    <option value="varsai">વારસાઈ માટે પેઢીનામું</option>
                    <option value="hayati">હયાતીમાં હક દાખલ માટે પેઢીનામું</option>
                  </select>
                </label>

                {isHayati && (
                  <p className="rounded-[12px] bg-light-secondary-container px-3.5 py-2.5 text-[12px] leading-[18px] text-light-on-secondary-container font-medium">
                    ખાસ નોંધ: હયાતીમાં હક દાખલ વખતે મુખ્ય અવસાન પામનારની વિગતો ભરવાની રહેશે નહીં.
                  </p>
                )}
              </section>
            </div>
          )}

          {/* STEP 1: અરજદાર */}
          {activeStep === 1 && (
            <section className="no-print rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
              <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                અરજદાર
              </h2>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">પૂરું નામ</span>
                <input
                  type="text"
                  value={formData.app.name}
                  onChange={(e) => updateApp({ name: e.target.value })}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">ઉંમર</span>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    inputMode="numeric"
                    value={formData.app.age}
                    onChange={(e) => updateApp({ age: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">ધંધો</span>
                  <input
                    type="text"
                    value={formData.app.job}
                    onChange={(e) => updateApp({ job: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  રહેઠાણ (ગામ)
                </span>
                <input
                  type="text"
                  value={formData.app.addr}
                  onChange={(e) => updateApp({ addr: e.target.value })}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">તાલુકો</span>
                  <input
                    type="text"
                    value={formData.app.taluka}
                    onChange={(e) => updateApp({ taluka: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">જિલ્લો</span>
                  <input
                    type="text"
                    value={formData.app.dist}
                    onChange={(e) => updateApp({ dist: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </div>

              {!isHayati && (
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    ગુજરનાર અરજદારના શું થાય
                  </span>
                  <input
                    type="text"
                    value={formData.app.rel}
                    onChange={(e) => updateApp({ rel: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  મોબાઈલ નંબર (મરજીયાત)
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={formData.app.mobile}
                  onChange={(e) =>
                    updateApp({ mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-[16px] text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <IdFields
                idtype={formData.app.idtype}
                idno={formData.app.idno}
                docs={formData.app.docs}
                onChange={(patch) => updateApp(patch)}
              />

              <RearCameraGpsPhoto
                photo={formData.app.photo}
                geo={formData.app.geo}
                onChange={(photo, geo) => updateApp({ photo, geo })}
              />
            </section>
          )}

          {/* STEP 2: મુખ્ય ગુજરનાર */}
          {activeStep === 2 && !isHayati && (
            <section className="no-print rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
              <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                મુખ્ય ગુજરનાર
              </h2>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">પૂરું નામ</span>
                <input
                  type="text"
                  value={formData.dead.name}
                  onChange={(e) => updateDead({ name: e.target.value })}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">મરણ સ્થળ</span>
                <input
                  type="text"
                  value={formData.dead.place}
                  onChange={(e) => updateDead({ place: e.target.value })}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <DeathFields
                dmode={formData.dead.dmode}
                dtext={formData.dead.dtext}
                dyears={formData.dead.dyears}
                onChange={(patch) => updateDead(patch)}
              />

              <DocProofSlots
                label="મરણનો પુરાવો"
                docs={formData.dead.docs}
                onChange={(docs) => updateDead({ docs })}
              />
            </section>
          )}

          {/* STEP 3: વારસદારો (ફેમિલી ટ્રી) */}
          {activeStep === 3 && (
            <section className="no-print rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
              <div className="flex flex-col gap-1">
                <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                  વારસદારો (ફેમિલી ટ્રી)
                </h2>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  પહેલાં મુખ્ય વ્યક્તિના બધા વારસદાર ઉમેરો. કોઈ મરણ પામેલ હોય તો તેમના વારસદાર નીચે અલગ ખાનામાં ઉમેરવા.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {formData.heirs.map((heir, idx) => (
                  <HeirEditor
                    key={heir.id}
                    heir={heir}
                    index={idx}
                    onChange={(updated) => updateHeir(heir.id, updated)}
                    onRemove={() => removeHeir(heir.id)}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={addHeir}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  person_add
                </span>
                <span>+ વારસદાર ઉમેરો</span>
              </button>

              {subHeirBlocks.length > 0 && (
                <div id="subheirs" className="mt-2 pt-3 border-t border-light-outline-variant flex flex-col gap-3">
                  {subHeirBlocks.map(({ parent, serialNo }) => (
                    <div
                      key={parent.id}
                      className="rounded-[16px] bg-light-surface-container border border-light-outline-variant/80 p-3.5 flex flex-col gap-2.5"
                    >
                      <b className="text-[14px] font-bold text-light-on-surface">
                        ({gn(serialNo)}) {parent.name || ''} ના વારસદાર
                      </b>

                      <div className="flex flex-col gap-2.5">
                        {parent.kids.map((kid, kidIdx) => (
                          <HeirEditor
                            key={kid.id}
                            heir={kid}
                            index={kidIdx}
                            wifeOnly={parent.fam === 'nochild'}
                            onChange={(updatedKid) => updateHeir(kid.id, updatedKid)}
                            onRemove={() => removeHeir(kid.id)}
                          />
                        ))}
                      </div>

                      {!(parent.fam === 'nochild' && parent.kids.length > 0) && (
                        <button
                          type="button"
                          onClick={() => addKidToParent(parent.id)}
                          className="self-start inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-light-surface-variant text-light-primary text-[12px] font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors"
                        >
                          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                            subdirectory_arrow_right
                          </span>
                          <span>
                            {parent.fam === 'nochild'
                              ? '+ પત્ની / પુત્રવધૂ ઉમેરો'
                              : '+ આ વ્યક્તિના વારસદાર'}
                          </span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* STEP 4: પંચ-૧ અને પંચ-૨ */}
          {activeStep === 4 && (
            <div className="no-print flex flex-col gap-4">
              {(['p1', 'p2'] as const).map((key, idx) => {
                const p = formData[key];
                const title = idx === 0 ? 'પંચ-૧' : 'પંચ-૨';
                return (
                  <section
                    key={key}
                    className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm"
                  >
                    <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                      {title}
                    </h2>

                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        પૂરું નામ
                      </span>
                      <input
                        type="text"
                        value={p.name}
                        onChange={(e) => updatePanch(key, { name: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          આજની ઉંમર
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={120}
                          inputMode="numeric"
                          value={p.age}
                          onChange={(e) => updatePanch(key, { age: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          ધંધો
                        </span>
                        <input
                          type="text"
                          value={p.job}
                          onChange={(e) => updatePanch(key, { job: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        રહેવાસી (ગામ)
                      </span>
                      <input
                        type="text"
                        value={p.addr}
                        onChange={(e) => updatePanch(key, { addr: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          તાલુકો
                        </span>
                        <input
                          type="text"
                          value={p.taluka || ''}
                          onChange={(e) => updatePanch(key, { taluka: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[13px] font-semibold text-light-on-surface">
                          જીલ્લો
                        </span>
                        <input
                          type="text"
                          value={p.dist || ''}
                          onChange={(e) => updatePanch(key, { dist: e.target.value })}
                          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[16px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        મોબાઈલ નંબર (મરજીયાત)
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={p.mobile}
                        onChange={(e) =>
                          updatePanch(key, {
                            mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                          })
                        }
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-[16px] text-light-on-surface tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </label>

                    <IdFields
                      idtype={p.idtype}
                      idno={p.idno}
                      docs={p.docs}
                      onChange={(patch) => updatePanch(key, patch)}
                    />

                    {!isHayati && (
                      <label className="flex items-start gap-2.5 text-[13px] text-light-on-surface cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={p.confirm}
                          onChange={(e) => updatePanch(key, { confirm: e.target.checked })}
                          className="mt-1 rounded border-light-outline text-light-primary focus:ring-light-primary"
                        />
                        <span>
                          ઉંમર સરહદ પર હોય તો: ઓળખકાર્ડ જોઈ ખાતરી કરી છે કે મરણ તારીખે 18 વર્ષ પૂરાં હતાં
                        </span>
                      </label>
                    )}

                    <RearCameraGpsPhoto
                      photo={p.photo}
                      geo={p.geo}
                      onChange={(photo, geo) => updatePanch(key, { photo, geo })}
                    />
                  </section>
                );
              })}
            </div>
          )}

          {/* STEP 5: અન્ય વિગત */}
          {activeStep === 5 && (
            <section className="no-print rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
              <h2 className="text-[17px] leading-[24px] font-bold text-light-on-surface">
                અન્ય વિગત (ખાલી રાખશો તો હાથથી લખવાની જગ્યા રહેશે)
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">સ્થળ</span>
                  <input
                    type="text"
                    value={formData.oth.place}
                    onChange={(e) => updateOth({ place: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">તારીખ</span>
                  <input
                    type="date"
                    value={formData.oth.date}
                    onChange={(e) => updateOth({ date: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  પેઢીનામું શેના આધારે બનાવવું છે
                </span>
                <select
                  value={formData.oth.basis}
                  onChange={(e) =>
                    updateOth({ basis: e.target.value as 'affidavit' | 'self' })
                  }
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                >
                  <option value="affidavit">સોગંદનામાના આધારે</option>
                  <option value="self">સ્વ-ઘોષણાના આધારે</option>
                </select>
              </label>

              {formData.oth.basis === 'affidavit' ? (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        સ્ટેમ્પ પેપર રૂ.
                      </span>
                      <input
                        type="text"
                        value={formData.oth.stamp}
                        onChange={(e) => updateOth({ stamp: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        નોટરીશ્રીનું નામ
                      </span>
                      <input
                        type="text"
                        value={formData.oth.notary}
                        onChange={(e) => updateOth({ notary: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-light-on-surface">
                        સોગંદનામા સીરીયલ ક્રમાંક
                      </span>
                      <input
                        type="text"
                        value={formData.oth.serial}
                        onChange={(e) => updateOth({ serial: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-[14px] text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-light-on-surface">
                        બુક નં.
                      </span>
                      <input
                        type="text"
                        value={formData.oth.book}
                        onChange={(e) => updateOth({ book: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-[14px] text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-light-on-surface">
                        પેજ નં.
                      </span>
                      <input
                        type="text"
                        value={formData.oth.pg}
                        onChange={(e) => updateOth({ pg: e.target.value })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3 py-2 text-[14px] text-light-on-surface"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[13px] font-semibold text-light-on-surface">
                      સોગંદનામા તારીખ
                    </span>
                    <input
                      type="date"
                      value={formData.oth.adate}
                      onChange={(e) => updateOth({ adate: e.target.value })}
                      className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                    />
                  </label>
                </div>
              ) : (
                <label className="flex flex-col gap-1">
                  <span className="text-[13px] font-semibold text-light-on-surface">
                    સ્વ-ઘોષણાની તારીખ
                  </span>
                  <input
                    type="date"
                    value={formData.oth.selfdate}
                    onChange={(e) => updateOth({ selfdate: e.target.value })}
                    className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold text-light-on-surface">
                  રૂબરૂ જવાબ તારીખ
                </span>
                <input
                  type="date"
                  value={formData.oth.sdate}
                  onChange={(e) => updateOth({ sdate: e.target.value })}
                  className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                />
              </label>

              {(() => {
                const useVal = normalizeUseType(formData.oth.use);
                return (
                  <div className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[13px] font-semibold text-light-on-surface">
                        પેઢીનામાનો ઉપયોગ
                      </span>
                      <select
                        value={useVal}
                        onChange={(e) => updateOth({ use: e.target.value as PedhinamuUseType })}
                        className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      >
                        <option value="જમીન">જમીન માટે</option>
                        <option value="મિલકત">મિલકત માટે</option>
                        <option value="જાતિના દાખલા">જાતિના દાખલા માટે</option>
                      </select>
                    </label>

                    {useVal !== 'જાતિના દાખલા' && (
                      <div className="flex flex-col gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="text-[13px] font-semibold text-light-on-surface">
                            મોજે (ખાલી રાખો તો પ્રાથમિક વિગત મુજબ)
                          </span>
                          <input
                            type="text"
                            value={formData.oth.lvillage || ''}
                            onChange={(e) => updateOth({ lvillage: e.target.value })}
                            className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-3">
                          <label className="flex flex-col gap-1">
                            <span className="text-[13px] font-semibold text-light-on-surface">
                              તાલુકો (ખાલી રાખો તો પ્રાથમિક વિગત મુજબ)
                            </span>
                            <input
                              type="text"
                              value={formData.oth.ltaluka || ''}
                              onChange={(e) => updateOth({ ltaluka: e.target.value })}
                              className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[13px] font-semibold text-light-on-surface">
                              જીલ્લો (ખાલી રાખો તો પ્રાથમિક વિગત મુજબ)
                            </span>
                            <input
                              type="text"
                              value={formData.oth.ldist || ''}
                              onChange={(e) => updateOth({ ldist: e.target.value })}
                              className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                            />
                          </label>
                        </div>

                        {useVal === 'જમીન' && (
                          <div className="grid grid-cols-2 gap-3">
                            <label className="flex flex-col gap-1">
                              <span className="text-[13px] font-semibold text-light-on-surface">
                                ખાતા નં.
                              </span>
                              <input
                                type="text"
                                value={formData.oth.khata || ''}
                                onChange={(e) => updateOth({ khata: e.target.value })}
                                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-[13px] font-semibold text-light-on-surface">
                                બ્લોક / સર્વે નં.
                              </span>
                              <input
                                type="text"
                                value={formData.oth.survey || ''}
                                onChange={(e) => updateOth({ survey: e.target.value })}
                                className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                              />
                            </label>
                          </div>
                        )}

                        {useVal === 'મિલકત' && (
                          <label className="flex flex-col gap-1">
                            <span className="text-[13px] font-semibold text-light-on-surface">
                              મિલકતની વિગત
                            </span>
                            <input
                              type="text"
                              value={formData.oth.property || ''}
                              onChange={(e) => updateOth({ property: e.target.value })}
                              className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface"
                            />
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              <DocProofSlots
                label="જમીન / મિલકત / દાખલાનો પુરાવો"
                docs={formData.oth.docs}
                onChange={(docs) => updateOth({ docs })}
              />
            </section>
          )}

          {/* STEP 6: PDF બનાવો */}
          {activeStep === 6 && (
            <div className="flex flex-col gap-4">
              <section className="no-print rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col gap-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-[18px] leading-[26px] font-bold text-light-on-surface">
                    PDF બનાવો
                  </h2>
                  {renderMeta && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-success-container text-on-success-container text-[11px] font-semibold tabular-nums">
                      કુલ {gn(renderMeta.pageCount)} પેજ · પેજ ૧{' '}
                      {renderMeta.page1Landscape ? 'લેંડસ્કેપ' : 'પોર્ટ્રેટ'} · પેજ ૨ પોર્ટ્રેટ
                    </span>
                  )}
                </div>

                {/* Page 1 orientation mode selector */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant">
                    પેજ ૧ સાઈઝ:
                  </span>
                  {(
                    [
                      ['auto', 'ઓટો (૮ સુધી ૨ પેજ)'],
                      ['portrait', 'પોર્ટ્રેટ (વધારાનું પેજ)'],
                      ['landscape', 'પેજ ૧ લેંડસ્કેપ'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setLayoutMode(val);
                        if (renderedCode) runRenderPedhinamu(val);
                      }}
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold border transition-colors ${
                        layoutMode === val
                          ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleMakePedhinamu}
                    className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-[14px] font-bold shadow-sm hover:bg-light-primary-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      description
                    </span>
                    <span>પેઢીનામું તૈયાર કરો</span>
                  </button>

                  {renderedCode && (
                    <button
                      type="button"
                      onClick={handlePrintPedhinamu}
                      className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-success text-white text-[14px] font-bold shadow-sm hover:opacity-90 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        download
                      </span>
                      <span>
                        {renderMeta?.page1Landscape ? 'પાનું ૧ (આડું) PDF સેવ કરો' : 'PDF સેવ કરો'}
                      </span>
                    </button>
                  )}

                  {renderedCode && renderMeta?.page1Landscape && (
                    <button
                      type="button"
                      onClick={handlePrintPage2}
                      className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-success text-white text-[14px] font-bold shadow-sm hover:opacity-90 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        download
                      </span>
                      <span>પાનું ૨ (ઊભું) PDF સેવ કરો</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleMakeProofs}
                    className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold hover:bg-light-secondary hover:text-light-on-secondary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      photo_library
                    </span>
                    <span>અરજીની PDF બનાવો</span>
                  </button>
                </div>

                {renderedCode && renderMeta?.page1Landscape && (
                  <div
                    role="note"
                    className="rounded-[12px] bg-light-secondary-container/60 border border-light-outline-variant p-3 text-[13px] leading-[20px] text-light-on-surface font-medium"
                  >
                    ટ્રી મોટું હોવાથી પાનું ૧ આડું (Landscape) બન્યું છે. તેથી PDF બે ફાઈલમાં સેવ કરવી: પહેલાં &quot;પાનું ૧&quot;, પછી &quot;પાનું ૨&quot;. પાનું ૨ હંમેશા ઊભું રહેશે.
                  </div>
                )}

                {errors.length > 0 && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-light-error-container border border-light-error/30 p-3.5 text-[13px] leading-[20px] text-light-on-error-container font-medium flex flex-col gap-1"
                  >
                    {errors.map((err, i) => (
                      <div key={i}>• {err}</div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Desktop inline navigation controls */}
          <div className="no-print hidden lg:flex items-center gap-3 pt-2">
            {currentIdx > 0 && (
              <button
                type="button"
                onClick={() => moveStep(-1)}
                className="min-h-[48px] px-6 py-3 rounded-full bg-light-surface-container-high text-light-on-surface text-[15px] font-semibold hover:bg-light-surface-container-highest transition-colors"
              >
                ← પાછળ
              </button>
            )}
            {currentIdx < usableSteps.length - 1 && (
              <button
                type="button"
                onClick={() => moveStep(1)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-all active:scale-[0.99]"
              >
                <span>આગળ વધો →</span>
              </button>
            )}
          </div>
        </div>

        {/* Desktop Live Family Tree Preview (steps 0..5) */}
        {activeStep !== 6 && (
          <aside className="no-print hidden lg:flex lg:col-span-5 flex-col gap-4 sticky top-28">
            <div className="rounded-[20px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-surface-container-high">
                <div>
                  <h3 className="text-[16px] font-bold text-light-on-surface">
                    લાઈવ ફેમિલી ટ્રી પ્રિવ્યૂ
                  </h3>
                  <p className="text-[12px] text-light-on-surface-variant">
                    {formData.village || 'ગામ'} · {formData.taluka || 'તાલુકો'} ·{' '}
                    {formData.dist || 'જિલ્લો'}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
                  {formData.id}
                </span>
              </div>

              <FamilyTreeDiagram data={formData} compact />

              <div className="pt-3 border-t border-light-surface-container-high flex items-center justify-between text-[12px] text-light-on-surface-variant">
                <span>કુલ વારસદાર: {toGujaratiDigits(formData.heirs.length)}</span>
                <span>
                  પ્રકાર: {isHayati ? 'હયાતીમાં હક દાખલ' : 'વારસાઈ પેઢીનામું'}
                </span>
              </div>
            </div>
          </aside>
        )}
      </main>

      {/* Mobile Sticky Bottom Bar */}
      <footer className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-3">
        <div className="max-w-md mx-auto flex items-center gap-3">
          {currentIdx > 0 && (
            <button
              type="button"
              onClick={() => moveStep(-1)}
              className="min-h-[48px] px-5 py-3 rounded-full bg-light-surface-container-high text-light-on-surface text-[15px] font-semibold hover:bg-light-surface-container-highest transition-colors"
            >
              ← પાછળ
            </button>
          )}
          {currentIdx < usableSteps.length - 1 ? (
            <button
              type="button"
              onClick={() => moveStep(1)}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span>આગળ વધો →</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleMakePedhinamu}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary text-[15px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
            >
              <span>પેઢીનામું તૈયાર કરો</span>
            </button>
          )}
        </div>
      </footer>
      </div>

      {/* Top-level full-width print & preview containers outside max-w-md grid */}
      <div
        id="out"
        ref={outRef}
        className={activeStep !== 6 || showProofsPreview ? 'hidden' : 'pb-24 lg:pb-10'}
      />
      <div
        id="docs"
        ref={docsRef}
        className={activeStep !== 6 || !showProofsPreview ? 'hidden' : 'pb-24 lg:pb-10'}
      />
    </>
  );
}
