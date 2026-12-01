import { motion } from 'framer-motion';
import { CheckCircle2, MapPin } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

const practiceHighlights = [
  'Specialized false ceiling craftsmanship across POP, gypsum, wooden, PVC, and modular T-grid systems',
  'Proven execution across residences, farmhouses, hotels, retail showrooms, hospitals, and university campuses',
  'Level, line, and joint inspection checked carefully before finishing and handover',
  'Branded boards, channels, and clean, organized site discipline from start to finish',
];

export default function About() {
  return (
    <section id="about" className="overflow-x-clip bg-stone/60 py-16 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:gap-12 sm:px-5 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Image Frame */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="min-w-0 lg:col-span-5"
        >
          <div className="relative rounded-[1.5rem] border border-sand bg-white p-3 shadow-[0_18px_48px_rgba(28,27,25,0.07)]">
            <div className="overflow-hidden rounded-[1.125rem] bg-stone">
              <img
                src="/images/about-craft.jpg"
                alt="Precision-finished gypsum ceiling edge, recessed linear lighting, and fluted timber wall panelling"
                width={1024}
                height={768}
                loading="lazy"
                className="aspect-[4/4.2] w-full object-cover"
              />
            </div>

            <div className="mt-3 rounded-xl border border-sand bg-ivory px-4 py-3.5">
              <p className="font-display text-lg font-semibold text-charcoal">
                {siteConfig.brandName}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-warm">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                <span>{siteConfig.baseLocation}</span>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Narrative Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="min-w-0 lg:col-span-7"
        >
          <p className="text-xs font-semibold tracking-[0.2em] text-brass uppercase">
            About the Practice
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal sm:text-4xl lg:text-[2.75rem]">
            Dedicated False Ceiling &amp; Interior Execution Across Uttarakhand
          </h2>

          <div className="mt-6 max-w-[64ch] space-y-4 text-[0.9375rem] leading-relaxed text-slate-warm sm:text-base">
            <p>
              <strong className="font-semibold text-charcoal">Pradeep Verma</strong> leads a focused false ceiling and interior contracting practice built on hands-on site knowledge. His team specializes in POP and gypsum false ceilings, wooden and PVC ceiling systems, modular grid installations, fluted wall panelling, and exterior facade cladding.
            </p>
            <p>
              Over the years, his crew has delivered ceiling and panelling work for a wide range of residential and commercial environments across Uttarakhand — from Graphic Era Hospital in Dhoolkot and Graphic Era Hill University in Bhimtal to hotels in Mussoorie, Lansdowne, Guptkashi, and Ukhimath, Mighty Mahindra showrooms in Dehradun and Haridwar, and private residences such as Choudhary Farm House and Malsi Wedding Point &amp; Hotel.
            </p>
            <p>
              Every engagement follows the same straightforward commitment: clear specification of materials, attentive coordination with electrical and lighting plans, clean site work, and a finished ceiling that stays crisp well after handover.
            </p>
          </div>

          <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
            {practiceHighlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border border-sand bg-white/85 p-4 text-sm leading-relaxed text-charcoal"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-brass"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
