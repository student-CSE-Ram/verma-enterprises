import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

const navLinks = [
  { href: '#home', label: 'Home', id: 'home' },
  { href: '#about', label: 'About', id: 'about' },
  { href: '#services', label: 'Services', id: 'services' },
  { href: '#projects', label: 'Projects', id: 'projects' },
  { href: '#contact', label: 'Contact', id: 'contact' },
];

export default function Navbar({ onRequestQuote }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = navLinks.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener('close', handleClose);

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      };
      dialog.addEventListener('click', handleClick);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('click', handleClick);
      };
    }

    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (dialog?.open) dialog.close();
    setDrawerOpen(false);
  };

  const handleNavClick = () => {
    closeDrawer();
  };

  const handleQuoteClick = () => {
    closeDrawer();
    onRequestQuote?.();
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled
          ? 'border-b border-sand bg-ivory/95 shadow-[0_8px_30px_rgba(28,27,25,0.06)] backdrop-blur-md'
          : 'border-b border-sand/70 bg-ivory/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-5 lg:px-8">
        <a
          href="#home"
          className="group flex min-w-0 items-center gap-2.5 rounded-lg py-1 sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-brass/35 bg-charcoal font-display text-base font-semibold tracking-wider text-brass-light transition-colors group-hover:border-brass"
          >
            PV
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-base font-semibold leading-tight tracking-tight text-charcoal sm:text-xl">
              {siteConfig.brandName}
            </span>
            <span className="block truncate text-[10px] font-medium tracking-[0.12em] text-slate-warm uppercase sm:text-[11px] sm:tracking-[0.16em]">
              False Ceiling &amp; Interiors
            </span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative inline-flex min-h-10 items-center px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-charcoal'
                        : 'text-slate-warm hover:text-charcoal'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-brass"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            onClick={() => onRequestQuote?.()}
            className="hidden min-h-10 items-center gap-1.5 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory transition-all hover:bg-espresso sm:inline-flex"
          >
            <span>Get a Free Quote</span>
            <ArrowUpRight className="h-4 w-4 text-brass-light" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-sand bg-white text-charcoal transition-colors hover:border-brass/60 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer using native modal <dialog> */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        closedby="any"
        aria-label="Mobile navigation"
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-xs border-l border-sand bg-ivory p-0 text-charcoal shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-sand pb-4">
              <div>
                <p className="font-display text-lg font-semibold text-charcoal">
                  {siteConfig.brandName}
                </p>
                <p className="text-xs tracking-[0.14em] text-slate-warm uppercase">
                  {siteConfig.baseLocation}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-sand bg-white text-charcoal transition-colors hover:border-brass"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6">
              <ul className="space-y-1.5">
                {navLinks.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={handleNavClick}
                        aria-current={isActive ? 'location' : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium transition-colors ${
                          isActive
                            ? 'border-l-4 border-brass bg-stone text-charcoal'
                            : 'text-slate-warm hover:bg-stone/70 hover:text-charcoal'
                        }`}
                      >
                        <span>{link.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="border-t border-sand pt-5">
            <a
              href="#contact"
              onClick={handleQuoteClick}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-espresso"
            >
              <span>Get a Free Quote</span>
              <ArrowUpRight className="h-4 w-4 text-brass-light" aria-hidden="true" />
            </a>
            <p className="mt-3 text-center text-xs text-slate-warm">
              Serving {siteConfig.serviceAreasSummary}
            </p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
