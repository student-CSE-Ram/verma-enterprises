import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { serviceOptions } from '../data/services';
import { getWhatsAppUrl, siteConfig } from '../data/siteConfig';
import { isSupabaseConfigured, submitEnquiry } from '../lib/supabase';
import SocialConnectBar from './SocialConnectBar';

const budgetOptions = [
  'Under ₹1 Lakh',
  '₹1 – 5 Lakh',
  '₹5 – 15 Lakh',
  '₹15 Lakh+',
  'To Be Discussed After Site Visit',
];

const INITIAL_VALUES = {
  fullName: '',
  phone: '',
  email: '',
  service: '',
  projectLocation: '',
  budget: '',
  message: '',
};

function validateFields(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  }

  const rawPhone = values.phone.trim();
  const digitsOnly = rawPhone.replace(/\D/g, '');
  if (!rawPhone) {
    errors.phone = 'Please enter a valid phone number.';
  } else if (
    !/^[+\d\s()-]+$/.test(rawPhone) ||
    digitsOnly.length < 10 ||
    digitsOnly.length > 15
  ) {
    errors.phone =
      'Enter a valid 10-digit mobile number or international phone number.';
  }

  const trimmedEmail = values.email.trim();
  if (
    trimmedEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)
  ) {
    errors.email = 'Please enter a valid email address or leave it blank.';
  }

  return errors;
}

