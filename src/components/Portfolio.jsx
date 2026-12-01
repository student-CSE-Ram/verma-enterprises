import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  X,
} from 'lucide-react';
import { projectCategories, projects as fallbackProjects } from '../data/projects';

export default function Portfolio({
  projects = fallbackProjects,
  onEnquireProject,
}) {
  const [activeCategory, setActiveCategory] = useState('All Projects');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const dialogRef = useRef(null);

  const availableCategories = useMemo(() => {
    const customCategories = new Set();
    projects.forEach((project) => {
      if (project.primaryCategory) customCategories.add(project.primaryCategory);
      if (Array.isArray(project.categories)) {
        project.categories.forEach((cat) => cat && customCategories.add(cat));
      }
    });

    const ordered = [...projectCategories];
    customCategories.forEach((cat) => {
      if (!ordered.includes(cat)) ordered.push(cat);
    });
    return ordered;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All Projects') return projects;
    return projects.filter(
      (project) =>
        project.primaryCategory === activeCategory ||
        project.categories?.includes(activeCategory)
    );
  }, [activeCategory, projects]);

  const activeProject =
    selectedIndex !== null ? filteredProjects[selectedIndex] ?? null : null;

  const openLightbox = (index) => {
    setSelectedIndex(index);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setSelectedIndex(null);
  }, []);

  const stepLightbox = useCallback(
    (delta) => {
      if (filteredProjects.length === 0) return;
      setSelectedIndex((prev) => {
        if (prev === null) return 0;
        return (prev + delta + filteredProjects.length) % filteredProjects.length;
      });
    },
    [filteredProjects.length]
  );

  // Sync React state with native dialog close (Esc / light-dismiss) + Safari closedby fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => setSelectedIndex(null);
    dialog.addEventListener('close', onClose);

    const onKeyDown = (event) => {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    };
    dialog.addEventListener('keydown', onKeyDown);

    let onBackdropClick;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      onBackdropClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      };
      dialog.addEventListener('click', onBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('keydown', onKeyDown);
      if (onBackdropClick) dialog.removeEventListener('click', onBackdropClick);
    };
  }, [stepLightbox]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    setSelectedIndex(null);
  };

  const handleEnquireFromModal = (project) => {
    closeLightbox();
    onEnquireProject?.(project);
  };

  return (
    <section id="projects" className="overflow-x-clip bg-stone/55 py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-sand pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-brass uppercase">
              Selected Portfolio
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal sm:text-4xl lg:text-[2.75rem]">
              Crafted Ceilings &amp; Interiors Across Uttarakhand
            </h2>
          </div>
          <p className="max-w-[46ch] text-sm leading-relaxed text-slate-warm sm:text-base">
            Residences, hotels, showrooms, hospitals, and campuses delivered by Pradeep Verma’s crew. Select any project to preview details.
          </p>
        </div>

        {/* Category Filters */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="mt-8 flex flex-wrap gap-2.5"
        >
          {availableCategories.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleCategoryChange(category)}
                className={`min-h-10 rounded-full border px-5 py-2 text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-charcoal bg-charcoal text-ivory shadow-sm'
                    : 'border-sand bg-white text-slate-warm hover:border-brass hover:text-charcoal'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Editorial Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => {
            const spanWide =
              activeCategory === 'All Projects' && (index === 0 || index === 4);

            return (
              <motion.article
                key={project.id ?? project.slug ?? `${project.name}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.4, delay: (index % 3) * 0.05 }}
                className={`group overflow-hidden rounded-2xl border border-sand bg-white shadow-[0_10px_32px_rgba(28,27,25,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-brass/50 hover:shadow-[0_20px_48px_rgba(28,27,25,0.1)] ${
                  spanWide ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => openLightbox(index)}
                  className="block h-full w-full text-left"
                >
                  <div className="relative overflow-hidden bg-stone">
                    <img
                      src={project.image}
                      alt={project.alt}
                      width={spanWide ? 1200 : 800}
                      height={spanWide ? 675 : 600}
                      loading="lazy"
                      className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        spanWide
                          ? 'aspect-[16/9] sm:aspect-[16/8.5]'
                          : 'aspect-[4/3]'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-charcoal/85 px-3.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-brass-light uppercase backdrop-blur-sm">
                      {project.primaryCategory}
                    </span>
                    <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-3 py-1.5 text-xs font-semibold text-charcoal opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      <Expand className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                      <span>Preview</span>
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-charcoal">
                        {project.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-brass">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{project.location}</span>
                      </span>
                    </div>
                    {project.scope && (
                      <p className="mt-1.5 text-xs font-semibold tracking-[0.08em] text-charcoal/75 uppercase">
                        {project.scope}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-slate-warm">
                      {project.description}
                    </p>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Accessible Native Modal Lightbox */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="lightbox-project-title"
        className="m-auto w-[min(94vw,58rem)] max-h-[90dvh] overflow-y-auto rounded-[1.5rem] border border-sand bg-ivory p-0 text-charcoal shadow-2xl"
      >
        {activeProject && (
          <div className="relative">
            <div className="relative bg-charcoal">
              <img
                src={activeProject.image}
                alt={activeProject.alt}
                width={1200}
                height={800}
                className="max-h-[60dvh] w-full object-cover"
              />

              <button
                type="button"
                autoFocus
                onClick={closeLightbox}
                aria-label="Close project preview"
                className="absolute top-4 right-4 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-charcoal/85 text-ivory transition-colors hover:bg-charcoal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              {filteredProjects.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous project"
                    className="absolute top-1/2 left-4 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/80 text-ivory transition-colors hover:bg-charcoal"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next project"
                    className="absolute top-1/2 right-4 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-charcoal/80 text-ivory transition-colors hover:bg-charcoal"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-end sm:p-8">
              <div className="max-w-xl">
                <p className="text-xs font-semibold tracking-[0.16em] text-brass uppercase">
                  {activeProject.primaryCategory}
                  {activeProject.scope ? ` · ${activeProject.scope}` : ''}
                </p>
                <h3
                  id="lightbox-project-title"
                  className="mt-2 font-display text-2xl font-semibold text-charcoal sm:text-3xl"
                >
                  {activeProject.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-warm">
                  <MapPin className="h-4 w-4 text-brass" aria-hidden="true" />
                  <span>{activeProject.location}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-warm sm:text-base">
                  {activeProject.description}
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                <a
                  href="#contact"
                  onClick={() => handleEnquireFromModal(activeProject)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-espresso"
                >
                  <span>Enquire About Similar Work</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-brass-light"
                    aria-hidden="true"
                  />
                </a>
                <p className="text-center text-xs text-slate-warm sm:text-right">
                  {selectedIndex + 1} of {filteredProjects.length} projects
                </p>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
