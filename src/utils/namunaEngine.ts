import { DiaryEntry, DiaryVisit, IdType, NamunaDocId, NamunaFolderKey } from '../types';
import { digits, dt, esc, F, gn, hashCode, ID_TYPES, qrSvg } from './pedhinamuEngine';

export interface NamunaCommonData {
  seja: string;
  village: string;
  taluka: string;
  dist: string;
  name: string;
  mobile: string;
  date: string;
}

export interface NamunaPhotoPerson {
  photo?: string;
  geo?: string;
}

export interface NamunaPanchPerson extends NamunaPhotoPerson {
  name?: string;
  age?: string;
  job?: string;
  addr?: string;
  taluka?: string;
  dist?: string;
  mobile?: string;
  idtype?: IdType;
  idno?: string;
}

export interface NamunaDirs {
  e: string;
  w: string;
  n: string;
  s: string;
}

export interface NamunaDocData {
  rows?: Record<string, string>[];
  sno?: string;
  skind?: 'નવો' | 'જુનો';
  sold?: string;
  area?: string;
  owners?: string;
  crops?: Record<string, string>[];
  p1?: NamunaPanchPerson;
  p2?: NamunaPanchPerson;
  usePhoto?: boolean;
  prep?: string;
  owner?: string;
  src?: string;
  src2?: string;
  mode?: 'own' | 'other';
  v2?: string;
  t2?: string;
  j2?: string;
  o2?: string;
  s2?: string;
  ver?: string;
  khata?: string;
  water?: string;
  dir?: string;
  when?: string;
  depth?: string;
  site?: NamunaPhotoPerson;
  dirs?: NamunaDirs;
  rel?: string;
  age?: string;
  job?: string;
  basis?: string;
}

export interface NamunaDocMeta {
  id: NamunaDocId;
  title: string;
  fname: string;
  land: boolean;
  photoApp?: boolean;
  nocode?: boolean;
  nofoot?: boolean;
}

export const NAMUNA_FOLDERS: Record<
  NamunaFolderKey,
  { title: string; items: { id: NamunaDocId; title: string; subtitle: string }[] }
> = {
  n2: {
    title: 'ગામ નમુના નં. ૨',
    items: [
      {
        id: 'n2a',
        title: 'ગામ નમુના નં. ૨ નો ઉતારો',
        subtitle: 'આડું (Landscape) PDF',
      },
      {
        id: 'n2b',
        title: 'ગા.ન. નં ૨ ઉપર ફેરફાર થયેલ હકપત્રક રજીસ્ટર ની નકલ',
        subtitle: 'ઊભું (Portrait) PDF',
      },
    ],
  },
  n12: {
    title: 'ગામ નમુના નં. ૧૨',
    items: [
      {
        id: 'n12',
        title: 'વાવેતરનો દાખલો',
        subtitle: 'પાકની વિગત અને પંચો',
      },
    ],
  },
  n16: {
    title: 'નમુના નં. ૧૬',
    items: [
      {
        id: 'n16a',
        title: 'ગામ નમુના નં. ૧૬ નો દાખલો',
        subtitle: 'પાણીના સાધનોનું પત્રક',
      },
      {
        id: 'n16b',
        title: 'પિયતનો દાખલો',
        subtitle: 'બોર / ટ્યુબવેલ / કૂવા / ખેતતલાવડી / હોઝ',
      },
      {
        id: 'n16c',
        title: 'નવીન બોર/ટ્યુબવેલ/હોઝ/ખેત તલાવડી/કૂવો ગા.ન.નં.૧૬ માં નોંધણીની અરજી',
        subtitle: 'અરજી, પંચરોજકામ, એકરારનામું, ફોટો, સ્વ-ઘોષણા',
      },
    ],
  },
};

export const NAMUNA_DOCS: Record<NamunaDocId, NamunaDocMeta> = {
  n2a: {
    id: 'n2a',
    title: 'ગામ નમૂના નં. ૨ નો ઉતારો',
    fname: 'ગામ નમુના ૨ ઉતારો',
    land: true,
  },
  n2b: {
    id: 'n2b',
    title: 'ગા.ન. નં ૨ ઉપર ફેરફાર થયેલ હકપત્રક રજીસ્ટર ની નકલ',
    fname: 'ગા.ન.૨ હકપત્રક રજીસ્ટર નકલ',
    land: false,
  },
  n12: {
    id: 'n12',
    title: 'ગામ નમૂનો નંબર ૧૨ માં વાવેતર અંગેનો દાખલો',
    fname: 'ગામ નમુના ૧૨ વાવેતરનો દાખલો',
    land: false,
  },
  n16a: {
    id: 'n16a',
    title: 'ગામ નમુના નં. ૧૬ નો દાખલો (પાણીના સાધનોનું પત્રક)',
    fname: 'ગામ નમુના ૧૬ દાખલો',
    land: false,
  },
  n16b: {
    id: 'n16b',
    title: 'પિયતનો દાખલો',
    fname: 'પિયતનો દાખલો',
    land: false,
  },
  n16c: {
    id: 'n16c',
    title: 'નવીન બોર/ટ્યુબવેલ/હોઝ/ખેત તલાવડી/કૂવો ગામ નમુના નં. ૧૬ માં નોંધણી કરવાની અરજી',
    fname: 'ગા.ન.૧૬ નોંધણી અરજી',
    land: false,
    photoApp: true,
    nocode: true,
  },
  chat: {
    id: 'chat',
    title: 'ચતુર્દિશાનો દાખલો',
    fname: 'ચતુર્દિશાનો દાખલો',
    land: false,
  },
};

