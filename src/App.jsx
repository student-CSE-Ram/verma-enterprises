import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import About from './components/About';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import OwnerPortalModal from './components/OwnerPortalModal';
import Portfolio from './components/Portfolio';
import Services from './components/Services';
import WhyChooseUs from './components/WhyChooseUs';
import { projects as staticProjects } from './data/projects';
import { siteConfig } from './data/siteConfig';
import { fetchPublishedProjects, fetchSiteSettings } from './lib/supabase';

function isOwnerRouteActive() {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#owner' || hash === '#studio' || params.has('owner');
}

export default function App() {
  const [projects, setProjects] = useState(staticProjects);
  const [siteSettings, setSiteSettings] = useState(siteConfig);
  const [ownerPortalOpen, setOwnerPortalOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const [prefillNote, setPrefillNote] = useState('');
  const nameInputRef = useRef(null);

  const loadPortfolioProjects = useCallback(async () => {
    const res = await fetchPublishedProjects();
    if (res.ok && res.projects) {
      setProjects(res.projects);
    }
  }, []);

  const loadSiteSettings = useCallback(async () => {
    const res = await fetchSiteSettings();
    if (res.ok && res.settings) {
      setSiteSettings((prev) => ({
        ...prev,
        phone: res.settings.phone || prev.phone,
        whatsappNumber: res.settings.whatsappNumber || prev.whatsappNumber,
        email: res.settings.email ?? prev.email,
        facebookUrl: res.settings.facebookUrl ?? '',
        instagramUrl: res.settings.instagramUrl ?? '',
        youtubeUrl: res.settings.youtubeUrl ?? '',
        linkedinUrl: res.settings.linkedinUrl ?? '',
        googleMapsUrl: res.settings.googleMapsUrl || prev.googleMapsUrl,
      }));
    }
  }, []);

  useEffect(() => {
    loadPortfolioProjects();
    loadSiteSettings();

    if (isOwnerRouteActive()) {
      setOwnerPortalOpen(true);
    }

    const onHashChange = () => {
      if (isOwnerRouteActive()) {
        setOwnerPortalOpen(true);
      }
    };

    const onKeyDown = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'o'
      ) {
        event.preventDefault();
        setOwnerPortalOpen(true);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [loadPortfolioProjects, loadSiteSettings]);

  const handleCloseOwnerPortal = () => {
    setOwnerPortalOpen(false);
    if (
      window.location.hash.toLowerCase() === '#owner' ||
      window.location.hash.toLowerCase() === '#studio'
    ) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  const focusContactForm = () => {
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleSelectService = (serviceTitle) => {
    setPreselectedService(serviceTitle);
    focusContactForm();
  };

  const handleEnquireProject = (project) => {
    const inferredService =
      project.primaryCategory === 'Commercial Interiors'
        ? 'Commercial Interior Solutions'
        : project.primaryCategory === 'Living Room' ||
            project.primaryCategory === 'Bedroom'
          ? 'Residential Interior Design'
          : 'Gypsum False Ceiling';

    setPreselectedService(inferredService);
    setPrefillNote(
      `Interested in work similar to ${project.name}${
        project.scope ? ` (${project.scope})` : ''
      }.`
    );
    focusContactForm();
  };

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-ivory shadow-lg"
      >
        Skip to main content
      </a>

      <div className="min-h-screen overflow-x-clip bg-ivory text-charcoal">
        <Navbar onRequestQuote={focusContactForm} />

        <main id="main-content" tabIndex={-1} className="outline-none">
          <Hero
            onRequestConsultation={focusContactForm}
            siteSettings={siteSettings}
          />
          <About />
          <Services onSelectService={handleSelectService} />
          <Portfolio
            projects={projects}
            onEnquireProject={handleEnquireProject}
          />
          <WhyChooseUs />
          <ContactForm
            preselectedService={preselectedService}
            prefillNote={prefillNote}
            nameInputRef={nameInputRef}
            siteSettings={siteSettings}
          />
        </main>

        <Footer
          onSelectService={handleSelectService}
          onOpenOwnerPortal={() => setOwnerPortalOpen(true)}
          siteSettings={siteSettings}
        />

        <OwnerPortalModal
          isOpen={ownerPortalOpen}
          onClose={handleCloseOwnerPortal}
          onProjectsUpdated={loadPortfolioProjects}
          onSettingsUpdated={loadSiteSettings}
        />
      </div>
    </MotionConfig>
  );
}
