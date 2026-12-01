import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FolderPlus,
  ImagePlus,
  Loader2,
  LogOut,
  Pencil,
  RefreshCw,
  Save,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  ENQUIRY_EXPORT_COLUMNS,
  PROJECT_EXPORT_COLUMNS,
  exportRowsToCsv,
  exportRowsToExcel,
  formatDisplayDate,
} from '../lib/exportUtils';
import {
  deleteProjectRecord,
  fetchAllProjectsForOwner,
  fetchEnquiriesForOwner,
  fetchSiteSettings,
  getOwnerSession,
  isSupabaseConfigured,
  saveProjectRecord,
  saveSiteSettings,
  signInOwner,
  signOutOwner,
  supabase,
  uploadProjectImage,
} from '../lib/supabase';
import { siteConfig } from '../data/siteConfig';
import { serviceOptions } from '../data/services';

const DEFAULT_CATEGORIES = [
  'False Ceiling',
  'Living Room',
  'Bedroom',
  'Commercial Interiors',
];

const EMPTY_PROJECT_FORM = {
  id: null,
  name: '',
  location: '',
  primaryCategory: 'False Ceiling',
  customCategory: '',
  categories: ['False Ceiling'],
  scope: '',
  description: '',
  image: '',
  alt: '',
  featured: false,
  displayOrder: 10,
  isPublished: true,
};

