import { useEffect, useState } from 'react';
import { MARATHON_CONFIG } from '../config/marathonConfig';
import { downloadRaceBibPng } from '../utils/bibExport';
import { RaceBibCard } from './RaceBibCard';
import type { ConfirmedRegistration } from './RegistrationSection';

interface RegistrationConfirmationProps {
  record: ConfirmedRegistration;
  onReset: () => void;
}

const CONFETTI_PIECES = [
  { left: '4%', delay: '0s', duration: '2.8s', color: '#D94E00', rotate: '12deg' },
  { left: '9%', delay: '0.18s', duration: '3.2s', color: '#0B3B75', rotate: '-18deg' },
  { left: '15%', delay: '0.08s', duration: '2.6s', color: '#157A4B', rotate: '24deg' },
  { left: '21%', delay: '0.32s', duration: '3.4s', color: '#F59E0B', rotate: '-10deg' },
  { left: '27%', delay: '0.12s', duration: '2.9s', color: '#D94E00', rotate: '35deg' },
  { left: '34%', delay: '0.26s', duration: '3.1s', color: '#157A4B', rotate: '-28deg' },
  { left: '41%', delay: '0.04s', duration: '2.7s', color: '#0B3B75', rotate: '15deg' },
  { left: '48%', delay: '0.38s', duration: '3.3s', color: '#D94E00', rotate: '-22deg' },
  { left: '54%', delay: '0.14s', duration: '2.8s', color: '#157A4B', rotate: '30deg' },
  { left: '61%', delay: '0.22s', duration: '3.5s', color: '#F59E0B', rotate: '-14deg' },
  { left: '68%', delay: '0.06s', duration: '2.9s', color: '#0B3B75', rotate: '20deg' },
  { left: '74%', delay: '0.3s', duration: '3.1s', color: '#D94E00', rotate: '-32deg' },
  { left: '81%', delay: '0.16s', duration: '2.7s', color: '#157A4B', rotate: '18deg' },
  { left: '88%', delay: '0.28s', duration: '3.2s', color: '#0B3B75', rotate: '-20deg' },
  { left: '94%', delay: '0.1s', duration: '2.8s', color: '#D94E00', rotate: '26deg' },
];

export function RegistrationConfirmation({ record, onReset }: RegistrationConfirmationProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    setShowConfetti(true);
    const timer = window.setTimeout(() => setShowConfetti(false), 3900);
    return () => window.clearTimeout(timer);
  }, [record.registrationId]);

  const handleDownload = () => {
    downloadRaceBibPng({
      registrationId: record.registrationId,
      participantName: record.participantName,
      category: record.category,
      school: record.school,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="register"
      aria-live="polite"
      className="relative overflow-hidden bg-dps-ivory py-16 sm:py-24 border-b border-dps-border"
    >
      {/* Lightweight CSS confetti (skipped for reduced motion) */}
      {showConfetti ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-10"
        >
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="confetti-piece rounded-[1px]"
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
                backgroundColor: piece.color,
                transform: `rotate(${piece.rotate})`,
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="relative z-20 max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-dps-light-green border border-dps-green/35 rounded-xs text-dps-green font-support text-[11px] font-extrabold uppercase tracking-[0.2em]">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              verified
            </span>
            <span>OFFICIAL BIB CONFIRMED</span>
          </div>

          <h2 className="mt-4 font-athletic text-5xl sm:text-6xl lg:text-7xl text-dps-navy leading-[0.92]">
            YOU&apos;RE IN. <span className="text-dps-orange">LET&apos;S RUN!</span>
          </h2>

          <p className="mt-3 text-sm sm:text-base text-dps-muted leading-relaxed">
            Your registration is confirmed. Save your official DELFORD Marathon Race Bib below.
          </p>

          {record.duplicate ? (
            <div
              role="status"
              className="mt-5 inline-flex items-start gap-2.5 text-left bg-dps-light-blue border border-dps-blue/30 rounded-sm px-4 py-3 text-xs sm:text-sm text-dps-blue"
            >
              <span
                className="material-symbols-outlined text-[20px] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                info
              </span>
              <span>
                A matching registration was already saved. No duplicate row was added—your
                original Registration ID is shown below.
              </span>
            </div>
          ) : null}
        </div>

        {/* Confirmed Race Bib */}
        <div className="mt-10 max-w-xl mx-auto">
          <RaceBibCard
            confirmed
            id="confirmed-bib-print"
            bibId={record.registrationId}
            participantName={record.participantName}
            category={record.category}
            school={record.school}
          />
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="btn-shine inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 bg-dps-orange hover:bg-dps-orange-dark text-white font-support font-extrabold text-xs uppercase tracking-[0.14em] rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-orange"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            <span>Download Race Bib</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 bg-dps-blue hover:bg-dps-blue-dark text-white font-support font-extrabold text-xs uppercase tracking-[0.14em] rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span>Print Race Bib</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 bg-white border border-dps-border hover:border-dps-navy text-dps-navy font-support font-extrabold text-xs uppercase tracking-[0.14em] rounded-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-navy"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              person_add
            </span>
            <span>Register Another Participant</span>
          </button>
        </div>

        {/* Helpful reminder */}
        <div className="mt-8 max-w-xl mx-auto bg-white border border-dps-border rounded-sm p-5 text-xs sm:text-sm text-dps-muted leading-relaxed">
          <p className="font-heading font-extrabold text-dps-navy mb-1">
            Keep Your Bib ID Safe
          </p>
          <p>
            Please quote Registration ID{' '}
            <strong className="text-dps-blue tabular-nums">{record.registrationId}</strong> for
            any race-day queries. Official reporting time, venue, and bib collection updates
            will be announced by {MARATHON_CONFIG.school.name}. For help, call{' '}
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
      </div>
    </section>
  );
}
