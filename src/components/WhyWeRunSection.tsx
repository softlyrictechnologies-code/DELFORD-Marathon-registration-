import { useEffect, useRef } from 'react';
import { MARATHON_CONFIG } from '../config/marathonConfig';

const ACCENT_TOP: Record<'blue' | 'green' | 'orange', string> = {
  blue: 'border-t-dps-blue',
  green: 'border-t-dps-green',
  orange: 'border-t-dps-orange',
};

const ACCENT_TEXT: Record<'blue' | 'green' | 'orange', string> = {
  blue: 'text-dps-blue',
  green: 'text-dps-green',
  orange: 'text-dps-orange',
};

export function WhyWeRunSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const targets = root.querySelectorAll('.reveal-item');
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="why-we-run"
      ref={sectionRef}
      className="bg-white py-16 sm:py-24 border-b border-dps-border"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Intro split with authentic marathon community photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 reveal-item">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-support text-xs font-extrabold uppercase tracking-[0.2em] text-dps-green">
                  WHY WE RUN
                </p>
                <h2 className="mt-2 font-athletic text-5xl sm:text-6xl text-dps-navy leading-[0.95]">
                  Built for Every Stride
                </h2>
              </div>
              <span
                aria-hidden="true"
                className="outline-number text-6xl sm:text-7xl text-dps-blue/25 shrink-0"
              >
                02
              </span>
            </div>

            <p className="mt-5 text-base sm:text-lg text-dps-muted leading-relaxed max-w-xl">
              Four core values power every kilometre—turning race morning into lifelong
              momentum for students and families alike.
            </p>
          </div>

          <div className="lg:col-span-6 reveal-item" style={{ transitionDelay: '90ms' }}>
            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-dps-ivory border border-dps-border">
              <img
                src={MARATHON_CONFIG.media.aboutPhoto}
                alt={MARATHON_CONFIG.media.aboutPhotoAlt}
                className="w-full h-full object-cover object-center"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* 4 Core Values Cards */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MARATHON_CONFIG.values.map((card, index) => (
            <article
              key={card.number}
              style={{ transitionDelay: `${index * 75}ms` }}
              className={`reveal-item bg-dps-ivory border border-dps-border border-t-4 ${ACCENT_TOP[card.accent]} rounded-sm p-6 sm:p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`material-symbols-outlined text-[34px] ${ACCENT_TEXT[card.accent]}`}
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`outline-number text-5xl ${ACCENT_TEXT[card.accent]} opacity-40`}
                  >
                    {card.number}
                  </span>
                </div>

                <h3 className="mt-6 font-heading font-extrabold text-xl text-dps-navy">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm text-dps-muted leading-relaxed">
                  {card.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