export default function OwnerPortalModal({
  isOpen,
  onClose,
  onProjectsUpdated,
  onSettingsUpdated,
}) {
  const modalId = useId();
  const dialogRef = useRef(null);
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('projects');

  // Auth form
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Data state
  const [projects, setProjects] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [settingsForm, setSettingsForm] = useState({
    phone: siteConfig.phone || '',
    whatsappNumber: siteConfig.whatsappNumber || '',
    email: siteConfig.email || '',
    facebookUrl: siteConfig.facebookUrl || '',
    instagramUrl: siteConfig.instagramUrl || '',
    youtubeUrl: siteConfig.youtubeUrl || '',
    linkedinUrl: siteConfig.linkedinUrl || '',
    googleMapsUrl: siteConfig.googleMapsUrl || '',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  // Project editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Enquiry filter & export state
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [exportingFormat, setExportingFormat] = useState('');

  const loadOwnerData = useCallback(async () => {
    setDataLoading(true);
    const [projRes, enqRes, settingsRes] = await Promise.all([
      fetchAllProjectsForOwner(),
      fetchEnquiriesForOwner(),
      fetchSiteSettings(),
    ]);
    if (projRes.ok) {
      setProjects(projRes.projects);
    } else if (projRes.error) {
      setStatusBanner({ type: 'error', message: projRes.error });
    }
    if (enqRes.ok) {
      setEnquiries(enqRes.enquiries);
    } else if (enqRes.error) {
      setStatusBanner({ type: 'error', message: enqRes.error });
    }
    if (settingsRes.ok && settingsRes.settings) {
      setSettingsForm({
        phone: settingsRes.settings.phone || siteConfig.phone,
        whatsappNumber:
          settingsRes.settings.whatsappNumber || siteConfig.whatsappNumber,
        email: settingsRes.settings.email || '',
        facebookUrl: settingsRes.settings.facebookUrl || '',
        instagramUrl: settingsRes.settings.instagramUrl || '',
        youtubeUrl: settingsRes.settings.youtubeUrl || '',
        linkedinUrl: settingsRes.settings.linkedinUrl || '',
        googleMapsUrl:
          settingsRes.settings.googleMapsUrl || siteConfig.googleMapsUrl,
      });
    }
    setDataLoading(false);
  }, []);

  // Sync dialog open/close + Safari closedby fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose?.();
    dialog.addEventListener('close', handleClose);

    let handleBackdropClick;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      handleBackdropClick = (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      };
      dialog.addEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (handleBackdropClick) {
        dialog.removeEventListener('click', handleBackdropClick);
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    getOwnerSession().then((current) => {
      setSession(current);
      if (current && isOpen) loadOwnerData();
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        if (nextSession && isOpen) {
          loadOwnerData();
        }
      }
    );

    return () => listener?.subscription?.unsubscribe();
  }, [isOpen, loadOwnerData]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthError('');
    if (!authEmail.trim() || !authPassword) {
      setAuthError('Enter your owner email and password.');
      return;
    }

    setAuthLoading(true);
    const res = await signInOwner(authEmail, authPassword);
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError(res.error);
      return;
    }
    setAuthPassword('');
    setSession(res.session);
    loadOwnerData();
  };

  const handleLogout = async () => {
    await signOutOwner();
    setSession(null);
    setProjects([]);
    setEnquiries([]);
    setEditorOpen(false);
    setStatusBanner(null);
  };

  const openNewProjectEditor = () => {
    setProjectForm({
      ...EMPTY_PROJECT_FORM,
      displayOrder: projects.length * 10 + 10,
    });
    setEditorOpen(true);
    setStatusBanner(null);
  };

  const openEditProjectEditor = (project) => {
    const isStandard = DEFAULT_CATEGORIES.includes(project.primaryCategory);
    setProjectForm({
      id: project.id,
      name: project.name,
      location: project.location,
      primaryCategory: isStandard ? project.primaryCategory : '__custom__',
      customCategory: isStandard ? '' : project.primaryCategory,
      categories:
        Array.isArray(project.categories) && project.categories.length > 0
          ? project.categories
          : [project.primaryCategory],
      scope: project.scope || '',
      description: project.description || '',
      image: project.image || '',
      alt: project.alt || '',
      featured: Boolean(project.featured),
      displayOrder: project.displayOrder ?? 100,
      isPublished: project.isPublished ?? true,
    });
    setEditorOpen(true);
    setStatusBanner(null);
  };

  const handleToggleCategory = (cat) => {
    setProjectForm((prev) => {
      const exists = prev.categories.includes(cat);
      const next = exists
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat];
      return { ...prev, categories: next };
    });
  };

  const handleImageFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setStatusBanner(null);

    const res = await uploadProjectImage(file);
    setUploadingImage(false);
    event.target.value = '';

    if (!res.ok) {
      setStatusBanner({ type: 'error', message: res.error });
      return;
    }

    setProjectForm((prev) => ({ ...prev, image: res.url }));
    setStatusBanner({
      type: 'success',
      message: 'Photo uploaded to Supabase Storage.',
    });
  };

  const handleSaveProject = async (event) => {
    event.preventDefault();
    const resolvedPrimary =
      projectForm.primaryCategory === '__custom__'
        ? projectForm.customCategory.trim()
        : projectForm.primaryCategory;

    if (!projectForm.name.trim() || !projectForm.location.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Project name and location are required.',
      });
      return;
    }
    if (!resolvedPrimary) {
      setStatusBanner({
        type: 'error',
        message: 'Please select or enter a category.',
      });
      return;
    }
    if (!projectForm.image.trim()) {
      setStatusBanner({
        type: 'error',
        message: 'Please upload a project photo or provide an image URL.',
      });
      return;
    }

    setSavingProject(true);
    setStatusBanner(null);

    const res = await saveProjectRecord({
      ...projectForm,
      primaryCategory: resolvedPrimary,
      categories: Array.from(
        new Set([resolvedPrimary, ...projectForm.categories])
      ),
    });

    setSavingProject(false);
    if (!res.ok) {
      setStatusBanner({ type: 'error', message: res.error });
      return;
    }

    setEditorOpen(false);
    setProjectForm(EMPTY_PROJECT_FORM);
    setStatusBanner({
      type: 'success',
      message: `Saved "${res.project.name}". Live website portfolio updated.`,
    });
    await loadOwnerData();
    onProjectsUpdated?.();
  };

  const handleTogglePublished = async (project) => {
    const res = await saveProjectRecord({
      ...project,
      isPublished: !project.isPublished,
    });
    if (!res.ok) {
      setStatusBanner({ type: 'error', message: res.error });
      return;
    }
    await loadOwnerData();
    onProjectsUpdated?.();
  };

  const handleDeleteProject = async (projectId) => {
    const res = await deleteProjectRecord(projectId);
    setConfirmDeleteId(null);
    if (!res.ok) {
      setStatusBanner({ type: 'error', message: res.error });
      return;
    }
    setStatusBanner({
      type: 'success',
      message: 'Project removed from portfolio.',
    });
    await loadOwnerData();
    onProjectsUpdated?.();
  };

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((row) => {
      if (serviceFilter && row.service !== serviceFilter) return false;
      if (!q) return true;
      return [
        row.full_name,
        row.phone,
        row.email,
        row.project_location,
        row.service,
        row.message,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q));
    });
  }, [enquiries, searchQuery, serviceFilter]);

  const handleExport = async (kind, format) => {
    const stamp = new Date().toISOString().slice(0, 10);
    setExportingFormat(`${kind}-${format}`);
    setStatusBanner(null);

    try {
      if (kind === 'enquiries') {
        if (filteredEnquiries.length === 0) {
          setStatusBanner({
            type: 'error',
            message: 'No enquiries match the current filter to export.',
          });
          return;
        }
        const baseName = `pradeep-verma-enquiries-${stamp}`;
        if (format === 'csv') {
          exportRowsToCsv(
            filteredEnquiries,
            ENQUIRY_EXPORT_COLUMNS,
            `${baseName}.csv`
          );
        } else {
          await exportRowsToExcel(
            filteredEnquiries,
            ENQUIRY_EXPORT_COLUMNS,
            'Enquiries',
            `${baseName}.xlsx`
          );
        }
        setStatusBanner({
          type: 'success',
          message: `Exported ${filteredEnquiries.length} enquiries as ${format.toUpperCase()}.`,
        });
      } else {
        if (projects.length === 0) {
          setStatusBanner({
            type: 'error',
            message: 'No projects available to export.',
          });
          return;
        }
        const baseName = `pradeep-verma-projects-${stamp}`;
        if (format === 'csv') {
          exportRowsToCsv(projects, PROJECT_EXPORT_COLUMNS, `${baseName}.csv`);
        } else {
          await exportRowsToExcel(
            projects,
            PROJECT_EXPORT_COLUMNS,
            'Portfolio Projects',
            `${baseName}.xlsx`
          );
        }
        setStatusBanner({
          type: 'success',
          message: `Exported ${projects.length} projects as ${format.toUpperCase()}.`,
        });
      }
    } catch (err) {
      setStatusBanner({
        type: 'error',
        message: err?.message || 'Export failed. Please try again.',
      });
    } finally {
      setExportingFormat('');
    }
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setSavingSettings(true);
    setStatusBanner(null);

    const res = await saveSiteSettings(settingsForm);
    setSavingSettings(false);

    if (!res.ok) {
      setStatusBanner({ type: 'error', message: res.error });
      return;
    }

    setStatusBanner({
      type: 'success',
      message: 'Contact details and social links updated on the live website.',
    });
    onSettingsUpdated?.();
  };

  const handleTabKeyDown = (event) => {
    const tabOrder = ['projects', 'enquiries', 'settings'];
    const currentIdx = tabOrder.indexOf(activeTab);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActiveTab(tabOrder[(currentIdx + 1) % tabOrder.length]);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActiveTab(
        tabOrder[(currentIdx - 1 + tabOrder.length) % tabOrder.length]
      );
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={`${modalId}-title`}
      className="m-auto w-[min(96vw,72rem)] max-h-[92dvh] overflow-y-auto rounded-[1.5rem] border border-sand bg-ivory p-0 text-charcoal shadow-2xl"
    >
      {/* Modal Header */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-sand bg-ivory/95 px-6 py-4 backdrop-blur-md">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
            Pradeep Verma Interiors
          </p>
          <h2
            id={`${modalId}-title`}
            className="font-display text-2xl font-semibold text-charcoal sm:text-3xl"
          >
            Owner Studio — Projects &amp; Enquiries
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {session && (
            <>
              <button
                type="button"
                onClick={loadOwnerData}
                disabled={dataLoading}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-brass disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-slate-warm transition-colors hover:border-charcoal hover:text-charcoal"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          )}

          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Close Owner Studio"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-sand bg-white text-charcoal transition-colors hover:border-brass"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {!isSupabaseConfigured ? (
          <div className="rounded-2xl border border-brass/35 bg-brass-soft p-6 text-sm leading-relaxed text-charcoal">
            <p className="font-semibold">Supabase is not connected yet.</p>
            <p className="mt-2 text-slate-warm">
              Run <code className="rounded bg-white px-1.5 py-0.5 text-xs">supabase/migrations/create_enquiries.sql</code> in your Supabase SQL Editor, create an owner account under <strong>Authentication -&gt; Users</strong>, and add <code className="rounded bg-white px-1.5 py-0.5 text-xs">VITE_SUPABASE_URL</code> and <code className="rounded bg-white px-1.5 py-0.5 text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.local</code> or Vercel.
            </p>
          </div>
        ) : !session ? (
          /* Owner Sign-In View */
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-md rounded-2xl border border-sand bg-white p-6 shadow-sm sm:p-8"
          >
            <h3 className="font-display text-2xl font-semibold text-charcoal">
              Sign In to Manage Portfolio &amp; Exports
            </h3>
            <p className="mt-2 text-sm text-slate-warm">
              Sign in with your Supabase owner credentials to add new portfolio projects without touching code and export customer enquiries to Excel or CSV.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor={`${modalId}-email`}
                  className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                >
                  Email Address
                </label>
                <input
                  id={`${modalId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="owner@yourdomain.com"
                  className="field-control"
                />
              </div>

              <div>
                <label
                  htmlFor={`${modalId}-password`}
                  className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                >
                  Password
                </label>
                <input
                  id={`${modalId}-password`}
                  type="password"
                  required
                  autoComplete="current-password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field-control"
                />
              </div>

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#b42318]/30 bg-[#fef3f2] p-3 text-xs font-medium text-[#912018]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-espresso disabled:opacity-60"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Signing In…</span>
                  </>
                ) : (
                  <span>Sign In</span>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Authenticated Studio */
          <div>
            {/* Status Banner */}
            {statusBanner && (
              <div
                role={statusBanner.type === 'error' ? 'alert' : 'status'}
                className={`mb-6 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
                  statusBanner.type === 'error'
                    ? 'border-[#b42318]/30 bg-[#fef3f2] text-[#912018]'
                    : 'border-[#18794e]/30 bg-[#edf8f2] text-[#115e3b]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {statusBanner.type === 'error' ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{statusBanner.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusBanner(null)}
                  aria-label="Dismiss notification"
                  className="rounded p-1 hover:bg-black/5"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Accessible Tab List */}
            <div
              role="tablist"
              aria-label="Owner Studio Sections"
              onKeyDown={handleTabKeyDown}
              className="flex flex-wrap gap-2 border-b border-sand pb-4"
            >
              <button
                type="button"
                role="tab"
                id={`${modalId}-tab-projects`}
                aria-selected={activeTab === 'projects'}
                aria-controls={`${modalId}-panel-projects`}
                onClick={() => setActiveTab('projects')}
                className={`min-h-11 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                  activeTab === 'projects'
                    ? 'bg-charcoal text-ivory'
                    : 'border border-sand bg-white text-slate-warm hover:text-charcoal'
                }`}
              >
                Portfolio Projects ({projects.length})
              </button>

              <button
                type="button"
                role="tab"
                id={`${modalId}-tab-enquiries`}
                aria-selected={activeTab === 'enquiries'}
                aria-controls={`${modalId}-panel-enquiries`}
                onClick={() => setActiveTab('enquiries')}
                className={`min-h-11 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                  activeTab === 'enquiries'
                    ? 'bg-charcoal text-ivory'
                    : 'border border-sand bg-white text-slate-warm hover:text-charcoal'
                }`}
              >
                Customer Enquiries ({enquiries.length})
              </button>

              <button
                type="button"
                role="tab"
                id={`${modalId}-tab-settings`}
                aria-selected={activeTab === 'settings'}
                aria-controls={`${modalId}-panel-settings`}
                onClick={() => setActiveTab('settings')}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold transition-all ${
                  activeTab === 'settings'
                    ? 'bg-charcoal text-ivory'
                    : 'border border-sand bg-white text-slate-warm hover:text-charcoal'
                }`}
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Connect &amp; Socials</span>
              </button>
            </div>

            {/* TAB 1: PORTFOLIO PROJECTS */}
            <div
              role="tabpanel"
              id={`${modalId}-panel-projects`}
              aria-labelledby={`${modalId}-tab-projects`}
              hidden={activeTab !== 'projects'}
              className="pt-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-warm">
                  Add, edit, hide, or upload photos for projects. Published items update the live Portfolio immediately.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={openNewProjectEditor}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal px-5 py-2 text-sm font-semibold text-ivory transition-colors hover:bg-espresso"
                  >
                    <FolderPlus className="h-4 w-4 text-brass-light" aria-hidden="true" />
                    <span>Add New Project</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => handleExport('projects', 'xlsx')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-brass disabled:opacity-60"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-brass" aria-hidden="true" />
                    <span>Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => handleExport('projects', 'csv')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sand bg-white px-4 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-brass disabled:opacity-60"
                  >
                    <Download className="h-4 w-4 text-brass" aria-hidden="true" />
                    <span>CSV (.csv)</span>
                  </button>
                </div>
              </div>

              {/* Project Add/Edit Editor */}
              {editorOpen && (
                <form
                  onSubmit={handleSaveProject}
                  className="mt-6 rounded-2xl border border-brass/40 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex items-center justify-between border-b border-sand pb-4">
                    <h3 className="font-display text-2xl font-semibold text-charcoal">
                      {projectForm.id ? 'Edit Project' : 'Add New Portfolio Project'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditorOpen(false)}
                      className="text-xs font-semibold text-slate-warm hover:text-charcoal"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${modalId}-proj-name`}
                        className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                      >
                        Project Name *
                      </label>
                      <input
                        id={`${modalId}-proj-name`}
                        type="text"
                        required
                        value={projectForm.name}
                        onChange={(e) =>
                          setProjectForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="e.g. Himalayan Oak Villa"
                        className="field-control"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`${modalId}-proj-loc`}
                        className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                      >
                        Location *
                      </label>
                      <input
                        id={`${modalId}-proj-loc`}
                        type="text"
                        required
                        value={projectForm.location}
                        onChange={(e) =>
                          setProjectForm((p) => ({ ...p, location: e.target.value }))
                        }
                        placeholder="e.g. Rajpur Road, Dehradun"
                        className="field-control"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`${modalId}-proj-cat`}
                        className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                      >
                        Primary Category *
                      </label>
                      <select
                        id={`${modalId}-proj-cat`}
                        value={projectForm.primaryCategory}
                        onChange={(e) => {
                          const val = e.target.value;
                          setProjectForm((p) => ({
                            ...p,
                            primaryCategory: val,
                            categories:
                              val !== '__custom__' && !p.categories.includes(val)
                                ? [val, ...p.categories]
                                : p.categories,
                          }));
                        }}
                        className="field-control"
                      >
                        {DEFAULT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                        <option value="__custom__">+ Custom Category</option>
                      </select>
                      {projectForm.primaryCategory === '__custom__' && (
                        <input
                          type="text"
                          value={projectForm.customCategory}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              customCategory: e.target.value,
                            }))
                          }
                          placeholder="Enter category name (e.g. Facade Work)"
                          className="field-control mt-2"
                        />
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`${modalId}-proj-scope`}
                        className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                      >
                        Scope / Work Summary
                      </label>
                      <input
                        id={`${modalId}-proj-scope`}
                        type="text"
                        value={projectForm.scope}
                        onChange={(e) =>
                          setProjectForm((p) => ({ ...p, scope: e.target.value }))
                        }
                        placeholder="e.g. Gypsum Cove Ceiling & Fluted WPC Wall"
                        className="field-control"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <span className="mb-2 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase">
                        Show Under Filter Tabs
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {DEFAULT_CATEGORIES.map((cat) => {
                          const active = projectForm.categories.includes(cat);
                          return (
                            <button
                              key={cat}
                              type="button"
                              aria-pressed={active}
                              onClick={() => handleToggleCategory(cat)}
                              className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-charcoal bg-charcoal text-ivory'
                                  : 'border-sand bg-ivory text-slate-warm hover:border-brass'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`${modalId}-proj-desc`}
                        className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                      >
                        Project Description
                      </label>
                      <textarea
                        id={`${modalId}-proj-desc`}
                        rows={3}
                        value={projectForm.description}
                        onChange={(e) =>
                          setProjectForm((p) => ({
                            ...p,
                            description: e.target.value,
                          }))
                        }
                        placeholder="Describe ceiling profiles, materials used, lighting integration, or site highlights..."
                        className="field-control resize-y"
                      />
                    </div>

                    {/* Photo Upload or URL */}
                    <div className="sm:col-span-2">
                      <span className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase">
                        Project Photo *
                      </span>
                      <div className="flex flex-col gap-4 rounded-xl border border-dashed border-brass/45 bg-ivory/60 p-4 sm:flex-row sm:items-center">
                        {projectForm.image ? (
                          <img
                            src={projectForm.image}
                            alt="Project preview"
                            className="h-24 w-32 shrink-0 rounded-lg border border-sand object-cover"
                          />
                        ) : (
                          <div className="grid h-24 w-32 shrink-0 place-items-center rounded-lg border border-sand bg-stone text-xs text-slate-warm">
                            No photo yet
                          </div>
                        )}

                        <div className="flex-1 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-espresso">
                              {uploadingImage ? (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              ) : (
                                <ImagePlus className="h-4 w-4 text-brass-light" aria-hidden="true" />
                              )}
                              <span>
                                {uploadingImage
                                  ? 'Uploading Photo…'
                                  : 'Upload Photo from Device'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                disabled={uploadingImage}
                                onChange={handleImageFileChange}
                                className="visually-hidden"
                              />
                            </label>
                            <span className="text-xs text-slate-warm">
                              Max 5 MB (JPG, PNG, WebP)
                            </span>
                          </div>

                          <input
                            type="text"
                            value={projectForm.image}
                            onChange={(e) =>
                              setProjectForm((p) => ({ ...p, image: e.target.value }))
                            }
                            aria-label="Or paste image URL"
                            placeholder="Or paste an image URL / /images/hero-ceiling.jpg"
                            className="field-control text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-sm font-medium text-charcoal">
                        <input
                          type="checkbox"
                          checked={projectForm.featured}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              featured: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-charcoal"
                        />
                        <span>Featured wide card</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-sm font-medium text-charcoal">
                        <input
                          type="checkbox"
                          checked={projectForm.isPublished}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              isPublished: e.target.checked,
                            }))
                          }
                          className="h-4 w-4 accent-charcoal"
                        />
                        <span>Published on website</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-sm font-medium text-charcoal">
                        <span>Order:</span>
                        <input
                          type="number"
                          value={projectForm.displayOrder}
                          onChange={(e) =>
                            setProjectForm((p) => ({
                              ...p,
                              displayOrder: e.target.value,
                            }))
                          }
                          className="w-20 rounded-lg border border-sand bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 border-t border-sand pt-5">
                    <button
                      type="submit"
                      disabled={savingProject || uploadingImage}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal px-7 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-espresso disabled:opacity-60"
                    >
                      {savingProject ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Saving…</span>
                        </>
                      ) : (
                        <span>
                          {projectForm.id ? 'Update Project' : 'Publish Project'}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorOpen(false)}
                      className="min-h-11 rounded-full border border-sand px-5 py-2.5 text-sm font-medium text-slate-warm hover:text-charcoal"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Projects List */}
              <div className="mt-6 space-y-3">
                {projects.length === 0 ? (
                  <p className="rounded-2xl border border-sand bg-white p-6 text-center text-sm text-slate-warm">
                    No database projects found yet. Run the updated SQL migration or click “Add New Project”.
                  </p>
                ) : (
                  projects.map((project) => (
                    <div
                      key={project.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-sand bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={project.image}
                          alt={project.alt}
                          className="h-16 w-24 shrink-0 rounded-lg border border-sand bg-stone object-cover"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-display text-lg font-semibold text-charcoal">
                              {project.name}
                            </h4>
                            <span className="rounded-full bg-stone px-2.5 py-0.5 text-[11px] font-semibold text-brass">
                              {project.primaryCategory}
                            </span>
                            {!project.isPublished && (
                              <span className="rounded-full bg-[#fef3f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#912018]">
                                Hidden
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-warm">
                            {project.location} · Order #{project.displayOrder}
                          </p>
                          {project.scope && (
                            <p className="mt-1 text-xs font-medium text-charcoal/80">
                              {project.scope}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(project)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-sand px-3 py-1.5 text-xs font-medium text-charcoal hover:border-brass"
                        >
                          {project.isPublished ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Publish</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditProjectEditor(project)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-sand px-3 py-1.5 text-xs font-medium text-charcoal hover:border-brass"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === project.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(project.id)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#b42318] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(project.id)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#b42318]/30 px-3 py-1.5 text-xs font-medium text-[#b42318] hover:bg-[#fef3f2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* TAB 2: CUSTOMER ENQUIRIES & EXPORT */}
            <div
              role="tabpanel"
              id={`${modalId}-panel-enquiries`}
              aria-labelledby={`${modalId}-tab-enquiries`}
              hidden={activeTab !== 'enquiries'}
              className="pt-6"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="flex flex-1 flex-wrap gap-3">
                  <div className="relative min-w-[220px] flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-warm"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, phone, location, message..."
                      aria-label="Search customer enquiries"
                      className="field-control pl-10 text-sm"
                    />
                  </div>

                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    aria-label="Filter enquiries by service"
                    className="field-control w-auto min-w-[200px] text-sm"
                  >
                    <option value="">All Services</option>
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => handleExport('enquiries', 'xlsx')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal px-5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-espresso disabled:opacity-60"
                  >
                    <FileSpreadsheet
                      className="h-4 w-4 text-brass-light"
                      aria-hidden="true"
                    />
                    <span>
                      {exportingFormat === 'enquiries-xlsx'
                        ? 'Exporting…'
                        : 'Export Excel (.xlsx)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(exportingFormat)}
                    onClick={() => handleExport('enquiries', 'csv')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sand bg-white px-5 py-2 text-xs font-semibold text-charcoal transition-colors hover:border-brass disabled:opacity-60"
                  >
                    <Download className="h-4 w-4 text-brass" aria-hidden="true" />
                    <span>
                      {exportingFormat === 'enquiries-csv'
                        ? 'Exporting…'
                        : 'Export CSV (.csv)'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="mt-5">
                {filteredEnquiries.length === 0 ? (
                  <p className="rounded-2xl border border-sand bg-white p-8 text-center text-sm text-slate-warm">
                    No customer enquiries found matching your filter.
                  </p>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-labelledby={`${modalId}-enquiries-caption`}
                    className="owner-table-wrapper"
                  >
                    <table className="owner-table">
                      <caption
                        id={`${modalId}-enquiries-caption`}
                        className="visually-hidden"
                      >
                        Submitted Customer Enquiries ({filteredEnquiries.length})
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Customer</th>
                          <th scope="col">Phone</th>
                          <th scope="col">Service</th>
                          <th scope="col">Location</th>
                          <th scope="col">Budget</th>
                          <th scope="col">Date</th>
                          <th scope="col">Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEnquiries.map((row) => (
                          <tr key={row.id}>
                            <th scope="row">
                              <div>{row.full_name}</div>
                              {row.email && (
                                <div className="text-xs font-normal text-slate-warm">
                                  {row.email}
                                </div>
                              )}
                            </th>
                            <td data-label="Phone">
                              <a
                                href={`tel:${String(row.phone).replace(/\s+/g, '')}`}
                                className="font-medium text-brass hover:underline"
                              >
                                {row.phone}
                              </a>
                            </td>
                            <td data-label="Service">{row.service || '—'}</td>
                            <td data-label="Location">
                              {row.project_location || '—'}
                            </td>
                            <td data-label="Budget">{row.budget || '—'}</td>
                            <td data-label="Date" className="whitespace-nowrap text-xs text-slate-warm">
                              {formatDisplayDate(row.created_at)}
                            </td>
                            <td data-label="Notes" className="max-w-xs text-xs leading-relaxed text-slate-warm">
                              {row.message || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* TAB 3: CONNECT & SOCIAL LINKS */}
            <div
              role="tabpanel"
              id={`${modalId}-panel-settings`}
              aria-labelledby={`${modalId}-tab-settings`}
              hidden={activeTab !== 'settings'}
              className="pt-6"
            >
              <form
                onSubmit={handleSaveSettings}
                className="rounded-2xl border border-sand bg-white p-5 shadow-sm sm:p-7"
              >
                <h3 className="font-display text-2xl font-semibold text-charcoal">
                  Manage Phone, WhatsApp &amp; Social Links
                </h3>
                <p className="mt-1.5 text-sm text-slate-warm">
                  Paste your Facebook, Instagram, YouTube, or LinkedIn URLs below. Empty social fields display as connecting icons until you add their link.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${modalId}-set-phone`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      Phone Number
                    </label>
                    <input
                      id={`${modalId}-set-phone`}
                      type="tel"
                      value={settingsForm.phone}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, phone: e.target.value }))
                      }
                      placeholder="+91 95571 60490"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-wa`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      WhatsApp Number (with 91)
                    </label>
                    <input
                      id={`${modalId}-set-wa`}
                      type="text"
                      value={settingsForm.whatsappNumber}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          whatsappNumber: e.target.value,
                        }))
                      }
                      placeholder="919557160490"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-email`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      Business Email (Optional)
                    </label>
                    <input
                      id={`${modalId}-set-email`}
                      type="email"
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="contact@yourdomain.com"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-maps`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      Google Maps Link
                    </label>
                    <input
                      id={`${modalId}-set-maps`}
                      type="url"
                      value={settingsForm.googleMapsUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          googleMapsUrl: e.target.value,
                        }))
                      }
                      placeholder="https://www.google.com/maps/place/..."
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-fb`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      Facebook Page URL
                    </label>
                    <input
                      id={`${modalId}-set-fb`}
                      type="url"
                      value={settingsForm.facebookUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          facebookUrl: e.target.value,
                        }))
                      }
                      placeholder="https://facebook.com/yourpage"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-ig`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      Instagram Profile URL
                    </label>
                    <input
                      id={`${modalId}-set-ig`}
                      type="url"
                      value={settingsForm.instagramUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          instagramUrl: e.target.value,
                        }))
                      }
                      placeholder="https://instagram.com/yourhandle"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-yt`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      YouTube Channel URL
                    </label>
                    <input
                      id={`${modalId}-set-yt`}
                      type="url"
                      value={settingsForm.youtubeUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          youtubeUrl: e.target.value,
                        }))
                      }
                      placeholder="https://youtube.com/@yourchannel"
                      className="field-control"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${modalId}-set-li`}
                      className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-charcoal uppercase"
                    >
                      LinkedIn Profile / Page URL
                    </label>
                    <input
                      id={`${modalId}-set-li`}
                      type="url"
                      value={settingsForm.linkedinUrl}
                      onChange={(e) =>
                        setSettingsForm((s) => ({
                          ...s,
                          linkedinUrl: e.target.value,
                        }))
                      }
                      placeholder="https://linkedin.com/in/yourprofile"
                      className="field-control"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-sand pt-5">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-charcoal px-7 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-espresso disabled:opacity-60"
                  >
                    {savingSettings ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Saving…</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 text-brass-light" aria-hidden="true" />
                        <span>Save Contact &amp; Social Links</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
