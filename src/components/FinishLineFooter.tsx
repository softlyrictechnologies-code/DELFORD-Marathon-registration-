import { useEffect, useState } from 'react';
import { MARATHON_CONFIG } from '../config/marathonConfig';

type InfoModalKey = 'privacy' | 'terms' | 'guidelines' | 'contact';

const MODAL_META: Record<
  InfoModalKey,
  { title: string; icon: string; subtitle: string }
> = {
  privacy: {
    title: 'Privacy Policy',
    icon: 'shield_person',
    subtitle: 'How DELFORD Public School protects participant data',
  },
  terms: {
    title: 'Registration Terms',
    icon: 'gavel',
    subtitle: 'Conditions governing online marathon entries',
  },
  guidelines: {
    title: 'Event Guidelines',
    icon: 'menu_book',
    subtitle: 'Participant readiness and race-day safety notes',
  },
  contact: {
    title: 'Contact Information',
    icon: 'support_agent',
    subtitle: 'Reach the DELFORD Public School marathon desk',
  },
};

export function FinishLineFooter() {
  const [activeModal, setActiveModal] = useState<InfoModalKey | null>(null);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer className="bg-dps-navy text-white pb-20 md:pb-0">
        {/* Checkered finish line border */}
        <div className="finish-line-strip" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
            {/* School & Event identity */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-3.5">
                {MARATHON_CONFIG.school.officialLogoSrc ? (
                  <img
                    src={MARATHON_CONFIG.school.officialLogoSrc}
                    alt={MARATHON_CONFIG.school.officialLogoAlt}
                    className="h-12 w-auto object-contain bg-white p-1 rounded-xs"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div
                    aria-label="Replaceable official DELFORD Public School logo placeholder"
                    className="h-12 w-12 rounded-xs bg-white text-dps-blue flex items-center justify-center font-athletic text-3xl leading-none shrink-0"
                  >
                    D
                  </div>
                )}

                <div>
                  <p className="font-athletic text-2xl sm:text-3xl leading-none tracking-[0.04em] text-white">
                    DELFORD MARATHON
                  </p>
                  <p className="mt-1 font-support text-[11px] font-bold uppercase tracking-[0.16em] text-white/75">
                    {MARATHON_CONFIG.school.name}
                  </p>
                </div>
              </div>

              <p className="mt-5 font-heading font-bold text-base text-dps-light-green">
                {MARATHON_CONFIG.school.tagline}
              </p>
              <p className="mt-2 text-sm text-white/75 max-w-sm leading-relaxed">
                {MARATHON_CONFIG.hero.headline} One electric morning uniting students,
                families, alumni, and neighbours.
              </p>
            </div>

            {/* Official Contacts */}
            <div className="md:col-span-4">
              <h3 className="font-support text-xs font-extrabold uppercase tracking-[0.18em] text-dps-orange mb-4">
                Official Contact
              </h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href={MARATHON_CONFIG.contact.phoneHref}
                    className="inline-flex items-center gap-2.5 text-white/90 hover:text-white hover:underline tabular-nums"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-dps-light-green"
                      aria-hidden="true"
                    >
                      call
                    </span>
                    <span>{MARATHON_CONFIG.contact.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={MARATHON_CONFIG.contact.emailHref}
                    className="inline-flex items-center gap-2.5 text-white/90 hover:text-white hover:underline break-all"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-dps-light-green"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                    <span>{MARATHON_CONFIG.contact.email}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={MARATHON_CONFIG.contact.websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-white/90 hover:text-white hover:underline"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-dps-light-green"
                      aria-hidden="true"
                    >
                      language
                    </span>
                    <span>{MARATHON_CONFIG.contact.websiteDisplay}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Policies & Information */}
            <div className="md:col-span-3">
              <h3 className="font-support text-xs font-extrabold uppercase tracking-[0.18em] text-dps-orange mb-4">
                Information
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('privacy')}
                    className="text-white/85 hover:text-white hover:underline cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('terms')}
                    className="text-white/85 hover:text-white hover:underline cursor-pointer"
                  >
                    Registration Terms
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('guidelines')}
                    className="text-white/85 hover:text-white hover:underline cursor-pointer"
                  >
                    Event Guidelines
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('contact')}
                    className="text-white/85 hover:text-white hover:underline cursor-pointer"
                  >
                    Contact Information
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/65">
            <p>
              &copy; {currentYear} {MARATHON_CONFIG.school.name}. All rights reserved.
            </p>
            <p className="font-support uppercase tracking-[0.14em]">
              {MARATHON_CONFIG.school.pillars}
            </p>
          </div>
        </div>
      </footer>

      {/* Accessible Info Modal */}
      {activeModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dps-navy/75"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-dps-charcoal w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-sm shadow-2xl border-t-[6px] border-t-dps-blue"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-dps-border flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  className="material-symbols-outlined text-[26px] text-dps-blue mt-0.5"
                  aria-hidden="true"
                >
                  {MODAL_META[activeModal].icon}
                </span>
                <div>
                  <h2
                    id="footer-modal-title"
                    className="font-heading font-extrabold text-xl text-dps-navy"
                  >
                    {MODAL_META[activeModal].title}
                  </h2>
                  <p className="text-xs text-dps-muted mt-0.5">
                    {MODAL_META[activeModal].subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setActiveModal(null)}
                className="h-9 w-9 flex items-center justify-center rounded-sm border border-dps-border text-dps-navy hover:bg-dps-ivory cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="px-6 py-5 text-sm text-dps-charcoal leading-relaxed space-y-3">
              {activeModal === 'privacy' ? (
                <>
                  <p>{MARATHON_CONFIG.privacyNotice.purpose}</p>
                  <p>{MARATHON_CONFIG.privacyNotice.access}</p>
                  <p>{MARATHON_CONFIG.privacyNotice.retention}</p>
                  <p>{MARATHON_CONFIG.privacyNotice.deletion}</p>
                  <p className="text-xs text-dps-muted pt-2 border-t border-dps-border">
                    This registration website does not store personal participant data in
                    browser localStorage.
                  </p>
                </>
              ) : null}

              {activeModal === 'terms' ? (
                <>
                  <p>
                    Online registration is only confirmed when an official Registration ID is
                    displayed after the submission is saved by the school&apos;s marathon
                    backend.
                  </p>
                  <p>
                    Duplicate submissions matching an existing participant name, date of
                    birth, and contact mobile number return the original Registration ID
                    without creating additional entries.
                  </p>
                  <p>
                    Participants under 18 years of age must have a parent or legal guardian
                    listed and provide guardian participation consent.
                  </p>
                  <p>
                    Official event date, timings, venue, distances, and any applicable fees
                    remain &ldquo;To be announced&rdquo; until published by{' '}
                    {MARATHON_CONFIG.school.name}.
                  </p>
                </>
              ) : null}

              {activeModal === 'guidelines' ? (
                <>
                  <p>
                    Carry a digital or printed copy of your confirmed Race Bib ID for event
                    coordination and check-in.
                  </p>
                  <p>
                    Wear breathable athletic attire and running shoes suitable for outdoor
                    road or track conditions.
                  </p>
                  <p>
                    Participants should hydrate well and disclose relevant allergies, asthma,
                    or medical notes during registration so organisers can prepare safely.
                  </p>
                  <p>
                    Reporting windows, hydration stations, and route maps will be shared once
                    officially finalised by the school.
                  </p>
                </>
              ) : null}

              {activeModal === 'contact' ? (
                <div className="space-y-3">
                  <p className="font-semibold text-dps-navy">
                    {MARATHON_CONFIG.school.name}
                  </p>
                  <p className="text-dps-muted">{MARATHON_CONFIG.school.tagline}</p>
                  <div className="bg-dps-ivory border border-dps-border rounded-sm p-4 space-y-2.5 text-sm">
                    <p>
                      <span className="font-semibold text-dps-navy">Phone:</span>{' '}
                      <a
                        href={MARATHON_CONFIG.contact.phoneHref}
                        className="text-dps-blue font-semibold hover:underline tabular-nums"
                      >
                        {MARATHON_CONFIG.contact.phoneDisplay}
                      </a>
                    </p>
                    <p>
                      <span className="font-semibold text-dps-navy">Email:</span>{' '}
                      <a
                        href={MARATHON_CONFIG.contact.emailHref}
                        className="text-dps-blue font-semibold hover:underline break-all"
                      >
                        {MARATHON_CONFIG.contact.email}
                      </a>
                    </p>
                    <p>
                      <span className="font-semibold text-dps-navy">Website:</span>{' '}
                      <a
                        href={MARATHON_CONFIG.contact.websiteHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-dps-blue font-semibold hover:underline"
                      >
                        {MARATHON_CONFIG.contact.websiteDisplay}
                      </a>
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="px-6 py-4 bg-dps-ivory border-t border-dps-border flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-h-[42px] px-5 py-2 bg-dps-blue hover:bg-dps-blue-dark text-white font-support font-bold text-xs uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