export const WATER_SOURCES = ['બોર', 'ટ્યુબવેલ', 'હોઝ', 'ખેતતલાવડી', 'કૂવો'];

export const GUJ_WEEKDAYS = [
  'રવિવાર',
  'સોમવાર',
  'મંગળવાર',
  'બુધવાર',
  'ગુરુવાર',
  'શુક્રવાર',
  'શનિવાર',
];

export const GUJ_MONTHS = [
  'જાન્યુઆરી',
  'ફેબ્રુઆરી',
  'માર્ચ',
  'એપ્રિલ',
  'મે',
  'જૂન',
  'જુલાઈ',
  'ઓગસ્ટ',
  'સપ્ટેમ્બર',
  'ઓક્ટોબર',
  'નવેમ્બર',
  'ડિસેમ્બર',
];

export const todayISOLocal = (): string => new Date().toLocaleDateString('en-CA');

export function formatDiaryDay(s: string): string {
  const parts = s.split('-');
  const fdate =
    parts.length === 3
      ? `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`
      : dt(s);
  const d = new Date(s + 'T00:00');
  if (Number.isNaN(d.getTime())) return gn(fdate);
  return `${gn(fdate)} ${GUJ_WEEKDAYS[d.getDay()] || ''}`;
}

export function createInitialNamunaDocData(docId: NamunaDocId): NamunaDocData {
  switch (docId) {
    case 'n2a':
    case 'n2b':
      return { rows: [] };
    case 'n12':
      return { skind: 'નવો', crops: [], p1: {}, p2: {}, usePhoto: false };
    case 'n16a':
      return { rows: [], prep: todayISOLocal(), basis: '' };
    case 'n16b':
      return {
        mode: 'own',
        src: 'બોર',
        src2: 'બોર',
        ver: 'રેકર્ડથી ખાત્રી કરી/સ્થળ ખાત્રી કરી',
      };
    case 'n16c':
      return {
        src: 'બોર',
        water: 'પિયત લાયક પાણી થઈ આવેલ છે',
        dir: '',
        when: '',
        depth: '',
        p1: {},
        p2: {},
        site: {},
        dirs: { e: '', w: '', n: '', s: '' },
        rel: '',
        age: '',
        job: '',
      };
    case 'chat':
      return { dirs: { e: '', w: '', n: '', s: '' } };
  }
}

const idText = (o: NamunaPanchPerson) =>
  (o.idtype && ID_TYPES[o.idtype] ? ID_TYPES[o.idtype][0] : 'ઓળખકાર્ડ') +
  ' નં. ' +
  F(digits(o.idno).toUpperCase(), 10);

