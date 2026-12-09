export type StayType = 'Hosteller' | 'Day scholar';

export type FilterMode = 'all' | 'Hosteller' | 'Day scholar' | 'bus';

export type DossierTab = 'personal' | 'transport' | 'academics';

export type PortalView = 'directory' | 'self-service';

export interface CustomFieldDef {
  key: string;
  label: string;
}

export interface Student {
  id: string;
  ownerId: string;
  studentUid: string;
  name: string;
  regNo: string;
  rollNo: string;
  mobile: string;
  parentMobile: string;
  address: string;
  stayType: StayType;
  usesBus: boolean;
  busOrHostel: string;
  sem: string;
  cgpa: string;
  arrears: number;
  school12: string;
  board12: string;
  year12: string;
  score12: string;
  school10: string;
  board10: string;
  year10: string;
  score10: string;
  photo: string;
  customValues: Record<string, string>;
}

export interface WorkspaceConfig {
  ownerId: string;
  seeded: boolean;
  department: string;
  section: string;
  advisorName: string;
  customFieldDefs: CustomFieldDef[];
}

export type StudentFormData = Omit<Student, 'id' | 'ownerId' | 'studentUid'>;

// Constraints mirrored verbatim from firebase-blueprint.json
export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  ownerIdMax: 128,
  nameMax: 120,
  regNoMax: 40,
  rollNoMax: 40,
  mobileMax: 30,
  parentMobileMax: 30,
  addressMax: 300,
  busOrHostelMax: 200,
  semMax: 30,
  cgpaMax: 10,
  arrearsMax: 50,
  schoolMax: 160,
  boardMax: 80,
  yearMax: 16,
  scoreMax: 20,
  photoMax: 25000,
  customFieldsMax: 20,
  customLabelMax: 80,
  customValueMax: 200,
} as const;

export function clampStr(value: string, max: number, fallback = '—'): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, max);
}

export function inferUsesBus(stayType: StayType, busOrHostel: string): boolean {
  if (stayType !== 'Day scholar') return false;
  const lower = busOrHostel.toLowerCase();
  if (lower.includes('not availed') || lower.includes('not required') || lower.includes('own transport')) {
    return false;
  }
  return lower.includes('route') || lower.includes('bus');
}

export function sanitizeCustomValues(
  values: Record<string, string>,
  defs: CustomFieldDef[]
): Record<string, string> {
  const allowedKeys = new Set(defs.slice(0, FIELD_LIMITS.customFieldsMax).map((d) => d.key));
  const sanitized: Record<string, string> = {};
  for (const [k, v] of Object.entries(values)) {
    if (!allowedKeys.has(k)) continue;
    if (!FIELD_LIMITS.idPattern.test(k)) continue;
    sanitized[k] = String(v ?? '').trim().slice(0, FIELD_LIMITS.customValueMax);
  }
  return sanitized;
}

export function sanitizeStudentPayload(
  input: StudentFormData,
  defs: CustomFieldDef[]
): StudentFormData {
  const stayType: StayType = input.stayType === 'Hosteller' ? 'Hosteller' : 'Day scholar';
  const busOrHostel = clampStr(input.busOrHostel, FIELD_LIMITS.busOrHostelMax);
  const arrearsRaw = Number.isFinite(Number(input.arrears)) ? Math.floor(Number(input.arrears)) : 0;
  const arrears = Math.max(0, Math.min(FIELD_LIMITS.arrearsMax, arrearsRaw));

  return {
    name: clampStr(input.name, FIELD_LIMITS.nameMax),
    regNo: clampStr(input.regNo, FIELD_LIMITS.regNoMax),
    rollNo: clampStr(input.rollNo, FIELD_LIMITS.rollNoMax),
    mobile: clampStr(input.mobile, FIELD_LIMITS.mobileMax),
    parentMobile: clampStr(input.parentMobile, FIELD_LIMITS.parentMobileMax),
    address: clampStr(input.address, FIELD_LIMITS.addressMax),
    stayType,
    usesBus: inferUsesBus(stayType, busOrHostel),
    busOrHostel,
    sem: clampStr(input.sem, FIELD_LIMITS.semMax, 'Sem V'),
    cgpa: clampStr(input.cgpa, FIELD_LIMITS.cgpaMax, '0.00'),
    arrears,
    school12: clampStr(input.school12, FIELD_LIMITS.schoolMax),
    board12: clampStr(input.board12, FIELD_LIMITS.boardMax),
    year12: clampStr(input.year12, FIELD_LIMITS.yearMax),
    score12: clampStr(input.score12, FIELD_LIMITS.scoreMax),
    school10: clampStr(input.school10, FIELD_LIMITS.schoolMax),
    board10: clampStr(input.board10, FIELD_LIMITS.boardMax),
    year10: clampStr(input.year10, FIELD_LIMITS.yearMax),
    score10: clampStr(input.score10, FIELD_LIMITS.scoreMax),
    photo: (input.photo || '').slice(0, FIELD_LIMITS.photoMax),
    customValues: sanitizeCustomValues(input.customValues || {}, defs),
  };
}
