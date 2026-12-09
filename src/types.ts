export type PedhinamuType = 'varsai' | 'hayati';

export type IdType = '' | 'aadhaar' | 'pan' | 'voter' | 'dl' | 'passport';

export type DeathMode = 'date' | 'years';

export type DeceasedFamStatus = '' | 'unmarried' | 'nochild';

export type PedhinamuUseType = 'જમીન' | 'મિલકત' | 'જાતિના દાખલા';

export interface GuestUser {
  name: string;
  mobile: string;
  sejo: string;
  extraSejo?: string;
  taluka: string;
  dist: string;
  verified: boolean;
}

export interface PersonIdentity {
  idtype: IdType;
  idno: string;
  docs: (string | null)[];
  photo?: string;
  geo?: string;
}

export interface ApplicantData extends PersonIdentity {
  name: string;
  age: string;
  job: string;
  addr: string;
  taluka: string;
  dist: string;
  rel: string;
  mobile: string;
}

export interface DeceasedData {
  name: string;
  place: string;
  dmode: DeathMode;
  dtext: string;
  dyears: string;
  docs: (string | null)[];
}

export interface HeirNode {
  id: string;
  name: string;
  rel: string;
  age: string;
  guardian: string;
  dead: boolean;
  dmode: DeathMode;
  dtext: string;
  dyears: string;
  fam: DeceasedFamStatus;
  iddocs: (string | null)[];
  deathdocs: (string | null)[];
  kids: HeirNode[];
}

export interface PanchData extends PersonIdentity {
  name: string;
  age: string;
  job: string;
  addr: string;
  taluka: string;
  dist: string;
  mobile: string;
  confirm: boolean;
}

export interface OtherDetails {
  place: string;
  date: string;
  basis: 'affidavit' | 'self';
  stamp: string;
  notary: string;
  serial: string;
  book: string;
  pg: string;
  adate: string;
  selfdate: string;
  sdate: string;
  use: PedhinamuUseType | string;
  lvillage: string;
  ltaluka: string;
  ldist: string;
  khata: string;
  survey: string;
  property: string;
  appx?: '' | '1';
  docs: (string | null)[];
}

export interface PedhinamuFormData {
  id: string;
  createdAt: string;
  seja?: string;
  village: string;
  taluka: string;
  dist: string;
  type: PedhinamuType;
  app: ApplicantData;
  dead: DeceasedData;
  heirs: HeirNode[];
  p1: PanchData;
  p2: PanchData;
  oth: OtherDetails;
}

export interface RegisterPerson {
  name: string;
  village: string;
  taluka: string;
  dist: string;
  mobile: string;
}

export interface RegisterLandInfo {
  village: string;
  taluka: string;
  dist: string;
  khata: string | null;
  survey: string | null;
  property: string | null;
}

export interface RegisterEntry {
  date: string;
  type: string;
  use: string;
  app: RegisterPerson;
  dead: string;
  names: string[];
  panch: [RegisterPerson, RegisterPerson];
  basis: string;
  code: string;
  remark: string;
  land: RegisterLandInfo | null;
  key: string;
}

export type AppScreen = 'login' | 'home' | 'pedhinamu' | 'register' | 'namuna' | 'diary';

export type NamunaFolderKey = 'n2' | 'n12' | 'n16';

export type NamunaDocId = 'n2a' | 'n2b' | 'n12' | 'n16a' | 'n16b' | 'n16c' | 'chat';

export interface DiaryVisit {
  seja: string;
  village: string;
  work: string;
}

export interface DiaryEntry {
  id: number;
  date: string;
  hol?: boolean;
  holNote?: string;
  visits?: DiaryVisit[];
  seja?: string;
  seja2?: string;
  village?: string;
  work?: string;
  note: string;
}
