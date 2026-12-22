export interface MarathonCategory {
  id: string;
  lane: string;
  name: string;
  distance: string;
  description: string;
  eligibility: string;
  fee: string;
  reportingTime: string;
  startTime: string;
  accentColor: 'blue' | 'green' | 'orange';
  /** Set true only for confirmed categories open for registration. */
  enabled: boolean;
}

export interface EventDetailItem {
  id: string;
  checkpoint: string;
  label: string;
  value: string;
  icon: string;
}

export interface CoreValueItem {
  number: string;
  title: string;
  description: string;
  icon: string;
  accent: 'blue' | 'green' | 'orange';
}

/**
 * CENTRAL MARATHON CONFIGURATION
 *
 * Edit event details, categories, fees, registration status, logo path,
 * and backend Apps Script URL here. Leave unconfirmed items as "To be announced".
 */
export const MARATHON_CONFIG = {
  /** Master registration toggle: set false to close all registrations. */
  registrationOpen: true,

  /**
   * Confirmed Google Apps Script Web App /exec endpoint.
   * Reads VITE_MARATHON_APPS_SCRIPT_URL first; falls back to the verified live URL
   * so static deployments (e.g. Vercel) work even if env vars are unset.
   */
  appsScriptUrl: (
    import.meta.env.VITE_MARATHON_APPS_SCRIPT_URL ||
    'https://script.google.com/macros/s/AKfycbzbQghDd38MFKQNTLu04qAAiHmg_oLSdPPVxu_lBIeRkpRxNlgjWdtRzMAs7KZQcPVDNg/exec'
  ).trim(),

  /**
   * Official event date in ISO format (YYYY-MM-DD) once confirmed.
   * While empty, age is calculated relative to today.
   */
  officialEventDateIso: '',

  /** Optional official route map image path (e.g. "/route-map.png"). */
  routeMapSrc: '',

  school: {
    name: 'DELFORD Public School',
    upperName: 'DELFORD PUBLIC SCHOOL',
    tagline: 'Together, We Inspire Role Models!',
    pillars: 'Modern. Human. Rooted.',
    /** Drop unaltered official logo into /public and set its path here (e.g. "/delford-logo.png"). */
    officialLogoSrc: '',
    officialLogoAlt: 'DELFORD Public School official logo',
  },

  media: {
    heroPhoto: '/src/assets/images/hero_marathon_track_1797933296661.jpg',
    heroPhotoAlt:
      'Runners moving down an asphalt course beside an athletics track at early morning sunrise',
    aboutPhoto: '/src/assets/images/about_runners_morning_1797933300289.jpg',
    aboutPhotoAlt:
      'Students, parents, and community members jogging together along a tree-lined morning road',
  },

  hero: {
    label: 'CITY-SCALE SCHOOL MARATHON',
    titleLine1: 'DELFORD',
    titleLine2: 'MARATHON',
    headline: 'Run Together. Grow Together. Inspire Together.',
    description:
      'One electric morning on the course—uniting students, families, alumni, and neighbours in stride.',
  },

  tickerText: 'RUN • GROW • INSPIRE • TOGETHER • DELFORD MARATHON •',

  values: [
    {
      number: '01',
      title: 'Fitness',
      description:
        'Build endurance, improve physical fitness and develop athletic confidence through active participation.',
      icon: 'vital_signs',
      accent: 'blue',
    },
    {
      number: '02',
      title: 'Participation',
      description:
        'Every runner belongs at the start line—from first-time participants to experienced runners.',
      icon: 'how_to_reg',
      accent: 'green',
    },
    {
      number: '03',
      title: 'Teamwork',
      description:
        'Classmates, parents and teachers running, supporting and encouraging one another.',
      icon: 'groups',
      accent: 'orange',
    },
    {
      number: '04',
      title: 'Healthy Habits',
      description:
        'Encourage daily discipline, hydration, physical activity and healthy lifestyles.',
      icon: 'exercise',
      accent: 'blue',
    },
  ] as CoreValueItem[],

  eventDetails: [
    {
      id: 'date',
      checkpoint: '01',
      label: 'Event Date',
      value: 'To be announced',
      icon: 'calendar_today',
    },
    {
      id: 'reporting',
      checkpoint: '02',
      label: 'Reporting Time',
      value: 'To be announced',
      icon: 'schedule',
    },
    {
      id: 'start',
      checkpoint: '03',
      label: 'Start Time',
      value: 'To be announced',
      icon: 'flag',
    },
    {
      id: 'venue',
      checkpoint: '04',
      label: 'Venue',
      value: 'To be announced',
      icon: 'location_on',
    },
    {
      id: 'deadline',
      checkpoint: '05',
      label: 'Last Date to Register',
      value: 'To be announced',
      icon: 'event_available',
    },
  ] as EventDetailItem[],

  /**
   * Race categories (3 lanes).
   * Only categories with enabled: true can be selected and submitted.
   */
  categories: [
    {
      id: 'CATEGORY 1',
      lane: 'Lane 01',
      name: 'CATEGORY 1',
      distance: 'To be announced',
      description: 'Official distance and course wave details will be updated once announced.',
      eligibility: 'To be announced',
      fee: 'To be announced',
      reportingTime: 'To be announced',
      startTime: 'To be announced',
      accentColor: 'blue',
      enabled: true,
    },
    {
      id: 'CATEGORY 2',
      lane: 'Lane 02',
      name: 'CATEGORY 2',
      distance: 'To be announced',
      description: 'Official distance and course wave details will be updated once announced.',
      eligibility: 'To be announced',
      fee: 'To be announced',
      reportingTime: 'To be announced',
      startTime: 'To be announced',
      accentColor: 'green',
      enabled: true,
    },
    {
      id: 'LANE-03-TBA',
      lane: 'Lane 03',
      name: 'To be announced',
      distance: 'To be announced',
      description: 'Reserved lane for an additional race category once confirmed by organisers.',
      eligibility: 'To be announced',
      fee: 'To be announced',
      reportingTime: 'To be announced',
      startTime: 'To be announced',
      accentColor: 'orange',
      enabled: false,
    },
  ] as MarathonCategory[],

  genderOptions: ['Female', 'Male', 'Other', 'Prefer not to say'],

  medicalConsentText:
    'I confirm that the participant is medically fit to participate in the DELFORD Marathon. For participants under 18 years of age, I confirm that I am the parent or legal guardian and provide consent for participation.',

  privacyConsentText:
    'I consent to DELFORD Public School collecting and securely storing the information provided solely for marathon coordination, safety, and emergency communication.',

  privacyNotice: {
    purpose:
      'Collected strictly for marathon entry coordination, age-group verification, emergency readiness, and essential event notices.',
    access:
      'Stored in a private Google Sheet accessible only to authorised DELFORD Public School marathon administrators.',
    retention:
      'Retained only for the event cycle and required post-event reconciliation, then removed according to school data policy.',
    deletion:
      'To review, correct, or delete a participant record, contact DelfordSchool@gmail.com or 04373-226557.',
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

export function getEnabledCategories(): MarathonCategory[] {
  if (!MARATHON_CONFIG.registrationOpen) {
    return [];
  }
  return MARATHON_CONFIG.categories.filter((c) => c.enabled);
}
