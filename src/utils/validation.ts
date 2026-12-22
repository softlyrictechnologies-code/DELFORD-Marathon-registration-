export interface MarathonFormValues {
  participantName: string;
  dateOfBirth: string;
  gender: string;
  school: string;
  classGrade: string;
  guardianName: string;
  mobile: string;
  email: string;
  address: string;
  category: string;
  emergencyContactName: string;
  emergencyContactMobile: string;
  medicalInfo: string;
  consentAccepted: boolean;
  guardianConsentAccepted: boolean;
  /** Anti-spam honeypot field — must remain empty. */
  website: string;
}

export type MarathonFormErrors = Partial<Record<keyof MarathonFormValues | 'form', string>>;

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

export function calculateAgeFromDob(dob: string, referenceDate: Date = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = dob.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  if (parsed > today) {
    return null;
  }

  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }
  if (age < 0 || age > 120) {
    return null;
  }
  return age;
}

export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function isValidMobile(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+\d\s\-()]+$/.test(trimmed)) return false;
  const digits = normalizePhoneDigits(trimmed);
  if (digits.length === 10) return true;
  if (digits.length >= 11 && digits.length <= 15) return true;
  return false;
}

export function isValidEmail(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true; // optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateMarathonForm(
  values: MarathonFormValues,
  allowedCategoryIds: string[]
): { errors: MarathonFormErrors; age: number | null; isMinor: boolean } {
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
  const isMinor = age !== null && age < 18;
  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'Please select the date of birth.';
  } else if (age === null) {
    errors.dateOfBirth = 'Please enter a valid date of birth (not in the future).';
  }

  if (!values.category.trim() || !allowedCategoryIds.includes(values.category.trim())) {
    errors.category = 'Please select a valid participation category.';
  }

  if (!values.mobile.trim()) {
    errors.mobile = 'Please enter a contact mobile number.';
  } else if (!isValidMobile(values.mobile)) {
    errors.mobile = 'Enter a valid 10 to 15 digit mobile number.';
  }

  if (values.email.trim()) {
    if (values.email.trim().length > FIELD_LIMITS.email) {
      errors.email = `Email must be under ${FIELD_LIMITS.email} characters.`;
    } else if (!isValidEmail(values.email)) {
      errors.email = 'Please enter a valid email address.';
    }
  }

  if (isMinor) {
    const guardian = values.guardianName.trim();
    if (!guardian) {
      errors.guardianName = 'Parent or guardian name is required for participants under 18.';
    } else if (guardian.length < 2 || guardian.length > FIELD_LIMITS.guardianName) {
      errors.guardianName = `Enter a valid guardian name (2–${FIELD_LIMITS.guardianName} characters).`;
    }

    if (!values.guardianConsentAccepted) {
      errors.guardianConsentAccepted =
        'Parent or guardian consent is required for participants under 18.';
    }
  } else if (values.guardianName.trim().length > FIELD_LIMITS.guardianName) {
    errors.guardianName = `Guardian name must be under ${FIELD_LIMITS.guardianName} characters.`;
  }

  const emergencyName = values.emergencyContactName.trim();
  if (!emergencyName) {
    errors.emergencyContactName = 'Please enter an emergency contact name.';
  } else if (emergencyName.length < 2 || emergencyName.length > FIELD_LIMITS.emergencyContactName) {
    errors.emergencyContactName = `Enter a valid contact name (2–${FIELD_LIMITS.emergencyContactName} characters).`;
  }

  if (!values.emergencyContactMobile.trim()) {
    errors.emergencyContactMobile = 'Please enter an emergency contact mobile number.';
  } else if (!isValidMobile(values.emergencyContactMobile)) {
    errors.emergencyContactMobile = 'Enter a valid 10 to 15 digit emergency mobile number.';
  }

  if (values.school.trim().length > FIELD_LIMITS.school) {
    errors.school = `School name must be under ${FIELD_LIMITS.school} characters.`;
  }
  if (values.classGrade.trim().length > FIELD_LIMITS.classGrade) {
    errors.classGrade = `Class / Grade must be under ${FIELD_LIMITS.classGrade} characters.`;
  }
  if (values.address.trim().length > FIELD_LIMITS.address) {
    errors.address = `Address must be under ${FIELD_LIMITS.address} characters.`;
  }
  if (values.medicalInfo.trim().length > FIELD_LIMITS.medicalInfo) {
    errors.medicalInfo = `Medical / safety information must be under ${FIELD_LIMITS.medicalInfo} characters.`;
  }

  if (!values.consentAccepted) {
    errors.consentAccepted = 'You must confirm the participation and safety consent to register.';
  }

  return { errors, age, isMinor };
}

export function createRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildIdentityKey(values: Pick<MarathonFormValues, 'participantName' | 'dateOfBirth' | 'mobile'>): string {
  return [
    values.participantName.trim().toLowerCase().replace(/\s+/g, ' '),
    values.dateOfBirth.trim(),
    normalizePhoneDigits(values.mobile),
  ].join('|');
}
