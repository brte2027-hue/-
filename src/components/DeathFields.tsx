import React from 'react';
import { DeathMode } from '../types';
import { digits } from '../utils/pedhinamuEngine';

interface DeathFieldsProps {
  dmode: DeathMode;
  dtext: string;
  dyears: string;
  onChange: (patch: { dmode?: DeathMode; dtext?: string; dyears?: string }) => void;
}

export function DeathFields({ dmode, dtext, dyears, onChange }: DeathFieldsProps) {
  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const native = e.nativeEvent as InputEvent;
    const isDelete = (native?.inputType || '').startsWith('delete');
    let v = digits(e.target.value);
    if (!isDelete) {
      if (/^\d{8}$/.test(v)) {
        v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
      } else if (/^(\d\d|\d\d\/\d\d)$/.test(v)) {
        v = `${v}/`;
      }
    }
    onChange({ dtext: v.slice(0, 10) });
  };

  return (
    <div className="flex flex-col gap-2.5">
      <label className="flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
          મરણ સમય કેવી રીતે લખવો
        </span>
        <select
          value={dmode}
          onChange={(e) => onChange({ dmode: e.target.value as DeathMode })}
          className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
        >
          <option value="date">તારીખ (DD/MM/YYYY)</option>
          <option value="years">અમુક વર્ષ અગાઉ</option>
        </select>
      </label>

      {dmode === 'years' ? (
        <label className="flex flex-col gap-1">
          <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
            કેટલાં વર્ષ અગાઉ
          </span>
          <input
            type="number"
            min={0}
            max={120}
            inputMode="numeric"
            value={dyears}
            onChange={(e) => onChange({ dyears: e.target.value })}
            placeholder="દા.ત. ૫"
            className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-[15px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
          />
          {dyears.trim() && (
            <span className="text-[12px] text-light-on-surface-variant">
              દસ્તાવેજમાં છપાશે: <strong>આશરે {digits(dyears)} વર્ષ અગાઉ</strong>
            </span>
          )}
        </label>
      ) : (
        <label className="flex flex-col gap-1">
          <span className="text-[13px] leading-[18px] font-semibold text-light-on-surface">
            મરણ તારીખ (DD/MM/YYYY)
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={dtext}
            onChange={handleDateInput}
            placeholder="DD/MM/YYYY"
            className="w-full rounded-[12px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-[15px] text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
          />
        </label>
      )}
    </div>
  );
}
