import { GuestUser, PedhinamuFormData, RegisterEntry, RegisterPerson } from '../types';
import { digits, dt, esc, kidsOf, serials } from './pedhinamuEngine';

export const REG_KEY = 'saral-register';

export function todayISO(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function readRegister(): RegisterEntry[] {
  try {
    const raw = localStorage.getItem(REG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisterEntry[]) : [];
  } catch {
    return [];
  }
}

export function writeRegister(entries: RegisterEntry[]): boolean {
  try {
    localStorage.setItem(REG_KEY, JSON.stringify(entries));
    return true;
  } catch {
    return false;
  }
}

export function savePedhinamuToRegister(data: PedhinamuFormData, code: string): boolean {
  if (!code) return false;
  const isHayati = data.type === 'hayati';
  const nos = serials(data.heirs);
  const useVal =
    data.oth.use === 'જમીન' || data.oth.use === 'મિલકત' || data.oth.use === 'જાતિના દાખલા'
      ? data.oth.use
      : 'જમીન';

  const man = (p: {
    name?: string;
    addr?: string;
    taluka?: string;
    dist?: string;
    mobile?: string;
  }): RegisterPerson => ({
    name: p.name || '',
    village: p.addr || '',
    taluka: p.taluka || data.taluka || '',
    dist: p.dist || data.dist || '',
    mobile: digits(p.mobile),
  });

  const names: string[] = [];
  (function walk(list: typeof data.heirs) {
    list.forEach((x) => {
      const idx = (nos.get(x) || 1) - 1;
      names[idx] = `${nos.get(x) || 0}. ${x.name} (${x.rel}${x.dead ? ', મૈયત' : ''})`;
      if (x.dead) walk(kidsOf(x));
    });
  })(data.heirs);

  const o = data.oth;
  const basis =
    o.basis === 'self'
      ? 'સ્વ-ઘોષણા' + (o.selfdate ? ', તા. ' + dt(o.selfdate) : '')
      : [
          'સોગંદનામું',
          o.stamp && 'સ્ટેમ્પ રૂ. ' + o.stamp,
          o.notary && 'નોટરી ' + o.notary,
          o.serial && 'સીરીયલ ' + o.serial,
          o.book && 'બુક ' + o.book,
          o.pg && 'પેજ ' + o.pg,
          o.adate && 'તા. ' + dt(o.adate),
        ]
          .filter(Boolean)
          .join(', ');

  const date = todayISO();
  const appMan = man(data.app);
  const deadName = isHayati ? '' : data.dead.name;

  const rec: RegisterEntry = {
    date,
    type: isHayati ? 'હયાતી' : 'વારસાઈ',
    use: `${useVal} માટે`,
    app: appMan,
    dead: deadName,
    names,
    panch: [man(data.p1), man(data.p2)],
    basis,
    code,
    remark: '',
    land:
      useVal === 'જાતિના દાખલા'
        ? null
        : {
            village: o.lvillage || data.village || data.app.addr || '',
            taluka: o.ltaluka || data.taluka || data.app.taluka || '',
            dist: o.ldist || data.dist || data.app.dist || '',
            khata: useVal === 'જમીન' ? o.khata || '' : null,
            survey: useVal === 'જમીન' ? o.survey || '' : null,
            property: useVal === 'મિલકત' ? o.property || '' : null,
          },
    key: [date.slice(0, 4), isHayati ? 'હયાતી' : 'વારસાઈ', `${useVal} માટે`, appMan.name, appMan.village, deadName].join('|'),
  };

  const all = readRegister();
  const old = all.find((x) => x.key === rec.key);
  if (old) {
    Object.assign(old, rec, { date: old.date, remark: old.remark });
  } else {
    all.push(rec);
  }
  return writeRegister(all);
}

export function getYearRows(entries: RegisterEntry[], year: string): RegisterEntry[] {
  return entries
    .filter((x) => x.date.startsWith(year))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function useCellHTML(x: RegisterEntry): string {
  const l = x.land;
  const row = (name: string, v: string | null | undefined) =>
    v === null || v === undefined ? '' : `<br>${name}: ${esc(v || '—')}`;
  return (
    `<b>${esc(x.type)} માટે</b><br>${esc(x.use)}` +
    (l
      ? row('મોજે', l.village) +
        row('તા.', l.taluka) +
        row('જીલ્લો', l.dist) +
        row('ખાતા નં.', l.khata) +
        row('સ.નં.', l.survey) +
        row('મિલકત', l.property)
      : '') +
    (x.dead ? `<br>મૈયત: ${esc(x.dead)}` : '')
  );
}

export function buildRegisterHTML(
  year: string,
  entries: RegisterEntry[],
  user: GuestUser | null
): string {
  const rows = getYearRows(entries, year);
  const man = (p: RegisterPerson) =>
    `<b>${esc(p.name)}</b><br>ગામ: ${esc(p.village)}<br>તાલુકા: ${esc(p.taluka)}<br>જીલ્લો: ${esc(p.dist)}<br>મો: ${esc(p.mobile || '—')}`;

  let body = '';
  rows.forEach((x, i) => {
    body += `<tr><td>${i + 1}</td><td>${dt(x.date)}</td><td>${man(x.app)}</td><td>${useCellHTML(x)}</td><td><b>કુલ: ${x.names.length}</b><br>${x.names.map(esc).join('<br>')}</td><td>૧) ${man(x.panch[0])}<br>૨) ${man(x.panch[1])}</td><td>${esc(x.basis)}</td><td>${esc(x.code)}</td><td>${esc(x.remark)}</td></tr>`;
  });

  const cols: [string, number][] = [
    ['અ.નં', 4],
    ['તારીખ', 7],
    ['અરજદારનું નામ અને સરનામું', 13],
    ['પેઢીનામાનો ઉપયોગ', 13],
    ['તમામ વારસદારોની સંખ્યા અને નામ', 18],
    ['સાક્ષીઓ', 14],
    ['સોગંદનામા / સ્વઘોષણાની વિગત', 12],
    ['સુરક્ષા કોડ', 9],
    ['રીમાર્ક', 10],
  ];

  return `<h1>પેઢીનામા રજીસ્ટર - વર્ષ ${esc(year)} (જાન્યુઆરી થી ડીસેમ્બર)</h1><div class="sub">સેજો: ${esc(user?.sejo || '')} • તાલુકો: ${esc(user?.taluka || '')} • જીલ્લો: ${esc(user?.dist || '')} • કુલ પેઢીનામાં: ${rows.length}</div><table><colgroup>${cols.map((c) => `<col style="width:${c[1]}%">`).join('')}</colgroup><thead><tr>${cols.map((c) => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
}

export function mergeBackupEntries(
  existing: RegisterEntry[],
  incomingJson: string
): { entries: RegisterEntry[]; added: number } {
  const parsed = JSON.parse(incomingJson);
  if (!Array.isArray(parsed)) throw new Error('invalid');
  const next = [...existing];
  let added = 0;
  for (const x of parsed) {
    if (
      !x ||
      typeof x !== 'object' ||
      !/^\d{4}-\d\d-\d\d$/.test(x.date) ||
      !x.key ||
      !x.app ||
      !Array.isArray(x.names) ||
      !Array.isArray(x.panch) ||
      x.panch.length !== 2
    ) {
      throw new Error('invalid');
    }
    if (!next.some((a) => a.key === x.key)) {
      next.push(x as RegisterEntry);
      added++;
    }
  }
  return { entries: next, added };
}
