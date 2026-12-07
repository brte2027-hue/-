import QRCode from 'qrcode';
import { HeirNode, IdType, PedhinamuFormData, PedhinamuUseType } from '../types';

export const ID_TYPES: Record<Exclude<IdType, ''>, [string, RegExp, string]> = {
  aadhaar: ['આધારકાર્ડ', /^\d{12}$/, '12 અંક'],
  pan: ['પાનકાર્ડ', /^[A-Z]{5}\d{4}[A-Z]$/, 'ABCDE1234F મુજબ'],
  voter: ['ચૂંટણીકાર્ડ', /^[A-Z0-9/]{8,20}$/, ''],
  dl: ['ડ્રાઈવિંગ લાયસન્સ', /^[A-Z0-9/-]{8,20}$/, ''],
  passport: ['પાસપોર્ટ', /^[A-Z]\d{7}$/, 'A1234567 મુજબ'],
};

export const STATUS_LABELS = {
  unmarried: 'અપરિણીત/કુંવારા ગુજરી ગયેલ છે',
  nochild: 'નિ:સંતાન ગુજરી ગયેલ છે',
} as const;

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));

export const gn = (s: string | number): string =>
  String(s).replace(/\d/g, (d) => '૦૧૨૩૪૫૬૭૮૯'[Number(d)] ?? d);

export const digits = (s: string | undefined): string =>
  String(s || '')
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)))
    .replace(/\s/g, '');

export const dt = (s: string | undefined): string => (s ? s.split('-').reverse().join('/') : '');

export const idNo = (o: { idno: string }): string => digits(o.idno).toUpperCase();

export const F = (v: string | undefined, w = 20): string =>
  v ? `<span class="f">${esc(v)}</span>` : '.'.repeat(w);

const idLine = (o: { idtype: IdType; idno: string }): string =>
  (o.idtype && ID_TYPES[o.idtype] ? ID_TYPES[o.idtype][0] : 'ઓળખકાર્ડ') +
  ' નંબર :- ' +
  F(idNo(o)) +
  '<br>';

export const normalizeUseType = (val: string | undefined): PedhinamuUseType =>
  val === 'જમીન' || val === 'મિલકત' || val === 'જાતિના દાખલા' ? val : 'જમીન';

export const noHeirRel = (h: HeirNode): boolean => /(પત્ની|વધ[ુૂ]|વહુ)\s*$/.test(h.rel || '');
export const noKids = (h: HeirNode): boolean => h.fam === 'unmarried' || noHeirRel(h);
export const isSpouse = (h: HeirNode): boolean => /પત્ની|પતિ|પુત્રવધ[ુૂ]|વહુ/.test(h.rel || '');
export const isWife = (h: HeirNode): boolean => /પત્ની|પુત્રવધ[ુૂ]/.test(h.rel || '');
export const isMinor = (h: HeirNode): boolean => !h.dead && !!h.age && +digits(h.age) < 18;

export const kidsOf = (h: HeirNode): HeirNode[] =>
  noKids(h)
    ? []
    : h.fam === 'nochild'
      ? [...h.kids].sort((a, b) => Number(isSpouse(b)) - Number(isSpouse(a)))
      : h.kids;

export function parseDate(t: string): string | null {
  const m = digits(t).match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 && +m[3] >= 1850
    ? d.toLocaleDateString('en-CA')
    : null;
}

export function deathError(o: { dmode: 'date' | 'years'; dyears: string; dtext: string }): string {
  if (o.dmode === 'years') {
    return /^\d{1,3}$/.test(digits(o.dyears)) && +digits(o.dyears) > 0
      ? ''
      : 'કેટલાં વર્ષ અગાઉ મરણ થયું તે લખો';
  }
  const d = parseDate(o.dtext);
  if (!d) return 'મરણ તારીખ DD/MM/YYYY મુજબ સાચી લખો';
  return d > new Date().toLocaleDateString('en-CA') ? 'મરણ તારીખ ભવિષ્યની છે' : '';
}

export const ago = (o: { dyears: string }): string => `આશરે ${esc(digits(o.dyears))} વર્ષ અગાઉ`;

export const dshow = (o: { dtext: string }): string => {
  const parsed = parseDate(o.dtext);
  return parsed ? dt(parsed) : '';
};

export function yearsSince(d: string): number {
  const a = new Date(d + 'T00:00');
  const t = new Date();
  let y = t.getFullYear() - a.getFullYear();
  if (t.getMonth() < a.getMonth() || (t.getMonth() === a.getMonth() && t.getDate() < a.getDate())) {
    y--;
  }
  return y;
}

export function serials(heirs: HeirNode[]): Map<HeirNode, number> {
  const m = new Map<HeirNode, number>();
  const q: HeirNode[][] = [heirs];
  while (q.length) {
    const list = q.shift()!;
    list.forEach((h) => {
      m.set(h, m.size + 1);
      if (h.dead) q.push(kidsOf(h));
    });
  }
  return m;
}

const joinNos = (a: string[]): string =>
  a.length > 1 ? a.slice(0, -1).join(', ') + ' અને ' + a[a.length - 1] : a[0];

export function guardianNotes(heirs: HeirNode[]): [string, string[]][] {
  const nos = serials(heirs);
  const groups = new Map<string, string[]>();
  (function walk(list: HeirNode[], above: HeirNode[][]) {
    const levels = [list, ...above];
    let auto = '';
    for (const l of levels) {
      const adults = l.filter((h) => !h.dead && !isMinor(h) && h.name);
      const g = adults.find(isSpouse) || adults[0];
      if (g) {
        auto = g.name;
        break;
      }
    }
    list.forEach((h) => {
      if (isMinor(h)) {
        const g = h.guardian || auto;
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g)!.push(gn(nos.get(h) || 0));
      }
      if (h.dead) walk(kidsOf(h), levels);
    });
  })(heirs, []);
  const num = (v: string) => +v.replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
  return [...groups.entries()]
    .map(([g, m]): [string, string[]] => [g, [...m].sort((a, b) => num(a) - num(b))])
    .sort((a, b) => num(a[1][0]) - num(b[1][0]));
}

export const living = (l: HeirNode[]): number =>
  l.reduce((n, h) => n + (h.dead ? living(kidsOf(h)) : 1), 0);

export function validatePedhinamu(data: PedhinamuFormData): string[] {
  const e: string[] = [];
  const isHayati = data.type === 'hayati';

  const person = (
    o: {
      idtype: IdType;
      idno: string;
      mobile: string;
      photo?: string;
      [key: string]: unknown;
    },
    who: string,
    keys: string[]
  ) => {
    if (keys.some((k) => !String(o[k] || '').trim())) e.push(`${who}: બધી વિગત ભરો`);
    const t = o.idtype ? ID_TYPES[o.idtype] : undefined;
    if (!t) e.push(`${who}: ઓળખકાર્ડનો પ્રકાર પસંદ કરો`);
    else if (idNo(o) && !t[1].test(idNo(o)))
      e.push(`${who}: ${t[0]} નંબર સાચો લખો ${t[2] ? `(${t[2]})` : ''}`);
    if (digits(o.mobile) && !/^\d{10}$/.test(digits(o.mobile)))
      e.push(`${who}: મોબાઈલ નંબર 10 અંકનો જોઈએ`);
    if (!o.photo) e.push(`${who}: GPS વાળો ફોટો લો`);
  };

  person(data.app as unknown as Parameters<typeof person>[0], 'અરજદાર', [
    'name',
    'age',
    'job',
    'addr',
    'taluka',
    'dist',
    ...(isHayati ? [] : ['rel']),
  ]);
  person(data.p1 as unknown as Parameters<typeof person>[0], 'પંચ-૧', [
    'name',
    'age',
    'job',
    'addr',
  ]);
  person(data.p2 as unknown as Parameters<typeof person>[0], 'પંચ-૨', [
    'name',
    'age',
    'job',
    'addr',
  ]);

  if (+data.app.age < 18) e.push('અરજદાર 18 વર્ષથી નાના ન હોઈ શકે');

  if (isHayati) {
    [
      [data.p1, 'પંચ-૧'] as const,
      [data.p2, 'પંચ-૨'] as const,
    ].forEach(([p, w]) => {
      if (p.age && +p.age < 18) e.push(`${w}: ઉંમર 18 વર્ષથી ઓછી ન ચાલે`);
    });
  } else {
    if (!data.dead.name.trim() || !data.dead.place.trim()) e.push('ગુજરનાર: બધી વિગત ભરો');
    const de = deathError(data.dead);
    if (de) e.push(`ગુજરનાર: ${de}`);
    if (!de) {
      const parsedDead = parseDate(data.dead.dtext);
      const y =
        data.dead.dmode === 'years'
          ? +digits(data.dead.dyears)
          : parsedDead
            ? yearsSince(parsedDead)
            : 0;
      [
        [data.p1, 'પંચ-૧'] as const,
        [data.p2, 'પંચ-૨'] as const,
      ].forEach(([p, w]) => {
        if (!p.age) return;
        const max = +p.age - y;
        if (+p.age < 18 || max < 18) {
          e.push(`${w}: મરણ તારીખે ઉંમર 18 વર્ષથી ઓછી છે, બીજા પંચ પસંદ કરો`);
        } else if (max === 18 && y >= 0 && !p.confirm) {
          e.push(`${w}: ઓળખકાર્ડ જોઈ ઉંમરની ખાતરી કરી ટીક કરો`);
        }
      });
    }
  }

  if (!data.heirs.length) e.push('ઓછામાં ઓછા એક વારસદાર ઉમેરો');
  (function walk(l: HeirNode[]) {
    l.forEach((h) => {
      const w = h.name || 'વારસદાર';
      if (!h.name.trim() || !h.rel.trim()) e.push(`${w}: નામ અને સંબંધ ભરો`);
      if (h.dead) {
        const x = deathError(h);
        if (x) e.push(`${w}: ${x}`);
        if (h.fam === 'nochild' && !h.kids.some(isWife)) {
          e.push(`${w}: નિ:સંતાન માટે પત્ની / પુત્રવધૂ વારસદાર તરીકે ઉમેરવી ફરજિયાત`);
        }
        if (h.fam === 'nochild' && h.kids.length > 1) {
          e.push(`${w}: નિ:સંતાન માં ફક્ત એક જ વારસદાર રાખી શકાય, વધારાના "દૂર કરો"`);
        }
        if (h.fam === 'nochild' && h.kids.some((k) => !isWife(k))) {
          e.push(`${w}: નિ:સંતાન માં ફક્ત પત્ની / પુત્રવધૂ જ રાખી શકાય, બીજા વારસદાર "દૂર કરો"`);
        }
        walk(kidsOf(h));
      }
    });
  })(data.heirs);

  if (guardianNotes(data.heirs).some(([g]) => !g)) e.push('સગીર માટે વાલીનું નામ લખો');
  return e;
}

