import { MARATHON_CONFIG } from '../config/marathonConfig';

export function MarathonTicker() {
  const items = Array.from({ length: 8 }, (_, i) => i);

  return (
    <div
      aria-label="DELFORD Marathon banner ticker"
      className="relative bg-dps-green text-white border-y border-dps-green-dark overflow-hidden"
    >
      <div className="flex items-center">
        <div className="flex-1 overflow-hidden py-3.5 sm:py-4">
          <div className="marquee-track">
            {items.map((idx) => (
              <span
                key={idx}
                className="font-athletic text-2xl sm:text-3xl tracking-[0.06em] whitespace-nowrap pr-8"
              >
                {MARATHON_CONFIG.tickerText}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
