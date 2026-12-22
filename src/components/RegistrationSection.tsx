import { useRef, useState } from 'react';
import { getEnabledCategories, MARATHON_CONFIG } from '../config/marathonConfig';
import {
  buildIdentityKey,
  calculateAgeFromDob,
  createRequestId,
  FIELD_LIMITS,
  MarathonFormErrors,
  MarathonFormValues,
  validateAllSteps,
  validateStep1,
  validateStep2,
  validateStep3,
} from '../utils/validation';
import { RaceBibCard } from './RaceBibCard';

export interface ConfirmedRegistration {
  registrationId: string;
  duplicate: boolean;
  participantName: string;
  category: string;
  school: string;
  age: number | null;
}

interface RegistrationSectionProps {
  selectedCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
  onSuccess: (record: ConfirmedRegistration) => void;
}

interface AppsScriptResponse {
  ok?: boolean;
  id?: string;
  registrationId?: string;
  duplicate?: boolean;
  age?: number;
  error?: string;
  fieldErrors?: Record<string, string>;
}

const STEP_LABELS = ['Runner Details', 'Guardian & Emergency', 'Review & Consent'] as const;

export function RegistrationSection({
  selectedCategoryId,
  onCategoryChange,
  onSuccess,
}: RegistrationSectionProps) {
  const enabledCategories = getEnabledCategories();
  const allowedIds = enabledCategories.map((c) => c.id);
  const isClosed = !MARATHON_CONFIG.registrationOpen || enabledCategories.length === 0;
  const endpointUrl = MARATHON_CONFIG.appsScriptUrl;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [values, setValues] = useState<Omit<MarathonFormValues, 'category'>>({
    participantName: '',
    dateOfBirth: '',
    gender: '',
    school: '',
    classGrade: '',
    guardianName: '',
    mobile: '',
    email: '',
    address: '',
    emergencyContactName: '',
    emergencyContactMobile: '',
    medicalInfo: '',
    consentAccepted: false,
    privacyAccepted: false,
    website: '',
  });
  const [errors, setErrors] = useState<MarathonFormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submittingRef = useRef(false);
  const requestIdRef = useRef<string>(createRequestId());
  const lastIdentityRef = useRef<string>('');
  const formTopRef = useRef<HTMLDivElement>(null);

  const fullValues: MarathonFormValues = {
    ...values,
    category: selectedCategoryId,
  };

  const calculatedAge = values.dateOfBirth ? calculateAgeFromDob(values.dateOfBirth) : null;
  const isMinor = calculatedAge !== null && calculatedAge < 18;

  const todayIso = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  })();

  const updateField = <K extends keyof typeof values>(
    field: K,
    value: (typeof values)[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field] && !prev.form) return prev;
      const next = { ...prev };
      delete next[field];
      delete next.form;
      return next;
    });
    if (serverError) setServerError(null);
  };

  const handleCategorySelect = (value: string) => {
    onCategoryChange(value);
    setErrors((prev) => {
      if (!prev.category) return prev;
      const next = { ...prev };
      delete next.category;
      return next;
    });
    if (serverError) setServerError(null);
  };

  const goToStep = (next: 1 | 2 | 3) => {
    setStep(next);
    setServerError(null);
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleNext = () => {
    setServerError(null);
    if (step === 1) {
      const stepErrors = validateStep1(fullValues, allowedIds);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        setServerError('Please complete the highlighted runner details to continue.');
        return;
      }
      setErrors({});
      goToStep(2);
    } else if (step === 2) {
      const stepErrors = validateStep2(fullValues);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        setServerError('Please complete the highlighted guardian and emergency details.');
        return;
      }
      setErrors({});
      goToStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isClosed) return;

    if (step < 3) {
      handleNext();
      return;
    }

    setServerError(null);
    const step3Errors = validateStep3(fullValues);
    const { errors: allErrors, age, isMinor: minorFlag } = validateAllSteps(
      fullValues,
      allowedIds
    );

    if (Object.keys(allErrors).length > 0) {
      setErrors({ ...allErrors, ...step3Errors });
      if (Object.keys(validateStep1(fullValues, allowedIds)).length > 0) {
        setStep(1);
      } else if (Object.keys(validateStep2(fullValues)).length > 0) {
        setStep(2);
      }
      setServerError('Please review and correct the highlighted fields before submitting.');
      return;
    }

    if (!endpointUrl) {
      setServerError(
        'Registration backend endpoint is not configured. Please contact the school office.'
      );
      return;
    }

    // Keep stable requestId when retrying unchanged participant data for idempotency.
    const identityKey = buildIdentityKey(fullValues);
    if (lastIdentityRef.current && lastIdentityRef.current !== identityKey) {
      requestIdRef.current = createRequestId();
    }
    lastIdentityRef.current = identityKey;

    submittingRef.current = true;
    setIsSubmitting(true);

    // Payload includes exact keys required by live Apps Script + compatible aliases.
    const payload = {
      requestId: requestIdRef.current,
      name: fullValues.participantName.trim(),
      participantName: fullValues.participantName.trim(),
      dob: fullValues.dateOfBirth.trim(),
      dateOfBirth: fullValues.dateOfBirth.trim(),
      gender: fullValues.gender.trim(),
      school: fullValues.school.trim(),
      grade: fullValues.classGrade.trim(),
      class: fullValues.classGrade.trim(),
      classGrade: fullValues.classGrade.trim(),
      guardianName: fullValues.guardianName.trim(),
      guardianMobile: fullValues.mobile.trim(),
      mobile: fullValues.mobile.trim(),
      email: fullValues.email.trim(),
      address: fullValues.address.trim(),
      category: fullValues.category.trim(),
      emergencyName: fullValues.emergencyContactName.trim(),
      emergencyContactName: fullValues.emergencyContactName.trim(),
      emergencyMobile: fullValues.emergencyContactMobile.trim(),
      emergencyContactMobile: fullValues.emergencyContactMobile.trim(),
      medical: fullValues.medicalInfo.trim(),
      medicalInfo: fullValues.medicalInfo.trim(),
      consent: fullValues.consentAccepted && fullValues.privacyAccepted,
      consentAccepted: fullValues.consentAccepted && fullValues.privacyAccepted,
      guardianConsent: minorFlag ? fullValues.consentAccepted : false,
      guardianConsentAccepted: minorFlag ? fullValues.consentAccepted : false,
      website: fullValues.website, // honeypot
    };

    try {
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });

      if (response.status === 401 || response.status === 403) {
        setServerError(
          `Registration service denied access (HTTP ${response.status}). Please confirm the Apps Script Web App allows public access ("Anyone"). Your entered details have been kept.`
        );
        return;
      }

      const rawText = await response.text();
      let data: AppsScriptResponse | null = null;
      try {
        data = JSON.parse(rawText) as AppsScriptResponse;
      } catch {
        setServerError(
          'The registration server did not return a valid JSON response. Please try again. Your entered details have been kept.'
        );
        return;
      }

      if (!response.ok || !data || data.ok !== true) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors((prev) => ({ ...prev, ...data.fieldErrors }));
        }
        setServerError(
          data?.error ||
            'Registration could not be completed. Please try again. Your entered details have been kept.'
        );
        return;
      }

      const confirmedId = (
        typeof data.id === 'string'
          ? data.id
          : typeof data.registrationId === 'string'
            ? data.registrationId
            : ''
      ).trim();

      if (!confirmedId) {
        setServerError(
          'The server did not return an official Registration ID. Please retry or contact the school office. Your entered details have been kept.'
        );
        return;
      }

      onSuccess({
        registrationId: confirmedId,
        duplicate: Boolean(data.duplicate),
        participantName: payload.name,
        category: payload.category,
        school: payload.school,
        age: typeof data.age === 'number' ? data.age : age,
      });
    } catch {
      setServerError(
        'Could not reach the registration service. Check your internet connection and try again. Your entered details have been kept.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const progressPercent = step === 1 ? 12 : step === 2 ? 52 : 92;

  return (
    <section id="register" className="bg-dps-ivory py-16 sm:py-24 border-b border-dps-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-support text-xs font-extrabold uppercase tracking-[0.2em] text-dps-green">
              OFFICIAL ENTRY
            </p>
            <h2 className="mt-2 font-athletic text-5xl sm:text-6xl text-dps-navy leading-[0.95]">
              Claim Your Race Bib
            </h2>
            <p className="mt-3 text-sm sm:text-base text-dps-muted max-w-xl leading-relaxed">
              Complete the three quick steps below. Your digital race bib preview updates live
              as you type.
            </p>
          </div>

          <span
            aria-hidden="true"
            className="outline-number text-6xl sm:text-7xl text-dps-blue/25 shrink-0"
          >
            05
          </span>
        </div>

        {isClosed ? (
          <div className="bg-white border border-dps-border rounded-sm p-8 max-w-3xl">
            <h3 className="font-heading font-extrabold text-xl text-dps-navy">
              Registration is Currently Closed
            </h3>
            <p className="mt-2 text-sm text-dps-muted leading-relaxed">
              Official registration opens once categories and event dates are confirmed. For
              questions, call{' '}
              <a
                href={MARATHON_CONFIG.contact.phoneHref}
                className="font-semibold text-dps-blue hover:underline"
              >
                {MARATHON_CONFIG.contact.phoneDisplay}
              </a>{' '}
              or email{' '}
              <a
                href={MARATHON_CONFIG.contact.emailHref}
                className="font-semibold text-dps-blue hover:underline"
              >
                {MARATHON_CONFIG.contact.email}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left column (~60%): 3-Step Registration Form */}
            <div ref={formTopRef} className="lg:col-span-7">
              {/* Running progress bar */}
              <div className="bg-white border border-dps-border rounded-sm p-5 mb-5">
                <div className="flex items-center justify-between gap-2 text-xs font-support font-bold uppercase tracking-wider mb-4">
                  {STEP_LABELS.map((label, idx) => {
                    const num = (idx + 1) as 1 | 2 | 3;
                    const active = step === num;
                    const done = step > num;
                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={num > step}
                        onClick={() => num <= step && goToStep(num)}
                        className={`flex items-center gap-1.5 text-left ${
                          active
                            ? 'text-dps-blue'
                            : done
                              ? 'text-dps-green cursor-pointer'
                              : 'text-dps-muted cursor-not-allowed'
                        }`}
                      >
                        <span
                          className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                            active
                              ? 'bg-dps-blue text-white'
                              : done
                                ? 'bg-dps-green text-white'
                                : 'bg-dps-ivory text-dps-muted border border-dps-border'
                          }`}
                        >
                          {done ? '✓' : num}
                        </span>
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative h-2 bg-dps-ivory rounded-full overflow-visible">
                  <div
                    className="h-full bg-dps-green rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-[24px] text-dps-orange absolute -top-2.5 -translate-x-1/2 transition-all duration-300"
                    style={{ left: `${progressPercent}%` }}
                  >
                    directions_run
                  </span>
                </div>
              </div>

              {serverError ? (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-5 bg-red-50 border border-red-300 rounded-sm px-4 py-3.5 flex items-start gap-2.5 text-sm text-red-900"
                >
                  <span
                    className="material-symbols-outlined text-[20px] text-red-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <span>{serverError}</span>
                </div>
              ) : null}

              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-white border border-dps-border rounded-sm p-6 sm:p-8"
              >
                {/* Honeypot */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Leave blank</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={(e) => updateField('website', e.target.value)}
                  />
                </div>

                {/* STEP 1: Runner Details */}
                {step === 1 ? (
                  <div key="step-1" className="step-slide space-y-5">
                    <h3 className="font-heading font-extrabold text-xl text-dps-navy pb-3 border-b border-dps-border">
                      Step 1 — Runner Details
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="participantName"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Participant Full Name{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="participantName"
                          name="name"
                          type="text"
                          autoComplete="name"
                          maxLength={FIELD_LIMITS.participantName}
                          value={values.participantName}
                          onChange={(e) => updateField('participantName', e.target.value)}
                          placeholder="Enter full name"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.participantName ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.participantName}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="dateOfBirth"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Date of Birth{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="dateOfBirth"
                          name="dob"
                          type="date"
                          max={todayIso}
                          value={values.dateOfBirth}
                          onChange={(e) => updateField('dateOfBirth', e.target.value)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm tabular-nums focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.dateOfBirth ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.dateOfBirth}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="calculatedAge"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Age{' '}
                          <span className="text-dps-muted text-xs font-normal">
                            (Auto-calculated)
                          </span>
                        </label>
                        <input
                          id="calculatedAge"
                          type="text"
                          readOnly
                          value={
                            calculatedAge !== null ? `${calculatedAge} years` : 'Select DOB'
                          }
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-dps-ivory border border-dps-border rounded-sm text-dps-navy font-semibold tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="category"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Race Category{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <select
                          id="category"
                          name="category"
                          value={selectedCategoryId}
                          onChange={(e) => handleCategorySelect(e.target.value)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        >
                          <option value="">Select a category</option>
                          {enabledCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.lane} — {cat.name}
                            </option>
                          ))}
                        </select>
                        {errors.category ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.category}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="gender"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Gender{' '}
                          <span className="text-dps-muted text-xs font-normal">(Optional)</span>
                        </label>
                        <select
                          id="gender"
                          name="gender"
                          value={values.gender}
                          onChange={(e) => updateField('gender', e.target.value)}
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        >
                          <option value="">Select gender</option>
                          {MARATHON_CONFIG.genderOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="school"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          School / Institution{' '}
                          <span className="text-dps-muted text-xs font-normal">(Optional)</span>
                        </label>
                        <input
                          id="school"
                          name="school"
                          type="text"
                          maxLength={FIELD_LIMITS.school}
                          value={values.school}
                          onChange={(e) => updateField('school', e.target.value)}
                          placeholder="e.g. DELFORD Public School"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.school ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.school}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="classGrade"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Class / Grade{' '}
                          <span className="text-dps-muted text-xs font-normal">(Optional)</span>
                        </label>
                        <input
                          id="classGrade"
                          name="grade"
                          type="text"
                          maxLength={FIELD_LIMITS.classGrade}
                          value={values.classGrade}
                          onChange={(e) => updateField('classGrade', e.target.value)}
                          placeholder="e.g. Grade 8"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.classGrade ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.classGrade}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-dps-border flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        className="btn-shine inline-flex items-center gap-2 min-h-[48px] px-7 py-2.5 bg-dps-blue hover:bg-dps-blue-dark text-white font-support font-extrabold text-xs uppercase tracking-wider rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
                      >
                        <span>Next: Guardian &amp; Emergency</span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* STEP 2: Guardian and Emergency Details */}
                {step === 2 ? (
                  <div key="step-2" className="step-slide space-y-5">
                    <h3 className="font-heading font-extrabold text-xl text-dps-navy pb-3 border-b border-dps-border">
                      Step 2 — Guardian &amp; Emergency Details
                    </h3>

                    {isMinor ? (
                      <div
                        role="note"
                        className="bg-dps-light-blue border border-dps-blue/25 rounded-sm px-4 py-3 text-sm text-dps-blue flex items-start gap-2.5"
                      >
                        <span
                          className="material-symbols-outlined text-[20px] shrink-0 mt-0.5"
                          aria-hidden="true"
                        >
                          family_restroom
                        </span>
                        <span>
                          Participant is under 18 years old ({calculatedAge} yrs). Parent or
                          legal guardian name and consent are required.
                        </span>
                      </div>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="guardianName"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Parent / Guardian Name{' '}
                          <span
                            className={`text-xs font-normal ${
                              isMinor ? 'text-red-700' : 'text-dps-muted'
                            }`}
                          >
                            {isMinor ? '(Required under 18)' : '(Required if under 18)'}
                          </span>
                        </label>
                        <input
                          id="guardianName"
                          name="guardianName"
                          type="text"
                          maxLength={FIELD_LIMITS.guardianName}
                          value={values.guardianName}
                          onChange={(e) => updateField('guardianName', e.target.value)}
                          placeholder="Full name of parent or guardian"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.guardianName ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.guardianName}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="mobile"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Participant / Guardian Mobile{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="mobile"
                          name="guardianMobile"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          maxLength={FIELD_LIMITS.mobile}
                          value={values.mobile}
                          onChange={(e) => updateField('mobile', e.target.value)}
                          placeholder="10-digit Indian mobile"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm tabular-nums focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.mobile ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.mobile}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="email"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Email Address{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          maxLength={FIELD_LIMITS.email}
                          value={values.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="name@example.com"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.email ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.email}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="address"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Residential Address{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="address"
                          name="address"
                          type="text"
                          autoComplete="street-address"
                          maxLength={FIELD_LIMITS.address}
                          value={values.address}
                          onChange={(e) => updateField('address', e.target.value)}
                          placeholder="Street, area, city, PIN code"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.address ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.address}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="emergencyContactName"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Emergency Contact Name{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="emergencyContactName"
                          name="emergencyName"
                          type="text"
                          maxLength={FIELD_LIMITS.emergencyContactName}
                          value={values.emergencyContactName}
                          onChange={(e) =>
                            updateField('emergencyContactName', e.target.value)
                          }
                          placeholder="Emergency contact person"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.emergencyContactName ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.emergencyContactName}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="emergencyContactMobile"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Emergency Contact Mobile{' '}
                          <span className="text-red-700 text-xs font-normal">(Required)</span>
                        </label>
                        <input
                          id="emergencyContactMobile"
                          name="emergencyMobile"
                          type="tel"
                          inputMode="tel"
                          maxLength={FIELD_LIMITS.emergencyContactMobile}
                          value={values.emergencyContactMobile}
                          onChange={(e) =>
                            updateField('emergencyContactMobile', e.target.value)
                          }
                          placeholder="10-digit Indian mobile"
                          className="w-full min-h-[46px] px-3.5 py-2.5 text-sm border border-dps-border rounded-sm tabular-nums focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.emergencyContactMobile ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.emergencyContactMobile}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="medicalInfo"
                          className="block text-sm font-semibold text-dps-navy mb-1.5"
                        >
                          Medical / Safety Notes{' '}
                          <span className="text-dps-muted text-xs font-normal">(Optional)</span>
                        </label>
                        <textarea
                          id="medicalInfo"
                          name="medical"
                          rows={3}
                          maxLength={FIELD_LIMITS.medicalInfo}
                          value={values.medicalInfo}
                          onChange={(e) => updateField('medicalInfo', e.target.value)}
                          placeholder="Allergies, asthma, medication, or safety notes organisers should know"
                          className="w-full px-3.5 py-2.5 text-sm border border-dps-border rounded-sm focus-visible:outline-2 focus-visible:outline-dps-blue"
                        />
                        {errors.medicalInfo ? (
                          <p className="mt-1.5 text-xs font-medium text-red-700">
                            {errors.medicalInfo}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-dps-border flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="inline-flex items-center gap-1.5 min-h-[48px] px-5 py-2.5 border border-dps-border hover:border-dps-navy text-dps-navy font-support font-bold text-xs uppercase tracking-wider rounded-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_back
                        </span>
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNext}
                        className="btn-shine inline-flex items-center gap-2 min-h-[48px] px-7 py-2.5 bg-dps-blue hover:bg-dps-blue-dark text-white font-support font-extrabold text-xs uppercase tracking-wider rounded-sm cursor-pointer"
                      >
                        <span>Next: Review &amp; Consent</span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* STEP 3: Review and Consent */}
                {step === 3 ? (
                  <div key="step-3" className="step-slide space-y-6">
                    <h3 className="font-heading font-extrabold text-xl text-dps-navy pb-3 border-b border-dps-border">
                      Step 3 — Review &amp; Consent
                    </h3>

                    <div className="bg-dps-ivory border border-dps-border rounded-sm divide-y divide-dps-border text-sm">
                      <div className="p-4 flex items-start justify-between gap-4">
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 flex-1">
                          <div>
                            <dt className="text-xs text-dps-muted">Participant Name</dt>
                            <dd className="font-semibold text-dps-navy">
                              {values.participantName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-dps-muted">Age / DOB</dt>
                            <dd className="font-semibold text-dps-navy tabular-nums">
                              {calculatedAge ?? '—'} yrs ({values.dateOfBirth})
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-dps-muted">Race Category</dt>
                            <dd className="font-semibold text-dps-green">
                              {selectedCategoryId}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-dps-muted">School / Grade</dt>
                            <dd className="font-medium text-dps-navy">
                              {[values.school, values.classGrade].filter(Boolean).join(' · ') ||
                                'Not provided'}
                            </dd>
                          </div>
                        </dl>
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="text-xs font-support font-bold uppercase tracking-wider text-dps-blue hover:underline shrink-0 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="p-4 flex items-start justify-between gap-4">
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 flex-1">
                          {values.guardianName ? (
                            <div>
                              <dt className="text-xs text-dps-muted">Parent / Guardian</dt>
                              <dd className="font-semibold text-dps-navy">
                                {values.guardianName}
                              </dd>
                            </div>
                          ) : null}
                          <div>
                            <dt className="text-xs text-dps-muted">Contact Mobile</dt>
                            <dd className="font-semibold text-dps-navy tabular-nums">
                              {values.mobile}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-dps-muted">Email</dt>
                            <dd className="font-medium text-dps-navy break-all">
                              {values.email}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-dps-muted">Emergency Contact</dt>
                            <dd className="font-medium text-dps-navy tabular-nums">
                              {values.emergencyContactName} ({values.emergencyContactMobile})
                            </dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="text-xs text-dps-muted">Residential Address</dt>
                            <dd className="font-medium text-dps-navy">{values.address}</dd>
                          </div>
                        </dl>
                        <button
                          type="button"
                          onClick={() => goToStep(2)}
                          className="text-xs font-support font-bold uppercase tracking-wider text-dps-blue hover:underline shrink-0 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                    </div>

                    {/* Mandatory Medical & Participation Consent */}
                    <div className="space-y-4">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          id="consentAccepted"
                          type="checkbox"
                          checked={values.consentAccepted}
                          onChange={(e) => updateField('consentAccepted', e.target.checked)}
                          className="mt-1 h-4 w-4 accent-dps-blue shrink-0"
                        />
                        <span className="text-sm text-dps-navy leading-relaxed">
                          &ldquo;{MARATHON_CONFIG.medicalConsentText}&rdquo;
                        </span>
                      </label>
                      {errors.consentAccepted ? (
                        <p className="text-xs font-medium text-red-700 pl-7">
                          {errors.consentAccepted}
                        </p>
                      ) : null}

                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          id="privacyAccepted"
                          type="checkbox"
                          checked={values.privacyAccepted}
                          onChange={(e) => updateField('privacyAccepted', e.target.checked)}
                          className="mt-1 h-4 w-4 accent-dps-green shrink-0"
                        />
                        <span className="text-sm text-dps-navy leading-relaxed">
                          {MARATHON_CONFIG.privacyConsentText}
                        </span>
                      </label>
                      {errors.privacyAccepted ? (
                        <p className="text-xs font-medium text-red-700 pl-7">
                          {errors.privacyAccepted}
                        </p>
                      ) : null}
                    </div>

                    <div className="bg-dps-ivory border border-dps-border rounded-sm p-4 text-xs text-dps-muted leading-relaxed space-y-1">
                      <p className="font-semibold text-dps-navy">Data Privacy Notice</p>
                      <p>{MARATHON_CONFIG.privacyNotice.purpose}</p>
                      <p>{MARATHON_CONFIG.privacyNotice.access}</p>
                      <p>
                        {MARATHON_CONFIG.privacyNotice.retention}{' '}
                        {MARATHON_CONFIG.privacyNotice.deletion}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-dps-border flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => goToStep(2)}
                        className="inline-flex items-center gap-1.5 min-h-[48px] px-5 py-2.5 border border-dps-border hover:border-dps-navy disabled:opacity-50 text-dps-navy font-support font-bold text-xs uppercase tracking-wider rounded-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_back
                        </span>
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-shine inline-flex items-center justify-center gap-2 min-h-[52px] px-8 py-3 bg-dps-orange hover:bg-dps-orange-dark disabled:opacity-65 disabled:cursor-not-allowed text-white font-support font-extrabold text-sm uppercase tracking-wider rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-orange"
                      >
                        <span>
                          {isSubmitting ? 'Registering...' : 'Confirm My Registration'}
                        </span>
                        {!isSubmitting ? (
                          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                            check_circle
                          </span>
                        ) : null}
                      </button>
                    </div>
                  </div>
                ) : null}
              </form>
            </div>

            {/* Right column (~40%): Sticky Live Race Bib Preview */}
            <aside className="lg:col-span-5 lg:sticky lg:top-6">
              <RaceBibCard
                participantName={values.participantName}
                category={selectedCategoryId}
                school={values.school}
                confirmed={false}
              />
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
