import { IdType } from '../types';
import { ID_TYPES } from '../utils/pedhinamuEngine';
import { DocProofSlots } from './DocProofSlots';

interface IdFieldsProps {
  idtype: IdType;
  idno: string;
  docs: (string | null)[];
  onChange: (patch: { idtype?: IdType; idno?: string; docs?: (string | null)[] }) => void;
}

export function IdFields({ idtype, idno, docs, onChange }: IdFieldsProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <label className="flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
          ઓળખકાર્ડનો પ્રકાર (ફરજીયાત)
        </span>
        <select
          value={idtype}
          onChange={(e) => onChange({ idtype: e.target.value as IdType })}
          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        >
          <option value="">-- પસંદ કરો --</option>
          {(Object.entries(ID_TYPES) as [Exclude<IdType, ''>, [string, RegExp, string]][]).map(
            ([k, v]) => (
              <option key={k} value={k}>
                {v[0]}
              </option>
            )
          )}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
          ઓળખકાર્ડ નંબર (મરજીયાત)
        </span>
        <input
          type="text"
          value={idno}
          onChange={(e) => onChange({ idno: e.target.value })}
          placeholder={idtype && ID_TYPES[idtype][2] ? ID_TYPES[idtype][2] : 'ઓળખકાર્ડ નંબર'}
          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-[15px] text-light-on-surface placeholder:font-body placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        />
      </label>

      <DocProofSlots
        label="ઓળખકાર્ડ"
        docs={docs}
        onChange={(nextDocs) => onChange({ docs: nextDocs })}
      />
    </div>
  );
}
