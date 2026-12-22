import { useRef, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import {
  getActiveCategories,
  MARATHON_CONFIG,
} from '../config/marathonConfig';
import {
  buildIdentityKey,
  calculateAgeFromDob,
  createRequestId,
  FIELD_LIMITS,
  MarathonFormErrors,
  MarathonFormValues,
  validateMarathonForm,
} from '../utils/validation';

interface SuccessState {
  registrationId: string;
  duplicate: boolean;
  participantName: string;
  category: string;
  age: number | null;
}

const INITIAL_VALUES: MarathonFormValues = {
  participantName: '',
  dateOfBirth: '',
  gender: '',
  school: '',
  classGrade: '',
  guardianName: '',
  mobile: '',
  email: '',
  address: '',
  category: '',
  emergencyContactName: '',
  emergencyContactMobile: '',
  medicalInfo: '',
  consentAccepted: false,
  guardianConsentAccepted: false,
  website: '',
};

interface AppsScriptResponse {
  ok?: boolean;
  id?: string;
  registrationId?: string;
  duplicate?: boolean;
  age?: number;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export function RegistrationForm() {
  const activeCategories = getActiveCategories();
  const isClosed =
    MARATHON_CONFIG.registrationMode === 'closed' || activeCategories.length === 0;
  const endpointUrl = MARATHON_CONFIG.appsScriptUrl;

  const [values, setValues] = useState<MarathonFormValues>(() => ({
    ...INITIAL_VALUES,
    category: activeCategories.length === 1 ? activeCategories[0].id : '',
  }));
  const [errors, setErrors] = useState<MarathonFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const submittingRef = useRef(false);
  const requestIdRef = useRef<string>(createRequestId());
  const lastIdentityRef = useRef<string>('');
  const statusHeadingRef = useRef<HTMLDivElement>(null);

  const calculatedAge = values.dateOfBirth ? calculateAgeFromDob(values.dateOfBirth) : null;
  const isMinor = calculatedAge !== null && calculatedAge < 18;
  const allowedCategoryIds = activeCategories.map((c) => c.id);

  const todayIso = (() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  })();

  const updateField = <K extends keyof MarathonFormValues>(
    field: K,
    value: MarathonFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field] && !prev.form) return prev;
      const next = { ...prev };
      delete next[field];
      delete next.form;
      return next;
    });
    if (serverError) {
      setServerError(null);
    }
  };

  const resetForAnother = () => {
    setValues({
      ...INITIAL_VALUES,
      category: activeCategories.length === 1 ? activeCategories[0].id : '',
    });
    setErrors({});
    setServerError(null);
    setSuccess(null);
    requestIdRef.current = createRequestId();
    lastIdentityRef.current = '';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current || isClosed) return;

    setServerError(null);

    const { errors: validationErrors, age, isMinor: minorFlag } = validateMarathonForm(
      values,
      allowedCategoryIds
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setServerError('Please review and correct the highlighted fields below.');
      return;
    }

    if (!endpointUrl) {
      setServerError(
        'Registration backend URL is not configured yet (VITE_MARATHON_APPS_SCRIPT_URL). Please contact the school office.'
      );
      return;
    }

    // Keep the same requestId when retrying unchanged identity data so retries are idempotent.
    const identityKey = buildIdentityKey(values);
    if (lastIdentityRef.current && lastIdentityRef.current !== identityKey) {
      requestIdRef.current = createRequestId();
    }
    lastIdentityRef.current = identityKey;

    submittingRef.current = true;
    setIsSubmitting(true);

    const payload = {
      requestId: requestIdRef.current,
      name: values.participantName.trim(),
      participantName: values.participantName.trim(),
      dob: values.dateOfBirth.trim(),
      dateOfBirth: values.dateOfBirth.trim(),
      gender: values.gender.trim(),
      school: values.school.trim(),
      class: values.classGrade.trim(),
      classGrade: values.classGrade.trim(),
      guardianName: values.guardianName.trim(),
      guardianMobile: values.mobile.trim(),
      mobile: values.mobile.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
      category: values.category.trim(),
      emergencyName: values.emergencyContactName.trim(),
      emergencyContactName: values.emergencyContactName.trim(),
      emergencyMobile: values.emergencyContactMobile.trim(),
      emergencyContactMobile: values.emergencyContactMobile.trim(),
      medical: values.medicalInfo.trim(),
      medicalInfo: values.medicalInfo.trim(),
      consent: values.consentAccepted,
      consentAccepted: values.consentAccepted,
      guardianConsent: minorFlag ? values.guardianConsentAccepted : false,
      guardianConsentAccepted: minorFlag ? values.guardianConsentAccepted : false,
      website: values.website, // honeypot
    };

    try {
      // POST as text/plain to avoid CORS preflight with Google Apps Script Web Apps.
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
          'The registration service rejected access (HTTP ' +
            response.status +
            '). Ensure the Google Apps Script Web App is deployed with "Execute as: Me" and "Who has access: Anyone". Your entered details have been kept.'
        );
        return;
      }

      const rawText = await response.text();
      let data: AppsScriptResponse | null = null;
      try {
        data = JSON.parse(rawText) as AppsScriptResponse;
      } catch {
        setServerError(
          'The registration server did not return a valid confirmation response. Please verify the Apps Script deployment URL and try again. Your entered details have been kept.'
        );
        return;
      }

      if (!response.ok || !data || data.ok !== true) {
        if (data?.fieldErrors && typeof data.fieldErrors === 'object') {
          setErrors((prev) => ({ ...prev, ...data.fieldErrors }));
        }
        setServerError(
          data?.error ||
            'Unable to save your registration right now. Please check your details and try again. Your entered details have been kept.'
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
          'The server responded without a Registration ID, so completion could not be confirmed. Please try again or contact the school office.'
        );
        return;
      }

      setSuccess({
        registrationId: confirmedId,
        duplicate: Boolean(data.duplicate),
        participantName: payload.participantName,
        category: payload.category,
        age: typeof data.age === 'number' ? data.age : age,
      });
      setErrors({});
      setServerError(null);
      window.setTimeout(() => {
        statusHeadingRef.current?.focus();
      }, 0);
    } catch {
      setServerError(
        'Could not reach the registration service. Check your internet connection or verify that the Apps Script Web App allows public access ("Anyone"). Your entered details have been kept.'
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (isClosed) {
    return (
      <div className="bg-dps-ivory border border-dps-border rounded-lg p-6 sm:p-8">
        <h3 className="font-heading font-bold text-xl text-dps-blue">
          Registration Currently Closed
        </h3>
        <p className="mt-2 text-sm text-dps-muted max-w-2xl leading-relaxed">
          Official categories, distances, and event dates will be announced soon. Please check
          back or contact the school office at{' '}
          <a
            href={MARATHON_CONFIG.contact.phoneHref}
            className="text-dps-blue font-medium hover:underline underline-offset-4"
          >
            {MARATHON_CONFIG.contact.phoneDisplay}
          </a>{' '}
          or{' '}
          <a
            href={MARATHON_CONFIG.contact.emailHref}
            className="text-dps-blue font-medium hover:underline underline-offset-4"
          >
            {MARATHON_CONFIG.contact.email}
          </a>
          .
        </p>
      </div>
    );
  }

  if (success) {
    return (
      <div
        ref={statusHeadingRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="bg-dps-green-light border border-dps-green/30 rounded-lg p-6 sm:p-8 focus:outline-none"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="w-6 h-6 text-dps-green shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-3">
            <h3 className="font-heading font-extrabold text-2xl text-dps-green">
              Registration Successful!
            </h3>
            <p className="text-sm text-dps-charcoal leading-relaxed">
              {success.duplicate
                ? 'A matching registration was already saved. No duplicate row was added.'
                : 'Your registration has been saved to the private Delford Public School Marathon spreadsheet.'}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-2 border-t border-dps-green/20 text-sm">
              <div>
                <dt className="text-dps-muted">Registration ID</dt>
                <dd className="font-mono font-bold text-base text-dps-blue tabular-nums mt-0.5">
                  {success.registrationId}
                </dd>
              </div>
              <div>
                <dt className="text-dps-muted">Participant Name</dt>
                <dd className="font-semibold text-dps-charcoal mt-0.5">
                  {success.participantName}
                </dd>
              </div>
              <div>
                <dt className="text-dps-muted">Category</dt>
                <dd className="font-semibold text-dps-charcoal mt-0.5">
                  {success.category}
                </dd>
              </div>
              {success.age !== null ? (
                <div>
                  <dt className="text-dps-muted">Verified Age</dt>
                  <dd className="font-semibold text-dps-charcoal tabular-nums mt-0.5">
                    {success.age} years
                  </dd>
                </div>
              ) : null}
            </dl>
            <p className="text-xs text-dps-muted pt-1">
              Please keep your Registration ID for reference when contacting the school office.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={resetForAnother}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-dps-blue bg-white border border-dps-blue/30 hover:bg-dps-ivory rounded-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
              >
                Register Another Participant
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {serverError ? (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-red-50 border border-red-300 rounded-md px-4 py-3 flex items-start gap-2.5 text-sm text-red-900"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-dps-border rounded-lg p-5 sm:p-8 space-y-8"
      >
        {/* Honeypot anti-spam field */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="marathon-website">Leave this field empty</label>
          <input
            id="marathon-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => updateField('website', e.target.value)}
          />
        </div>

        {/* Participant Information */}
        <fieldset className="space-y-5">
          <legend className="font-heading font-bold text-lg text-dps-blue pb-2 border-b border-dps-border w-full">
            Participant Information
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="participantName"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Full Name <span className="text-red-700 text-xs font-normal">(Required)</span>
              </label>
              <input
                id="participantName"
                name="participantName"
                type="text"
                autoComplete="name"
                required
                maxLength={FIELD_LIMITS.participantName}
                value={values.participantName}
                onChange={(e) => updateField('participantName', e.target.value)}
                aria-invalid={Boolean(errors.participantName)}
                aria-describedby={errors.participantName ? 'err-participantName' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="Enter full name"
              />
              {errors.participantName ? (
                <p id="err-participantName" className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.participantName}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="dateOfBirth"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Date of Birth{' '}
                <span className="text-red-700 text-xs font-normal">(Required)</span>
              </label>
              <input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                required
                max={todayIso}
                value={values.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                aria-invalid={Boolean(errors.dateOfBirth)}
                aria-describedby="dob-hint"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal tabular-nums focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
              />
              <p id="dob-hint" className="mt-1.5 text-xs text-dps-muted">
                {calculatedAge !== null ? (
                  <>
                    Calculated age:{' '}
                    <span className="font-semibold text-dps-charcoal tabular-nums">
                      {calculatedAge} {calculatedAge === 1 ? 'year' : 'years'}
                    </span>
                    {isMinor ? ' — Parent / guardian details required.' : ''} Age is recalculated
                    on the server.
                  </>
                ) : (
                  'Age is calculated automatically and recalculated on the server.'
                )}
              </p>
              {errors.dateOfBirth ? (
                <p className="mt-1 text-xs text-red-700 font-medium">{errors.dateOfBirth}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Participation Category{' '}
                <span className="text-red-700 text-xs font-normal">(Required)</span>
              </label>
              <select
                id="category"
                name="category"
                required
                value={values.category}
                onChange={(e) => updateField('category', e.target.value)}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'err-category' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
              >
                <option value="">Select a category</option>
                {activeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                    {cat.distance && cat.distance !== 'To be announced'
                      ? ` — ${cat.distance}`
                      : ''}
                  </option>
                ))}
              </select>
              {errors.category ? (
                <p id="err-category" className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.category}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="gender"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Gender <span className="text-dps-muted text-xs font-normal">(Optional)</span>
              </label>
              <select
                id="gender"
                name="gender"
                value={values.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
              >
                <option value="">Prefer not to specify</option>
                {MARATHON_CONFIG.genderOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="school"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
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
                aria-invalid={Boolean(errors.school)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="e.g. Delford Public School"
              />
              {errors.school ? (
                <p className="mt-1.5 text-xs text-red-700 font-medium">{errors.school}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="classGrade"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Class / Grade{' '}
                <span className="text-dps-muted text-xs font-normal">(Optional)</span>
              </label>
              <input
                id="classGrade"
                name="classGrade"
                type="text"
                maxLength={FIELD_LIMITS.classGrade}
                value={values.classGrade}
                onChange={(e) => updateField('classGrade', e.target.value)}
                aria-invalid={Boolean(errors.classGrade)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="e.g. Grade 8"
              />
              {errors.classGrade ? (
                <p className="mt-1.5 text-xs text-red-700 font-medium">{errors.classGrade}</p>
              ) : null}
            </div>
          </div>
        </fieldset>

        {/* Contact & Guardian Information */}
        <fieldset className="space-y-5">
          <legend className="font-heading font-bold text-lg text-dps-blue pb-2 border-b border-dps-border w-full">
            Contact &amp; Guardian Details
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="guardianName"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Parent / Guardian Name{' '}
                {isMinor ? (
                  <span className="text-red-700 text-xs font-normal">
                    (Required for under 18)
                  </span>
                ) : (
                  <span className="text-dps-muted text-xs font-normal">
                    (Required if under 18)
                  </span>
                )}
              </label>
              <input
                id="guardianName"
                name="guardianName"
                type="text"
                required={isMinor}
                maxLength={FIELD_LIMITS.guardianName}
                value={values.guardianName}
                onChange={(e) => updateField('guardianName', e.target.value)}
                aria-invalid={Boolean(errors.guardianName)}
                aria-describedby={errors.guardianName ? 'err-guardianName' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="Enter parent or guardian full name"
              />
              {errors.guardianName ? (
                <p id="err-guardianName" className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.guardianName}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="mobile"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Contact Mobile{' '}
                <span className="text-red-700 text-xs font-normal">
                  (Required · Parent/guardian for minors)
                </span>
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                maxLength={FIELD_LIMITS.mobile}
                value={values.mobile}
                onChange={(e) => updateField('mobile', e.target.value)}
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={errors.mobile ? 'err-mobile' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal tabular-nums placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="10-digit mobile number"
              />
              {errors.mobile ? (
                <p id="err-mobile" className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.mobile}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Email Address{' '}
                <span className="text-dps-muted text-xs font-normal">(Optional)</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.email}
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'err-email' : undefined}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="name@example.com"
              />
              {errors.email ? (
                <p id="err-email" className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Address <span className="text-dps-muted text-xs font-normal">(Optional)</span>
              </label>
              <input
                id="address"
                name="address"
                type="text"
                autoComplete="street-address"
                maxLength={FIELD_LIMITS.address}
                value={values.address}
                onChange={(e) => updateField('address', e.target.value)}
                aria-invalid={Boolean(errors.address)}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="Street, area, city"
              />
              {errors.address ? (
                <p className="mt-1.5 text-xs text-red-700 font-medium">{errors.address}</p>
              ) : null}
            </div>
          </div>
        </fieldset>

        {/* Emergency & Safety Information */}
        <fieldset className="space-y-5">
          <legend className="font-heading font-bold text-lg text-dps-blue pb-2 border-b border-dps-border w-full">
            Emergency &amp; Safety Information
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="emergencyContactName"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Emergency Contact Name{' '}
                <span className="text-red-700 text-xs font-normal">(Required)</span>
              </label>
              <input
                id="emergencyContactName"
                name="emergencyContactName"
                type="text"
                required
                maxLength={FIELD_LIMITS.emergencyContactName}
                value={values.emergencyContactName}
                onChange={(e) => updateField('emergencyContactName', e.target.value)}
                aria-invalid={Boolean(errors.emergencyContactName)}
                aria-describedby={
                  errors.emergencyContactName ? 'err-emergencyContactName' : undefined
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="Enter emergency contact person"
              />
              {errors.emergencyContactName ? (
                <p
                  id="err-emergencyContactName"
                  className="mt-1.5 text-xs text-red-700 font-medium"
                >
                  {errors.emergencyContactName}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="emergencyContactMobile"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Emergency Contact Mobile{' '}
                <span className="text-red-700 text-xs font-normal">(Required)</span>
              </label>
              <input
                id="emergencyContactMobile"
                name="emergencyContactMobile"
                type="tel"
                inputMode="tel"
                required
                maxLength={FIELD_LIMITS.emergencyContactMobile}
                value={values.emergencyContactMobile}
                onChange={(e) => updateField('emergencyContactMobile', e.target.value)}
                aria-invalid={Boolean(errors.emergencyContactMobile)}
                aria-describedby={
                  errors.emergencyContactMobile ? 'err-emergencyContactMobile' : undefined
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal tabular-nums placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="10-digit emergency mobile number"
              />
              {errors.emergencyContactMobile ? (
                <p
                  id="err-emergencyContactMobile"
                  className="mt-1.5 text-xs text-red-700 font-medium"
                >
                  {errors.emergencyContactMobile}
                </p>
              ) : null}
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="medicalInfo"
                className="block text-sm font-medium text-dps-charcoal mb-1.5"
              >
                Medical / Safety Information{' '}
                <span className="text-dps-muted text-xs font-normal">(Optional)</span>
              </label>
              <textarea
                id="medicalInfo"
                name="medicalInfo"
                rows={3}
                maxLength={FIELD_LIMITS.medicalInfo}
                value={values.medicalInfo}
                onChange={(e) => updateField('medicalInfo', e.target.value)}
                aria-invalid={Boolean(errors.medicalInfo)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-dps-border rounded-md text-dps-charcoal placeholder:text-dps-muted/70 focus-visible:outline-2 focus-visible:outline-dps-blue focus-visible:border-dps-blue"
                placeholder="Allergies, asthma, medication, or other safety notes organizers should know"
              />
              {errors.medicalInfo ? (
                <p className="mt-1.5 text-xs text-red-700 font-medium">
                  {errors.medicalInfo}
                </p>
              ) : null}
            </div>
          </div>
        </fieldset>

        {/* Consent & Privacy */}
        <div className="space-y-4 pt-2 border-t border-dps-border">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id="consentAccepted"
              name="consentAccepted"
              type="checkbox"
              checked={values.consentAccepted}
              onChange={(e) => updateField('consentAccepted', e.target.checked)}
              aria-invalid={Boolean(errors.consentAccepted)}
              className="mt-1 h-4 w-4 rounded border-dps-border accent-dps-blue shrink-0"
            />
            <span className="text-sm text-dps-charcoal leading-relaxed">
              {MARATHON_CONFIG.consentText}{' '}
              <span className="text-red-700 text-xs font-normal">(Required)</span>
            </span>
          </label>
          {errors.consentAccepted ? (
            <p className="text-xs text-red-700 font-medium pl-7">{errors.consentAccepted}</p>
          ) : null}

          {isMinor ? (
            <div className="space-y-2 bg-dps-ivory border border-dps-border rounded-md p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  id="guardianConsentAccepted"
                  name="guardianConsentAccepted"
                  type="checkbox"
                  checked={values.guardianConsentAccepted}
                  onChange={(e) => updateField('guardianConsentAccepted', e.target.checked)}
                  aria-invalid={Boolean(errors.guardianConsentAccepted)}
                  className="mt-1 h-4 w-4 rounded border-dps-border accent-dps-blue shrink-0"
                />
                <span className="text-sm text-dps-charcoal leading-relaxed">
                  {MARATHON_CONFIG.guardianConsentText}{' '}
                  <span className="text-red-700 text-xs font-normal">(Required)</span>
                </span>
              </label>
              {errors.guardianConsentAccepted ? (
                <p className="text-xs text-red-700 font-medium pl-7">
                  {errors.guardianConsentAccepted}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="bg-dps-ivory border border-dps-border rounded-md p-4 text-xs text-dps-muted leading-relaxed space-y-1.5">
            <p className="font-semibold text-dps-charcoal">Privacy Notice</p>
            <p>
              <span className="font-medium text-dps-charcoal">Why we collect it:</span>{' '}
              {MARATHON_CONFIG.privacyNotice.purpose}
            </p>
            <p>
              <span className="font-medium text-dps-charcoal">Who sees it:</span>{' '}
              {MARATHON_CONFIG.privacyNotice.access}
            </p>
            <p>
              <span className="font-medium text-dps-charcoal">Retention:</span>{' '}
              {MARATHON_CONFIG.privacyNotice.retention}
            </p>
            <p>
              <span className="font-medium text-dps-charcoal">Correction &amp; deletion:</span>{' '}
              {MARATHON_CONFIG.privacyNotice.deletion}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center min-h-[46px] px-7 py-3 text-sm font-semibold text-white bg-dps-blue hover:bg-dps-blue-dark disabled:opacity-60 disabled:cursor-not-allowed rounded-md whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
          >
            {isSubmitting ? 'Submitting Registration...' : 'Submit Registration'}
          </button>
          <p className="text-xs text-dps-muted">
            Confirmation and Registration ID appear only after the entry is saved.
          </p>
        </div>
      </form>
    </div>
  );
}
