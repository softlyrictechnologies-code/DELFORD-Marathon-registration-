import { MARATHON_CONFIG } from '../config/marathonConfig';

interface RaceBibCardProps {
  participantName: string;
  category: string;
  bibId?: string;
  confirmed?: boolean;
  school?: string;
  id?: string;
}

export function RaceBibCard({
  participantName,
  category,
  bibId,
  confirmed = false,
  school,
  id,
}: RaceBibCardProps) {
  const displayName = participantName.trim() ? participantName.trim().toUpperCase() : 'YOUR NAME';
  const displayCategory = category.trim() ? category.trim() : 'Select a category';
  const displayBibId = confirmed && bibId ? bibId : 'PENDING';

  return (
    <div
      id={id}
      className="bg-dps-navy p-4 sm:p-5 rounded-sm shadow-lg"
    >
      <div className="bg-white border-t-[8px] border-t-dps-orange rounded-xs overflow-hidden relative">
        {/* Corner pin marks */}
        <span
          aria-hidden="true"
          className="absolute top-3 left-3 h-3 w-3 rounded-full bg-dps-ivory border border-dps-border"
        />
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 h-3 w-3 rounded-full bg-dps-ivory border border-dps-border"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-3 h-3 w-3 rounded-full bg-dps-ivory border border-dps-border"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 h-3 w-3 rounded-full bg-dps-ivory border border-dps-border"
        />

        {/* Header */}
        <div className="px-6 pt-7 pb-5 text-center border-b border-dps-border">
          <div className="inline-flex items-center gap-2">
            {MARATHON_CONFIG.school.officialLogoSrc ? (
              <img
                src={MARATHON_CONFIG.school.officialLogoSrc}
                alt={MARATHON_CONFIG.school.officialLogoAlt}
                className="h-6 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            ) : null}
            <p className="font-athletic text-2xl sm:text-3xl text-dps-blue leading-none tracking-[0.04em]">
              DELFORD MARATHON
            </p>
          </div>
          <p className="mt-1.5 font-support text-[10px] font-bold uppercase tracking-[0.2em] text-dps-muted">
            {MARATHON_CONFIG.school.upperName}
          </p>

          <div className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-xs font-support text-[10px] font-extrabold uppercase tracking-[0.18em] border bg-dps-ivory border-dps-border text-dps-navy">
            {confirmed ? (
              <span className="inline-flex items-center gap-1 text-dps-green">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  verified
                </span>
                CONFIRMED
              </span>
            ) : (
              <span className="text-dps-orange">PREVIEW</span>
            )}
          </div>
        </div>

        {/* Bib Number */}
        <div className="px-6 py-7 text-center">
          <p className="font-support text-[10px] font-bold uppercase tracking-[0.22em] text-dps-muted">
            {confirmed ? 'OFFICIAL BIB ID' : 'REGISTRATION ID'}
          </p>
          <p
            className={`mt-1.5 font-athletic leading-none tabular-nums break-all ${
              confirmed
                ? 'text-4xl sm:text-5xl text-dps-blue'
                : 'text-4xl sm:text-5xl text-dps-navy/35'
            }`}
          >
            {displayBibId}
          </p>

          <div className="mt-6 pt-5 border-t border-dashed border-dps-border">
            <p className="font-support text-[10px] font-bold uppercase tracking-[0.2em] text-dps-muted">
              RUNNER NAME
            </p>
            <p
              className={`mt-1 font-athletic text-3xl sm:text-4xl leading-tight break-words ${
                participantName.trim() ? 'text-dps-navy' : 'text-dps-navy/35'
              }`}
            >
              {displayName}
            </p>
            {school && school.trim() ? (
              <p className="mt-1 text-xs font-medium text-dps-muted truncate">
                {school.trim()}
              </p>
            ) : null}
          </div>

          <div className="mt-5 bg-dps-ivory border border-dps-border border-l-4 border-l-dps-orange px-4 py-2.5 text-center rounded-xs">
            <p className="font-support text-[10px] font-bold uppercase tracking-[0.18em] text-dps-green">
              RACE CATEGORY
            </p>
            <p
              className={`mt-0.5 font-heading font-extrabold text-sm sm:text-base ${
                category.trim() ? 'text-dps-navy' : 'text-dps-muted'
              }`}
            >
              {displayCategory}
            </p>
          </div>
        </div>

        {/* Mini checkered strip */}
        <div className="finish-line-strip opacity-90" aria-hidden="true" />
      </div>
    </div>
  );
}
