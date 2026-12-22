import { MARATHON_CONFIG, MarathonCategory } from '../config/marathonConfig';

interface RaceCategoriesSectionProps {
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
}

const ACCENT_BAR: Record<MarathonCategory['accentColor'], string> = {
  blue: 'bg-dps-blue',
  green: 'bg-dps-green',
  orange: 'bg-dps-orange',
};

const ACCENT_TEXT: Record<MarathonCategory['accentColor'], string> = {
  blue: 'text-dps-blue',
  green: 'text-dps-green',
  orange: 'text-dps-orange',
};

export function RaceCategoriesSection({
  selectedCategoryId,
  onSelectCategory,
}: RaceCategoriesSectionProps) {
  return (
    <section id="categories" className="bg-white py-16 sm:py-24 border-b border-dps-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-support text-xs font-extrabold uppercase tracking-[0.2em] text-dps-blue">
              RACE CATEGORIES
            </p>
            <h2 className="mt-2 font-athletic text-5xl sm:text-6xl text-dps-navy leading-[0.95]">
              Choose Your Race Ticket
            </h2>
            <p className="mt-3 text-sm sm:text-base text-dps-muted max-w-xl leading-relaxed">
              Select your race category and claim your entry to the DELFORD Marathon.
            </p>
          </div>

          <span
            aria-hidden="true"
            className="outline-number text-6xl sm:text-7xl text-dps-orange/35 shrink-0"
          >
            04
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {MARATHON_CONFIG.categories.map((cat) => {
            const isSelected = cat.enabled && selectedCategoryId === cat.id;
            const isDisabled = !cat.enabled || !MARATHON_CONFIG.registrationOpen;

            return (
              <article
                key={cat.id}
                data-disabled={isDisabled ? 'true' : 'false'}
                className={`ticket-card relative bg-dps-ivory rounded-sm border-2 flex flex-col overflow-hidden ${
                  isSelected
                    ? 'border-dps-green bg-white shadow-md'
                    : isDisabled
                      ? 'border-dps-border opacity-75'
                      : 'border-dps-border hover:border-dps-blue'
                }`}
              >
                {/* Top race lane strip */}
                <div
                  className={`${ACCENT_BAR[cat.accentColor]} text-white px-5 py-3 flex items-center justify-between`}
                >
                  <span className="font-support text-xs font-extrabold uppercase tracking-[0.2em]">
                    {cat.lane}
                  </span>
                  <span className="font-support text-[11px] font-bold uppercase tracking-wider text-white/85">
                    {isDisabled ? 'Pending' : 'Open'}
                  </span>
                </div>

                {/* Animated STAMPED indicator when selected */}
                {isSelected ? (
                  <div
                    aria-live="polite"
                    className="stamp-badge absolute top-14 right-4 z-10 border-2 border-dps-green bg-dps-light-green text-dps-green px-3 py-1 rounded-sm font-athletic text-xl tracking-[0.1em] pointer-events-none"
                  >
                    STAMPED
                  </div>
                ) : null}

                {/* Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-athletic text-4xl text-dps-navy leading-none">
                    {cat.name}
                  </h3>

                  <p className={`mt-2 font-support text-xs font-extrabold uppercase tracking-wider ${ACCENT_TEXT[cat.accentColor]}`}>
                    Distance: {cat.distance}
                  </p>

                  <p className="mt-4 text-sm text-dps-muted leading-relaxed">
                    {cat.description}
                  </p>

                  <dl className="mt-6 pt-5 border-t border-dashed border-dps-border space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-dps-muted">Eligibility</dt>
                      <dd className="font-semibold text-dps-navy text-right tabular-nums">
                        {cat.eligibility}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-dps-muted">Registration Fee</dt>
                      <dd className="font-semibold text-dps-navy text-right tabular-nums">
                        {cat.fee}
                      </dd>
                    </div>
                  </dl>

                  {/* Ticket perforation divider */}
                  <div className="relative my-6 -mx-6 flex items-center" aria-hidden="true">
                    <div className="h-5 w-2.5 rounded-r-full bg-white border-y border-r border-dps-border shrink-0" />
                    <div className="flex-1 border-t-2 border-dashed border-dps-border mx-1" />
                    <div className="h-5 w-2.5 rounded-l-full bg-white border-y border-l border-dps-border shrink-0" />
                  </div>

                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`mt-auto w-full min-h-[46px] px-4 py-2.5 rounded-sm font-support text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                      isDisabled
                        ? 'bg-dps-border/60 text-dps-muted cursor-not-allowed'
                        : isSelected
                          ? 'bg-dps-green hover:bg-dps-green-dark text-white cursor-pointer'
                          : 'bg-dps-navy hover:bg-dps-blue text-white cursor-pointer'
                    } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dps-blue`}
                  >
                    {isDisabled ? (
                      <span>To be announced</span>
                    ) : isSelected ? (
                      <>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          check_circle
                        </span>
                        <span>Selected — Continue</span>
                      </>
                    ) : (
                      <>
                        <span>Select Ticket</span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