export default function ContactForm({
  preselectedService,
  prefillNote,
  nameInputRef,
  siteSettings = siteConfig,
}) {
  const formId = useId();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null); // { type: 'success' | 'error', message: string }
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Ref guard prevents duplicate concurrent submissions even on rapid double-clicks
  const inFlightRef = useRef(false);
  const lastSubmittedSignatureRef = useRef('');
  const lastPrefillRef = useRef('');
  const internalNameRef = useRef(null);
  const phoneRef = useRef(null);
  const emailRef = useRef(null);

  const assignNameRef = (el) => {
    internalNameRef.current = el;
    if (nameInputRef) nameInputRef.current = el;
  };

  useEffect(() => {
    if (!preselectedService) return;
    setValues((prev) => ({
      ...prev,
      service: preselectedService,
    }));
  }, [preselectedService]);

  useEffect(() => {
    if (!prefillNote) return;
    setValues((prev) => {
      const canReplace = !prev.message || prev.message === lastPrefillRef.current;
      lastPrefillRef.current = prefillNote;
      return canReplace ? { ...prev, message: prefillNote } : prev;
    });
  }, [prefillNote]);

  const errors = validateFields(values);
  const showError = (fieldName) =>
    Boolean((touched[fieldName] || hasSubmitted) && errors[fieldName]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (submitResult?.type === 'error') {
      setSubmitResult(null);
    }
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (inFlightRef.current) return;

    setHasSubmitted(true);
    const currentErrors = validateFields(values);

    if (Object.keys(currentErrors).length > 0) {
      if (currentErrors.fullName) {
        internalNameRef.current?.focus();
        setLiveAnnouncement(`Form error: ${currentErrors.fullName}`);
      } else if (currentErrors.phone) {
        phoneRef.current?.focus();
        setLiveAnnouncement(`Form error: ${currentErrors.phone}`);
      } else if (currentErrors.email) {
        emailRef.current?.focus();
        setLiveAnnouncement(`Form error: ${currentErrors.email}`);
      }
      return;
    }

    const signature = JSON.stringify({
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      service: values.service,
      projectLocation: values.projectLocation.trim(),
      budget: values.budget,
      message: values.message.trim(),
    });

    if (
      lastSubmittedSignatureRef.current === signature &&
      submitResult?.type === 'success'
    ) {
      return;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);
    setSubmitResult(null);
    setLiveAnnouncement('');

    try {
      const result = await submitEnquiry(values);

      if (result.ok) {
        lastSubmittedSignatureRef.current = signature;
        setValues(INITIAL_VALUES);
        setTouched({});
        setHasSubmitted(false);
        const successMsg =
          'Thank you. Your enquiry has been received and saved. Pradeep Verma Interiors will reach out to discuss your site requirements.';
        setSubmitResult({ type: 'success', message: successMsg });
        setLiveAnnouncement(successMsg);
      } else {
        setSubmitResult({ type: 'error', message: result.error });
        setLiveAnnouncement(`Submission failed: ${result.error}`);
      }
    } catch {
      const fallbackError =
        'A network error prevented your enquiry from submitting. Please try again.';
      setSubmitResult({ type: 'error', message: fallbackError });
      setLiveAnnouncement(fallbackError);
    } finally {
      inFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const activeSettings = { ...siteConfig, ...siteSettings };
  const activePhone = activeSettings.phone;
  const activeEmail = activeSettings.email;
  const activeMapsUrl = activeSettings.googleMapsUrl || siteConfig.googleMapsUrl;
  const whatsappUrl = getWhatsAppUrl(
    'Hello Pradeep Verma Interiors, I would like to enquire about false ceiling / interior work.',
    activeSettings.whatsappNumber
  );

  return (
    <section id="contact" className="overflow-x-clip bg-ivory py-16 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-5 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-brass uppercase">
            Contact &amp; Consultation
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-charcoal sm:text-4xl lg:text-[2.75rem]">
            Get a Free Quote for Your Space
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-warm sm:text-base">
            Share your project location, ceiling or interior requirement, and preferred timeline. Every enquiry is stored securely for direct follow-up.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:mt-12 sm:gap-8 lg:grid-cols-12 lg:items-start">
          {/* Contractor Business Information Card */}
          <aside className="min-w-0 rounded-3xl bg-charcoal p-5 text-ivory shadow-[0_24px_60px_rgba(28,27,25,0.12)] sm:p-9 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-brass-light uppercase">
              Contractor Details
            </p>
            <h3 className="mt-2 font-display text-3xl font-semibold text-ivory">
              {siteConfig.brandName}
            </h3>
            <p className="mt-1 text-sm text-ivory/75">
              {siteConfig.contractorName} · {siteConfig.roleTitle}
            </p>

            <dl className="mt-8 space-y-5 border-t border-white/12 pt-6 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-brass-light"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold tracking-[0.12em] text-ivory/60 uppercase">
                    Primary Location
                  </dt>
                  <dd className="mt-1 text-ivory">{siteConfig.baseLocation}</dd>
                  <dd className="mt-1 text-xs leading-relaxed text-ivory/70">
                    Serving {siteConfig.serviceAreasSummary}
                  </dd>
                </div>
              </div>

              {activePhone && (
                <div className="flex items-start gap-3.5">
                  <Phone
                    className="mt-0.5 h-5 w-5 shrink-0 text-brass-light"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold tracking-[0.12em] text-ivory/60 uppercase">
                      Phone &amp; WhatsApp
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`tel:${activePhone.replace(/\s+/g, '')}`}
                        className="text-ivory underline-offset-4 hover:text-brass-light hover:underline"
                      >
                        {activePhone}
                      </a>
                    </dd>
                  </div>
                </div>
              )}

              {activeEmail && (
                <div className="flex items-start gap-3.5">
                  <Mail
                    className="mt-0.5 h-5 w-5 shrink-0 text-brass-light"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold tracking-[0.12em] text-ivory/60 uppercase">
                      Email
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${activeEmail}`}
                        className="break-all text-ivory underline-offset-4 hover:text-brass-light hover:underline"
                      >
                        {activeEmail}
                      </a>
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            {(activePhone || whatsappUrl) && (
              <div className="mt-8 flex flex-wrap gap-3">
                {activePhone && (
                  <a
                    href={`tel:${activePhone.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-charcoal transition-colors hover:bg-stone"
                  >
                    <Phone className="h-4 w-4 text-brass" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                )}
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brass-light/50 px-5 py-2.5 text-sm font-semibold text-brass-light transition-colors hover:bg-brass-light/10"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Connect on WhatsApp</span>
                  </a>
                )}
              </div>
            )}

            {/* Connect With Us (Social Icons) */}
            <div className="mt-7 border-t border-white/12 pt-5">
              <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-ivory/65 uppercase">
                Connect With Us
              </p>
              <SocialConnectBar settings={activeSettings} />
            </div>

            <div className="mt-7 rounded-2xl border border-white/12 bg-white/[0.04] p-5">
              <h4 className="font-display text-lg font-semibold text-ivory">
                What Happens Next
              </h4>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ivory/75 sm:text-sm">
                <li>1. We review your room type, service requirement, and location.</li>
                <li>2. Schedule an on-site visit for measurements and level checks.</li>
                <li>3. Receive a clear scope and material-backed quotation.</li>
              </ul>
            </div>

            {/* Embedded Business Location Map */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-espresso">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold tracking-[0.12em] text-brass-light uppercase">
                    Studio Location
                  </p>
                  <p className="truncate text-sm font-medium text-ivory">
                    {siteConfig.officeName} · {siteConfig.baseLocation}
                  </p>
                </div>
                <a
                  href={activeMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-brass-light/45 px-3.5 py-1.5 text-xs font-semibold text-brass-light transition-colors hover:bg-brass-light/10"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="relative w-full bg-stone">
                <iframe
                  title={`${siteConfig.officeName} — ${siteConfig.brandName} location on Google Maps`}
                  src={siteConfig.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block h-56 w-full border-0 sm:h-60"
                />
              </div>
            </div>
          </aside>

          {/* Enquiry Form */}
          <div className="min-w-0 rounded-3xl border border-sand bg-white p-5 shadow-[0_18px_50px_rgba(28,27,25,0.06)] sm:p-9 lg:col-span-7">
            <p className="text-xs font-medium text-slate-warm">
              Fields marked <span aria-hidden="true" className="font-bold text-brass">*</span>{' '}
              are required.
            </p>

            {!isSupabaseConfigured && (
              <div
                role="note"
                className="mt-4 flex items-start gap-3 rounded-2xl border border-brass/35 bg-brass-soft px-4 py-3 text-xs leading-relaxed text-charcoal sm:text-sm"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-brass"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">
                  Supabase environment variables are not configured in this environment yet. Add{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 text-xs break-all">
                    VITE_SUPABASE_URL
                  </code>{' '}
                  and{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 text-xs break-all">
                    VITE_SUPABASE_PUBLISHABLE_KEY
                  </code>{' '}
                  to enable live database submission.
                </span>
              </div>
            )}

            <form
              noValidate
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
              aria-describedby={`${formId}-status`}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Full Name (required) */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-fullName`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Full Name <span aria-hidden="true" className="text-brass">*</span>
                  </label>
                  <input
                    ref={assignNameRef}
                    id={`${formId}-fullName`}
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="e.g. Rajesh Sharma"
                    value={values.fullName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={showError('fullName') ? 'true' : 'false'}
                    aria-describedby={
                      showError('fullName') ? `${formId}-fullName-error` : undefined
                    }
                    className="field-control"
                  />
                  {showError('fullName') && (
                    <p
                      id={`${formId}-fullName-error`}
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#b42318]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* Phone Number (required) */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-phone`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Phone Number <span aria-hidden="true" className="text-brass">*</span>
                  </label>
                  <input
                    ref={phoneRef}
                    id={`${formId}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={showError('phone') ? 'true' : 'false'}
                    aria-describedby={
                      showError('phone') ? `${formId}-phone-error` : undefined
                    }
                    className="field-control"
                  />
                  {showError('phone') && (
                    <p
                      id={`${formId}-phone-error`}
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#b42318]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {/* Email Address (optional) */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-email`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Email Address <span className="font-normal text-slate-warm">(Optional)</span>
                  </label>
                  <input
                    ref={emailRef}
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={showError('email') ? 'true' : 'false'}
                    aria-describedby={
                      showError('email') ? `${formId}-email-error` : undefined
                    }
                    className="field-control"
                  />
                  {showError('email') && (
                    <p
                      id={`${formId}-email-error`}
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#b42318]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                {/* Service Required */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-service`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Service Required
                  </label>
                  <select
                    id={`${formId}-service`}
                    name="service"
                    value={values.service}
                    onChange={handleChange}
                    aria-invalid="false"
                    className="field-control"
                  >
                    <option value="">Select a service</option>
                    {serviceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                    <option value="Other Interior / Ceiling Work">
                      Other Interior / Ceiling Work
                    </option>
                  </select>
                </div>

                {/* Project Location (optional) */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-location`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Project Location <span className="font-normal text-slate-warm">(Optional)</span>
                  </label>
                  <input
                    id={`${formId}-location`}
                    name="projectLocation"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="e.g. Rajpur Road, Dehradun"
                    value={values.projectLocation}
                    onChange={handleChange}
                    aria-invalid="false"
                    className="field-control"
                  />
                </div>

                {/* Approximate Budget (optional) */}
                <div className="min-w-0">
                  <label
                    htmlFor={`${formId}-budget`}
                    className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                  >
                    Approximate Budget <span className="font-normal text-slate-warm">(Optional)</span>
                  </label>
                  <select
                    id={`${formId}-budget`}
                    name="budget"
                    value={values.budget}
                    onChange={handleChange}
                    aria-invalid="false"
                    className="field-control"
                  >
                    <option value="">Select budget range</option>
                    {budgetOptions.map((range) => (
                      <option key={range} value={range}>
                        {range}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Project Description / Message (optional) */}
              <div>
                <label
                  htmlFor={`${formId}-message`}
                  className="mb-1.5 block text-xs font-semibold tracking-[0.1em] text-charcoal uppercase"
                >
                  Project Description / Message{' '}
                  <span className="font-normal text-slate-warm">(Optional)</span>
                </label>
                <textarea
                  id={`${formId}-message`}
                  name="message"
                  rows={4}
                  placeholder="Share approximate area in sq. ft., property type (home, hotel, showroom, office), and expected timeline..."
                  value={values.message}
                  onChange={handleChange}
                  aria-invalid="false"
                  className="field-control resize-y"
                />
              </div>

              {/* Status notifications */}
              <div id={`${formId}-status`}>
                {submitResult?.type === 'success' && (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-2xl border border-[#18794e]/30 bg-[#edf8f2] px-4 py-3.5 text-sm text-[#115e3b]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <p>{submitResult.message}</p>
                  </div>
                )}

                {submitResult?.type === 'error' && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-2xl border border-[#b42318]/30 bg-[#fef3f2] px-4 py-3.5 text-sm text-[#912018]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0"
                      aria-hidden="true"
                    />
                    <p>{submitResult.message}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-charcoal px-8 py-3 text-sm font-semibold text-ivory shadow-sm transition-all hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Submitting Enquiry…</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 text-brass-light" aria-hidden="true" />
                      <span>Submit Enquiry</span>
                    </>
                  )}
                </button>

                <p className="text-xs text-slate-warm">
                  Your details are submitted privately for quotation purposes only.
                </p>
              </div>
            </form>

            {/* Single polite live region for screen reader announcements */}
            <div aria-live="polite" className="visually-hidden">
              {liveAnnouncement}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
