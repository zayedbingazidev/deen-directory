// ============================================================
// UTILITY FUNCTIONS
// Small, reusable helpers used throughout the application.
// ============================================================

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merges Tailwind classes safely, handling conditional class names.
// Usage: cn('base-class', condition && 'conditional-class', 'another-class')
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Converts a string to a URL-safe slug.
// "Baitul Mukarram Mosque" → "baitul-mukarram-mosque"
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')  // Remove non-word chars except spaces and hyphens
    .replace(/[\s_]+/g, '-')   // Replace spaces/underscores with hyphens
    .replace(/-+/g, '-')       // Collapse multiple hyphens
    .replace(/^-|-$/g, '');    // Trim leading/trailing hyphens
}

// Formats a number with commas for display (e.g. 1000 → "1,000")
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-BD').format(num);
}

// Returns a relative time string ("2 hours ago", "3 days ago")
export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 30) return date.toLocaleDateString('en-BD');
  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  return 'Just now';
}

// Truncates text to a maximum length, adding "…" if truncated
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + '…';
}

// Builds a canonical URL for a mosque detail page
// Example: /mosques/dhaka/mirpur/baitul-aman
export function getMosqueUrl(
  divisionSlug: string,
  districtSlug: string,
  mosqueSlug: string
): string {
  return `/mosques/${divisionSlug}/${districtSlug}/${mosqueSlug}`;
}

// Builds a canonical URL for an institute detail page
export function getInstituteUrl(
  divisionSlug: string,
  districtSlug: string,
  instituteSlug: string
): string {
  return `/institutes/${divisionSlug}/${districtSlug}/${instituteSlug}`;
}

// Builds a canonical URL for a speaker detail page
export function getSpeakerUrl(speakerSlug: string): string {
  return `/speakers/${speakerSlug}`;
}

// Generates a Supabase storage public URL for a given bucket and path
export function getStorageUrl(bucket: string, path: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${path}`;
}

// Validates that a value is a valid latitude (-90 to 90)
export function isValidLatitude(lat: number): boolean {
  return lat >= -90 && lat <= 90;
}

// Validates that a value is a valid longitude (-180 to 180)
export function isValidLongitude(lng: number): boolean {
  return lng >= -180 && lng <= 180;
}

// Maps a content status to a display label and color
export function getStatusBadge(status: string): {
  label: string;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
} {
  switch (status) {
    case 'published':
      return { label: 'Published', variant: 'default' };
    case 'draft':
      return { label: 'Draft', variant: 'secondary' };
    case 'pending_review':
      return { label: 'Pending Review', variant: 'outline' };
    case 'archived':
      return { label: 'Archived', variant: 'destructive' };
    default:
      return { label: status, variant: 'secondary' };
  }
}

// Maps a user role to a display label
export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    editor: 'Editor',
    contributor: 'Contributor',
  };
  return labels[role] || role;
}

// Prayer name labels for display
export const PRAYER_NAMES = [
  { key: 'fajr', label: 'Fajr', icon: '🌙' },
  { key: 'dhuhr', label: 'Dhuhr', icon: '☀️' },
  { key: 'asr', label: 'Asr', icon: '🌤️' },
  { key: 'maghrib', label: 'Maghrib', icon: '🌅' },
  { key: 'isha', label: 'Isha', icon: '🌃' },
] as const;

// Bangladesh divisions for location selectors
// Used in forms and filters when DB query isn't available
export const BD_DIVISIONS = [
  { value: 'dhaka', label: 'Dhaka' },
  { value: 'chattogram', label: 'Chattogram' },
  { value: 'rajshahi', label: 'Rajshahi' },
  { value: 'khulna', label: 'Khulna' },
  { value: 'barisal', label: 'Barisal' },
  { value: 'sylhet', label: 'Sylhet' },
  { value: 'rangpur', label: 'Rangpur' },
  { value: 'mymensingh', label: 'Mymensingh' },
] as const;
