/**
 * Centralized business & contact configuration for Pradeep Verma Interiors.
 * Defaults can be overridden dynamically from Supabase `public.site_settings`
 * via Owner Studio without editing code.
 */
export const siteConfig = {
  brandName: 'Pradeep Verma Interiors',
  officeName: 'Verma Enterprises',
  contractorName: 'Pradeep Verma',
  roleTitle: 'False Ceiling & Interior Contractor',
  baseLocation: 'Dehradun, Uttarakhand, India',
  serviceAreas: [
    'Dehradun',
    'Haridwar',
    'Mussoorie',
    'Lansdowne',
    'Rudraprayag',
    'Bhimtal',
  ],
  serviceAreasSummary:
    'Dehradun · Haridwar · Mussoorie · Lansdowne · Rudraprayag · Bhimtal',
  googleMapsUrl:
    'https://www.google.com/maps/place/Verma+Enterprises/@30.2932386,78.0174099,17z/data=!3m1!4b1!4m6!3m5!1s0x39092bc061747a01:0xe4ee9f75b22f27f4!8m2!3d30.2932386!4d78.0174099!16s%2Fg%2F11p320j87n',
  googleMapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3444.7!2d78.0174099!3d30.2932386!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39092bc061747a01%3A0xe4ee9f75b22f27f4!2sVerma%20Enterprises!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',

  // Verified business contact details
  phone: '+91 95571 60490',
  whatsappNumber: '919557160490',
  email: '',

  // Editable social/connecting links (populated by owner via Owner Studio)
  facebookUrl: '',
  instagramUrl: '',
  youtubeUrl: '',
  linkedinUrl: '',
};

export function normalizeExternalUrl(rawUrl) {
  const trimmed = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getWhatsAppUrl(
  customMessage,
  numberOverride = siteConfig.whatsappNumber
) {
  const raw = numberOverride || siteConfig.whatsappNumber;
  if (!raw) return null;
  let digits = String(raw).replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10) digits = `91${digits}`;
  const text = customMessage
    ? `?text=${encodeURIComponent(customMessage)}`
    : '';
  return `https://wa.me/${digits}${text}`;
}
