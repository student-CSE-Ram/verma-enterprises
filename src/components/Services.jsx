import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { services } from '../data/services';

export default function Services({ onSelectService }) {
  return (
    <section id="services" className="overflow-x-clip bg-ivory py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-sand pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-brass uppercase">
              Our Services
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal sm:text-4xl lg:text-[2.75rem]">
              False Ceiling &amp; Interior Solutions Built to Specification
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-slate-warm sm:text-base">
            From sculpted POP profiles and seamless gypsum ceilings to fluted wall panelling and commercial interior execution.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: (index % 4) * 0.06 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-[0_8px_28px_rgba(28,27,25,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-brass/50 hover:shadow-[0_18px_40px_rgba(28,27,25,0.09)]"
            >
              <div className="relative overflow-hidden bg-stone">
                <img
                  src={service.image}
                  alt={service.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-charcoal/85 px-3 py-1 text-[11px] font-medium tracking-[0.08em] text-brass-light backdrop-blur-sm">
                  {service.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-xl font-semibold leading-snug text-charcoal">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-warm">
                    {service.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-sand/80 pt-4">
                  <p className="text-xs font-medium text-charcoal/80">
                    {service.details}
                  </p>
                  <a
                    href="#contact"
                    onClick={() => onSelectService?.(service.title)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-brass uppercase transition-colors hover:text-charcoal"
                  >
                    <span>Enquire for this service</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
