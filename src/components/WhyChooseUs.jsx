import { motion } from 'framer-motion';
import {
  CalendarCheck,
  Hammer,
  Handshake,
  Layers,
  Ruler,
  Sparkles,
} from 'lucide-react';

const pillars = [
  {
    icon: Layers,
    title: 'Quality Materials',
    description:
      'Branded gypsum boards, GI framing channels, WPC fluted sections, and fasteners selected for structural durability and finish stability.',
  },
  {
    icon: Ruler,
    title: 'Attention to Detail',
    description:
      'Laser-checked ceiling levels, crisp shadow gaps, seamless jointing, and clean cut-outs around lighting fixtures and services.',
  },
  {
    icon: Sparkles,
    title: 'Modern Designs',
    description:
      'Contemporary cove profiles, timber slat ceilings, fluted feature walls, and clean minimalist planes tailored to each room.',
  },
  {
    icon: Hammer,
    title: 'Professional Workmanship',
    description:
      'A dedicated, experienced installation crew trained to maintain straight lines, tight corners, and tidy work zones on site.',
  },
  {
    icon: Handshake,
    title: 'Customer-Focused Approach',
    description:
      'Clear material recommendations, straightforward scope discussions, and attentive coordination with architects, electricians, and homeowners.',
  },
  {
    icon: CalendarCheck,
    title: 'Reliable Project Execution',
    description:
      'Structured scheduling across single-room renovations, multi-floor residences, hospitality properties, and institutional phases.',
  },
];

const processSteps = [
  {
    step: '01',
    title: 'Consultation',
    body: 'Discuss your space, preferred ceiling style, functional needs, and budget expectations.',
  },
  {
    step: '02',
    title: 'Site Visit',
    body: 'On-site measurement, slab level checks, and MEP/electrical coordination.',
  },
  {
    step: '03',
    title: 'Planning & Design',
    body: 'Confirm ceiling profiles, wall panelling layouts, and cove lighting locations.',
  },
  {
    step: '04',
    title: 'Material Selection',
    body: 'Finalize branded boards, framing gauges, PVC/wood finishes, and hardware.',
  },
  {
    step: '05',
    title: 'Installation',
    body: 'Clean, disciplined execution by our specialist ceiling and panelling team.',
  },
  {
    step: '06',
    title: 'Quality Inspection',
    body: 'Joints, levels, and finish lines verified carefully with you before handover.',
  },
];

export default function WhyChooseUs() {
  return (
    <section id="why-choose-us" className="overflow-x-clip bg-charcoal py-16 text-ivory sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
        {/* Why Choose Us Pillars */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-brass-light uppercase">
              Why Choose Us
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-ivory sm:text-4xl lg:text-[2.75rem]">
              Craftsmanship Built Around Long-Term Finish Integrity
            </h2>
          </div>
          <p className="max-w-[44ch] text-sm leading-relaxed text-ivory/75 sm:text-base">
            Every ceiling and feature wall depends on what sits behind the paint: true framing, honest materials, and careful finishing.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.article
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.06 }}
                className="rounded-2xl border border-white/12 bg-espresso/85 p-6 transition-colors duration-300 hover:border-brass-light/45"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brass-light/30 bg-brass-light/10 text-brass-light"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-ivory">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ivory/75">
                  {pillar.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* 6-Stage Execution Process */}
        <div className="mt-20 rounded-3xl border border-white/12 bg-white/[0.03] p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-brass-light uppercase">
                How We Work
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-ivory sm:text-3xl">
                Six Clear Stages From Site Survey to Handover
              </h3>
            </div>
            <p className="max-w-[40ch] text-sm text-ivory/70">
              Transparent sequencing so homeowners, architects, and project teams always know what happens next.
            </p>
          </div>

          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((item) => (
              <li
                key={item.step}
                className="rounded-2xl border border-white/10 bg-charcoal/70 p-5"
              >
                <span className="font-display text-2xl font-semibold text-brass-light">
                  {item.step}
                </span>
                <h4 className="mt-2 font-display text-xl font-semibold text-ivory">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-ivory/70">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
