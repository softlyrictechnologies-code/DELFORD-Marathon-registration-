import { MARATHON_CONFIG } from '../config/marathonConfig';

export function SiteFooter() {
  return (
    <footer className="bg-dps-ivory border-t border-dps-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-1">
          <p className="font-heading font-bold text-sm text-dps-blue tracking-tight">
            {MARATHON_CONFIG.school.name}
          </p>
          <p className="text-sm text-dps-muted">
            {MARATHON_CONFIG.school.motto} <span aria-hidden="true">·</span>{' '}
            {MARATHON_CONFIG.school.pillars}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-dps-muted">
          <a
            href={MARATHON_CONFIG.contact.phoneHref}
            className="hover:text-dps-blue hover:underline underline-offset-4 tabular-nums"
          >
            {MARATHON_CONFIG.contact.phoneDisplay}
          </a>
          <a
            href={MARATHON_CONFIG.contact.emailHref}
            className="hover:text-dps-blue hover:underline underline-offset-4"
          >
            {MARATHON_CONFIG.contact.email}
          </a>
          <a
            href={MARATHON_CONFIG.contact.websiteHref}
            className="hover:text-dps-blue hover:underline underline-offset-4"
            rel="noopener noreferrer"
          >
            {MARATHON_CONFIG.contact.websiteDisplay}
          </a>
        </div>
      </div>
    </footer>
  );
}
