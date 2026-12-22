import { MARATHON_CONFIG } from '../config/marathonConfig';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-dps-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="flex items-center gap-3 text-dps-blue font-heading font-extrabold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
        >
          {MARATHON_CONFIG.school.officialLogoSrc ? (
            <img
              src={MARATHON_CONFIG.school.officialLogoSrc}
              alt={MARATHON_CONFIG.school.officialLogoAlt}
              className="h-9 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          ) : null}
          <span>{MARATHON_CONFIG.school.shortName} PUBLIC SCHOOL</span>
        </a>

        <nav
          aria-label="Marathon page sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-dps-muted"
        >
          <a
            href="#about"
            className="hover:text-dps-blue hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            About
          </a>
          <a
            href="#details"
            className="hover:text-dps-blue hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Details
          </a>
          <a
            href="#categories"
            className="hover:text-dps-blue hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Categories
          </a>
          <a
            href="#contact"
            className="hover:text-dps-blue hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        <div className="shrink-0">
          <a
            href="#register"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-dps-blue hover:bg-dps-blue-dark rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue"
          >
            Register Now
          </a>
        </div>
      </div>
    </header>
  );
}
