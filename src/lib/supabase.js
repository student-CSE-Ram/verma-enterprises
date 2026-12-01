import { createClient } from '@supabase/supabase-js';

function normalizeSupabaseUrl(raw) {
  const cleaned = (raw || '')
    .trim()
    .replace(/^['"`\u2018-\u201F]+|['"`\u2018-\u201F]+$/g, '')
    .replace(/[\r\n\t\s]+/g, '');
  if (!cleaned) return '';
  try {
    return new URL(cleaned).origin;
  } catch {
    return cleaned.replace(/\/+$/, '');
  }
}

function normalizeSupabaseKey(raw) {
  return (raw || '')
    .trim()
    .replace(/^['"`\u2018-\u201F]+|['"`\u2018-\u201F]+$/g, '')
    .replace(/[\r\n\t\s]+/g, '');
}

const supabaseUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const supabasePublishableKey = normalizeSupabaseKey(
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
const hasInvalidEnvChars =
  /[^\x21-\x7E]/.test(supabaseUrl) ||
  /[^\x21-\x7E]/.test(supabasePublishableKey);

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey && !hasInvalidEnvChars
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

const PROJECT_IMAGES_BUCKET = 'project-images';

function normalizeOptional(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed.length > 0 ? trimmed : null;
}

function slugify(value) {
  const base = (value || 'project')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'project'}-${Date.now().toString(36)}`;
}

export function mapDbProjectToUi(row) {
  const categories =
    Array.isArray(row.categories) && row.categories.length > 0
      ? row.categories
      : [row.primary_category || 'False Ceiling'];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    location: row.location,
    primaryCategory: row.primary_category || categories[0] || 'False Ceiling',
    categories,
    scope: row.scope || '',
    description: row.description || '',
    image: row.image_url,
    alt:
      row.alt_text ||
      `${row.name} — ${row.scope || row.primary_category || 'interior project'} in ${row.location}`,
    featured: Boolean(row.featured),
    displayOrder: row.display_order ?? 100,
    isPublished: row.is_published ?? true,
    createdAt: row.created_at,
  };
}

/**
 * Submit a public customer enquiry into Supabase `public.enquiries`.
 * Uses insert() without select() so anonymous visitors only exercise INSERT
 * permission under strict Row Level Security (no public read access).
 */
export async function submitEnquiry(formData) {
  if (!supabase) {
    return {
      ok: false,
      error:
        'Enquiry service is not connected yet. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment.',
    };
  }

  const payload = {
    full_name: formData.fullName.trim(),
    phone: formData.phone.trim(),
    email: normalizeOptional(formData.email),
    service: normalizeOptional(formData.service),
    project_location: normalizeOptional(formData.projectLocation),
    budget: normalizeOptional(formData.budget),
    message: normalizeOptional(formData.message),
  };

  const { error } = await supabase.from('enquiries').insert([payload]);

  if (error) {
    return {
      ok: false,
      error:
        error.message ||
        'Unable to submit your enquiry right now. Please try again shortly.',
    };
  }

  return { ok: true };
}

/**
 * Fetch published portfolio projects for the public website.
 * Returns { ok, projects } where projects is null if Supabase is unavailable
 * or the projects table hasn't been created yet (triggering graceful local fallback).
 */
export async function fetchPublishedProjects() {
  if (!supabase) {
    return { ok: false, projects: null };
  }

  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, slug, name, location, primary_category, categories, scope, description, image_url, alt_text, featured, display_order, is_published, created_at'
    )
    .eq('is_published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error || !Array.isArray(data) || data.length === 0) {
    return { ok: false, projects: null, error: error?.message };
  }

  return { ok: true, projects: data.map(mapDbProjectToUi) };
}

/* ============================================================================
 * Owner Studio Authentication & Management Helpers (Authenticated Only)
 * ========================================================================== */

export async function signInOwner(email, password) {
  if (hasInvalidEnvChars) {
    return {
      ok: false,
      error:
        'Supabase environment variables contain invalid characters (such as quotes or masked bullets). Re-paste clean values in Vercel and redeploy.',
    };
  }
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured yet.' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { ok: false, error: error.message || 'Invalid credentials.' };
    }

    return { ok: true, session: data.session };
  } catch (err) {
    return {
      ok: false,
      error:
        err?.message ||
        'Network request failed. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel.',
    };
  }
}

export async function signOutOwner() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getOwnerSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export async function fetchAllProjectsForOwner() {
  if (!supabase) {
    return { ok: false, projects: [], error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, slug, name, location, primary_category, categories, scope, description, image_url, alt_text, featured, display_order, is_published, created_at'
    )
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    return { ok: false, projects: [], error: error.message };
  }

  return { ok: true, projects: (data || []).map(mapDbProjectToUi) };
}

export async function uploadProjectImage(file) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  if (!file || !file.type?.startsWith('image/')) {
    return { ok: false, error: 'Please select a valid image file (JPG, PNG, WebP).' };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image must be 5 MB or smaller.' };
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const filePath = `portfolio/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || 'jpg'}`;

  const { error: uploadError } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    return {
      ok: false,
      error:
        uploadError.message ||
        'Image upload failed. Verify storage bucket policies in Supabase.',
    };
  }

  const { data } = supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .getPublicUrl(filePath);

  return { ok: true, url: data.publicUrl };
}

export async function saveProjectRecord(projectInput) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const categories = Array.from(
    new Set(
      [projectInput.primaryCategory, ...(projectInput.categories || [])].filter(
        Boolean
      )
    )
  );

  const row = {
    name: projectInput.name.trim(),
    location: projectInput.location.trim(),
    primary_category: projectInput.primaryCategory,
    categories,
    scope: projectInput.scope.trim(),
    description: projectInput.description.trim(),
    image_url: projectInput.image.trim(),
    alt_text:
      normalizeOptional(projectInput.alt) ||
      `${projectInput.name.trim()} — ${projectInput.scope.trim() || projectInput.primaryCategory} in ${projectInput.location.trim()}`,
    featured: Boolean(projectInput.featured),
    display_order: Number.isFinite(Number(projectInput.displayOrder))
      ? Number(projectInput.displayOrder)
      : 100,
    is_published: projectInput.isPublished ?? true,
  };

  if (projectInput.id && typeof projectInput.id === 'number') {
    const { data, error } = await supabase
      .from('projects')
      .update(row)
      .eq('id', projectInput.id)
      .select()
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, project: mapDbProjectToUi(data) };
  }

  const { data, error } = await supabase
    .from('projects')
    .insert([{ ...row, slug: slugify(row.name) }])
    .select()
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, project: mapDbProjectToUi(data) };
}

export async function deleteProjectRecord(projectId) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function fetchEnquiriesForOwner() {
  if (!supabase) {
    return { ok: false, enquiries: [], error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('enquiries')
    .select(
      'id, full_name, phone, email, service, project_location, budget, message, created_at'
    )
    .order('created_at', { ascending: false });

  if (error) {
    return { ok: false, enquiries: [], error: error.message };
  }

  return { ok: true, enquiries: data || [] };
}

export async function fetchSiteSettings() {
  if (!supabase) {
    return { ok: false, settings: null };
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select(
      'phone, whatsapp_number, email, facebook_url, instagram_url, youtube_url, linkedin_url, google_maps_url'
    )
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) {
    return { ok: false, settings: null };
  }

  return {
    ok: true,
    settings: {
      phone: data.phone || '',
      whatsappNumber: data.whatsapp_number || '',
      email: data.email || '',
      facebookUrl: data.facebook_url || '',
      instagramUrl: data.instagram_url || '',
      youtubeUrl: data.youtube_url || '',
      linkedinUrl: data.linkedin_url || '',
      googleMapsUrl: data.google_maps_url || '',
    },
  };
}

export async function saveSiteSettings(settingsInput) {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const row = {
    id: 1,
    phone: (settingsInput.phone || '').trim(),
    whatsapp_number: (settingsInput.whatsappNumber || '').trim(),
    email: (settingsInput.email || '').trim(),
    facebook_url: (settingsInput.facebookUrl || '').trim(),
    instagram_url: (settingsInput.instagramUrl || '').trim(),
    youtube_url: (settingsInput.youtubeUrl || '').trim(),
    linkedin_url: (settingsInput.linkedinUrl || '').trim(),
    google_maps_url: (settingsInput.googleMapsUrl || '').trim(),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from('site_settings')
    .upsert([row], { onConflict: 'id' });

  if (error) {
    return {
      ok: false,
      error:
        error.message ||
        'Unable to save contact & social links. Make sure add_site_settings.sql has been executed.',
    };
  }

  return { ok: true };
}
