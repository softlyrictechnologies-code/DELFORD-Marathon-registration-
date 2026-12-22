export type RegistrationStatusMode = 'closed' | 'open';

export interface MarathonCategory {
  id: string;
  name: string;
  distance: string;
  eligibility: string;
  reportingTime: string;
  startTime: string;
  notes?: string;
}

export interface EventDetailItem {
  label: string;
  value: string;
}

/**
 * Single source of truth for all DELFORD Marathon details, categories,
 * registration mode, school contact details, and official branding assets.
 *
 * Leave any unconfirmed detail as "To be announced".
 * Set registrationMode to "open" only after real categories are finalized.
 * Drop the unaltered official logo into /public and set officialLogoSrc below.
 */
export const MARATHON_CONFIG = {
  school: {
    name: 'DELFORD PUBLIC SCHOOL',
    shortName: 'DELFORD',
    motto: 'Together, We Inspire Role Models!',
    pillars: 'Modern. Human. Rooted.',
    /** Path to the unaltered official logo once provided (e.g. "/delford-logo.png"). */
    officialLogoSrc: '',
    officialLogoAlt: 'Delford Public School official logo',
  },

  hero: {
    eyebrow: 'DELFORD PUBLIC SCHOOL PRESENTS',
    title: 'DELFORD MARATHON',
    tagline: 'Run Together. Grow Together. Inspire Together.',
    subtitle: 'A celebration of fitness, participation, community and healthy living.',
  },

  /**
   * Registration state:
   * - "closed": displays "Registration is currently closed" notice; form disabled.
   * - "open": enables the form with all confirmed categories.
   */
  registrationMode: 'open' as RegistrationStatusMode,

  /** Confirmed Apps Script /exec endpoint (reads env var first, falls back to verified live URL). */
  appsScriptUrl: (
    import.meta.env.VITE_MARATHON_APPS_SCRIPT_URL ||
    'https://script.google.com/macros/s/AKfycbzbQghDd38MFKQNTLu04qAAiHmg_oLSdPPVxu_lBIeRkpRxNlgjWdtRzMAs7KZQcPVDNg/exec'
  ).trim(),

  /**
   * Official event details. Keep unconfirmed items strictly as "To be announced".
   */
  eventDetails: [
    { label: 'Event Date', value: 'To be announced' },
    { label: 'Reporting Time', value: 'To be announced' },
    { label: 'Start Time', value: 'To be announced' },
    { label: 'Venue', value: 'To be announced' },
    { label: 'Distance', value: 'To be announced' },
    { label: 'Eligibility', value: 'To be announced' },
    { label: 'Registration Deadline', value: 'To be announced' },
  ] as EventDetailItem[],

  /**
   * Categories and distances.
   */
  categories: [
    {
      id: 'CATEGORY 1',
      name: 'CATEGORY 1',
      distance: 'To be announced',
      eligibility: 'To be announced',
      reportingTime: 'To be announced',
      startTime: 'To be announced',
    },
    {
      id: 'CATEGORY 2',
      name: 'CATEGORY 2',
      distance: 'To be announced',
      eligibility: 'To be announced',
      reportingTime: 'To be announced',
      startTime: 'To be announced',
    },
  ] as MarathonCategory[],

  aboutPillars: [
    {
      title: 'Fitness',
      description:
        'Encouraging students, families, and community members to build steady physical endurance through safe, age-appropriate participation.',
    },
    {
      title: 'Participation',
      description:
        'Welcoming runners and walkers alike so every participant can take part at a comfortable, encouraging pace.',
    },
    {
      title: 'Teamwork',
      description:
        'Bringing peers, parents, teachers, and volunteers together on one course to support one another from start to finish.',
    },
    {
      title: 'Healthy Habits',
      description:
        'Reinforcing daily movement, hydration, rest, and positive routines that extend well beyond event day.',
    },
  ],

  consentText:
    'I confirm that the information provided is accurate and agree to the event participation terms and applicable safety instructions.',

  guardianConsentText:
    'As the parent or legal guardian of the participant named above (under 18 years of age), I give permission for their participation and confirm the accuracy of the details provided.',

  genderOptions: [
    'Female',
    'Male',
    'Non-binary',
    'Prefer not to say',
    'Self-describe / Other',
  ],

  privacyNotice: {
    purpose:
      'Registration details are collected solely to organize event participation, confirm age-group eligibility, manage emergency readiness, and communicate essential event updates.',
    access:
      'Only authorized Delford Public School marathon coordinators and designated staff may access the private registration spreadsheet.',
    retention:
      'Records are retained only for the duration of the event and required post-event administrative reconciliation, after which personal data is securely removed.',
    deletion:
      'To review, correct, or request deletion of a registration record, contact the school office at DelfordSchool@gmail.com or 04373-226557.',
  },

  contact: {
    phoneDisplay: '04373-226557',
    phoneHref: 'tel:04373226557',
    email: 'DelfordSchool@gmail.com',
    emailHref: 'mailto:DelfordSchool@gmail.com',
    websiteDisplay: 'www.DelfordSchool.com',
    websiteHref: 'https://www.DelfordSchool.com',
  },
};

export function getActiveCategories(): MarathonCategory[] {
  if (MARATHON_CONFIG.registrationMode === 'closed') {
    return [];
  }
  return MARATHON_CONFIG.categories;
}
