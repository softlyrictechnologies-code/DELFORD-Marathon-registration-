import { getActiveCategories, MARATHON_CONFIG } from '../config/marathonConfig';
import { RegistrationForm } from '../components/RegistrationForm';

export function MarathonPage() {
  const categories = MARATHON_CONFIG.categories;
  const activeCategories = getActiveCategories();
  const isClosed =
    MARATHON_CONFIG.registrationMode === 'closed' || activeCategories.length === 0;

  return (
    <main className="bg-white">
      {/* 1. Hero Section */}
      <section className="bg-dps-blue text-white border-b border-dps-blue-dark">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-dps-orange">
            {MARATHON_CONFIG.hero.eyebrow}
          </p>

          <h1 className="mt-3 font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] max-w-3xl">
            {MARATHON_CONFIG.hero.title}
          </h1>

          <p className="mt-4 font-heading font-semibold text-xl sm:text-2xl text-white/95 max-w-2xl">
            {MARATHON_CONFIG.hero.tagline}
          </p>

          <p className="mt-3 text-base text-white/85 max-w-2xl leading-relaxed">
            {MARATHON_CONFIG.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#register"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 text-sm font-semibold text-dps-blue bg-white hover:bg-dps-ivory rounded-md whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Register Now
            </a>
            <a
              href="#details"
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-transparent border border-white/50 hover:bg-white/10 rounded-md whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Event Details
            </a>
          </div>

          <p className="mt-10 pt-6 border-t border-white/20 text-xs sm:text-sm text-white/80">
            {MARATHON_CONFIG.school.motto} <span aria-hidden="true">·</span>{' '}
            {MARATHON_CONFIG.school.pillars}
          </p>
        </div>
      </section>

      {/* 2. About Section */}
      <section id="about" className="bg-white border-b border-dps-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-dps-blue tracking-tight">
              About the Marathon
            </h2>
            <p className="mt-3 text-base text-dps-muted leading-relaxed">
              The Delford Marathon brings students, parents, educators, and well-wishers
              together around physical wellbeing, community spirit, and shared encouragement.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {MARATHON_CONFIG.aboutPillars.map((pillar, index) => (
              <div key={pillar.title} className="pt-5 border-t border-dps-border">
                <p className="text-xs font-semibold text-dps-green tabular-nums">
                  0{index + 1}
                </p>
                <h3 className="mt-2 font-heading font-bold text-lg text-dps-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-dps-muted leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Event Details Section */}
      <section id="details" className="bg-dps-ivory border-b border-dps-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-dps-blue tracking-tight">
              Event Details
            </h2>
            <p className="mt-2 text-sm text-dps-muted leading-relaxed">
              Official timings, venue, and distance announcements will be published here once
              confirmed by the school. Unconfirmed items are marked &ldquo;To be
              announced&rdquo;.
            </p>
          </div>

          <dl className="mt-8 bg-white border border-dps-border rounded-lg divide-y divide-dps-border">
            {MARATHON_CONFIG.eventDetails.map((item) => (
              <div
                key={item.label}
                className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-6 items-baseline"
              >
                <dt className="text-sm font-semibold text-dps-charcoal">{item.label}</dt>
                <dd
                  className={`sm:col-span-2 text-sm tabular-nums ${
                    item.value === 'To be announced'
                      ? 'text-dps-muted'
                      : 'text-dps-charcoal font-medium'
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. Categories and Distances */}
      <section id="categories" className="bg-white border-b border-dps-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-dps-blue tracking-tight">
                Categories and Distances
              </h2>
              <p className="mt-2 text-sm text-dps-muted leading-relaxed">
                {isClosed
                  ? 'Registration remains closed until official categories are finalized.'
                  : 'Select your eligible category below when registering.'}
              </p>
            </div>
          </div>

          <div className="mt-8 overflow-x-auto border border-dps-border rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-dps-ivory border-b border-dps-border">
                <tr>
                  <th className="py-3.5 px-5 font-semibold text-dps-charcoal whitespace-nowrap">
                    Category
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-dps-charcoal whitespace-nowrap">
                    Distance
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-dps-charcoal">
                    Eligibility
                  </th>
                  <th className="py-3.5 px-5 font-semibold text-dps-charcoal whitespace-nowrap">
                    Reporting / Start
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dps-border bg-white">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-4 px-5 font-semibold text-dps-blue whitespace-nowrap">
                      {cat.name}
                    </td>
                    <td className="py-4 px-5 text-dps-muted tabular-nums whitespace-nowrap">
                      {cat.distance}
                    </td>
                    <td className="py-4 px-5 text-dps-muted">
                      {cat.eligibility}
                    </td>
                    <td className="py-4 px-5 text-dps-muted tabular-nums whitespace-nowrap">
                      {cat.reportingTime} / {cat.startTime}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Registration Form */}
      <section id="register" className="bg-dps-ivory border-b border-dps-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="mb-8">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-dps-blue tracking-tight">
              Marathon Registration
            </h2>
            <p className="mt-2 text-sm text-dps-muted leading-relaxed max-w-2xl">
              Complete the form below to submit your entry directly to the private Delford
              Public School Marathon registration record.
            </p>
          </div>

          <RegistrationForm />
        </div>
      </section>

      {/* 6. Contact Section */}
      <section id="contact" className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-dps-blue tracking-tight">
            Contact the School Office
          </h2>
          <p className="mt-2 text-sm text-dps-muted max-w-xl leading-relaxed">
            For event queries, corrections, or requests to remove registration information,
            please reach out using the official contact details below.
          </p>

          <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-dps-border pt-6 text-sm">
            <div>
              <dt className="text-dps-muted">Phone</dt>
              <dd className="mt-1">
                <a
                  href={MARATHON_CONFIG.contact.phoneHref}
                  className="font-semibold text-dps-blue hover:underline underline-offset-4 tabular-nums"
                >
                  {MARATHON_CONFIG.contact.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-dps-muted">Email</dt>
              <dd className="mt-1">
                <a
                  href={MARATHON_CONFIG.contact.emailHref}
                  className="font-semibold text-dps-blue hover:underline underline-offset-4"
                >
                  {MARATHON_CONFIG.contact.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-dps-muted">Website</dt>
              <dd className="mt-1">
                <a
                  href={MARATHON_CONFIG.contact.websiteHref}
                  className="font-semibold text-dps-blue hover:underline underline-offset-4"
                  rel="noopener noreferrer"
                >
                  {MARATHON_CONFIG.contact.websiteDisplay}
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}
