import { MARATHON_CONFIG } from '../config/marathonConfig';

export interface MarathonFormValues {
  participantName: string;
  dateOfBirth: string;
  gender: string;
  school: string;
  classGrade: string;
  category: string;
  guardianName: string;
  mobile: string;
  email: string;
  address: string;
  emergencyContactName: string;
  emergencyContactMobile: string;
  medicalInfo: string;
  consentAccepted: boolean;
  privacyAccepted: boolean;
  /** Anti-spam honeypot — must remain empty. */
  website: string;
}

export type MarathonFormErrors = Partial<
  Record<keyof MarathonFormValues | 'form', string>
>;

export const FIELD_LIMITS = {
  participantName: 120,
  gender: 50,
  school: 160,
  classGrade: 60,
  guardianName: 120,
  mobile: 20,
  email: 150,
  address: 300,
  category: 80,
  emergencyContactName: 120,
  emergencyContactMobile: 20,
  medicalInfo: 500,
} as const;

function parseIsoDateLocal(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  if (
    parsed.getFullYear() !== y ||
    parsed.getMonth() !== m - 1 ||
    parsed.getDate() !== d
  ) {
    return null;
  }
  return parsed;
}

export function getAgeReferenceDate(): Date {
  const configured = MARATHON_CONFIG.officialEventDateIso.trim();
  if (configured) {
    const parsed = parseIsoDateLocal(configured);
    if (parsed) return parsed;
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function calculateAgeFromDob(dob: string): number | null {
  const parsed = parseIsoDateLocal(dob);
  if (!parsed) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (parsed > today) return null;

  const ref = getAgeReferenceDate();
  let age = ref.getFullYear() - parsed.getFullYear();
  const monthDiff = ref.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && ref.getDate() < parsed.getDate())) {
    age -= 1;
  }
  if (age < 0 || age > 120) return null;
  return age;
}

export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

/** Validates standard Indian 10-digit mobile numbers (optional +91 prefix). */
export function isValidIndianMobile(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return false;
  const digits = normalizePhoneDigits(trimmed);
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return false;
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateStep1(
  values: MarathonFormValues,
  allowedCategoryIds: string[]
): MarathonFormErrors {
  const errors: MarathonFormErrors = {};

  const name = values.participantName.trim();
  if (!name) {
    errors.participantName = 'Please enter the participant full name.';
  } else if (name.length < 2) {
    errors.participantName = 'Full name must be at least 2 characters.';
  } else if (name.length > FIELD_LIMITS.participantName) {
    errors.participantName = `Full name must be under ${FIELD_LIMITS.participantName} characters.`;
  }

  const age = calculateAgeFromDob(values.dateOfBirth.trim());
  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'Please enter the date of birth.';
  } else if (age === null) {
    errors.dateOfBirth = 'Enter a valid date of birth (not in the future).';
  }

  if (!values.category.trim() || !allowedCategoryIds.includes(values.category.trim())) {
    errors.category = 'Please select an available race category.';
  }

  if (values.school.trim().length > FIELD_LIMITS.school) {
    errors.school = `School / Institution must be under ${FIELD_LIMITS.school} characters.`;
  }

  if (values.classGrade.trim().length > FIELD_LIMITS.classGrade) {
    errors.classGrade = `Class / Grade must be under ${FIELD_LIMITS.classGrade} characters.`;
  }

  return errors;
}

export function validateStep2(values: MarathonFormValues): MarathonFormErrors {
  const errors: MarathonFormErrors = {};
  const age = calculateAgeFromDob(values.dateOfBirth.trim());
  const isMinor = age !== null && age < 18;

  if (isMinor) {
    const guardian = values.guardianName.trim();
    if (!guardian) {
      errors.guardianName = 'Parent / guardian name is required for participants under 18.';
    } else if (guardian.length < 2 || guardian.length > FIELD_LIMITS.guardianName) {
      errors.guardianName = `Enter a valid guardian name (2–${FIELD_LIMITS.guardianName} characters).`;
    }
  } else if (values.guardianName.trim().length > FIELD_LIMITS.guardianName) {
    errors.guardianName = `Guardian name must be under ${FIELD_LIMITS.guardianName} characters.`;
  }

  if (!values.mobile.trim()) {
    errors.mobile = 'Please enter a contact mobile number.';
  } else if (!isValidIndianMobile(values.mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter an email address.';
  } else if (values.email.trim().length > FIELD_LIMITS.email || !isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.address.trim()) {
    errors.address = 'Please enter the residential address.';
  } else if (values.address.trim().length < 5) {
    errors.address = 'Please enter a complete residential address.';
  } else if (values.address.trim().length > FIELD_LIMITS.address) {
    errors.address = `Address must be under ${FIELD_LIMITS.address} characters.`;
  }

  const emergencyName = values.emergencyContactName.trim();
  if (!emergencyName) {
    errors.emergencyContactName = 'Please enter an emergency contact name.';
  } else if (emergencyName.length < 2 || emergencyName.length > FIELD_LIMITS.emergencyContactName) {
    errors.emergencyContactName = `Enter a valid name (2–${FIELD_LIMITS.emergencyContactName} characters).`;
  }

  if (!values.emergencyContactMobile.trim()) {
    errors.emergencyContactMobile = 'Please enter an emergency contact mobile number.';
  } else if (!isValidIndianMobile(values.emergencyContactMobile)) {
    errors.emergencyContactMobile = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (values.medicalInfo.trim().length > FIELD_LIMITS.medicalInfo) {
    errors.medicalInfo = `Medical / safety notes must be under ${FIELD_LIMITS.medicalInfo} characters.`;
  }

  return errors;
}

export function validateStep3(values: MarathonFormValues): MarathonFormErrors {
  const errors: MarathonFormErrors = {};
  if (!values.consentAccepted) {
    errors.consentAccepted =
      'Please confirm medical fitness and participation consent to proceed.';
  }
  if (!values.privacyAccepted) {
    errors.privacyAccepted =
      'Please accept the privacy notice for processing registration details.';
  }
  return errors;
}

export function validateAllSteps(
  values: MarathonFormValues,
  allowedCategoryIds: string[]
): { errors: MarathonFormErrors; age: number | null; isMinor: boolean } {
  const age = calculateAgeFromDob(values.dateOfBirth.trim());
  const isMinor = age !== null && age < 18;
  const errors: MarathonFormErrors = {
    ...validateStep1(values, allowedCategoryIds),
    ...validateStep2(values),
    ...validateStep3(values),
  };
  return { errors, age, isMinor };
}

export function createRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildIdentityKey(
  values: Pick<MarathonFormValues, 'participantName' | 'dateOfBirth' | 'mobile'>
): string {
  return [
    values.participantName.trim().toLowerCase().replace(/\s+/g, ' '),
    values.dateOfBirth.trim(),
    normalizePhoneDigits(values.mobile),
  ].join('|');
}