export function qrSvg(text: string): string {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'L' });
  const n = qr.modules.size;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) {
        d += `M${c + 4} ${r + 4}h1v1h-1z`;
      }
    }
  }
  return `<svg class="qr" viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}"/></svg>`;
}

const C128 =
  '212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112'.split(
    ' '
  );

function barSvg(t: string): string {
  const v = [...t].map((c) => c.charCodeAt(0) - 32);
  const sum = v.reduce((n, x, i) => n + x * (i + 1), 104) % 103;
  let x = 10;
  let d = '';
  for (const k of [104, ...v, sum, 106]) {
    [...C128[k]].forEach((w, i) => {
      if (!(i % 2)) d += `M${x} 0h${w}v1h-${w}z`;
      x += +w;
    });
  }
  return `<svg viewBox="0 0 ${x + 10} 1" preserveAspectRatio="none" shape-rendering="crispEdges" style="width:${(x + 10) * 0.33}mm;height:7mm"><path d="${d}"/></svg>`;
}

export function hashCode(t: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b ^ c, 2246822519);
  }
  const x = (
    (a >>> 0).toString(16).padStart(8, '0').slice(0, 4) +
    (b >>> 0).toString(16).padStart(8, '0').slice(0, 4)
  ).toUpperCase();
  return x.slice(0, 4) + '-' + x.slice(4);
}

const HEAD =
  'ગુજરાત સરકારના મહેસુલ વિભાગના તા.૧૪/૦૫/૨૦૧૪ના પરિ૫ત્ર ક્રમાંક હકપ/૧૦૨૦૧૪/૭૫૬/જ મુજબ';

const room = (p: HTMLElement): number => {
  const cs = getComputedStyle(p);
  return p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 14;
};

interface LayoutNode {
  html: string;
  kids: LayoutNode[];
  root: boolean;
  w: number;
  h: number;
  x?: number;
}

export type PedhinamuLayoutMode = 'auto' | 'portrait' | 'landscape';

export interface RenderPedhinamuResult {
  code: string;
  edge: string;
  pageCount: number;
  page1Landscape: boolean;
}

