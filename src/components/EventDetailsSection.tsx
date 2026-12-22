import { useEffect, useRef, useState } from 'react';
import { MARATHON_CONFIG } from '../config/marathonConfig';

export function EventDetailsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progressActive, setProgressActive] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setProgressActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setProgressActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="event-details"
      ref={sectionRef}
      className="bg-dps-ivory py-16 sm:py-24 border-b border-dps-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-support text-xs font-extrabold uppercase tracking-[0.2em] text-dps-orange">
              COURSE BRIEFING
            </p>
            <h2 className="mt-2 font-athletic text-5xl sm:text-6xl text-dps-navy leading-[0.95]">
              Race Day Event Details
            </h2>
            <p className="mt-3 text-sm sm:text-base text-dps-muted max-w-xl leading-relaxed">
              Official timings, venue, and registration deadline are updated here as soon as
              confirmed by DELFORD Public School.
            </p>
          </div>

          <span
            aria-hidden="true"
            className="outline-number text-6xl sm:text-7xl text-dps-green/30 shrink-0"
          >
            03
          </span>
        </div>

        {/* Track-inspired Timeline */}
        <div className="relative mt-12">
          {/* Desktop horizontal track line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[22px] left-6 right-6 h-[3px] bg-dps-border"
          >
            <div
              className="h-full bg-dps-green transition-all duration-700 ease-out"
              style={{ width: progressActive ? '100%' : '0%' }}
            />
          </div>

          {/* Mobile vertical track line */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute top-4 bottom-4 left-[21px] w-[3px] bg-dps-border"
          >
            <div
              className="w-full bg-dps-green transition-all duration-700 ease-out"
              style={{ height: progressActive ? '100%' : '0%' }}
            />
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-5 gap-5 lg:gap-4">
            {MARATHON_CONFIG.eventDetails.map((item) => (
              <li
                key={item.id}
                className="relative flex lg:flex-col items-start gap-4 lg:gap-5"
              >
                <div className="relative z-10 h-11 w-11 rounded-full bg-dps-navy text-white border-4 border-dps-ivory flex items-center justify-center shrink-0">
                  <span className="font-athletic text-lg leading-none tabular-nums">
                    {item.checkpoint}
                  </span>
                </div>

                <div className="flex-1 w-full bg-white border border-dps-border rounded-sm p-5 min-h-[116px] flex flex-col justify-between">
                  <div className="flex items-center gap-2 text-dps-blue">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span className="font-support text-xs font-bold uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>

                  <p className="mt-3 font-heading font-extrabold text-base text-dps-navy tabular-nums">
                    {item.value}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Route Map provision */}
        {MARATHON_CONFIG.routeMapSrc ? (
          <div className="mt-10 bg-white border border-dps-border rounded-sm p-5">
            <h3 className="font-heading font-bold text-base text-dps-navy mb-3">
              Official Course Route Map
            </h3>
            <img
              src={MARATHON_CONFIG.routeMapSrc}
              alt="Official DELFORD Marathon route map"
              className="w-full h-auto rounded-sm border border-dps-border"
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <div className="mt-10 bg-dps-light-blue border border-dps-blue/20 rounded-sm px-5 py-4 flex items-center gap-3 text-sm text-dps-blue">
            <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
              route
            </span>
            <span>
              <strong className="font-semibold">Course Route Map:</strong> To be announced.
              The official route map will be published here prior to race day.
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
