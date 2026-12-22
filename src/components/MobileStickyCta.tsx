import { useEffect, useState } from 'react';

interface MobileStickyCtaProps {
  hidden?: boolean;
}

export function MobileStickyCta({ hidden = false }: MobileStickyCtaProps) {
  const [registerVisible, setRegisterVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById('register');
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setRegisterVisible(entry.isIntersecting);
      },
      { threshold: 0.08 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hidden]);

  if (hidden || registerVisible) return null;

  const scrollToRegister = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-dps-navy/95 border-t border-white/15 px-4 pt-3 mobile-sticky-safe shadow-2xl">
      <button
        type="button"
        onClick={scrollToRegister}
        className="btn-shine w-full min-h-[48px] bg-dps-orange hover:bg-dps-orange-dark text-white font-support font-extrabold text-xs uppercase tracking-[0.16em] rounded-sm inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>Register Now</span>
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          arrow_forward
        </span>
      </button>
    </div>
  );
}
