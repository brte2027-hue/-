import { DeceasedFamStatus, HeirNode } from '../types';
import { toGujaratiDigits } from '../utils/gujarati';
import { noKids, STATUS_LABELS } from '../utils/pedhinamuEngine';
import { DeathFields } from './DeathFields';
import { DocProofSlots } from './DocProofSlots';

interface HeirEditorProps {
  heir: HeirNode;
  index: number;
  wifeOnly?: boolean;
  onChange: (updated: HeirNode) => void;
  onRemove: () => void;
}

export function HeirEditor({
  heir,
  index,
  wifeOnly = false,
  onChange,
  onRemove,
}: HeirEditorProps) {
  const update = (patch: Partial<HeirNode>) => {
    onChange({ ...heir, ...patch });
  };

  return (
    <div className="rounded-[14px] bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold text-light-primary">
          વારસદાર {toGujaratiDigits(index + 1)}
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-[12px] font-semibold text-light-error hover:underline"
        >
          દૂર કરો
        </button>
      </div>

      {/* નામ */}
      <label className="flex flex-col gap-1">
        <span className="text-[13px] font-semibold text-light-on-surface">નામ</span>
        <input
          type="text"
          value={heir.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="પૂરું નામ"
          className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        />
      </label>

      {/* સંબંધ */}
      {wifeOnly ? (
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">સંબંધ</span>
          <select
            value={heir.rel || 'પત્ની'}
            onChange={(e) => update({ rel: e.target.value })}
            className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option value="પત્ની">પત્ની</option>
            <option value="પુત્રવધૂ">પુત્રવધૂ</option>
          </select>
        </label>
      ) : (
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">
            સંબંધ (પત્ની, પુત્ર, પુત્રી...)
          </span>
          <input
            type="text"
            value={heir.rel}
            onChange={(e) => update({ rel: e.target.value })}
            placeholder="દા.ત. પત્ની, પુત્ર, પુત્રી"
            className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>
      )}

      {/* ઉંમર & વાલી */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">
            ઉંમર (ખબર ન હોય તો ખાલી રાખો)
          </span>
          <input
            type="number"
            min={0}
            max={120}
            inputMode="numeric"
            value={heir.age}
            onChange={(e) => update({ age: e.target.value })}
            placeholder="ઉંમર"
            className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface">
            સગીર હોય તો વાલીનું નામ (ખાલી રાખશો તો આપમેળે)
          </span>
          <input
            type="text"
            value={heir.guardian}
            onChange={(e) => update({ guardian: e.target.value })}
            placeholder="વાલીનું નામ"
            className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </label>
      </div>

      {/* સ્થિતિ */}
      <label className="flex flex-col gap-1">
        <span className="text-[13px] font-semibold text-light-on-surface">સ્થિતિ</span>
        <select
          value={heir.dead ? '1' : ''}
          onChange={(e) => update({ dead: e.target.value === '1' })}
          className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        >
          <option value="">હયાત</option>
          <option value="1">મરણ પામેલ</option>
        </select>
      </label>

      {heir.dead ? (
        <div className="mt-1 pt-2.5 border-t border-light-outline-variant/60 flex flex-col gap-3">
          <DeathFields
            dmode={heir.dmode}
            dtext={heir.dtext}
            dyears={heir.dyears}
            onChange={(patch) => update(patch)}
          />

          <DocProofSlots
            label="મરણનો પુરાવો"
            docs={heir.deathdocs}
            onChange={(deathdocs) => update({ deathdocs })}
          />

          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">
              મરણ પામનારની સ્થિતિ (પસંદ કરો તે જ છપાશે)
            </span>
            <select
              value={heir.fam}
              onChange={(e) => update({ fam: e.target.value as DeceasedFamStatus })}
              className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 text-[15px] text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option value="">-- કંઈ નહીં --</option>
              <option value="unmarried">{STATUS_LABELS.unmarried}</option>
              <option value="nochild">{STATUS_LABELS.nochild}</option>
            </select>
          </label>

          {!noKids(heir) && (
            <p className="text-[12px] leading-[18px] text-light-primary font-medium">
              આ વ્યક્તિના વારસદાર, મુખ્ય વારસદારોની યાદી પછી નીચે ઉમેરો.
            </p>
          )}
        </div>
      ) : (
        <DocProofSlots
          label="ઓળખકાર્ડ"
          docs={heir.iddocs}
          onChange={(iddocs) => update({ iddocs })}
        />
      )}
    </div>
  );
}
