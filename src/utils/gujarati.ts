import { HeirNode, PedhinamuFormData } from '../types';

const GUJ_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export function toGujaratiDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => GUJ_DIGITS[Number(d)] ?? d);
}

export function formatGujaratiDate(isoOrDate?: string): string {
  if (!isoOrDate) {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const y = now.getFullYear();
    return toGujaratiDigits(`${d}/${m}/${y}`);
  }
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) {
    return toGujaratiDigits(isoOrDate);
  }
  const d = String(parsed.getDate()).padStart(2, '0');
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const y = parsed.getFullYear();
  return toGujaratiDigits(`${d}/${m}/${y}`);
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyHeir(wifeOnly = false): HeirNode {
  return {
    id: createId('heir'),
    name: '',
    rel: wifeOnly ? 'પત્ની' : '',
    age: '',
    guardian: '',
    dead: false,
    dmode: 'date',
    dtext: '',
    dyears: '',
    fam: '',
    iddocs: [null, null],
    deathdocs: [null, null],
    kids: [],
  };
}

export function createEmptyPedhinamu(guest?: {
  name?: string;
  mobile?: string;
  sejo?: string;
  taluka?: string;
  dist?: string;
} | null): PedhinamuFormData {
  const seja = guest?.sejo || '';
  const village = seja ? seja.replace(/\s*સેજો\s*/g, '').trim() : '';
  const taluka = guest?.taluka || '';
  const dist = guest?.dist || '';

  return {
    id: `PDH-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toISOString(),
    seja,
    village,
    taluka,
    dist,
    type: 'varsai',
    app: {
      name: guest?.name || '',
      age: '',
      job: '',
      addr: village,
      taluka,
      dist,
      rel: '',
      mobile: guest?.mobile || '',
      idtype: '',
      idno: '',
      docs: [null, null],
    },
    dead: {
      name: '',
      place: '',
      dmode: 'date',
      dtext: '',
      dyears: '',
      docs: [null, null],
    },
    heirs: [],
    p1: {
      name: '',
      age: '',
      job: '',
      addr: village,
      taluka,
      dist,
      mobile: '',
      idtype: '',
      idno: '',
      docs: [null, null],
      confirm: false,
    },
    p2: {
      name: '',
      age: '',
      job: '',
      addr: village,
      taluka,
      dist,
      mobile: '',
      idtype: '',
      idno: '',
      docs: [null, null],
      confirm: false,
    },
    oth: {
      place: village,
      date: '',
      basis: 'affidavit',
      stamp: '',
      notary: '',
      serial: '',
      book: '',
      pg: '',
      adate: '',
      selfdate: '',
      sdate: '',
      use: 'જમીન',
      lvillage: '',
      ltaluka: '',
      ldist: '',
      khata: '',
      survey: '',
      property: '',
      appx: '',
      docs: [null, null],
    },
  };
}