export function renderPedhinamuToContainer(
  outEl: HTMLElement,
  data: PedhinamuFormData,
  options?: { layoutMode?: PedhinamuLayoutMode }
): RenderPedhinamuResult {
  const { app: a, dead, p1, p2, oth: o, heirs } = data;
  const isHayati = data.type === 'hayati';
  const nos = serials(heirs);
  const numbered = [...nos.keys()].some(isMinor);
  const useVal = normalizeUseType(o.use);

  const pic = (obj: { photo?: string; geo?: string }) =>
    `<div class="photo"><img src="${obj.photo || ''}">${obj.geo || ''}</div>`;

  const card = (h: HeirNode) => {
    const lines = [
      ...(numbered ? [`(${gn(nos.get(h) || 0)})`] : []),
      `<b>${isMinor(h) ? 'સગીર ' : ''}${esc(h.name)}</b>`,
      `(${esc(h.rel)})`,
    ];
    if (h.dead) {
      lines.push(h.dmode === 'years' ? `મરણ: ${ago(h)}` : `મરણ: ${dshow(h)}`);
      if (h.fam === 'unmarried') lines.push(STATUS_LABELS.unmarried);
    } else if (h.age) {
      lines.push(`ઉ.વ. ${esc(h.age)}`);
    }
    return lines.join('<br>');
  };

  const rubaru = () => `<div class="rb"><div class="sqr"></div><b>રૂબરૂ</b></div>`;
  const row = (p: typeof p1, n: string) =>
    `<tr><td>(${n})</td><td>${esc(p.name)}</td><td>${esc(p.age)}</td><td>${esc(p.job)}</td><td>${esc(p.addr)}</td></tr>`;
  const panch = (p: typeof p1, n: string) =>
    `<div>પંચ-${n} ..................................................<br>${idLine(p)}મોબાઈલ નં. ${F(digits(p.mobile))}</div>`;

  outEl.innerHTML = `
<div class="page"><div class="inner">
<div class="box">${HEAD}....</div>
<div class="c">વારસાઈ પેઢીનામું</div><div class="c">રૂબરૂ જવાબ</div>
<p>હું નીચે સહી કરનાર ${F(a.name)} ઉ.વ ${F(a.age)} ધંધો. ${F(a.job)} રહે. ${F(a.addr)} તાલુકો ${F(a.taluka)} જીલ્લો ${F(a.dist)}ના તે આજરોજ રૂબરૂ હાજર થઈ પુછવાથી લખાવું છું કે શ્રી ${F(dead.name)} મારા ${F(a.rel)} થાય છે. તેઓનું ${F(dead.place)} મુકામે ${dead.dmode === 'years' ? '<span class="f">' + ago(dead) + '</span>' : 'તારીખ ' + F(dshow(dead)) + ' ના રોજ'} અવસાન થયેલુ છે. તે સંદર્ભે આજરોજ લખાવું છું કે ગુજરનારના વારસદારો જાહેર કરતું પેઢીનામું નીચે પ્રમાણે છે.</p>
<div id="treebox"><div class="tree"><div class="root"><div class="card"><b>${esc(dead.name)}</b><br>${dead.dmode === 'years' ? 'મરણ :- ' + ago(dead) : 'મરણ તારીખ :- ' + dshow(dead)}</div></div></div></div>
${guardianNotes(heirs)
  .map(
    ([g, m]) =>
      `<div><b>નોંધ :</b> સગીર અનુક્રમ નં. ${joinNos(m)} ના વાલી તરીકે <b>${esc(g)}</b> ના ઓને નિમેલ છે.</div>`
  )
  .join('')}
<p>ઉપર પ્રમાણેનું પેઢીનામું અમો આ કામના અરજદાર તથા પંચોના લખાવ્યા મુજબનું બરાબર છે અને જો આ પેઢીનામું ખોટુ ઠરે તેમાં અમો અરજદાર તથા પંચો જવાબદારી છીએ. સદર પેઢીનામામાં અમો અરજદાર કે પંચોએ ખોટા વારસદારો આવેલા નથી કે સાચા વારસદારો બતાવવાના બાકી રાખેલા નથી. ખોટુ પેઢીનામું લખાવવું તે ફોજદારી ગુન્હો બને છે જેની અમોને સમજ છે. રૂબરૂમાં સહી કરનાર તલાટીશ્રીની કોઈ જવાબદારી રહેશે નહિ/ તલાટીશ્રી લેશ માત્ર જવાબદાર નથી. જો આ પેઢીનામું ખોટુ ઠરે તેમાં અમો અરજદાર તથા પંચો જવાબદારી છીએ. જેની અમો બાહેધરી આપી છીએ.</p>
<p>ઉપર મુજબનું પેઢીનામું અમોએ લખાવ્યા મુજબનું શુધ્ધ, બુધ્ધીથી, અક્કલ, હોશીયારીથી, કોઈપણ જાતના દબાણ કે લોભ લાલચ સિવાયનું લખાવ્યા મુજબનું સાચું અને ખરૂ છે જે અમોએ વાંચી, સમજી, સાંભળી, વિચારીને નીચે સહી કરી આપેલ છે જે બરાબર છે.</p>
<div class="psign"><div>સ્થળ : ${F(o.place)}<br>તારીખ : ${F(dt(o.date))}${rubaru()}</div>${pic(a)}<div class="sg">..................................................<br>( પેઢીનામું લખાવનારની સહી )<br>${idLine(a)}મોબાઈલ નંબર :- ${F(digits(a.mobile))}</div></div></div></div>
<div class="page p2"><div class="inner">
<div class="box">. ${HEAD}.</div><div class="c">રૂબરૂ પંચનામું</div>
<table><tr><th>અ.નં.</th><th>નામ</th><th>ઉ.વ.આ.</th><th>ધંધો</th><th>રહેવાસી</th></tr>${row(p1, '૧')}${row(p2, '૨')}</table>
<p>અમો નીચે સહી કરનાર આજરોજ રૂબરૂ હાજર થઈ લખાવીએ છીએ કે........ અમો અરજદાર તથા તેમના કુટુંબીજનોને અને વારસદારોને સારી રીતે ઓળખીએ છીએ. અરજદારનો જવાબ અમારી રૂબરૂ લેવામાં આવ્યો છે. જેમાં તેમણે પાના નંબર :- ૧ ઉપર લખાવેલ પેઢીનામાની ખાતરી કરતાં તેમાં દર્શાવેલ કુલ હયાત <span class="f">${gn(living(heirs))}</span> વારસદારો છે. જેમાં કોઈ વારસદારો લખાવાના રહી જતા નથી અને તેમાં કોઈ ખોટા વારસદાર દર્શાવેલ નથી. તેની અમો પંચો ખાતરી આપીએ છીએ. ખોટું પેઢીનામું લખાવવું તે ફોજદારી ગુન્હો બને છે. તેની અમોને સમજ છે.</p>
<p>ઉપર મુજબનું પંચનામુ અમોએ લખાવ્યા મુજબનું શુદ્ધ બુધ્ધિથી, અક્કલ, હોશિયારીથી, કોઈપણ જાતના દબાણ કે લોભ લાલચ સિવાયનું લખાવ્યા મુજબ સાચુ અને ખરું છે. જે અમોએ વાંચી, વંચાવીને, સમજી, સાંભળી, વિચારીને નીચે સહી કરી આપેલ છે. જે બરાબર છે.</p>
<p>આ પેઢીનામું બનાવતી વખતે વારસદારોની ખાતરી કરવા અંગે જરૂરી સાધનિક પુરાવા રજૂ થયેલ નથી. જેથી આ પેઢીનામું નિર્ણાયક પુરાવા તરીકે ગણાશે નહી અને જે કચેરીમાં રજૂ થાય તે કચેરીના અધિકારીશ્રીએ આ પેઢીનામાની જરૂર જણાયે ખાતરી કરવાની રહેશે. આ પેઢીનામામાં અરજદાર અથવા અમો પંચોએ કોઈ હકીકત છુપાવ્યાનું જાહેર થશે તો આ પેઢીનામું આપોઆપ રદ બાતલ થયેલું ગણાશે જેની અમો ખાત્રી આપીએ છીએ. ખોટી હકીકત લખાવવી કે સાચી હકીકત છુપાવવી તે ફોજદારી ગુન્હો બને છે. જેની અમોને સમજ છે. જે અમોને કબુલ મંજુર છે. જે અમોએ વાંચી, વંચાવીને, સમજી, સાભળી, વિચારીને નીચે સહી કરી આપેલ છે. જે અમોને કબૂલ મંજૂર છે.</p>
<div class="psign"><div style="grid-row:span 2">સ્થળ :- ${F(o.place)}<br>તારીખ :- ${F(dt(o.date))}${rubaru()}</div>${pic(p1)}<div><b><u>પંચોની સહી :-</u></b><br>${panch(p1, '૧')}</div>${pic(p2)}${panch(p2, '૨')}</div>
<p class="aff">ઉપર પ્રમાણેનું પેઢીનામું ${o.basis === 'self' ? `અમો આ કામના અરજદારશ્રી ${F(a.name, 30)} ના ઓ દ્વારા તારીખ ${F(dt(o.selfdate), 15)} ના સ્વ-ઘોષણા (પરિશિષ્ટ -૧,૨) મુજબ` : `આ કામના અરજદારએ રૂ. ${F(o.stamp, 10)} ના સ્ટેમ્પ પેપર ઉપર નોટરીશ્રી ${F(o.notary, 30)} ના રૂબરૂના સોગંદનામા સીરીયલ ક્રમાંક ${F(o.serial, 15)}, બુક નં. ${F(o.book, 8)}, પેજ નં. ${F(o.pg, 8)} તારીખ ${F(dt(o.adate), 15)} થી કરેલ સોગંદનામા`} અને અરજદારનો તારીખ ${F(dt(o.sdate), 15)} નો રૂબરૂ જવાબ તથા પંચોના લખાવ્યા મુજબનું સદર પેઢીનામું તૈયાર કરી આપેલ છે. જેમાં મહેસૂલી તલાટીશ્રી લેશ માત્ર જવાબદાર નથી.</p>
<b><u>શેરો :-</u></b><ul class="rem"><li>સદર પેઢીનામું વારસાઈ પ્રમાણપત્ર કે પ્રોબેટ નથી. કોઈપણ કોર્ટના કામમાં ઉપયોગ કરી શકાશે નહિ.</li><li>જમીનમાં વારસાઇના કામે સક્ષમ અધિકારીશ્રીએ જ.મ.કા.ગુ.જ.મ.નિ. તથા સરકારશ્રીના વખતોવખતના ઠરાવ/પરિપત્રો/યાદી વિગેરે ધ્યાને લઈ તે મુજબના જ નામ દાખલ કરી શકાશે. અન્યથા જે તે અધિકારીશ્રીની જવાબદારી રહેશે.</li><li>મિલકત તબદીલ/નાંણા વ્યવહાર/કોર્ટ કચેરીના કામે સક્ષમ અધિકારીશ્રી પાસેથી ઈલાયદા વારસાઈ પ્રમાણપત્ર મેળવીને આગળની કાર્યવાહી કરવાની જવાબદારી અરજદારશ્રીની રહેશે.</li></ul>
</div></div>`;

  if (isHayati) {
    const pages = outEl.querySelectorAll('.page');
    const one = pages[0];
    const two = pages[1];
    const n = gn(living(heirs));
    const P = one.querySelectorAll('p');
    const Q = two.querySelectorAll('p');
    const titleC = one.querySelector('.c');
    if (titleC) titleC.innerHTML = '<u>હયાતી પેઢીનામું</u>';
    P[0].innerHTML = `આથી હું નીચે સહી કરનાર ${F(a.name)} ઉ.વ ${F(a.age)} ધંધો. ${F(a.job)} રહે. ${F(a.addr)} તાલુકો ${F(a.taluka)} જીલ્લો ${F(a.dist)}ના આજરોજ રૂબરૂ હાજર થઈ પુછવાથી લખાવું છું કે મારા સીધીના વારસદારો જાહેર કરતું પેઢીનામું નીચે પ્રમાણે છે.`;
    const by =
      o.basis === 'self'
        ? `તારીખ ${F(dt(o.selfdate), 15)} ના સ્વ-ઘોષણા (પરિશિષ્ટ -૧,૨) મુજબના લખેલ છે.`
        : `રૂ. ${F(o.stamp, 10)} ના સ્ટેમ્પ પેપર ઉપર નોટરીશ્રી ${F(o.notary, 30)} સમક્ષના સોગંદનામા સીરીયલ ક્રમાંક ${F(o.serial, 15)}, બુક નં. ${F(o.book, 8)}, પેજ નં. ${F(o.pg, 8)} તારીખ ${F(dt(o.adate), 15)} થી કરેલ સોગંદનામા મુજબના લખેલ છે.`;
    P[1].innerHTML = `ઉપરોકત દર્શાવેલ કુલ હયાત - <span class="f">${n}</span> વારસદારો અમો અરજદારએ ${by} જે બરાબર છે. નામદાર ગુજરાત સરકારના મહેસૂલ વિભાગનો પરિપત્ર તા.૧૪/૦૫/૨૦૧૪ અમોએ વાંચી/વંચાવી સમજેલ છે. જેથી ખોટી હકીકત લખાવવી કે છુપાવવી તે સરકારશ્રીના પરિપત્રનો અનાદર કરવાનો ગુનો બને છે. તેની અમોને જાણ છે. જેથી ખોટા વારસદારો આવેલા નથી કે સાચા વારસદારો બતાવવાના બાકી રાખેલા નથી. જેની હું ખાત્રી આપુ છું તેમજ ભવિષ્યમાં આ પેઢીનામા બાબતે કોઈ પ્રશ્ન કે વિવાદ કે કોઈ કોર્ટ કેસ ઉપસ્થિત થશે તો તેની સઘળી જવાબદારી આ પેઢીનામામાં સહી કરનાર/સોગંદનામું કરનારની રહેશે. ખોટુ પેઢીનામું લખાવવું તે ફોજદારી ગુન્હો બને છે જેની અમોને સમજ છે. રૂબરૂમાં સહી કરનાર તલાટીશ્રીની કોઈ જવાબદારી રહેશે નહિ/ તલાટીશ્રી લેશ માત્ર જવાબદાર નથી. જો આ પેઢીનામું ખોટુ ઠરે તેમાં અમો અરજદાર તથા પંચો જવાબદારી છીએ. જેની અમો બાહેધરી આપી છીએ.`;
    P[2].textContent =
      'ઉપર મુજબનું પેઢીનામું અમોએ લખાવ્યા મુજબનું શુધ્ધ, બુધ્ધીથી, અક્કલ, હોશીયારીથી, કોઈપણ જાતના દબાણ કે લોભ લાલચ સિવાયનું લખાવ્યા મુજબનું સાચા અને ખરા છે જે હકીકત અમોએ વાંચી, સમજી, સાંભળી, વિચારીને બીન-કેફીયતમાં રૂબરૂમાં નીચે સહી કરી આપેલ છે. જે બરાબર છે.';
    const panchPara = (Q[1].textContent || '').trim();
    const truth = Q[2].textContent || '';
    const cut = truth.indexOf('ફોજદારી ગુન્હો બને છે.') + 'ફોજદારી ગુન્હો બને છે.'.length;
    Q[0].innerHTML = `આજરોજ રૂબરૂ હાજર થઈ મજકૂર ગામના રહીશ શ્રી ${F(a.name, 40)} ને અમો આશરે <span class="f">${gn(Math.min(+digits(p1.age), +digits(p2.age)) - 10)}</span> વર્ષોથી તેમના કુટુંબીજનોને અને વારસદારોને સારી રીતે ઓળખીએ છીએ. અરજદારનો જવાબ અમારી રૂબરૂ લેવામાં આવ્યો છે. આ જવાબ દર્શાવેલ પેઢીનામામાં જણાવેલ કુલ :- <span class="f">${n}</span> સીધી લીટીના વારસદારો બરાબર છે. જેની અમો તમામ પંચોએ ખાતરી/ચકાસણી કરેલ છે. જે વિગતે આ સિવાય સાચા વારસદારો લખાવવાના બાકી રહી જતાં નથી અને કોઈ ખોટા વારસદારો દર્શાવેલા નથી. ખોટી હકીકત લખાવવી કે જાહેર કરવી, અગર સાચી હકીકત છુપાવવી એ ફોજદારી ગુન્હો બને છે. તેની અમોને સમજ છે. જે અમો તમામ પંચોને કબૂલ મંજુર અને બંધનકર્તા છે.`;
    Q[1].textContent = truth.slice(0, cut) + ' ' + panchPara + ' જે અમોને કબૂલ મંજૂર છે.';
    Q[2].remove();
    const rootCard = one.querySelector('.tree .root>.card');
    if (rootCard) rootCard.innerHTML = `<b>${esc(a.name)}</b> (હયાત)`;
    const li = two.querySelectorAll('ul.rem li')[1];
    if (li) {
      li.textContent = (li.textContent || '').replace(
        'જમીનમાં વારસાઇના કામે',
        'જમીનમાં હયાતીમાં હક દાખલના કામે'
      );
    }
  }

  // Secure QR + Watermark
  const rows: string[] = [];
  let total = 0;
  (function walk(l: HeirNode[]) {
    l.forEach((h) => {
      total++;
      const st = h.dead
        ? 'મરણ ' +
          (h.dmode === 'years' ? digits(h.dyears) + ' વર્ષ અગાઉ' : dshow(h)) +
          (h.fam === 'unmarried' ? ' અપરિણીત' : h.fam === 'nochild' ? ' નિ:સંતાન' : '')
        : h.age
          ? 'ઉ.' + digits(h.age)
          : 'હયાત';
      rows.push((nos.get(h) || 0) + '.' + h.name + ',' + h.rel + ',' + st);
      if (h.dead) walk(kidsOf(h));
    });
  })(heirs);

  const alive = living(heirs);
  const made = new Date().toLocaleString('en-IN');
  const main = isHayati
    ? 'અરજદાર (હયાત): ' + a.name
    : 'ગુજરનાર: ' +
      dead.name +
      ', મરણ ' +
      (dead.dmode === 'years' ? digits(dead.dyears) + ' વર્ષ અગાઉ' : dshow(dead)) +
      '\nઅરજદાર: ' +
      a.name;
  const body = [
    main,
    ...rows,
    'કુલ વ્યક્તિ ' + total + ', હયાત ' + alive,
    [p1, p2].map((p) => [p.name, p.age, p.job, p.addr].join(',')).join(';'),
    useVal,
    [o.lvillage, o.ltaluka, o.ldist, o.khata, o.survey, o.property].join(','),
    made,
  ].join('\n');

  const code = hashCode(body);
  const svg = qrSvg([code, total, useVal + ' માટે'].join('|'));
  outEl.querySelectorAll('.sqr').forEach((elNode) => {
    elNode.innerHTML = svg;
  });
  const vbMatch = svg.match(/viewBox="0 0 (\d+)/);
  const side = Math.min(42, Math.max(20, Math.round((vbMatch ? +vbMatch[1] : 29) * 0.34))) + 'mm';
  outEl.querySelectorAll('.sqr svg').forEach((q) => {
    (q as HTMLElement).style.width = side;
    (q as HTMLElement).style.height = side;
  });

  const mark = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="26"><text x="2" y="17" font-size="10" font-family="monospace" fill="#c4c4c4" transform="rotate(-8 55 13)">${code}</text></svg>`;
  const treeBox = outEl.querySelector('#treebox') as HTMLElement | null;
  const markBg = `url("data:image/svg+xml,${encodeURIComponent(mark)}")`;
  if (treeBox) treeBox.style.backgroundImage = markBg;
  const p2Table = outEl.querySelector('.p2 table') as HTMLElement | null;
  if (p2Table) p2Table.style.backgroundImage = markBg;

  outEl.dataset.code = code;

  // Coordinate-packed family tree renderer with staggered non-crossing tiers (from index_10)
  const layoutTree = (rootHTML: string, rowLimit = 8) => {
    const box = outEl.querySelector('#treebox') as HTMLElement | null;
    if (!box) return;
    const W = Math.max(400, box.clientWidth - 4);
    const probe = document.createElement('div');
    probe.className = 'tree';
    probe.style.cssText = 'position:absolute;visibility:hidden;width:3000px;text-align:left';
    const trowProbe = document.createElement('div');
    trowProbe.className = 'trow';
    trowProbe.append(probe);
    box.innerHTML = '';
    box.append(trowProbe);

    const make = (html: string, kids: LayoutNode[], root = false): LayoutNode => {
      probe.innerHTML = `<div class="${root ? 'root' : ''}"><div class="card">${html}</div></div>`;
      const cardEl = probe.firstElementChild?.firstElementChild as HTMLElement | null;
      const b = cardEl ? cardEl.getBoundingClientRect() : { width: 80, height: 40 };
      return {
        html,
        kids,
        root,
        w: Math.ceil(b.width) + 1,
        h: Math.ceil(b.height),
      };
    };

    const build = (h: HeirNode): LayoutNode => {
      const kids = h.dead ? kidsOf(h).map(build) : [];
      if (h.dead && h.fam === 'nochild') {
        kids.push(make('નિ:સંતાન અવસાન<br>પામેલા છે', []));
      }
      return make(card(h), kids);
    };

    const pageEl = box.closest('.page');
    const single = Boolean(pageEl && pageEl.classList.contains('single'));
    const GAP = single ? 4 : 8;
    const V = single ? 8 : 12;
    const CAP =
      pageEl && (pageEl.classList.contains('land') || pageEl.classList.contains('landscape'))
        ? 12
        : rowLimit;

    const painter = () => {
      const out: string[] = [];
      let right = 0;
      let height = 0;
      const T = 1.7;
      const line = (x: number, y: number, w: number, h: number) =>
        out.push(
          w
            ? `<i style="position:absolute;left:${x - T / 2}px;top:${y - T / 2}px;width:${w + T}px;height:${T}px;background:#000"></i>`
            : `<i style="position:absolute;left:${x - T / 2}px;top:${y}px;width:${T}px;height:${h}px;background:#000"></i>`
        );
      const put = (n: LayoutNode, x: number, y: number) => {
        out.push(
          `<div class="${n.root ? 'root' : ''}" style="position:absolute;left:${x}px;top:${y}px;text-align:left"><div class="card" style="box-sizing:border-box;width:${n.w}px;text-align:center">${n.html}</div></div>`
        );
        right = Math.max(right, x + n.w);
        height = Math.max(height, y + n.h);
      };
      return {
        line,
        put,
        result: () => ({ html: out.join(''), w: right + 1, h: height + 1 }),
      };
    };

    function draw(root: LayoutNode) {
      const rowH: number[] = [];
      (function walk(n: LayoutNode, d: number) {
        rowH[d] = Math.max(rowH[d] || 0, n.h);
        n.kids.forEach((k) => walk(k, d + 1));
      })(root, 0);
      const top: number[] = [0];
      rowH.forEach((h, d) => {
        top[d + 1] = top[d] + h + 2 * V;
      });

      function pack(n: LayoutNode, d: number): { L: number[]; R: number[] } {
        const L: number[] = [];
        const R: number[] = [];
        L[d] = -n.w / 2;
        R[d] = n.w / 2;
        n.x = 0;
        if (!n.kids.length) return { L, R };
        const all: { L: number[]; R: number[] } = { L: [], R: [] };
        const at: number[] = [];
        n.kids.forEach((k, i) => {
          const p = pack(k, d + 1);
          let shift = i ? -Infinity : 0;
          p.L.forEach((v, j) => {
            if (all.R[j] !== undefined && v !== undefined) {
              shift = Math.max(shift, all.R[j] + GAP - v);
            }
          });
          if (!Number.isFinite(shift)) shift = 0;
          at.push(shift);
          p.L.forEach((v, j) => {
            if (v !== undefined) {
              all.L[j] = all.L[j] === undefined ? v + shift : Math.min(all.L[j], v + shift);
            }
          });
          p.R.forEach((v, j) => {
            if (v !== undefined) {
              all.R[j] = all.R[j] === undefined ? v + shift : Math.max(all.R[j], v + shift);
            }
          });
        });
        const mid = (at[0] + at[at.length - 1]) / 2;
        n.kids.forEach((k, i) => {
          k.x = at[i] - mid;
        });
        all.L.forEach((v, j) => {
          if (v !== undefined) L[j] = v - mid;
        });
        all.R.forEach((v, j) => {
          if (v !== undefined) R[j] = v - mid;
        });
        return { L, R };
      }

      const p = pack(root, 0);
      const validL = p.L.filter((v) => v !== undefined);
      const min = validL.length ? Math.min(...validL) : -root.w / 2;
      const g = painter();

      (function place(n: LayoutNode, cx: number, d: number) {
        g.put(n, cx - n.w / 2, top[d]);
        if (!n.kids.length) return;
        const from = top[d] + n.h;
        const bar = top[d] + rowH[d] + V;
        const next = top[d + 1];
        const xs = n.kids.map((k) => cx + (k.x || 0));
        const a = Math.min(cx, ...xs);
        const b = Math.max(cx, ...xs);
        g.line(cx, from, 0, bar - from);
        g.line(a, bar, b - a, 0);
        n.kids.forEach((k, i) => {
          g.line(xs[i], bar, 0, next - bar);
          place(k, xs[i], d + 1);
        });
      })(root, -min, 0);

      return g.result();
    }

    // Each family is one horizontal row; rows that cannot sit side by side go on a lower line,
    // arranged so that no connecting line runs through another box or family.
    function stagger(root: LayoutNode): { html: string; w: number; h: number } | null {
      const rowW = (l: LayoutNode[]) => l.reduce((t, k) => t + k.w + GAP, -GAP);
      const first = root.kids.filter((k) => k.kids.length);
      const base = Math.max(rowW(root.kids), root.w);
      const orders: LayoutNode[][] = [
        first,
        [...first].reverse(),
        [...first].sort((a, b) => rowW(a.kids) - rowW(b.kids)),
        [...first].sort((a, b) => rowW(b.kids) - rowW(a.kids)),
      ];
      if (first.length <= 4) {
        (function perm(done: LayoutNode[], rest: LayoutNode[]) {
          if (!rest.length) orders.push(done);
          else
            rest.forEach((x, i) =>
              perm(
                [...done, x],
                rest.filter((_, j) => j !== i)
              )
            );
        })([], first);
      }

      const inside = (x: number, list: [number, number][]) =>
        list.some(([a, b]) => x > a - 4 && x < b + 4);
      const hit = (a: number, b: number, list: [number, number][]) =>
        list.some(([c, d]) => a < d + GAP && b > c - GAP);

      interface PosNode {
        n: LayoutNode;
        cx: number;
        t: number;
      }
      interface PlacedFamily {
        parent: PosNode;
        kids: PosNode[];
        t: number;
      }
      interface TierState {
        cards: [number, number][];
        bars: [number, number][];
        drops: number[];
      }
      interface AttemptResult {
        placed: PlacedFamily[];
        rootPos: PosNode;
        depth: number;
        score: number;
      }

      function attempt(order: LayoutNode[], C: number): AttemptResult {
        const tiers: TierState[] = [];
        const tier = (t: number): TierState =>
          tiers[t] || (tiers[t] = { cards: [], bars: [], drops: [] });
        const placed: PlacedFamily[] = [];
        const rootPos: PosNode = { n: root, cx: C / 2, t: 0 };
        let x = (C - rowW(root.kids)) / 2;
        const top: PosNode[] = root.kids.map((k) => {
          const p: PosNode = { n: k, cx: x + k.w / 2, t: 1 };
          tier(1).cards.push([x, x + k.w]);
          x += k.w + GAP;
          return p;
        });
        placed.push({ parent: rootPos, kids: top, t: 1 });
        const queue: PosNode[] = order
          .map((n) => top.find((p) => p.n === n))
          .filter((p): p is PosNode => Boolean(p));
        let bad = 0;
        let far = 0;
        while (queue.length) {
          const p = queue.shift()!;
          const W2 = rowW(p.n.kids);
          const px = p.cx;
          let bestPlacement: {
            start: number;
            off: number;
            t: number;
            a: number;
            b: number;
            bad: number;
          } | null = null;
          for (let t = p.t + 1; !bestPlacement && t < p.t + 14; t++) {
            let blocked = false;
            for (let k = p.t + 1; k < t; k++) {
              if (inside(px, tier(k).cards) || inside(px, tier(k).bars)) blocked = true;
            }
            const forced = t === p.t + 13;
            if (blocked && !forced) continue;
            const ideal = Math.max(0, Math.min(C - W2, px - W2 / 2));
            const starts = [ideal];
            for (let v = -W2; v <= C; v += 6) starts.push(v);
            starts.push(C - W2);
            for (const start of starts) {
              const firstCenter = start + p.n.kids[0].w / 2;
              const lastCenter = start + W2 - p.n.kids[p.n.kids.length - 1].w / 2;
              const a = Math.min(px, firstCenter);
              const b = Math.max(px, lastCenter);
              const free =
                !hit(start, start + W2, tier(t).cards) &&
                !hit(a, b, tier(t).bars) &&
                !tier(t).drops.some(
                  (d) => (d > a - 4 && d < b + 4) || (d > start - 4 && d < start + W2 + 4)
                );
              if (free || forced) {
                const covers = queue.filter(
                  (q) => (q.cx > start - 6 && q.cx < start + W2 + 6) || (q.cx > a - 4 && q.cx < b + 4)
                ).length;
                const off =
                  Math.abs(start + W2 / 2 - px) +
                  covers * 1e5 +
                  (Math.max(0, -start) + Math.max(0, start + W2 - C)) * 3;
                if (!bestPlacement || off < bestPlacement.off) {
                  bestPlacement = { start, off, t, a, b, bad: free && !blocked ? 0 : 1 };
                }
              }
            }
          }
          if (!bestPlacement) {
            bestPlacement = { start: 0, off: C, t: p.t + 14, a: 0, b: px, bad: 1 };
          }
          const t = bestPlacement.t;
          bad += bestPlacement.bad;
          far += bestPlacement.off;
          for (let k = p.t + 1; k < t; k++) tier(k).drops.push(px);
          tier(t).bars.push([bestPlacement.a, bestPlacement.b]);
          let cx = bestPlacement.start;
          const kids: PosNode[] = p.n.kids.map((n) => {
            const q: PosNode = { n, cx: cx + n.w / 2, t };
            tier(t).cards.push([cx, cx + n.w]);
            cx += n.w + GAP;
            if (n.kids.length) queue.push(q);
            return q;
          });
          placed.push({ parent: p, kids, t });
        }
        const depth = Math.max(...placed.map((f) => f.t));
        const edges = placed.flatMap((f) =>
          f.kids.flatMap((k) => [k.cx - k.n.w / 2, k.cx + k.n.w / 2])
        );
        const span = edges.length ? Math.max(...edges) - Math.min(...edges) : W;
        return {
          placed,
          rootPos,
          depth,
          score: bad * 1e9 + Math.max(1, span / W) * 5e5 + depth * 1e5 + (far % 1e5),
        };
      }

      const widest = (function find(n: LayoutNode): number {
        return Math.max(n.kids.length ? rowW(n.kids) : 0, ...n.kids.map(find));
      })(root);
      let best: AttemptResult | null = null;
      [1, 1.15, 1.3, 1.5, 1.75, 2.1].forEach((m) => {
        const C = Math.max(base * m, widest);
        orders.forEach((o) => {
          const a = attempt(o, C);
          if (!best || a.score < best.score) best = a;
        });
      });
      if (!best || (best as AttemptResult).score >= 1e9) return null;
      const chosen = best as AttemptResult;
      const rowH: number[] = [root.h];
      chosen.placed.forEach((f) =>
        f.kids.forEach((k) => {
          rowH[k.t] = Math.max(rowH[k.t] || 0, k.n.h);
        })
      );
      const y: number[] = [0];
      for (let t = 0; t <= chosen.depth; t++) {
        y[t + 1] = y[t] + (rowH[t] || 0) + 2 * V;
      }
      const shift = Math.min(
        chosen.rootPos.cx - root.w / 2,
        ...chosen.placed.flatMap((f) => f.kids.map((k) => k.cx - k.n.w / 2))
      );
      const g = painter();
      g.put(root, chosen.rootPos.cx - root.w / 2 - shift, 0);
      chosen.placed.forEach((f) => {
        const px = f.parent.cx - shift;
        const from = y[f.parent.t] + f.parent.n.h;
        const bar = y[f.t] - V;
        const xs = f.kids.map((k) => k.cx - shift);
        const a = Math.min(px, ...xs);
        const b = Math.max(px, ...xs);
        g.line(px, from, 0, bar - from);
        g.line(a, bar, b - a, 0);
        f.kids.forEach((k, i) => {
          g.line(xs[i], bar, 0, V);
          g.put(k.n, xs[i] - k.n.w / 2, y[f.t]);
        });
      });
      return g.result();
    }

    const trees = heirs.map(build);
    const renderedRows: { html: string; w: number; h: number; zoom: number }[] = [];
    const label = rootHTML.split('<br>')[0] + ' (ચાલુ)';
    const arrange = (kids: LayoutNode[], part: number) => {
      const root = make(part ? label : rootHTML, kids, true);
      let d = draw(root);
      if (d.w > W / 0.78 && kids.some((k) => k.kids.length)) {
        const low = stagger(root);
        if (low && low.w < d.w) d = low;
      }
      return d;
    };
    let part = 0;
    for (let at = 0; at < Math.max(1, trees.length); ) {
      let take = trees.slice(at, at + CAP).length;
      let d = arrange(trees.slice(at, at + take), part);
      while (take > 1 && d.w > W / 0.62) {
        d = arrange(trees.slice(at, at + --take), part);
      }
      renderedRows.push({ ...d, zoom: Math.min(1, W / (d.w + 2)) });
      at += take || 1;
      part++;
    }

    box.innerHTML = renderedRows
      .map(
        (x) =>
          `<div class="trow"><div class="tree" style="zoom:${x.zoom}"><div style="position:relative;width:${x.w}px;height:${x.h}px">${x.html}</div></div></div>`
      )
      .join('');
  };

  const paginate = (first: HTMLElement) => {
    const box = outEl.querySelector('#treebox') as HTMLElement | null;
    if (box) {
      const markImg = box.style.backgroundImage;
      box.querySelectorAll('.trow').forEach((t) => {
        (t as HTMLElement).style.backgroundImage = markImg;
        box.before(t);
      });
      box.remove();
    }
    const inner = first.firstElementChild as HTMLElement;
    const blocks = [...inner.children];
    const sign = blocks.pop();
    const last = blocks.pop();
    const groups: Element[][] = [
      ...blocks.map((x) => [x]),
      ...(last && sign ? [[last, sign]] : []),
    ];
    inner.innerHTML = '';
    let page = first;
    const isLand = first.classList.contains('land');
    groups.forEach((g) => {
      const i = page.firstElementChild as HTMLElement;
      i.append(...g);
      if (i.getBoundingClientRect().height > room(page) && i.children.length > g.length) {
        const next = document.createElement('div');
        next.className = isLand ? 'page cont land' : 'page cont';
        const nextInner = document.createElement('div');
        nextInner.className = 'inner';
        next.append(nextInner);
        next.style.cssText = first.style.cssText;
        page.after(next);
        page = next;
        nextInner.append(...g);
      }
    });
    if (outEl.querySelectorAll('.page').length === 2) {
      const next = document.createElement('div');
      next.className = isLand ? 'page cont land' : 'page cont';
      const nextInner = document.createElement('div');
      nextInner.className = 'inner';
      next.append(nextInner);
      next.style.cssText = first.style.cssText;
      first.after(next);
      nextInner.append(...[...first.firstElementChild!.children].slice(-3));
    }
  };

  const pages = outEl.querySelectorAll('.page');
  const one = pages[0] as HTMLElement;
  const two = pages[1] as HTMLElement;
  const tall = (p: HTMLElement) =>
    (p.firstElementChild as HTMLElement).getBoundingClientRect().height > room(p);
  const setFont = (p: HTMLElement, f: number) => {
    p.style.fontSize = f + 'px';
    p.style.lineHeight = String(Math.min(1.7, 1.42 + Math.max(0, f - 13) * 0.06));
  };

  const rootCardEl = one.querySelector('.tree .root>.card');
  const rootHTML = rootCardEl ? rootCardEl.innerHTML : '';

  const maxBranch = Math.max(
    heirs.length,
    ...[...nos.keys()].filter((h) => h.dead).map((h) => kidsOf(h).length)
  );

  const layout = (L: boolean): boolean => {
    one.classList.toggle('land', L);
    const innerEl = one.firstElementChild as HTMLElement;
    innerEl.style.zoom = '';
    one.style.lineHeight = '';
    let f = 20.5;
    setFont(one, f);
    layoutTree(rootHTML);
    const single = nos.size <= 14;
    one.classList.add('single');
    setFont(one, f);
    layoutTree(rootHTML);
    const min = single ? 8.5 : 10;
    while (tall(one) && f > min) {
      f -= 0.25;
      setFont(one, f);
      layoutTree(rootHTML);
    }
    if (single) {
      let y = 1;
      while (tall(one) && y > 0.5) {
        y -= 0.02;
        innerEl.style.zoom = String(y);
      }
    }
    const paged = !single && tall(one);
    if (paged) {
      one.classList.remove('single');
      f = 20.5;
      setFont(one, f);
      layoutTree(rootHTML);
      while (tall(one) && f > 13) {
        f -= 0.25;
        setFont(one, f);
        layoutTree(rootHTML);
      }
    }
    if (!paged && !innerEl.style.zoom) {
      let lh = parseFloat(one.style.lineHeight);
      while (!tall(one) && lh < 2.3) {
        lh += 0.02;
        one.style.lineHeight = String(lh);
      }
      if (tall(one)) one.style.lineHeight = String(lh - 0.02);
    }
    return paged;
  };

  const mode = options?.layoutMode ?? 'auto';
  let paged: boolean;
  if (mode === 'landscape') {
    paged = layout(true);
  } else if (mode === 'portrait') {
    paged = layout(false);
  } else {
    paged = layout(maxBranch > 8);
    if (paged && !one.classList.contains('land')) paged = layout(true);
  }

  // Page 2 always stays strictly on 1 single portrait page
  let g = 20.5;
  setFont(two, g);
  while (tall(two) && g > 11) {
    g -= 0.25;
    setFont(two, g);
  }
  let z = 1;
  while (tall(two) && z > 0.5) {
    z -= 0.02;
    (two.firstElementChild as HTMLElement).style.zoom = String(z);
  }

  if (paged) {
    paginate(one);
  }

  const all = outEl.querySelectorAll('.page');
  const n = all.length - 1;
  if (n > 1) {
    const q = two.querySelector('p');
    if (q) q.innerHTML = q.innerHTML.replace('પાના નંબર :- ૧ ', 'પાના નંબર :- ૧ થી ' + gn(n) + ' ');
  }

  const cards = [
    ...new Set(
      [a, p1, p2]
        .map((item) => (item.idtype && ID_TYPES[item.idtype] ? ID_TYPES[item.idtype][0] : ''))
        .filter(Boolean)
    ),
  ].join('/');
  let guestSeja = '';
  try {
    const raw = localStorage.getItem('saral_guest_user');
    if (raw) guestSeja = (JSON.parse(raw) as { sejo?: string })?.sejo || '';
  } catch {
    guestSeja = '';
  }
  const sejaVal = (data.seja || '').trim() || guestSeja || data.village.trim() || a.addr || '';
  const talukaVal = data.taluka.trim() || a.taluka || '';
  const distVal = data.dist.trim() || a.dist || '';
  const base =
    'સહી/સિક્કા અને ' + cards + '/મોબાઈલ નંબર સિવાયનો હાથથી કરેલ ઉમેરો કે સુધારો અમાન્ય';
  const full =
    base +
    ' • મહેસૂલી તલાટીશ્રીની કચેરી, ' +
    sejaVal +
    ', તા. ' +
    talukaVal +
    ', જિ. ' +
    distVal +
    ' • ' +
    base;
  const cx = document.createElement('canvas').getContext('2d');
  let iw = 400;
  if (cx) {
    cx.font = '8.5px sans-serif';
    iw = cx.measureText(full).width || 400;
  }
  const microFor = (len: number) => {
    const size = Math.min(8.5, (8.5 * (len - 25)) / iw);
    return `<svg viewBox="0 0 12 ${len}" preserveAspectRatio="xMidYMid meet"><text transform="translate(3 ${len / 2}) rotate(90)" text-anchor="middle" font-size="${size}" font-family="sans-serif" fill="#888">${esc(full)}</text></svg>`;
  };
  const micro = microFor(1000);
  const microL = microFor(710);
  outEl.dataset.edge = micro;

  all.forEach((p) => {
    const m = p.classList.contains('land') ? microL : micro;
    p.insertAdjacentHTML('beforeend', `<div class="micro l">${m}</div><div class="micro r">${m}</div>`);
  });
  all.forEach((p, i) => {
    p.insertAdjacentHTML(
      'beforeend',
      `<div class="bar">${barSvg(code)}<br>${code}</div><div class="pno">Page ${i + 1} of ${all.length}</div>`
    );
  });

  return {
    code,
    edge: micro,
    pageCount: all.length,
    page1Landscape: one.classList.contains('land'),
  };
}

function buildHeirRows(heirs: HeirNode[]): string[] {
  const nos = serials(heirs);
  const rows: string[] = [];
  (function walk(l: HeirNode[], up: number) {
    l.forEach((x) => {
      const n = nos.get(x) || 1;
      rows[n - 1] = `<tr><td>${gn(n)}</td><td>${esc(x.name)}</td><td>${
        x.dead ? 'મૈયત' : x.age ? esc(x.age) : '—'
      }</td><td>${esc(x.rel)}${up ? ' (ક્રમ ' + gn(up) + ' ના)' : ''}</td></tr>`;
      if (x.dead) walk(kidsOf(x), n);
    });
  })(heirs, 0);
  return rows;
}

function buildAppendixPageElement(data: PedhinamuFormData): HTMLElement {
  const { app: a, dead, oth: o, heirs } = data;
  const h = data.type === 'hayati';
  const useVal = normalizeUseType(o.use);
  const village = data.village.trim() || a.addr;
  const taluka = data.taluka.trim() || a.taluka;
  const dist = data.dist.trim() || a.dist;
  const loc = `મોજે ${F(o.lvillage || village, 18)}, તાલુકો ${F(o.ltaluka || taluka, 16)}, જીલ્લો ${F(o.ldist || dist, 14)}`;
  const lead = useVal === 'જમીન' ? (h ? 'હયાતીમાં હક દાખલના કામે' : 'વારસાઈ માટે') : useVal + ' માટે';
  const useLine =
    useVal === 'જમીન'
      ? `${lead} / ${loc} ના ખાતા નંબર ${F(o.khata, 14)}, બ્લોક/ સર્વે નં. ${F(o.survey, 14)}`
      : useVal === 'મિલકત'
        ? `${lead} / ${loc} ની મિલકત : ${F(o.property, 30)}`
        : `પેઢીનામાનો ઉપયોગ ${lead} કરવાનો છે.`;
  const caste = useVal === 'જાતિના દાખલા';
  const died =
    dead.dmode === 'years'
      ? `<span class="f">${ago(dead)}</span>`
      : `${F(dshow(dead), 16)} ના રોજ`;
  const addr = [a.addr, a.taluka && 'તાલુકો ' + a.taluka, a.dist && 'જીલ્લો ' + a.dist]
    .filter(Boolean)
    .join(', ');
  const open = `આથી અમો નીચે સહી કરનાર ${F(a.name, 26)} ઉ.વ. ${F(a.age, 5)} ધંધો ${F(a.job, 14)} રહે. ${F(addr, 30)}. તે અમારા ધર્મના સોગંદ ઉપર જાહેર કરીએ છીએ કે, અમો ઉપરના સરનામે રહીએ છીએ,`;
  const body = h
    ? `${open} ${caste ? '' : 'અમારી માલિકીની/ કબજા ભોગવટાની સ્થાવર મિલકત નીચે મુજબ છે. '}${useLine} અમો અમારી હયાતીમાં ઉક્ત મિલકતની વહેંચણી કરવા માંગતા હોઈ અમારા સીધી લીટીના કાયદેસરના વારસદારના નામો નીચે મુજબના છે.`
    : `${open} અમારા ${F(a.rel, 12)} નું ${died} અવસાન થયેલ છે. ${caste ? '' : 'મહુમની માલિકીની/ કબજા ભોગવટાની સ્થાવર મિલકત નીચે મુજબ છે. '}${useLine} અમો તેઓના કાયદેસરના નીચે મુજબના વારસદારો છીએ.`;
  const tail =
    (h ? '' : `આમ, અમો ઉપર મુજબના ${F(dead.name, 26)} મરનારના કાયદેસરના વારસદારો છીએ. `) +
    'જેમાં પરિણિત/અપરિણિત દિકરીઓનો પણ સમાવેશ કરવામાં આવેલ છે. જેની અમો ખાત્રી આપીએ છીએ. તે સિવાય તેઓના અન્ય કોઈ વારસો નથી. તે સોગંદ ઉપર જાહેર કરીએ છીએ.';
  const pic = (obj: { photo?: string; geo?: string }, geo = true) =>
    `<div class="photo"><img src="${obj.photo || ''}">${geo === false ? '' : obj.geo || ''}</div>`;

  const page = document.createElement('div');
  page.className = 'page arji appx';
  page.innerHTML = `<div class="inner">
<div class="c at"><u>પરિશિષ્ટ–${h ? '૨' : '૧'}</u></div>
<div class="c asub">સ્વ–ઘોષણા (Self-Declaration)</div>
<div class="c">(સીધી લીટીના ${h ? 'વારસોની કૌટુંબિક વહેંચણી' : 'વારસદારોની વારસાઈ'}ના કિસ્સા માટે)</div>
<p style="margin-top:4mm">${body}</p>
<table class="alist"><tr><th>અનુ. નં</th><th>નામ</th><th>ઉ.વ.આ.</th><th>સંબંધ</th></tr>${buildHeirRows(heirs).join('')}</table>
<p>${tail}</p>
<p>આ સ્વ-ઘોષણામાં જણાવેલ હકીકત ખરી અને સાચી છે. જો કોઈપણ હકીકત ખોટી જણાય તો તે માટે હું જવાબદાર થઈશ. તે હું જાણું છું. ખોટી સ્વ-ઘોષણા કરવી તે ફોજદારી ગુન્હો બને છે. તે હું જાણું છું.</p>
<div class="asign"><div>સ્થળ : ${F(o.place)}<br>તારીખ : ${F('', 14)}</div>${pic(a, false)}<div>સહી...............................<br>(અરજદારની સહી)</div></div></div>`;
  return page;
}

function addAppendixPage(host: HTMLElement, data: PedhinamuFormData): HTMLElement {
  const p = buildAppendixPageElement(data);
  host.append(p);
  const tall = () => (p.firstElementChild as HTMLElement).getBoundingClientRect().height > room(p);
  let f = 15;
  const set = () => {
    p.style.fontSize = f + 'px';
    p.style.lineHeight = String(f > 13 ? 1.65 : 1.45);
  };
  set();
  while (tall() && f > 10.5) {
    f -= 0.25;
    set();
  }
  let z = 1;
  while (tall() && z > 0.6) {
    z -= 0.02;
    (p.firstElementChild as HTMLElement).style.zoom = String(z);
  }
  return p;
}

function buildArjiPageElement(data: PedhinamuFormData): HTMLElement {
  const { app: a, dead, oth: o, heirs } = data;
  const h = data.type === 'hayati';
  const useVal = normalizeUseType(o.use);
  const village = data.village.trim() || a.addr;
  const taluka = data.taluka.trim() || a.taluka;
  const dist = data.dist.trim() || a.dist;
  const where = `મોજે ${F(o.lvillage || village, 24)}, તાલુકો ${F(o.ltaluka || taluka, 22)}, જી ${F(o.ldist || dist, 19)} મુકામે`;
  const caste = useVal === 'જાતિના દાખલા';
  const asset = (past: string) =>
    useVal === 'મિલકત'
      ? `${where} મિલકત ${F(o.property, 40)} ${past}.`
      : `${where} ખાતા નં. ${F(o.khata, 18)}, બ્લોક/સર્વે નં. ${F(o.survey, 17)} થી ખેતીની જમીન ${past}.`;
  const work = useVal === 'જમીન' ? (h ? 'હયાતીમાં હક દાખલ' : 'વારસાઈ') : useVal;
  const need = `${F(work, 40)} ના કામે અમોને પેઢીનામાંની જરૂર છે.`;
  const died =
    dead.dmode === 'years'
      ? `<span class="f">${ago(dead)}</span>`
      : `ગત તા. ${F(dshow(dead), 19)} ના રોજ`;
  const death = `${died} ${F(dead.place, 26)} મુકામે અવસાન થતાં ${need} ગુજરનારના સીધી લીટીના વારસદારો નીચે મુજબ છે.`;
  const who = `વધુમાં અમારા ${F(a.rel, 14)} નામે ${F(dead.name, 40)} નાઓ`;
  const intro = h
    ? `${caste ? '' : 'વધુમાં અમારા નામે ' + asset('ધરાવીએ છીએ') + ' '}${need} અમારા સીધી લીટીના વારસદારો નીચે મુજબ છે.`
    : caste
      ? `${who}નું ${death}`
      : `${who} ${asset('ધરાવતા હતા')} જેઓનું ${death}`;

  const pic = (obj: { photo?: string; geo?: string }, geo = true) =>
    `<div class="photo"><img src="${obj.photo || ''}">${geo === false ? '' : obj.geo || ''}</div>`;

  const rows = buildHeirRows(heirs);

  const page = document.createElement('div');
  page.className = 'page arji';
  page.innerHTML = `<div class="inner">
<div class="c at"><u>પેઢીનામાં માટેની અરજી</u></div>
<div class="atop">${pic(a, false)}<div>નામ :- ${F(a.name)}<br>રહેઠાણ :- ${F(
    [a.addr, a.taluka && 'તા. ' + a.taluka, a.dist && 'જી. ' + a.dist].filter(Boolean).join(', ')
  )}<br>મો. નં :- ${F(digits(a.mobile))}<br>તારીખ :- ${F('', 14)}</div></div>
<div>પ્રતિ,<br>મહેસુલી તલાટીશ્રી,<br>ગામ ${F(village)}<br>તા. ${F(taluka, 14)}, જી. ${F(dist, 11)}</div>
<div class="c asub">વિષય :- પેઢીનામું મેળવવા બાબત.</div>
<p>સવિનય ઉપરોક્ત વિષય પરત્વે જણાવવાનું કે, અમો હાલમાં ઉપર મુજબના સરનામે રહીએ છીએ. ${intro}</p>
<div class="c asub"><u>વારસદારોની વિગત</u></div>
<table class="alist"><tr><th>અનુ. નં</th><th>નામ</th><th>ઉ.વ.આ.</th><th>સંબંધ</th></tr>${rows.join('')}</table>
<p>આમ ${
    h ? 'અમારા' : 'ગુજરનારના'
  } સીધી લીટીના વારસદારો આગળ જણાવ્યા મુજબનાં છે. જેમાં કોઈ ખોટા વારસદારો દર્શાવેલ નથી કે સાચા વારસદારો છુપાવેલ નથી. જેની અમો નીચે સહી કરનાર ખાતરી આપીએ છીએ. ખોટી વિગત જણાવવી એ ફોજદારી ગુન્હો બને છે. જેની અમોને જાણ છે.</p>
<p>અમોની આ અરજી સાથે નીચે જણાવ્યા મુજબના પુરાવાઓ આ સાથે સામેલ રાખેલ છે. જે ધ્યાને લઇ અમોએ આગળ જણાવ્યા મુજબની વિગતે નામદાર ગુજરાત સરકારશ્રી, મહેસુલ વિભાગ, ના તારીખ: ૧૪/૦૫/૨૦૧૪ ના પરીપત્ર ક્રમાંક: હકપ/૧૦૨૦૧૪/૭૫૬/જ તથા પરિપત્ર ક્રમાંક: હકપ/૧૦૨૦૧૪/૭૫૬/જ, તા.૨૦/૦૯/૨૦૨૨ અન્વયે પેઢીનામું કરી આપવા વિનંતી.</p>
<div class="asign"><div>સ્થળ : ${F(o.place)}<br>તારીખ : ${F('', 14)}</div><div>.......................................<br>અરજદારની સહી / અંગુઠાનું નિશાન</div></div></div>`;
  return page;
}

function addArjiPages(host: HTMLElement, data: PedhinamuFormData): HTMLElement[] {
  const first = buildArjiPageElement(data);
  host.append(first);
  const tall = (p: HTMLElement) =>
    (p.firstElementChild as HTMLElement).getBoundingClientRect().height > room(p);
  let f = 15;
  const set = () => {
    first.style.fontSize = f + 'px';
    first.style.lineHeight = String(f > 13 ? 1.65 : 1.45);
  };
  set();
  while (tall(first) && f > 11.5) {
    f -= 0.25;
    set();
  }
  if (!tall(first)) return [first];

  const more = document.createElement('div');
  more.className = 'page arji';
  const moreInner = document.createElement('div');
  moreInner.className = 'inner';
  more.append(moreInner);
  more.style.cssText = first.style.cssText;
  first.after(more);

  const table = first.querySelector('.alist') as HTMLTableElement | null;
  moreInner.append(...[...first.firstElementChild!.children].slice(-3));
  if (tall(first) && table) {
    const rest = document.createElement('table');
    rest.className = 'alist';
    rest.append(table.rows[0].cloneNode(true));
    moreInner.prepend(rest);
    while (tall(first) && table.rows.length > 2) {
      rest.rows[0].after(table.rows[table.rows.length - 1]);
    }
  }
  return [first, more];
}

export function buildProofList(
  data: PedhinamuFormData
): { title: string; srcs: string[]; full: boolean }[] {
  const out: { title: string; srcs: string[]; full: boolean }[] = [];
  const add = (who: string, what: string, arr?: (string | null)[]) => {
    const srcs = (arr || []).filter((s): s is string => Boolean(s));
    if (srcs.length) out.push({ title: `${who} - ${what}`, srcs, full: what !== 'ઓળખકાર્ડ' });
  };
  add(`અરજદાર ${data.app.name || ''}`, 'ઓળખકાર્ડ', data.app.docs);
  if (data.type !== 'hayati') {
    add(`અવસાન પામનાર ${data.dead.name || ''}`, 'મરણનો પુરાવો', data.dead.docs);
  }
  (function walk(l: HeirNode[]) {
    l.forEach((h) => {
      const who = `વારસદાર ${h.name || ''}${h.rel ? ` (${h.rel})` : ''}`;
      if (h.dead) {
        add(who, 'મરણનો પુરાવો', h.deathdocs);
        walk(kidsOf(h));
      } else {
        add(who, 'ઓળખકાર્ડ', h.iddocs);
      }
    });
  })(data.heirs);
  add(`પંચ-૧ ${data.p1.name || ''}`, 'ઓળખકાર્ડ', data.p1.docs);
  add(`પંચ-૨ ${data.p2.name || ''}`, 'ઓળખકાર્ડ', data.p2.docs);
  add(`પેઢીનામાનો ઉપયોગ ${normalizeUseType(data.oth.use)} માટે`, 'પુરાવો', data.oth.docs);
  return out;
}

export function renderProofsToContainer(
  docsEl: HTMLElement,
  data: PedhinamuFormData,
  securityCode: string
): { ok: boolean; error?: string } {
  docsEl.innerHTML = '';
  if (!securityCode) {
    return {
      ok: false,
      error: 'પહેલાં "પેઢીનામું તૈયાર કરો" દબાવો (અરજી આ PDF ના પહેલા પાને આવશે)',
    };
  }

  // Ensure docsEl is laid out cleanly when measuring addArjiPages
  docsEl.classList.remove('hidden');
  docsEl.scrollLeft = 0;

  const host = document.createElement('div');
  docsEl.append(host);
  const arji = addArjiPages(host, data);
  arji.forEach((p, i) =>
    p.insertAdjacentHTML(
      'beforeend',
      `<div class="bar">${barSvg(securityCode)}<br>${securityCode}</div><div class="pno">અરજી${
        arji.length > 1 ? ' ' + gn(i + 1) + '/' + gn(arji.length) : ''
      }</div>`
    )
  );
  if (data.oth.basis === 'self') {
    const ap = addAppendixPage(host, data);
    ap.insertAdjacentHTML(
      'beforeend',
      `<div class="bar">${barSvg(securityCode)}<br>${securityCode}</div><div class="pno">પરિશિષ્ટ–${
        data.type === 'hayati' ? '૨' : '૧'
      }</div>`
    );
    arji.push(ap);
  }
  docsEl.append(...arji);
  host.remove();

  const list = buildProofList(data);
  const ids = list.filter((x) => !x.full);
  const pages: typeof list[] = [];
  for (let i = 0; i < ids.length; i += 3) pages.push(ids.slice(i, i + 3));
  list.filter((x) => x.full).forEach((x) => pages.push([x]));

  let no = 0;
  pages.forEach((items, p) => {
    const figs = items
      .map(
        (x) =>
          `<figure${x.full ? ' class="full"' : ''}><figcaption>${++no}. ${esc(x.title)}</figcaption><div>${x.srcs
            .map((u) => `<img src="${u}">`)
            .join('')}</div></figure>`
      )
      .join('');
    docsEl.insertAdjacentHTML(
      'beforeend',
      `<div class="page proof"><b>પેઢીનામાના પુરાવા - અરજદાર : ${esc(data.app.name)} | સુરક્ષા કોડ : ${securityCode}</b>${figs}<div class="pno">Page ${
        p + 1
      } of ${pages.length}</div></div>`
    );
  });

  return { ok: true };
}
