import QRCode from 'qrcode';
import { HeirNode, IdType, PedhinamuFormData } from '../types';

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

const F = (v: string | undefined, w = 20): string =>
  v ? `<span class="f">${esc(v)}</span>` : '.'.repeat(w);

const idLine = (o: { idtype: IdType; idno: string }): string =>
  (o.idtype && ID_TYPES[o.idtype] ? ID_TYPES[o.idtype][0] : 'ઓળખકાર્ડ') +
  ' નંબર :- ' +
  F(idNo(o));

export const noKids = (h: HeirNode): boolean => h.fam === 'unmarried';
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
  (function walk(l: HeirNode[]) {
    l.forEach((h) => {
      m.set(h, m.size + 1);
      if (h.dead) walk(kidsOf(h));
    });
  })(heirs);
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
  return [...groups.entries()];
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
    else if (!t[1].test(idNo(o)))
      e.push(`${who}: ${t[0]} નંબર સાચો લખો ${t[2] ? `(${t[2]})` : ''}`);
    if (!/^\d{10}$/.test(digits(o.mobile))) e.push(`${who}: મોબાઈલ નંબર 10 અંકનો જોઈએ`);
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

function hashCode(t: string): string {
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
  'ગુજરાત સરકારના મહેસુલ વિભાગના તા.૧૪/૦૫/૨૦૧૪ના પરિ૫ત્ર ક્રમાંક હકપ/૧૦૨૦૧૪/૭૫૯/જ મુજબ';

export function renderPedhinamuToContainer(outEl: HTMLElement, data: PedhinamuFormData): string {
  const { app: a, dead, p1, p2, oth: o, heirs } = data;
  const isHayati = data.type === 'hayati';
  const nos = serials(heirs);

  const pic = (obj: { photo?: string; geo?: string }) =>
    `<div class="photo"><img src="${obj.photo || ''}">${obj.geo || ''}</div>`;

  const card = (h: HeirNode) => {
    const lines = [
      `(${gn(nos.get(h) || 0)})`,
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

  const branch = (l: HeirNode[], childless = false): string =>
    l.length
      ? '<ul>' +
        l
          .map(
            (h) =>
              `<li><div class="card">${card(h)}</div>${h.dead ? branch(kidsOf(h), h.fam === 'nochild') : ''}</li>`
          )
          .join('') +
        (childless ? '<li><div class="card">નિ:સંતાન અવસાન<br>પામેલા છે</div></li>' : '') +
        '</ul>'
      : '';

  const rubaru = () => `<div class="rb"><div class="sqr"></div><b>રૂબરૂ</b></div>`;
  const row = (p: typeof p1, n: string) =>
    `<tr><td>(${n})</td><td>${esc(p.name)}</td><td>${esc(p.age)}</td><td>${esc(p.job)}</td><td>${esc(p.addr)}</td></tr>`;
  const panch = (p: typeof p1, n: string) =>
    `<div>પંચ-${n} ..................................................<br>${idLine(p)}<br>મોબાઈલ નં. ${F(digits(p.mobile))}</div>`;

  outEl.innerHTML = `
<div class="page"><div class="inner">
<div class="box">${HEAD}....</div>
<div class="c">વારસાઈ પેઢીનામું</div><div class="c">રૂબરૂ જવાબ</div>
<p>હું નીચે સહી કરનાર ${F(a.name)} ઉ.વ ${F(a.age)} ધંધો. ${F(a.job)} રહે. ${F(a.addr)} તાલુકો ${F(a.taluka)} જીલ્લો ${F(a.dist)}ના તે આજરોજ રૂબરૂ હાજર થઈ પુછવાથી લખાવું છું કે શ્રી ${F(dead.name)} મારા ${F(a.rel)} થાય છે. તેઓનું ${F(dead.place)} મુકામે ${dead.dmode === 'years' ? '<span class="f">' + ago(dead) + '</span>' : 'તારીખ ' + F(dshow(dead)) + ' ના રોજ'} અવસાન થયેલુ છે. તે સંદર્ભે આજરોજ લખાવું છું કે ગુજરનારના વારસદારો જાહેર કરતું પેઢીનામું નીચે પ્રમાણે છે.</p>
<div id="treebox"><div class="tree"><ul style="padding:0"><li style="padding-top:0" class="root"><div class="card"><b>${esc(dead.name)}</b><br>${dead.dmode === 'years' ? 'મરણ :- ' + ago(dead) : 'મરણ તારીખ :- ' + dshow(dead)}</div>${branch(heirs)}</li></ul></div></div>
${guardianNotes(heirs)
  .map(
    ([g, m]) =>
      `<div><b>નોંધ :</b> સગીર અનુક્રમ નં. ${joinNos(m)} ના વાલી તરીકે <b>${esc(g)}</b> ના ઓને નિમેલ છે.</div>`
  )
  .join('')}
<p>ઉપર પ્રમાણેનું પેઢીનામું અમો આ કામના અરજદાર તથા પંચોના લખાવ્યા મુજબનું બરાબર છે અને જો આ પેઢીનામું ખોટુ ઠરે તેમાં અમો અરજદાર તથા પંચો જવાબદારી છીએ. સદર પેઢીનામામાં અમો અરજદાર કે પંચોએ ખોટા વારસદારો આવેલા નથી કે સાચા વારસદારો બતાવવાના બાકી રાખેલા નથી. ખોટુ પેઢીનામું લખાવવું તે ફોજદારી ગુન્હો બને છે જેની અમોને સમજ છે. રૂબરૂમાં સહી કરનાર તલાટીશ્રીની કોઈ જવાબદારી રહેશે નહિ/ તલાટીશ્રી લેશ માત્ર જવાબદાર નથી. જો આ પેઢીનામું ખોટુ ઠરે તેમાં અમો અરજદાર તથા પંચો જવાબદારી છીએ. જેની અમો બાહેધરી આપી છીએ.</p>
<p>ઉપર મુજબનું પેઢીનામું અમોએ લખાવ્યા મુજબનું શુધ્ધ, બુધ્ધીથી, અક્કલ, હોશીયારીથી, કોઈપણ જાતના દબાણ કે લોભ લાલચ સિવાયનું લખાવ્યા મુજબનું સાચું અને ખરૂ છે જે અમોએ વાંચી, સમજી, સાંભળી, વિચારીને નીચે સહી કરી આપેલ છે જે બરાબર છે.</p>
<div class="psign"><div>સ્થળ : ${F(o.place)}<br>તારીખ : ${F(dt(o.date))}${rubaru()}</div>${pic(a)}<div class="sg">..................................................<br>( પેઢીનામું લખાવનારની સહી )<br>${idLine(a)}<br>મોબાઈલ નંબર :- ${F(digits(a.mobile))}</div></div></div></div>
<div class="page p2"><div class="inner">
<div class="box">. ${HEAD}.</div><div class="c">રૂબરૂ પંચનામું</div>
<table><tr><th>અ.નં.</th><th>નામ</th><th>ઉ.વ.આ.</th><th>ધંધો</th><th>રહેવાસી</th></tr>${row(p1, '૧')}${row(p2, '૨')}</table>
<p>અમો નીચે સહી કરનાર આજરોજ રૂબરૂ હાજર થઈ લખાવીએ છીએ કે........ અમો અરજદાર તથા તેમના કુટુંબીજનોને અને વારસદારોને સારી રીતે ઓળખીએ છીએ. અરજદારનો જવાબ અમારી રૂબરૂ લેવામાં આવ્યો છે. જેમાં તેમણે પાના નંબર :- ૧ ઉપર લખાવેલ પેઢીનામાની ખાતરી કરતાં તેમાં દર્શાવેલ કુલ હયાત <span class="f">${gn(living(heirs))}</span> વારસદારો છે. જેમાં કોઈ વારસદારો લખાવાના રહી જતા નથી અને તેમાં કોઈ ખોટા વારસદાર દર્શાવેલ નથી. તેની અમો પંચો ખાતરી આપીએ છીએ. ખોટું પેઢીનામું લખાવવું તે ફોજદારી ગુન્હો બને છે. તેની અમોને સમજ છે.</p>
<p>ઉપર મુજબનું પંચનામુ અમોએ લખાવ્યા મુજબનું શુદ્ધ બુધ્ધિથી, અક્કલ, હોશિયારીથી, કોઈપણ જાતના દબાણ કે લોભ લાલચ સિવાયનું લખાવ્યા મુજબ સાચુ અને ખરું છે. જે અમોએ વાંચી, વંચાવીને, સમજી, સાંભળી, વિચારીને નીચે સહી કરી આપેલ છે. જે બરાબર છે.</p>
<p>આ પેઢીનામું બનાવતી વખતે વારસદારોની ખાતરી કરવા અંગે જરૂરી સાધનિક પુરાવા રજૂ થયેલ નથી. જેથી આ પેઢીનામું નિર્ણાયક પુરાવા તરીકે ગણાશે નહી અને જે કચેરીમાં રજૂ થાય તે કચેરીના અધિકારીશ્રીએ આ પેઢીનામાની જરૂર જણાયે ખાતરી કરવાની રહેશે. આ પેઢીનામામાં અરજદાર અથવા અમો પંચોએ કોઈ હકીકત છુપાવ્યાનું જાહેર થશે તો આ પેઢીનામું આપોઆપ રદ બાતલ થયેલું ગણાશે જેની અમો ખાત્રી આપીએ છીએ. ખોટી હકીકત લખાવવી કે સાચી હકીકત છુપાવવી તે ફોજદારી ગુન્હો બને છે. જેની અમોને સમજ છે. જે અમોને કબુલ મંજુર છે. જે અમોએ વાંચી, વંચાવીને, સમજી, સાભળી, વિચારીને નીચે સહી કરી આપેલ છે. જે અમોને કબૂલ મંજૂર છે.</p>
<div class="psign"><div style="grid-row:span 2">સ્થળ :- ${F(o.place)}<br>તારીખ :- ${F(dt(o.date))}${rubaru()}</div>${pic(p1)}<div><b><u>પંચોની સહી :-</u></b><br>${panch(p1, '૧')}</div>${pic(p2)}${panch(p2, '૨')}</div>
<p class="aff">ઉપર પ્રમાણેનું પેઢીનામું ${o.basis === 'self' ? `અમો આ કામના અરજદારશ્રી ${F(a.name, 30)} ના ઓ દ્વારા તારીખ ${F(dt(o.selfdate), 15)} ના સ્વ-ઘોષણા (પરિશિષ્ટ -૧,૨) મુજબ` : `આ કામના અરજદારએ રૂ. ${F(o.stamp, 10)} ના સ્ટેમ્પ પેપર ઉપર નોટરીશ્રી ${F(o.notary, 30)} ના રૂબરૂના સોગંદનામા સીરીયલ ક્રમાંક ${F(o.serial, 15)}, બુક નં. ${F(o.book, 8)}, પેજ નં. ${F(o.pg, 8)} તારીખ ${F(dt(o.adate), 15)} થી કરેલ સોગંદનામા`} અને અરજદારનો તારીખ ${F(dt(o.sdate), 15)} નો રૂબરૂ જવાબ તથા પંચોના લખાવ્યા મુજબનું સદર પેઢીનામું તૈયાર કરી આપેલ છે. જેમાં મહેસૂલી તલાટીશ્રી લેશ માત્ર જવાબદાર નથી.</p>
<b><u>શેરો :-</u></b><ul class="rem"><li>સદર પેઢીનામું વારસાઈ પ્રમાણપત્ર કે પ્રોબેટ નથી. કોઈપણ કોર્ટના કામમાં ઉપયોગ કરી શકાશે નહિ.</li><li>જમીન વારસાઈના કામે સક્ષમ અધિકારીશ્રીએ જ.મ.કા.ગુ.જ.મ.નિ.સરકારીશ્રીના વખતોવખતના ઠરાવ/પરિપત્રો/યાદી વિગેરે ધ્યાને લઈ તે મુજબના જ નામ દાખલ કરી શકાશે. અન્યથા જે તે અધિકારીશ્રીની જવાબદારી રહેશે.</li><li>મિલકત તબદીલ/નાંણા વ્યવહાર/કોર્ટ કચેરીના કામે સક્ષમ અધિકારીશ્રી પાસેથી ઈલાયદા વારસાઈ પ્રમાણપત્ર મેળવીને આગળની કાર્યવાહી કરવાની જવાબદારી અરજદારશ્રીની રહેશે.</li></ul>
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
    if (li) li.textContent = (li.textContent || '').replace('જમીન વારસાઈના', 'જમીન હયાતીના');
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
    o.use || '',
    made,
  ].join('\n');

  const code = hashCode(body);
  const svg = qrSvg([code, total, o.use || ''].join('|'));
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

  // Layout tree + fit + paginate
  const room = (p: HTMLElement) => {
    const cs = getComputedStyle(p);
    return p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 14;
  };

  const layoutTree = (rootHTML: string) => {
    const box = outEl.querySelector('#treebox') as HTMLElement | null;
    if (!box) return;
    const W = Math.max(400, box.clientWidth - 4);
    const probe = document.createElement('div');
    probe.className = 'tree';
    probe.style.cssText = 'position:absolute;visibility:hidden;width:20000px;display:block';
    const trow = document.createElement('div');
    trow.className = 'trow';
    trow.append(probe);
    box.innerHTML = '';
    box.append(trow);

    const width = (li: string) => {
      probe.innerHTML = '<ul style="display:inline-flex">' + li + '</ul>';
      const firstLi = probe.firstChild?.firstChild as HTMLElement | null;
      return firstLi ? firstLi.getBoundingClientRect().width : 80;
    };

    const trowRows: { root: string; lis: string; zoom: number }[] = [];
    const queue: { root: string; list: HeirNode[]; childless: boolean }[] = [
      { root: rootHTML, list: heirs, childless: false },
    ];

    while (queue.length) {
      const q = queue.shift()!;
      const items = q.list.map((h) => {
        const kids = h.dead ? kidsOf(h) : [];
        let li = `<li><div class="card">${card(h)}</div>${h.dead ? branch(kids, h.fam === 'nochild') : ''}</li>`;
        let w = width(li);
        const item: { li: string; w: number; cut: (() => void) | null } = {
          li,
          w,
          cut: null,
        };
        if (kids.length) {
          item.cut = () => {
            item.li = `<li><div class="card">${card(h)}<br><i>(વારસદાર નીચે અલગ)</i></div></li>`;
            item.w = width(item.li);
            item.cut = null;
            queue.push({
              root: `<b>${esc(h.name)}</b><br>(ક્રમ ${gn(nos.get(h) || 0)} ના વારસદાર)`,
              list: kids,
              childless: h.fam === 'nochild',
            });
          };
        }
        return item;
      });
      if (q.childless) {
        const li = '<li><div class="card">નિ:સંતાન અવસાન<br>પામેલા છે</div></li>';
        items.push({ li, w: width(li), cut: null });
      }
      for (let at = 0, part = 0; at < items.length; at += 8, part++) {
        const rowItems = items.slice(at, at + 8);
        const sum = () => rowItems.reduce((n, x) => n + x.w, 0);
        while (sum() > W / 0.65) {
          const x = rowItems.filter((item) => item.cut).sort((p, r) => r.w - p.w)[0];
          if (!x || !x.cut) break;
          x.cut();
        }
        trowRows.push({
          root: part ? q.root.split('<br>')[0] + ' (ચાલુ)' : q.root,
          lis: rowItems.map((x) => x.li).join(''),
          zoom: Math.min(1, W / (sum() + 2)),
        });
      }
    }

    box.innerHTML = trowRows
      .map(
        (x) =>
          `<div class="trow"><div class="tree" style="zoom:${x.zoom}"><ul style="padding:0"><li style="padding-top:0" class="root"><div class="card">${x.root}</div>${x.lis ? '<ul>' + x.lis + '</ul>' : ''}</li></ul></div></div>`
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
    groups.forEach((g) => {
      const i = page.firstElementChild as HTMLElement;
      i.append(...g);
      if (i.getBoundingClientRect().height > room(page) && i.children.length > g.length) {
        const next = document.createElement('div');
        next.className = 'page cont';
        const nextInner = document.createElement('div');
        nextInner.className = 'inner';
        next.append(nextInner);
        next.style.cssText = first.style.cssText;
        page.after(next);
        page = next;
        nextInner.append(...g);
      }
    });
  };

  const pages = outEl.querySelectorAll('.page');
  const one = pages[0] as HTMLElement;
  const two = pages[1] as HTMLElement;
  const tall = (p: HTMLElement) =>
    (p.firstElementChild as HTMLElement).getBoundingClientRect().height > room(p);
  const setFont = (p: HTMLElement, f: number) => {
    p.style.fontSize = f + 'px';
    p.style.lineHeight = String(Math.min(1.7, 1.36 + Math.max(0, f - 13) * 0.08));
  };

  const rootCardEl = one.querySelector('.tree .root>.card');
  const rootHTML = rootCardEl ? rootCardEl.innerHTML : '';

  let f = 20.5;
  setFont(one, f);
  layoutTree(rootHTML);
  const single = nos.size <= 14;
  one.classList.toggle('single', single);
  setFont(one, f);
  layoutTree(rootHTML);

  const minF = single ? 8.5 : 13;
  while (tall(one) && f > minF) {
    f -= 0.25;
    setFont(one, f);
    layoutTree(rootHTML);
  }
  if (single) {
    let y = 1;
    while (tall(one) && y > 0.5) {
      y -= 0.02;
      (one.firstElementChild as HTMLElement).style.zoom = String(y);
    }
  }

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

  if (!single) {
    paginate(one);
    if (outEl.querySelectorAll('.page').length === 2) {
      const next = document.createElement('div');
      next.className = 'page cont';
      const nextInner = document.createElement('div');
      nextInner.className = 'inner';
      next.append(nextInner);
      next.style.cssText = one.style.cssText;
      one.after(next);
      nextInner.append(...[...one.firstElementChild!.children].slice(-3));
    }
  }

  const all = outEl.querySelectorAll('.page');
  const n = all.length - 1;
  if (n > 1) {
    const q = two.querySelector('p');
    if (q) q.innerHTML = q.innerHTML.replace('પાના નંબર :- ૧ ', 'પાના નંબર :- ૧ થી ' + gn(n) + ' ');
  }

  const now = new Date();
  const pad2 = (num: number) => String(num).padStart(2, '0');
  const villageStr = data.village.trim() || a.addr || '';
  const talukaStr = data.taluka.trim() || a.taluka || '';
  const distStr = data.dist.trim() || a.dist || '';
  const info =
    'મોજે - ' +
    villageStr +
    ' • તાલુકો - ' +
    talukaStr +
    ' • જીલ્લો - ' +
    distStr +
    ' • ના રહેવાસી • ' +
    (isHayati ? a.name : dead.name) +
    ' • કુલ વારસદાર - ' +
    gn(nos.size) +
    ' • પેઢીનામું તૈયાર કર્યા તારીખ : ' +
    pad2(now.getDate()) +
    '/' +
    pad2(now.getMonth() + 1) +
    '/' +
    now.getFullYear() +
    ' • હાથથી કરેલ ઉમેરો કે સુધારો અમાન્ય • ';
  const unit = 'VERIFIED COPY • ';
  const cx = document.createElement('canvas').getContext('2d');
  let size = 8.5;
  let sideMicro = unit;
  if (cx) {
    cx.font = '8.5px sans-serif';
    const iw = cx.measureText(info).width;
    const uw = cx.measureText(unit).width;
    size = Math.min(8.5, (8.5 * 975) / (iw + 2 * uw));
    sideMicro = unit.repeat(Math.max(1, Math.floor(((975 * 8.5) / size - iw) / 2 / uw)));
  }
  const micro = `<svg viewBox="0 0 12 1000" preserveAspectRatio="xMidYMid meet"><text transform="translate(3 500) rotate(90)" text-anchor="middle" font-size="${size}" font-family="sans-serif" fill="#888">${esc(sideMicro + info + sideMicro.slice(0, -3))}</text></svg>`;

  all.forEach((p, i) => {
    p.insertAdjacentHTML('beforeend', `<div class="micro l">${micro}</div><div class="micro r">${micro}</div>`);
    p.insertAdjacentHTML(
      'beforeend',
      `<div class="bar">${barSvg(code)}<br>${code}</div><div class="pno">Page ${i + 1} of ${all.length}</div>`
    );
  });

  return code;
}

export function buildProofList(data: PedhinamuFormData): { title: string; srcs: string[] }[] {
  const out: { title: string; srcs: string[] }[] = [];
  const add = (who: string, what: string, arr?: (string | null)[]) => {
    const srcs = (arr || []).filter((s): s is string => Boolean(s));
    if (srcs.length) out.push({ title: `${who} - ${what}`, srcs });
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
  add(`પેઢીનામાનો ઉપયોગ ${data.oth.use || ''}`, 'પ્રમાણપત્ર', data.oth.docs);
  return out;
}

export function renderProofsToContainer(
  docsEl: HTMLElement,
  data: PedhinamuFormData,
  securityCode: string
): boolean {
  const list = buildProofList(data);
  docsEl.innerHTML = '';
  if (!list.length) return false;
  const n = Math.ceil(list.length / 3);
  for (let p = 0; p < n; p++) {
    const items = list
      .slice(p * 3, p * 3 + 3)
      .map(
        (x, k) =>
          `<figure><figcaption>${p * 3 + k + 1}. ${esc(x.title)}</figcaption><div>${x.srcs
            .map((u) => `<img src="${u}">`)
            .join('')}</div></figure>`
      )
      .join('');
    docsEl.insertAdjacentHTML(
      'beforeend',
      `<div class="page proof"><b>પેઢીનામાના પુરાવા - અરજદાર : ${esc(data.app.name)}${securityCode ? ' | સુરક્ષા કોડ : ' + securityCode : ''}</b>${items}<div class="pno">Page ${p + 1} of ${n}</div></div>`
    );
  }
  return true;
}
