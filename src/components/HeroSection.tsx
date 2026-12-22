import { MARATHON_CONFIG } from '../config/marathonConfig';

export function HeroSection() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="top"
      className="relative bg-dps-navy text-white min-h-[min(100svh,880px)] flex flex-col overflow-hidden slant-bottom"
    >
      {/* Background documentary sports photograph with measured dark scrim */}
      <img
        src={MARATHON_CONFIG.media.heroPhoto}
        alt={MARATHON_CONFIG.media.heroPhotoAlt}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        referrerPolicy="no-referrer"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0A1628]/95 via-[#0A1628]/82 to-[#0B3B75]/60"
      />
      <div aria-hidden="true" className="absolute inset-0 track-lanes pointer-events-none" />

      {/* Dynamic speed lines */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="speed-line absolute top-[22%] left-0 h-[2px] w-72 bg-dps-orange/60"
          style={{ animationDelay: '0s' }}
        />
        <div
          className="speed-line absolute top-[48%] left-0 h-[1px] w-96 bg-white/35"
          style={{ animationDelay: '0.9s', animationDuration: '3.4s' }}
        />
        <div
          className="speed-line absolute top-[72%] left-0 h-[2px] w-64 bg-dps-green/70"
          style={{ animationDelay: '1.7s', animationDuration: '3.1s' }}
        />
      </div>

      {/* Header bar */}
      <header className="relative z-10 w-full border-b border-white/15">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-4 flex items-center justify-between gap-6">
          <a
            href="#top"
            className="flex items-center gap-3.5 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {MARATHON_CONFIG.school.officialLogoSrc ? (
              <img
                src={MARATHON_CONFIG.school.officialLogoSrc}
                alt={MARATHON_CONFIG.school.officialLogoAlt}
                className="h-11 w-auto object-contain shrink-0 bg-white rounded-sm p-1"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-11 w-11 rounded-sm bg-dps-blue border border-white/35 flex items-center justify-center shrink-0"
              >
                <span className="font-athletic text-2xl leading-none text-white">D</span>
              </div>
            )}
            <div className="min-w-0">
              <p className="font-heading font-extrabold text-sm sm:text-base tracking-tight text-white truncate">
                {MARATHON_CONFIG.school.upperName}
              </p>
              <p className="text-[11px] sm:text-xs text-white/75 truncate">
                {MARATHON_CONFIG.school.tagline}
              </p>
            </div>
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-7 font-support text-xs font-bold uppercase tracking-wider text-white/80"
          >
            <a href="#why-we-run" className="hover:text-white whitespace-nowrap shrink-0">
              Why We Run
            </a>
            <a href="#event-details" className="hover:text-white whitespace-nowrap shrink-0">
              Event Details
            </a>
            <a href="#categories" className="hover:text-white whitespace-nowrap shrink-0">
              Categories
            </a>
            <a href="#register" className="hover:text-white whitespace-nowrap shrink-0">
              Register
            </a>
          </nav>

          <span
            aria-hidden="true"
            className="hidden sm:inline-block outline-number text-5xl lg:text-6xl text-white/35 shrink-0"
          >
            01
          </span>
        </div>
      </header>

      {/* Main hero content */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <div
              className="hero-rise inline-flex items-center gap-2 bg-dps-green px-3.5 py-1.5 rounded-sm mb-6"
              style={{ animationDelay: '0.05s' }}
            >
              <span
                className="material-symbols-outlined text-[18px] text-white runner-glide"
                aria-hidden="true"
              >
                directions_run
              </span>
              <span className="font-support text-[11px] sm:text-xs font-extrabold tracking-[0.18em] uppercase text-white">
                {MARATHON_CONFIG.hero.label}
              </span>
            </div>

            <h1
              className="hero-rise font-athletic text-white leading-[0.88] tracking-[-0.01em] text-[clamp(4.2rem,12.5vw,9.2rem)]"
              style={{ animationDelay: '0.14s' }}
            >
              <span className="block">{MARATHON_CONFIG.hero.titleLine1}</span>
              <span className="block text-dps-orange">
                {MARATHON_CONFIG.hero.titleLine2}
              </span>
            </h1>

            <p
              className="hero-rise mt-6 font-heading font-extrabold text-xl sm:text-2xl lg:text-3xl text-white max-w-2xl"
              style={{ animationDelay: '0.24s' }}
            >
              {MARATHON_CONFIG.hero.headline}
            </p>

            <p
              className="hero-rise mt-3 text-base sm:text-lg text-white/80 max-w-xl leading-relaxed"
              style={{ animationDelay: '0.32s' }}
            >
              {MARATHON_CONFIG.hero.description}
            </p>

            <div
              className="hero-rise mt-9 flex flex-wrap items-center gap-4"
              style={{ animationDelay: '0.4s' }}
            >
              <button
                type="button"
                onClick={() => scrollTo('register')}
                className="btn-shine inline-flex items-center gap-2.5 min-h-[52px] px-7 py-3 bg-dps-orange hover:bg-dps-orange-dark text-white font-support font-extrabold text-sm uppercase tracking-wider rounded-sm cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Register Now</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo('event-details')}
                className="inline-flex items-center gap-2 min-h-[52px] px-7 py-3 bg-transparent border-2 border-white/65 hover:border-white hover:bg-white/10 text-white font-support font-extrabold text-sm uppercase tracking-wider rounded-sm cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Event Details</span>
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  south
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom meta strip */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pb-12 sm:pb-16 flex flex-wrap items-center gap-x-6 gap-y-2 font-support text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
        <span>{MARATHON_CONFIG.school.pillars}</span>
        <span aria-hidden="true" className="text-dps-orange">
          •
        </span>
        <span>Official School Registration</span>
      </div>
    </section>
  );
}
