import { useEffect, useRef } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { services } from '../data/services';
import { getWhatsAppUrl, siteConfig } from '../data/siteConfig';
import SocialConnectBar from './SocialConnectBar';

const quickLinks = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#projects', label: 'Projects' },
  { href: '#why-choose-us', label: 'Why Choose Us' },
  { href: '#contact', label: 'Get a Free Quote' },
];

const teamGsrMailto = `mailto:gauravsr1901@gmail.com?subject=${encodeURIComponent(
  'Website Design & Development Enquiry — TeamGSR'
)}&body=${encodeURIComponent(
  'Hello TeamGSR,\n\nI visited the Pradeep Verma Interiors website and would like to connect regarding website design and development.\n\nName:\nPhone / WhatsApp:\nProject Details:\n'
)}`;

export default function Footer({
  onSelectService,
  onOpenOwnerPortal,
  siteSettings = siteConfig,
}) {
  const clickCountRef = useRef(0);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(resetTimerRef.current);
  }, []);

  const handleStudioIconTap = () => {
    clickCountRef.current += 1;
    window.clearTimeout(resetTimerRef.current);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      onOpenOwnerPortal?.();
      return;
    }

    resetTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0;
    }, 2500);
  };

  const activeSettings = { ...siteConfig, ...siteSettings };
  const activePhone = activeSettings.phone;
  const activeEmail = activeSettings.email;
  const activeMapsUrl = activeSettings.googleMapsUrl || siteConfig.googleMapsUrl;
  const whatsappUrl = getWhatsAppUrl(
    'Hello Pradeep Verma Interiors, I would like to discuss a false ceiling or interior project.',
    activeSettings.whatsappNumber
  );

  return (
    <footer className="overflow-x-clip border-t border-white/10 bg-charcoal text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-5 sm:py-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary & Connect Icons */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                onClick={handleStudioIconTap}
                className="grid h-10 w-10 select-none place-items-center rounded-lg border border-brass-light/40 bg-espresso font-display text-base font-semibold text-brass-light"
              >
                PV
              </span>
              <div>
                <p className="font-display text-xl font-semibold text-ivory">
                  {siteConfig.brandName}
                </p>
                <p className="text-[11px] tracking-[0.16em] text-brass-light uppercase">
                  {siteConfig.roleTitle}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-[38ch] text-sm leading-relaxed text-ivory/70">
              POP &amp; gypsum false ceilings, wooden &amp; PVC systems, grid ceilings, fluted wall panelling, and interior execution across Dehradun and Uttarakhand.
            </p>

            <div className="mt-6">
              <p className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-ivory/60 uppercase">
                Connect
              </p>
              <SocialConnectBar settings={activeSettings} compact />
            </div>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="lg:col-span-2">
            <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-brass-light uppercase">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="transition-colors hover:text-ivory"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-brass-light uppercase">
              Services
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <a
                    href="#contact"
                    onClick={() => onSelectService?.(service.title)}
                    className="transition-colors hover:text-ivory"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Location & Verified Contact */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold tracking-[0.16em] text-brass-light uppercase">
              Location &amp; Enquiries
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-ivory/75">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-brass-light"
                  aria-hidden="true"
                />
                <span>
                  {siteConfig.officeName} · {siteConfig.baseLocation}
                  <span className="mt-1 block text-xs text-ivory/55">
                    {siteConfig.serviceAreasSummary}
                  </span>
                  <a
                    href={activeMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brass-light transition-colors hover:underline"
                  >
                    <span>View on Google Maps</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </span>
              </li>

              {activePhone && (
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 shrink-0 text-brass-light"
                    aria-hidden="true"
                  />
                  <a
                    href={`tel:${activePhone.replace(/\s+/g, '')}`}
                    className="hover:text-ivory"
                  >
                    {activePhone}
                  </a>
                </li>
              )}

              {activeEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 shrink-0 text-brass-light"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${activeEmail}`}
                    className="break-all hover:text-ivory"
                  >
                    {activeEmail}
                  </a>
                </li>
              )}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {activePhone && (
                <a
                  href={`tel:${activePhone.replace(/\s+/g, '')}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:bg-stone"
                >
                  <Phone className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              )}

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-brass-light/50 px-4 py-2 text-xs font-semibold text-brass-light transition-colors hover:bg-brass-light/10"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>False Ceiling &amp; Interior Contracting · Dehradun, Uttarakhand</span>
            <span aria-hidden="true" className="text-ivory/30">|</span>
            <span>
              Designed &amp; Developed by{' '}
              <a
                href={teamGsrMailto}
                className="font-semibold text-brass-light underline-offset-4 transition-colors hover:text-ivory hover:underline"
              >
                TeamGSR
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
