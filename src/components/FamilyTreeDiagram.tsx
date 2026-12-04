import { HeirNode, PedhinamuFormData } from '../types';
import { toGujaratiDigits } from '../utils/gujarati';
import { ago, dshow, isMinor, kidsOf, STATUS_LABELS } from '../utils/pedhinamuEngine';

interface FamilyTreeDiagramProps {
  data: PedhinamuFormData;
  compact?: boolean;
}

function HeirBranch({ heir, index, isLast }: { heir: HeirNode; index: number; isLast: boolean }) {
  const isDead = heir.dead;
  const displayName = heir.name.trim() || `વારસદાર ${toGujaratiDigits(index + 1)}`;
  const deathInfo = isDead
    ? heir.dmode === 'years'
      ? heir.dyears
        ? ago(heir)
        : ''
      : dshow(heir) || heir.dtext
    : '';

  return (
    <div className="relative pl-6 pb-3 last:pb-0">
      <span
        aria-hidden="true"
        className={`absolute left-2.5 top-0 w-px bg-light-outline-variant ${
          isLast ? 'h-5' : 'bottom-0'
        }`}
      />
      <span
        aria-hidden="true"
        className="absolute left-2.5 top-5 w-3.5 h-px bg-light-outline-variant"
      />

      <div
        className={`rounded-[12px] border px-3 py-2 flex flex-col gap-0.5 ${
          isDead
            ? 'bg-light-surface-variant/35 border-light-outline-variant'
            : 'bg-light-surface-container-lowest border-light-outline-variant'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-bold text-light-on-surface">
            {isMinor(heir) ? 'સગીર ' : ''}
            {displayName}
          </span>
          <span
            className={`text-[11px] font-semibold shrink-0 ${
              isDead ? 'text-light-primary' : 'text-success'
            }`}
          >
            {isDead ? 'મરણ પામેલ' : 'હયાત'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-light-on-surface-variant tabular-nums">
          <span>{heir.rel.trim() || 'સંબંધ'}</span>
          {!isDead && heir.age && (
            <>
              <span aria-hidden="true">·</span>
              <span>ઉ.વ. {toGujaratiDigits(heir.age)}</span>
            </>
          )}
          {isDead && deathInfo && (
            <>
              <span aria-hidden="true">·</span>
              <span>મરણ: {deathInfo}</span>
            </>
          )}
          {isDead && heir.fam && (
            <>
              <span aria-hidden="true">·</span>
              <span>{STATUS_LABELS[heir.fam]}</span>
            </>
          )}
        </div>
      </div>

      {isDead && kidsOf(heir).length > 0 && (
        <div className="mt-2 ml-2">
          {kidsOf(heir).map((sub, subIdx, arr) => (
            <HeirBranch
              key={sub.id}
              heir={sub}
              index={subIdx}
              isLast={subIdx === arr.length - 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FamilyTreeDiagram({ data, compact = false }: FamilyTreeDiagramProps) {
  const isHayati = data.type === 'hayati';
  const rootName = isHayati
    ? data.app.name.trim() || 'અરજદાર (હયાત)'
    : data.dead.name.trim() || 'મુખ્ય ગુજરનાર';

  const deadTime =
    !isHayati &&
    (data.dead.dmode === 'years'
      ? data.dead.dyears
        ? `મરણ :- ${ago(data.dead)}`
        : ''
      : dshow(data.dead) || data.dead.dtext
        ? `મરણ તારીખ :- ${dshow(data.dead) || data.dead.dtext}`
        : '');

  return (
    <div className={`flex flex-col ${compact ? 'gap-2.5' : 'gap-3'}`}>
      <div className="rounded-[14px] bg-light-surface-variant/60 border border-light-primary/35 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[11px] font-semibold text-light-primary">
            {isHayati ? 'અરજદાર (હયાત)' : 'મુખ્ય ગુજરનાર'}
          </span>
          <span className="text-[15px] font-bold text-light-on-surface truncate">
            {rootName}
          </span>
          {deadTime && (
            <span className="text-[11px] text-light-on-surface-variant tabular-nums">
              {deadTime}
            </span>
          )}
        </div>
        <span className="material-symbols-outlined text-[22px] text-light-primary shrink-0" aria-hidden="true">
          account_tree
        </span>
      </div>

      {data.heirs.length > 0 ? (
        <div className="pl-2 pt-1">
          {data.heirs.map((heir, idx) => (
            <HeirBranch
              key={heir.id}
              heir={heir}
              index={idx}
              isLast={idx === data.heirs.length - 1}
            />
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-light-on-surface-variant px-2">
          વારસદારની વિગત ઉમેરતા અહીં ફેમિલી ટ્રી દેખાશે.
        </p>
      )}
    </div>
  );
}