function createNamunaBuilder(
  outEl: HTMLElement,
  doc: { id: string; fname: string; land: boolean; nocode?: boolean; nofoot?: boolean },
  c: NamunaCommonData,
  d: NamunaDocData,
  appPhoto: NamunaPhotoPerson
) {
  const code = hashCode(
    JSON.stringify([doc.id, c, d, Date.now()], (k, v) => (k === 'photo' ? (v ? 1 : 0) : v))
  );
  const payload = [code, doc.fname, c.name || ''].join('|');
  const qr = qrSvg(payload);
  const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="26"><text x="2" y="17" font-size="10" font-family="monospace" fill="#c4c4c4" transform="rotate(-8 55 13)">${code}</text></svg>`;
  const markBg = `url('data:image/svg+xml,${encodeURIComponent(markSvg)}')`;
  const foot = [
    'સહી/સિક્કા સિવાયનો હાથથી કરેલ ઉમેરો કે સુધારો અમાન્ય',
    `મહેસૂલી તલાટીશ્રીની કચેરી, ${c.seja || ''}, તા. ${c.taluka || ''}, જિ. ${c.dist || ''}`,
    'સહી/સિક્કા સિવાયનો હાથથી કરેલ ઉમેરો કે સુધારો અમાન્ય',
  ].join(' • ');

  const cx = document.createElement('canvas').getContext('2d');
  let fw = 400;
  if (cx) {
    cx.font = '8px sans-serif';
    fw = cx.measureText(foot).width || 400;
  }

  const pages: HTMLElement[] = [];

  const page = (land: boolean, html: string): HTMLElement => {
    const p = document.createElement('div');
    p.className = 'nmp' + (land ? ' land' : '');
    const use = (land ? 1055 : 816) - 70;
    const size = Math.min(8, (8 * use) / fw);
    p.innerHTML = `<div class="nmin">${html}</div>${
      doc.nofoot ? '' : `<div class="nmfoot" style="font-size:${size}px">${esc(foot)}</div>`
    }`;
    outEl.append(p);
    pages.push(p);
    return p;
  };

  const over = (p: HTMLElement): boolean => {
    const i = p.firstElementChild as HTMLElement;
    return i.scrollHeight > i.clientHeight + 1;
  };

  const shrink = (p: HTMLElement) => {
    let f = 15;
    const set = () => {
      p.style.fontSize = f + 'px';
    };
    set();
    while (over(p) && f > 10) {
      f -= 0.25;
      set();
    }
    let z = 1;
    while (over(p) && z > 0.6) {
      z -= 0.02;
      (p.firstElementChild as HTMLElement).style.zoom = String(z);
    }
  };

  const wm = (h: string): string =>
    doc.nocode ? h : `<div class="nmwm" style="background-image:${markBg}">${h}</div>`;

  const mtl = () =>
    `<div class="c" style="margin:3mm 0">મોજે:- ${F(c.village, 20)} &nbsp; તાલુકો :- ${F(c.taluka, 20)} &nbsp; જિલ્લો :- ${F(c.dist, 20)}</div>`;

  const sign = (label?: string, noqr?: boolean) =>
    `<div class="nmsg"><div>સ્થળ :- ${F(c.village, 14)}<br>તારીખ :- ${F(dt(c.date), 12)}</div>${
      noqr || doc.nocode ? '<div></div>' : `<div class="nmq">${qr}<small>${code}</small></div>`
    }<div class="r">${label || ''}</div></div>`;

  const textPage = (land: boolean, html: string, tail?: string) => {
    const p = page(land, html + (tail || ''));
    shrink(p);
    return p;
  };

  const tablePages = (
    land: boolean,
    top: string,
    heads: string[],
    nums: string[] | null,
    rows: (string[] | string)[],
    widths: number[],
    after?: string,
    opts?: { nowm?: boolean; nosign?: boolean }
  ) => {
    const o = opts || {};
    const wt = (h: string) => (o.nowm ? h : wm(h));
    const th =
      `<tr>${heads.map((h, i) => `<th style="width:${widths[i]}%">${h}</th>`).join('')}</tr>` +
      (nums ? `<tr>${nums.map((x) => `<td>${x}</td>`).join('')}</tr>` : '');
    const tr = (r: string[] | string) =>
      typeof r === 'string'
        ? r
        : `<tr>${r.map((x) => `<td style="height:9mm">${x}</td>`).join('')}</tr>`;
    const blank = heads.map(() => '');
    const dataRows = rows.length ? rows.map(tr) : [tr(blank), tr(blank)];

    let p = page(land, top + wt(`<table class="nmt"><thead>${th}</thead><tbody></tbody></table>`));
    let tb = p.querySelector('tbody')!;
    dataRows.forEach((h) => {
      tb.insertAdjacentHTML('beforeend', h);
      if (over(p) && tb.rows.length > 1) {
        tb.lastElementChild?.remove();
        p = page(land, wt(`<table class="nmt"><thead>${th}</thead><tbody></tbody></table>`));
        tb = p.querySelector('tbody')!;
        tb.insertAdjacentHTML('beforeend', h);
      }
    });

    if (o.nosign && !after) return p;
    const tail = `<div class="nmtail">${(after || '') + (o.nosign ? '' : sign())}</div>`;
    p.firstElementChild!.insertAdjacentHTML('beforeend', tail);
    if (over(p)) {
      p.querySelector('.nmtail')?.remove();
      page(land, tail);
    }
    return p;
  };

  const buildN16c = () => {
    const s = d.src || 'બોર';
    const S = esc(s);
    const dirs = d.dirs || { e: '', w: '', n: '', s: '' };
    const waterText = d.water || 'પિયત લાયક પાણી થઈ આવેલ છે';
    const land = `${F(c.taluka, 12)}(તાલુકાનું નામ) તાલુકાના ${F(c.village, 12)}(ગામનું નામ) ગામે અમો ખાતા નંબર:${F(d.khata, 8)} થી સર્વે નંબર:${F(d.sno, 8)} (હે-આર-ચોમી) ${F(d.area, 10)} મુજબની ખેતીની જમીન ધરાવીએ છીએ.`;
    const made = `જે ખેતીની જમીનમાં અમો દ્વારા પિયત હેતુ માટે જમીનની ${F(d.dir, 8)} દિશાએ ${F(d.when, 12)} પહેલા (${S}) કરવામાં આવેલ છે.`;
    const hdr = `<div style="text-align:right;margin:0 0 3mm"><div style="display:inline-block;text-align:left;margin-right:20mm">મુ:- ${F(c.village, 12)}, તા. ${F(c.taluka, 10)}, જિ. ${F(c.dist, 10)}<br>મોબાઈલ નં:- ${F(digits(c.mobile), 10)}<br>તારીખ:- ${F('', 10)}</div></div>`;
    const dl = `<ul class="nmdir"><li><b>પૂર્વ :-</b> ${F(dirs.e, 24)}</li><li><b>પશ્ચિમ :-</b> ${F(dirs.w, 24)}</li><li><b>ઉત્તર :-</b> ${F(dirs.n, 24)}</li><li><b>દક્ષિણ :-</b> ${F(dirs.s, 24)}</li></ul>`;
    const out: HTMLElement[] = [];

    out.push(
      textPage(
        false,
        `<div class="c ttl"><u>નવીન ${S} ગામ નમુના નં.૧૬ માં નોંધણી કરવાની અરજી</u></div>
<div class="atp"><div class="nmph2">${
          appPhoto.photo ? `<img src="${appPhoto.photo}">` : 'અરજદારનો<br>લાઈવ ફોટો'
        }</div><div>અરજદારનું નામ:- ${F(c.name, 30)}<br>મુ:- ${F(c.village, 14)}, તા. ${F(c.taluka, 10)}, જિ. ${F(c.dist, 10)}<br>મોબાઈલ નં:- ${F(digits(c.mobile), 10)}<br>તારીખ:- ${F('', 10)}</div></div>
<p style="text-indent:0">પ્રતિશ્રી,<br>મહેસૂલી તલાટીશ્રી,<br><u>${F(c.seja, 14)}</u> સેજો,<br>તા: ${F(c.taluka, 12)}, જિ: ${F(c.dist, 12)}</p>
<div class="c" style="margin:4mm 0"><b><u>વિષય:- ગામ નમુના નંબર ૧૬ (પિયત સાધનોના પત્રક) માં નોંધ કરવા બાબત.</u></b></div>
<p>સવિનય,<br>&emsp;&emsp;ઉપરોક્ત વિષય અન્વયે આપ સાહેબશ્રીને જણાવવાનું કે ${land} ${made} જેની ઊંડાઈ ${F(d.depth, 8)} ફૂટ છે. અને તે (${S}) માં ${esc(waterText)}. જે અમોની ઉપરોક્ત ખેતીની જમીનમાં કરવામાં આવેલ (${S}) ની નોંધ પિયતના સાધનના પત્રકમાં કરી આપવા વિનંતી.</p>
<div style="text-align:right;margin:8mm 8mm 0 0">અરજદારની સહી.<br><br>.................................</div>
<p style="text-indent:0;margin-top:5mm">બિડાણ:-<br>(૧) ૭/૧૨ અને ૮-અ (ઓરીજનલ)<br>(૨) આધાર કાર્ડની નકલ<br>(૩) એકરારનામું<br>(૪) પંચરોજકામ<br>(૫) ${S} ના ગૂગલ લોકેશન સાથેનો ફોટો<br>(૬) સ્વ-ઘોષણા (Self-Declaration)</p>`
      )
    );

    const p1 = d.p1 || {};
    const p2 = d.p2 || {};
    const pn = (p: NamunaPanchPerson, i: number) =>
      `<div class="pcs"><div class="nmph2">${
        p.photo ? `<img src="${p.photo}">${p.geo || ''}` : 'પંચનો લાઈવ લોકેશન સાથે પાસપોર્ટ ફોટો'
      }</div><div>પંચ/સાક્ષી નં. ${gn(i)} ની સહી..........................<br>મોબાઈલ નં. ${
        p.mobile ? F(digits(p.mobile), 10) : '...................................'
      }<br>${idText(p)}</div></div>`;

    out.push(
      textPage(
        false,
        `<div class="c ttl"><u>-:: પંચરોજકામ ::-</u></div>
<p style="text-indent:0">આથી અમો નીચે જણાવેલ પંચો-૨ ${F(c.village, 14)} ગામના રહીશો.</p>
<table class="nmt"><tr><th>ક્રમ</th><th>નામ</th><th>ઉમર</th><th>ધંધો</th><th>રહેવાસી</th></tr>${[
          p1,
          p2,
        ]
          .map(
            (p, i) =>
              `<tr><td>${gn(i + 1)}.</td><td>${F(p.name, 16)}</td><td>${F(p.age, 3)}</td><td>${F(p.job, 8)}</td><td>${F(
                [p.addr, p.taluka, p.dist].filter(Boolean).join(', '),
                14
              )}</td></tr>`
          )
          .join('')}</table>
<p style="margin-top:4mm">&emsp;&emsp;આજરોજ અરજદારશ્રી ના બોલાવવાથી રૂબરૂ હાજર રહી સ્વખુશીથી પંચોમા રહેવા સંમતિ દર્શાવી લખાવીએ છીએ કે, અરજદારશ્રી ${F(
          c.name,
          24
        )} ના કે જેઓ ${land.replace('અમો ', 'તેઓ ').replace('ધરાવીએ છીએ', 'ધરાવે છે')} ${made.replace(
          'અમો દ્વારા',
          'તેઓ દ્વારા'
        )} અને તે (${S}) માં પિયત માટે પર્યાપ્ત પાણી (${
          waterText.includes('સંગ્રહ') ? 'સંગ્રહ કરેલ છે.' : 'થઈ આવેલ છે.'
        })</p>
<p style="text-indent:0;margin-top:3mm">&#10148; જે ખેતીની જમીનની ચતુર્દિશા નીચે મુજબ છે.</p>${dl}
<p style="margin-top:3mm"><b>ઉપરોક્ત માહિતી અમોની જાણ મુજબ ખરી છે. તથા ખોટી માહિતી આપવી ગુન્હો બને છે જે અમો પંચોને જાણ છે. તથા આ પંચરોજકામ અમોને વાંચી સંભળાવેલ છે. તથા અમો દ્વારા વાંચી- સમજી ખાતરી પૂર્વક નીચે સહી કરી આપેલ છે.</b></p>
<div class="nmsg2"><div>સ્થળ : ${F(c.village, 12)}<br>તારીખ :${F('', 10)}</div><div>${pn(
          p1,
          1
        )}${pn(p2, 2)}</div></div>
<div style="text-align:center;margin-top:3mm">અરજદારનું નામ:- ${F(c.name, 30)}</div>`
      )
    );

    out.push(
      textPage(
        false,
        hdr +
          `<div class="c ttl"><u>-::એકરારનામું::-</u></div>
<p>આથી ${land} ${made} જેની ઊંડાઈ ${F(d.depth, 8)} ફૂટ છે. અને તે (${S}) માં પિયત લાયક પાણી (${
            waterText.includes('સંગ્રહ') ? 'સંગ્રહ થયેલ છે.' : 'થયેલ છે.'
          }) જે ખેતીની જમીનની ચતુર્દિશા નીચે મુજબ છે.</p>${dl}
<p>ઉપરોક્ત વિગતો અમો અરજદાર સંપૂર્ણ સભાન અવસ્થામાં તેમજ જવાબદારી પૂર્વક લખી આપીએ છીએ. ઉપરોક્ત વિગતો સંપૂર્ણ સત્ય હકીકત છે. ઉપરોક્ત નીચેની શરતો અમોને બંધનકર્તા રહેશે.</p>
<ul class="nmcl"><li>અમોની જમીનમાં આવેલ (${S}) અમો ખુલ્લા રાખીશું નહિ. તથા જ્યારે ઉપયોગમાં ન હોય ત્યારે બોરકેપ કે અન્ય રીતે મજબુતાઈથી ચુસ્ત પણે બંધ રાખીશું.</li><li>વપરાશ બંધ કરવામાં આવેલ તથા બિનઉપયોગી (${S}) માટીથી પુરાણ કરવાની જવાબદારી અમોની રહેશે.</li><li>(${S}) માંથી મોટર-પંપસેટ વિગેરે રીપેરીંગ અર્થે કે અન્ય કામે કાઢવામાં આવે તો (${S}) ને વ્યવસ્થીત બોરકેપ કે અન્ય રીતે મજબુતાઈથી બંધ કરવાની જવાબદારી અમોની રહેશે.</li><li>(${S}) ના સમારકામ સમયે સાઇન બોર્ડ લગાવી તાર ફેન્સીંગ કરવાની જવાબદારી અમોની રહેશે.</li><li>અવાર-નવાર ખુલ્લા (${S}) માં પડવાની બનતી દુર્ઘટનાની સાવચેતી રૂપે નામદાર સુપ્રીમ કોર્ટની તા:-૧૧/૦૨/૨૦૨૦ તથા તા:-૦૬/૦૮/૨૦૧૦ ની માર્ગદર્શીકા નો અમલ કરવાની સંપૂર્ણ જવાબદારી અમોની રહેશે. તથા ભવિષ્યમાં કોઈ બનાવ બને તો તેની સંપૂર્ણ જવાબદારી અમો જમીન માલીક, ખાતેદારની રહેશે.</li><li>ભવિષ્યમાં આ બાબતે સરકારશ્રી અથવા અધિકારીશ્રી દ્વારા કોઈ નિયમો/કાયદા લાગુ કરવામાં આવે તો અમોને બંધનકર્તા રહેશે.</li></ul>`,
        `<div class="nmsg" style="margin-top:6mm"><div>સ્થળ :- ${F(c.village, 14)}<br>તારીખ :- ${F(
          '',
          12
        )}</div><div></div><div class="r">અરજદારની સહી</div></div><div style="text-align:center;margin-top:4mm">અરજદારનું નામ:- ${F(
          c.name,
          30
        )}</div>`
      )
    );

    const site = d.site || {};
    out.push(
      textPage(
        false,
        hdr +
          `<p>${F(c.dist, 12)}(જિલ્લાનું નામ) જિલ્લાના, ${F(c.taluka, 12)}(તાલુકાનું નામ) તાલુકાના, ${F(
            c.village,
            12
          )}(ગામનું નામ) ગામે ખાતા નંબર:${F(d.khata, 8)} થી સર્વે નંબર:${F(
            d.sno,
            8
          )} (હે-આર-ચોમી) ${F(
            d.area,
            10
          )} જમીન ધરાવે છે. જે અમોની માલિકીની ${F(
            d.dir,
            8
          )} દિશાએ આવેલ પિયત હેતુ માટેના (${S}) ની સ્થળ-સ્થિતિ મુજબનો ગુગલ લોકેશન સાથેનો ફોટો અહીં લગાવેલ/રજૂ કરેલ છે. જે નીચે મુજબ છે.</p>
<div class="nmsite">${
            site.photo
              ? `<img src="${site.photo}"><div>${site.geo || ''}</div>`
              : 'સ્થળનો લાઈવ લોકેશન વાળો ફોટો ગ્રાફ'
          }</div>`,
        `<div class="nmsg" style="margin-top:6mm"><div>સ્થળ :- ${F(c.village, 14)}<br>તારીખ :- ${F(
          '',
          12
        )}</div><div></div><div class="r">અરજદારની સહી</div></div>`
      )
    );

    out.push(
      textPage(
        false,
        `<div class="c ttl"><u>-:: સ્વ-ઘોષણા ::-</u></div><div class="c ttl" style="margin-top:2mm"><u>(Self-Declaration)</u></div>
<p style="margin-top:5mm">આથી હું નીચે સહી કરનાર ${F(c.name, 22)} (અરજદારનું નામ), ઉ.વ.આ:-${F(
          d.age,
          4
        )} (અરજદારની ઉંમર), રહે. ${F(c.village, 12)} (ગામનું નામ), તા:, ${F(
          c.taluka,
          12
        )} (તાલુકાનું નામ), જિ: ${F(
          c.dist,
          12
        )} (જિલ્લાનું નામ) તે નીચે સહી કરી લખી આપું છું કે હું ${F(
          c.taluka,
          12
        )} (તાલુકાનું નામ) તાલુકાના મોજે ${F(
          c.village,
          12
        )} (ગામનું નામ) ગામે (સ્વતંત્ર/સંયુક્ત) ખેતીની જમીનના ખાતા નંબર: ${F(
          d.khata,
          8
        )} (ખાતા નંબર) થી સર્વે નંબર: ${F(d.sno, 8)} (સર્વે નંબર), (હે-આર-ચોમી) ${F(
          d.area,
          10
        )} (ક્ષેત્રફળ) થી ધારણ કરું છું.</p>
<p>મારી ખેતીની જમીનના ખાતા નંબર:${F(d.khata, 8)} (ખાતા નંબર) થી સર્વે નંબર: ${F(
          d.sno,
          8
        )} (સર્વે નંબર), (હે-આર-ચોમી) ${F(
          d.area,
          10
        )} (ક્ષેત્રફળ) માં અમો અરજદાર (${S}) ધરાવીએ છીએ. જેની નોંધ <b>ગામ નમુના નં.૧૬</b> માં કરાવવા આ સ્વ-ઘોષણા રજૂ કરેલ છે જેના ખાતા નંબર તથા સર્વે નંબર તેમજ (${S}) ની વિગત નીચે મુજબ છે.</p>
<table class="nmt"><tr><th>ખાતા નંબર</th><th>સર્વે નંબર</th><th>હે.આર.ચોમી</th><th>(${S}) ની ઊંડાઈ</th><th>(${S}) કરાવેલ સમય</th></tr><tr><td>${F(
          d.khata,
          6
        )}</td><td>${F(d.sno, 6)}</td><td>${F(d.area, 8)}</td><td>${F(
          d.depth,
          6
        )} ફૂટ</td><td>${F(d.when, 10)}</td></tr></table>
<p style="margin-top:3mm">આમ ઉપરોક્ત અમારા સર્વે નંબરમાં અમો અરજદાર (${S}) કરાવેલ છે. અને આ (${S}) યોગ્ય રીતે ઢાંકેલ છે. જેની અમો આ સોગંદનામાંથી ખાત્રી આપીએ છીએ. ઉપર મુજબ ની તમામ વિગત હું મારા ધર્મના સોગંદ પૂર્વક જાહેર કરું છું.</p>
<p>આ સ્વ ઘોષણા (Self-Declaration) ગામ નમુના નંબર-૧૬ ના રજીસ્ટરમાં ઉપર મુજબના સર્વે નંબર માં (${S}) નોંધી આપવા માટે કરેલ છે.</p>
<p>ઉપર જણાવેલ તમામ હકીકત સાચી અને ખરી છે.ખોટું સ્વ ઘોષણા (Self-Declaration) રજૂ કરવુ તે ફોજદારી ગુન્હો બને છે જેની મને જાણ અને સમજ છે.</p>`,
        `<div class="nmsg" style="margin-top:8mm"><div>સ્થળ :- ${F(
          c.village,
          14
        )}<br>તારીખ :- ${F('', 12)}</div><div></div><div class="r">અરજદારની સહી</div></div>`
      )
    );

    return out;
  };

  return { mtl, wm, sign, textPage, tablePages, buildN16c, pages };
}

export function renderNamunaToContainer(
  outEl: HTMLElement,
  docId: NamunaDocId,
  c: NamunaCommonData,
  d: NamunaDocData,
  appPhoto: NamunaPhotoPerson
): { pageCount: number; land: boolean } {
  const doc = NAMUNA_DOCS[docId];
  outEl.innerHTML = '';
  outEl.style.zoom = '';

  const B = createNamunaBuilder(outEl, doc, c, d, appPhoto);

  if (docId === 'n2a') {
    const rows = d.rows || [];
    B.tablePages(
      true,
      '<div class="c ttl"><u>ગામનો નમૂનો નં. ૨ ( બીજી કાયમ ઉપજનું પત્રક )</u></div>' + B.mtl(),
      [
        'અનુ. નંબર',
        'જમીનનું વર્ણન',
        'આપેલ જમીનનું ક્ષેત્રફળ ચો.મી.',
        'પટાની જાત અને શરતો',
        'કબજા કિંમતની રકમ જો કોઈ સલામી હોય તો',
        'દર વર્ષે વસૂલ લેવાની રકમ',
        'પટાની મુદત',
        'મંજુરીનો હુકમ નંબર અને તારીખ',
        'તાલુકાના નમૂના નં. ૩ક-અ અગર તાલુકાના નવા નમૂના નં. ૨ ની નીચેનો અનુ. નં.',
        'પ્રથમ પટે રાખનારનું નામ',
        'શેરો',
      ],
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((x) => '(' + gn(x) + ')'),
      rows.map((r, i) =>
        ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'].map((k) =>
          k === 'a' ? r.a || gn(i + 1) : esc(r[k] || '')
        )
      ),
      [8, 12, 11, 11, 11, 9, 8, 10, 11, 11, 8]
    );
  } else if (docId === 'n2b') {
    const rows = d.rows || [];
    B.tablePages(
      false,
      '<div class="nmbox">:: ગા.ન. નં ૨ ઉપર ફેરફાર થયેલ હકપત્રક રજીસ્ટર ની નકલ ::</div>' + B.mtl(),
      [
        'અનુ નંબર',
        '(મૂળ પ્લોટ ધારક નું નામ) વેચનાર નું નામ',
        '(હક્ક ધારણ કરનારનું નામ) ખરીદનાર નું નામ',
        'સર્વે નંબર ટી.પી. નંબર એફ.પી. નંબર',
        'પ્લોટ નંબર ક્ષેત્રફળ',
        'દસ્તાવેજ નંબર / તારીખ',
        'નોંધની સ્થિતિ',
      ],
      [1, 2, 3, 4, 5, 6, 7].map((x) => '(' + gn(x) + ')'),
      rows.map((r, i) =>
        ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((k) =>
          k === 'a' ? r.a || gn(i + 1) : esc(r[k] || '')
        )
      ),
      [8, 18, 18, 16, 12, 16, 12]
    );
  } else if (docId === 'n12') {
    const cr = [...(d.crops || [])];
    while (cr.length < 2) cr.push({});
    const ph = !!d.usePhoto;
    const P: NamunaPanchPerson[] = [d.p1 || {}, d.p2 || {}];
    const prow = (p: NamunaPanchPerson, i: number) =>
      `<tr><td>${gn(i + 1)}.</td><td style="text-align:left">${F(p.name, 14)}<br>${
        p.mobile ? 'મો. ' + F(digits(p.mobile), 10) + '<br>' : ''
      }${F([p.addr, p.taluka, p.dist].filter(Boolean).join(', '), 16)}</td><td>${F(
        p.age,
        3
      )}</td><td>${F(p.job, 8)}</td><td>${
        ph
          ? p.photo
            ? `<div class="nmph"><img src="${p.photo}">${p.geo || ''}</div>`
            : 'પંચના લાઈવ લોકેશન સાથે પાસપોર્ટ સાઈઝ ફોટો'
          : idText(p)
      }</td><td></td></tr>`;

    B.textPage(
      false,
      `<div class="c ttl"><u>ગામ નમૂનો નંબર ૧૨ માં વાવેતર અંગેનો દાખલો</u></div>
<div class="c">ગામ:- ${F(c.village, 18)}, તાલુકો:- ${F(c.taluka, 18)}, જિલ્લો:- ${F(c.dist, 18)}</div>
<p>સર્વે નંબર :- ${esc(d.skind || 'નવો')} ${F(d.sno, 8)}${
        (d.skind || 'નવો') === 'નવો' && d.sold ? `, જુનો ${F(d.sold, 8)}` : ''
      }, કુલ ક્ષેત્રફળ (હે.આર.ચો.મી):- ${F(d.area, 14)}</p>
<p>હાલના ખાતેદારોના નામ :- ${F(d.owners, 50)}</p>
<p><b>પાકની વિગતો:-</b></p>
${B.wm(
  `<table class="nmt"><tr><th>વર્ષ</th><th>મોસમ</th><th>પાકનું નામ</th><th>પાકનો વિસ્તાર<br>(હે.આરે.ચો.મી)</th><th>સિંચાઈનો સ્ત્રોત અને<br>સિંચાઈનું સાધન</th></tr>${cr
    .map(
      (r) =>
        `<tr>${['y', 's', 'c', 'a', 'i']
          .map((k) => `<td style="height:9mm">${esc(r[k] || '')}</td>`)
          .join('')}</tr>`
    )
    .join('')}</table>`
)}
<p style="margin-top:3mm">આજરોજ અમો નીચે મુજબના પંચોએ ઉપર જણાવેલ સર્વે નંબરમાં ખાતેદારોએ કોષ્ટકમાં જણાવેલ વિગતો મુજબનું વાવેતર કરેલ છે. જેની અમો ખાત્રી કરીએ છીએ જે બદલ અમોએ નીચે સહી કરી આપેલ છે.</p>
<p><b>પંચોની વિગત:-</b></p>
${B.wm(
  `<table class="nmt"><tr><th>અ.નં.</th><th>નામ, મોબાઈલ નંબર અને સરનામું<br>(સરનામામાં ગામનું નામ, તાલુકાનું નામ, જિલ્લાનું નામ)</th><th>ઉ.વ.</th><th>વ્યવસાય</th><th>${
    ph ? 'ફોટો' : 'ઓળખકાર્ડ'
  }</th><th>સહી</th></tr>${P.map(prow).join('')}</table>`
)}
<p style="margin-top:2mm"><b>નોંધ:-</b> સદરહું દાખલો ઉપર મુજબના પંચોથી ખાત્રી કરી આપવામાં આવેલ છે.</p>`,
      B.sign('')
    );
  } else if (docId === 'n16a') {
    const rows = d.rows || [];
    B.tablePages(
      false,
      '<div class="c ttl"><u>ગામનો નમુનો નંબર-૧૬ પાણીના સાધનોનું પત્રક</u></div>' + B.mtl(),
      [
        'અનુક્રમ નંબર',
        'ખાતેદારનું નામ',
        'સ્થળ',
        'પાકો કે કાચો',
        'શા કામ માટે ઉપયોગ થાય છે તે',
        'સરકારી કે ખાનગી',
        'શેરો',
      ],
      null,
      rows.map((r) => [
        esc(r.no || ''),
        esc(r.name || ''),
        esc(r.place || ''),
        esc(r.kind || ''),
        esc(r.use || 'ખેતીમાં પિયત માટે'),
        esc(r.gov || ''),
        esc(r.rem || ''),
      ]),
      [10, 18, 18, 11, 17, 13, 13],
      `<p style="margin-top:4mm">${d.basis ? '(' + esc(d.basis) + ') ' : ''}તૈયાર કર્યા તારીખ : ${F(
        dt(d.prep),
        12
      )}</p>`
    );
  } else if (docId === 'n16b') {
    const two =
      d.mode === 'other'
        ? ` (લાગુ સર્વે નં. માં પિયતના સાધનો ન હોય ત્યારે) / <u>${F(
            d.v2,
            14
          )}(ગામનું નામ), તા.${F(d.t2, 12)}, જિ.${F(d.j2, 12)} ના ખાતેદાર શ્રી ${F(
            d.o2,
            24
          )} ની માલિકીના સર્વે નં. ${F(d.s2, 10)} માં આવેલા ${F(d.src2, 10)}</u> માંથી પિયત થાય છે,`
        : '';
    B.textPage(
      false,
      `<div class="c ttl">-: <u>પિયતનો દાખલો</u> :-</div>
<p style="margin-top:8mm;line-height:2.2">આથી દાખલો લખી આપવામાં આવે છે કે ${F(
        c.village,
        14
      )}(ગામનું નામ), તા.${F(c.taluka, 12)}(તાલુકાનું નામ), જિ.${F(
        c.dist,
        12
      )}(જિલ્લાનું નામ) ના ખાતેદાર શ્રી ${F(
        d.owner,
        30
      )} ની માલિકીના સર્વે નં. ${F(d.sno, 12)} માં હાલ ${F(
        d.src,
        10
      )} માંથી પિયત થાય છે,${two} જે ${esc(d.ver)} દાખલો લખી આપવામાં આવે છે.</p>`,
      B.wm(`<div style="min-height:150mm;padding-top:10mm">${B.sign()}</div>`)
    );
  } else if (docId === 'n16c') {
    B.buildN16c();
  } else if (docId === 'chat') {
    const D = d.dirs || { e: '', w: '', n: '', s: '' };
    const row = (l: string, v: string) =>
      `<div style="margin:5mm 0 0 14mm"><b>${l} તરફ</b> :- ${F(v, 36)}</div>`;
    B.textPage(
      false,
      `<div class="c ttl">// <u>ચતુર્દિશાનો દાખલો</u> //</div>
<p style="margin-top:8mm;line-height:2.2">${F(c.village, 14)}, તા.${F(
        c.taluka,
        12
      )}, જિ.${F(c.dist, 12)} ના ખાતેદાર શ્રી ${F(
        d.owner,
        30
      )} ની માલિકીની સીમ જમીન સર્વે નંબર ${F(
        d.sno,
        14
      )} ની ચતુર્દિશાની વિગત નીચે મુજબ છે.</p>
${B.wm(row('પૂર્વ', D.e) + row('પશ્ચિમ', D.w) + row('ઉત્તર', D.n) + row('દક્ષિણ', D.s))}
<div style="text-align:right;margin-top:12mm">(અરજદારની સહી)</div>`,
      B.sign()
    );
  }

  const w = (doc.land ? 1055 : 816) + 20;
  const z = Math.min(1, (window.innerWidth - 8) / w);
  if (z < 1) {
    outEl.style.zoom = String(z);
  }

  return { pageCount: B.pages.length, land: doc.land };
}

export function getDiaryEntryVisits(x: DiaryEntry): DiaryVisit[] {
  if (Array.isArray(x.visits) && x.visits.length > 0) {
    return x.visits;
  }
  return [{ seja: x.seja || '', village: x.village || '', work: x.work || '' }];
}

export function dayRows(entries: DiaryEntry[]): (string[] | string)[] {
  const out: (string[] | string)[] = [];
  entries.forEach((x) => {
    if (x.hol) {
      out.push(
        `<tr><td style="height:9mm">${formatDiaryDay(
          x.date
        )}</td><td colspan="4" style="text-align:center;font-weight:bold">જાહેર રજા${
          x.holNote ? ' - ' + esc(x.holNote) : ''
        }</td></tr>`
      );
      return;
    }
    const v = getDiaryEntryVisits(x);
    const m = v.length > 1;
    const j = (k: keyof DiaryVisit) =>
      v.map((q, i) => (m ? `${gn(i + 1)}) ` : '') + esc(q[k] || '')).join('<br>');
    out.push([formatDiaryDay(x.date), j('seja'), j('village'), j('work'), esc(x.note || '')]);
  });
  return out;
}

export function renderDiaryToContainer(
  outEl: HTMLElement,
  monthIso: string,
  entries: DiaryEntry[],
  user: { name: string; sejo: string; taluka: string; dist: string }
): { pageCount: number; docTitle: string } {
  const [y, m] = monthIso.split('-');
  const monthLabel = GUJ_MONTHS[+m - 1] || '';
  const common: NamunaCommonData = {
    seja: user.sejo || '',
    village: '',
    taluka: user.taluka || '',
    dist: user.dist || '',
    name: user.name || '',
    mobile: '',
    date: todayISOLocal(),
  };

  outEl.innerHTML = '';
  outEl.style.zoom = '';

  const B = createNamunaBuilder(
    outEl,
    { id: 'diary', fname: 'પ્રવાસ ડાયરી', land: true, nocode: true, nofoot: true },
    common,
    {},
    {}
  );

  B.tablePages(
    true,
    `<div class="c ttl" style="font-size:1.5em"><u>મહેસૂલી તલાટી શ્રીની પ્રવાસ ડાયરી</u></div><div class="c" style="margin:3mm 0">મહેસૂલી તલાટી શ્રી ${F(
      user.name,
      16
    )}, ${F(user.sejo, 14)} સેજો, તા. ${F(user.taluka, 12)}, જિ. ${F(
      user.dist,
      12
    )} ની માહે ${F(`${monthLabel} ${gn(y)}`, 14)} ની પ્રવાસ ડાયરી</div>`,
    [
      'તારીખ (તારીખ અને વાર ગુજરાતીમા)',
      'મુલાકાત લીધેલ સેજાનું નામ',
      'મુલાકાત લીધેલ ગામનું નામ',
      'કામગીરીની વિગત',
      'વિશેષ નોંધ',
    ],
    null,
    dayRows(entries),
    [16, 14, 16, 40, 14],
    '',
    { nowm: true, nosign: true }
  );

  const z = Math.min(1, (window.innerWidth - 8) / 1075);
  if (z < 1) {
    outEl.style.zoom = String(z);
  }

  return {
    pageCount: B.pages.length,
    docTitle: `પ્રવાસ ડાયરી - ${monthLabel} ${y}`,
  };
}

