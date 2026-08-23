// ============================================================
// DATABASE TYPES
// Auto-generated from the Supabase schema. When you run
// `supabase gen types typescript`, replace this file with the
// output. These types give compile-time safety for all DB queries.
// ============================================================

export type ContentStatus = 'draft' | 'pending_review' | 'published' | 'archived';
export type UserRole = 'super_admin' | 'admin' | 'editor' | 'contributor';
export type InstituteType = 'madrasah' | 'university' | 'hifz_center' | 'language_school' | 'online' | 'dawah_center' | 'other';
export type EntityType = 'mosque' | 'institute' | 'speaker' | 'class' | 'event' | 'user' | 'submission';
export type LogAction = 'created' | 'updated' | 'deleted' | 'published' | 'archived' | 'approved' | 'rejected' | 'imported' | 'role_assigned' | 'role_removed' | 'login' | 'logout';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected' | 'needs_revision';

// ============================================================
// LOCATION TABLES
// ============================================================

export interface Division {
  id: string;
  name: string;
  name_bn: string;
  slug: string;
  country: string;
  created_at: string;
}

export interface District {
  id: string;
  division_id: string;
  name: string;
  name_bn: string;
  slug: string;
  created_at: string;
  // Joined relations
  division?: Division;
}

export interface Area {
  id: string;
  district_id: string;
  name: string;
  name_bn: string;
  slug: string;
  created_at: string;
  // Joined relations
  district?: District;
}

// ============================================================
// USER TABLES
// ============================================================

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined relations
  user_roles?: UserRoleRecord[];
}

export interface UserRoleRecord {
  id: string;
  user_id: string;
  role: UserRole;
  assigned_by: string | null;
  assigned_at: string;
  // Joined relations
  profile?: Profile;
  assigned_by_profile?: Profile;
}

// ============================================================
// MOSQUE
// ============================================================

export interface Mosque {
  id: string;
  name: string;
  name_ar: string | null;
  name_bn: string | null;
  slug: string;
  description: string | null;
  established_year: number | null;
  division_id: string | null;
  district_id: string | null;
  area_id: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  youtube: string | null;
  social_links: Record<string, string>;
  cover_image_url: string | null;
  status: ContentStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  division?: Division;
  district?: District;
  area?: Area;
  prayer_times?: MosquePrayerTimes;
  jummah_times?: MosqueJummahTime[];
  classes?: Class[];
  photos?: Photo[];
  speakers?: Speaker[];
}

export interface MosquePrayerTimes {
  id: string;
  mosque_id: string;
  fajr: string | null;
  fajr_iqama: string | null;
  dhuhr: string | null;
  dhuhr_iqama: string | null;
  asr: string | null;
  asr_iqama: string | null;
  maghrib: string | null;
  maghrib_iqama: string | null;
  isha: string | null;
  isha_iqama: string | null;
  updated_at: string;
}

export interface MosqueJummahTime {
  id: string;
  mosque_id: string;
  slot: 1 | 2 | 3;
  time: string;
  khateeb: string | null;
  language: string;
  notes: string | null;
}

// ============================================================
// INSTITUTE
// ============================================================

export interface Institute {
  id: string;
  name: string;
  name_bn: string | null;
  slug: string;
  description: string | null;
  institute_type: InstituteType;
  established_year: number | null;
  division_id: string | null;
  district_id: string | null;
  area_id: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  social_links: Record<string, string>;
  cover_image_url: string | null;
  status: ContentStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  division?: Division;
  district?: District;
  area?: Area;
  programs?: InstituteProgram[];
  photos?: Photo[];
}

export interface InstituteProgram {
  id: string;
  institute_id: string;
  name: string;
  description: string | null;
  duration: string | null;
  language: string | null;
  is_active: boolean;
  created_at: string;
}

// ============================================================
// SPEAKER
// ============================================================

export interface Speaker {
  id: string;
  name: string;
  name_bn: string | null;
  name_ar: string | null;
  slug: string;
  bio: string | null;
  photo_url: string | null;
  expertise: string[];
  organisations: string[];
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  youtube: string | null;
  social_links: Record<string, string>;
  status: ContentStatus;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined relations
  mosques?: Mosque[];
  classes?: Class[];
  upcoming_events?: Event[];
}

export interface SpeakerMosque {
  id: string;
  speaker_id: string;
  mosque_id: string;
  role: string;
  is_primary: boolean;
  // Joined
  mosque?: Mosque;
  speaker?: Speaker;
}

// ============================================================
// CLASSES & EVENTS
// ============================================================

export interface Class {
  id: string;
  mosque_id: string | null;
  institute_id: string | null;
  name: string;
  description: string | null;
  teacher: string | null;
  teacher_id: string | null;
  schedule: string | null;
  language: string;
  is_online: boolean;
  meeting_link: string | null;
  status: ContentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  mosque?: Mosque;
  institute?: Institute;
  teacher_profile?: Speaker;
}

export interface Event {
  id: string;
  mosque_id: string | null;
  institute_id: string | null;
  name: string;
  description: string | null;
  event_type: string | null;
  start_date: string | null;
  end_date: string | null;
  venue_name: string | null;
  address: string | null;
  is_online: boolean;
  meeting_link: string | null;
  cover_image_url: string | null;
  status: ContentStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  mosque?: Mosque;
  institute?: Institute;
  speakers?: EventSpeaker[];
}

export interface EventSpeaker {
  id: string;
  event_id: string;
  speaker_id: string | null;
  name: string | null;
  topic: string | null;
  speaker?: Speaker;
}

// ============================================================
// PHOTOS
// ============================================================

export interface Photo {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  url: string;
  storage_path: string;
  caption: string | null;
  sort_order: number;
  uploaded_by: string | null;
  created_at: string;
}

// ============================================================
// SUBMISSIONS
// ============================================================

export interface Submission {
  id: string;
  submitted_by: string;
  entity_type: EntityType;
  entity_id: string | null;
  action: 'create' | 'update';
  proposed_data: Record<string, unknown>;
  status: SubmissionStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  reviewer_notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  submitter?: Profile;
  reviewer?: Profile;
}

// ============================================================
// ACTIVITY LOGS
// ============================================================

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: LogAction;
  entity_type: EntityType | null;
  entity_id: string | null;
  entity_name: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
  // Joined
  user?: Profile;
}

// ============================================================
// API / UI HELPERS
// ============================================================

// Pagination params used across all list endpoints
export interface PaginationParams {
  page: number;
  limit: number;
}

// Common filter params for directory pages
export interface DirectoryFilters {
  division?: string;
  district?: string;
  area?: string;
  search?: string;
  status?: ContentStatus;
}

// Stats shown on the homepage — all counts from the DB
export interface DirectoryStats {
  mosques: number;
  institutes: number;
  speakers: number;
}
