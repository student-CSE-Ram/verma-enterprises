import { motion } from 'framer-motion';
import { ArrowRight, Compass, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppUrl, siteConfig } from '../data/siteConfig';

export default function Hero({ onRequestConsultation, siteSettings = siteConfig }) {
  const phone = siteSettings.phone || siteConfig.phone;
  const whatsappUrl = getWhatsAppUrl(
    'Hello Pradeep Verma Interiors, I would like to discuss false ceiling / interior work.',
    siteSettings.whatsappNumber
  );
  return (
    <section
      id="home"
      className="relative overflow-x-clip border-b border-sand bg-ivory"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-5 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Editorial Text Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-6"
        >
          <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-brass/30 bg-brass-soft px-3 py-1.5 text-[11px] font-semibold tracking-[0.1em] text-brass uppercase sm:px-3.5 sm:text-xs sm:tracking-[0.14em]">
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{siteConfig.roleTitle}</span>
          </p>

          <h1 className="mt-5 font-display text-[2.125rem] font-semibold leading-[1.08] tracking-tight text-charcoal sm:mt-6 sm:text-5xl lg:text-[3.75rem]">
            Transforming Spaces Into Timeless Experiences.
          </h1>

          <p className="mt-5 max-w-[54ch] text-lg font-medium leading-relaxed text-charcoal/90 sm:text-xl">
            Expert False Ceiling and Interior Solutions Designed Around Your Lifestyle.
          </p>

          <p className="mt-4 max-w-[58ch] text-[0.9375rem] leading-relaxed text-slate-warm">
            Precision-crafted POP and gypsum false ceilings, wooden &amp; PVC systems, modular grids, fluted wall panels, and residential &amp; commercial interiors executed with clean site discipline across Dehradun and Uttarakhand.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-charcoal px-7 py-3 text-sm font-semibold text-ivory shadow-sm transition-all hover:-translate-y-0.5 hover:bg-espresso"
            >
              <span>Explore Our Work</span>
              <ArrowRight className="h-4 w-4 text-brass-light" aria-hidden="true" />
            </a>

            <a
              href="#contact"
              onClick={() => onRequestConsultation?.()}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-charcoal/25 bg-white px-7 py-3 text-sm font-semibold text-charcoal transition-all hover:-translate-y-0.5 hover:border-brass hover:text-brass"
            >
              <span>Get a Free Consultation</span>
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-sand pt-6 text-xs leading-relaxed text-slate-warm sm:text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-charcoal">Service Region:</strong>{' '}
                {siteConfig.serviceAreasSummary}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-charcoal transition-colors hover:text-brass"
                >
                  <Phone className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  <span>{phone}</span>
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-brass/35 bg-brass-soft px-3 py-1 text-xs font-semibold text-brass transition-colors hover:bg-brass hover:text-ivory"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* Architectural Photography Showcase Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-6"
        >
          <div className="relative rounded-[1.75rem] border border-sand bg-white p-2.5 shadow-[0_24px_60px_rgba(28,27,25,0.08)] sm:p-3.5">
            <div className="overflow-hidden rounded-[1.25rem] bg-stone">
              <img
                src="/images/hero-ceiling.jpg"
                alt="Multi-layered gypsum false ceiling with warm concealed cove lighting and fluted timber accents in a contemporary living space"
                width={1280}
                height={720}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/11]"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-2 py-1.5 text-xs text-slate-warm sm:text-sm">
              <div>
                <p className="font-semibold text-charcoal">
                  {siteConfig.contractorName}
                </p>
                <p className="text-xs text-slate-warm">
                  Residential · Hospitality · Commercial · Institutional
                </p>
              </div>
              <span className="rounded-full border border-sand bg-ivory px-3 py-1 text-xs font-medium text-brass">
                {siteConfig.baseLocation}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
