// ============================================================
// ZOD VALIDATION SCHEMAS
// Used by React Hook Form + API routes for consistent validation.
// Defining schemas here (not in components) keeps forms thin.
// ============================================================

import { z } from 'zod';

// ============================================================
// MOSQUE
// ============================================================

export const MosqueFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200),
  name_ar: z.string().max(200).optional().nullable(),
  name_bn: z.string().max(200).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  established_year: z
    .number()
    .int()
    .min(600, 'Year seems too early')
    .max(new Date().getFullYear())
    .optional()
    .nullable(),

  // Location
  division_id: z.string().uuid().optional().nullable(),
  district_id: z.string().uuid().optional().nullable(),
  area_id: z.string().uuid().optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  latitude: z
    .number()
    .min(-90)
    .max(90)
    .optional()
    .nullable(),
  longitude: z
    .number()
    .min(-180)
    .max(180)
    .optional()
    .nullable(),

  // Media
  cover_image_url: z.string().url().optional().nullable().or(z.literal('')),

  // Contact
  phone: z.string().max(20).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  website: z.string().url().optional().nullable().or(z.literal('')),
  facebook: z.string().url().optional().nullable().or(z.literal('')),
  instagram: z.string().url().optional().nullable().or(z.literal('')),
  twitter: z.string().url().optional().nullable().or(z.literal('')),
  youtube: z.string().url().optional().nullable().or(z.literal('')),

  status: z.enum(['draft', 'pending_review', 'published', 'archived']).default('draft'),
});

export type MosqueFormValues = z.infer<typeof MosqueFormSchema>;

// Prayer times — all fields optional (mosque might not have complete data yet)
export const PrayerTimesSchema = z.object({
  fajr: z.string().max(20).optional().nullable(),
  fajr_iqama: z.string().max(20).optional().nullable(),
  dhuhr: z.string().max(20).optional().nullable(),
  dhuhr_iqama: z.string().max(20).optional().nullable(),
  asr: z.string().max(20).optional().nullable(),
  asr_iqama: z.string().max(20).optional().nullable(),
  maghrib: z.string().max(20).optional().nullable(),
  maghrib_iqama: z.string().max(20).optional().nullable(),
  isha: z.string().max(20).optional().nullable(),
  isha_iqama: z.string().max(20).optional().nullable(),
});

export type PrayerTimesValues = z.infer<typeof PrayerTimesSchema>;

// ============================================================
// INSTITUTE
// ============================================================

export const InstituteFormSchema = z.object({
  name: z.string().min(2).max(200),
  name_bn: z.string().max(200).optional().nullable(),
  description: z.string().max(5000).optional().nullable(),
  institute_type: z.enum([
    'madrasah', 'university', 'hifz_center', 'language_school', 'online', 'dawah_center', 'other',
  ]).default('other'),
  established_year: z
    .number()
    .int()
    .min(600)
    .max(new Date().getFullYear())
    .optional()
    .nullable(),

  division_id: z.string().uuid().optional().nullable(),
  district_id: z.string().uuid().optional().nullable(),
  area_id: z.string().uuid().optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),

  // Media
  cover_image_url: z.string().url().optional().nullable().or(z.literal('')),

  phone: z.string().max(20).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  website: z.string().url().optional().nullable().or(z.literal('')),
  facebook: z.string().url().optional().nullable().or(z.literal('')),
  instagram: z.string().url().optional().nullable().or(z.literal('')),
  twitter: z.string().url().optional().nullable().or(z.literal('')),
  youtube: z.string().url().optional().nullable().or(z.literal('')),

  status: z.enum(['draft', 'pending_review', 'published', 'archived']).default('draft'),
});

export type InstituteFormValues = z.infer<typeof InstituteFormSchema>;

// ============================================================
// SPEAKER
// ============================================================

export const SpeakerFormSchema = z.object({
  name: z.string().min(2).max(200),
  name_bn: z.string().max(200).optional().nullable(),
  name_ar: z.string().max(200).optional().nullable(),
  bio: z.string().max(5000).optional().nullable(),
  expertise: z.array(z.string()).default([]),
  organisations: z.array(z.string()).default([]),

  // Media
  photo_url: z.string().url().optional().nullable().or(z.literal('')),

  phone: z.string().max(20).optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  website: z.string().url().optional().nullable().or(z.literal('')),
  facebook: z.string().url().optional().nullable().or(z.literal('')),
  instagram: z.string().url().optional().nullable().or(z.literal('')),
  twitter: z.string().url().optional().nullable().or(z.literal('')),
  youtube: z.string().url().optional().nullable().or(z.literal('')),

  status: z.enum(['draft', 'pending_review', 'published', 'archived']).default('draft'),
});

export type SpeakerFormValues = z.infer<typeof SpeakerFormSchema>;

// ============================================================
// AUTH
// ============================================================

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginValues = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  full_name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
});

export type RegisterValues = z.infer<typeof RegisterSchema>;

// ============================================================
// BULK IMPORT
// ============================================================

// Each row from a mosque CSV import
export const MosqueImportRowSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  name_bn: z.string().optional(),
  name_ar: z.string().optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  area: z.string().optional(),
  address: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  website: z.string().optional(),
  fajr: z.string().optional(),
  dhuhr: z.string().optional(),
  asr: z.string().optional(),
  maghrib: z.string().optional(),
  isha: z.string().optional(),
});

export type MosqueImportRow = z.infer<typeof MosqueImportRowSchema>;

export const SpeakerImportRowSchema = z.object({
  name: z.string().min(1),
  name_bn: z.string().optional(),
  bio: z.string().optional(),
  expertise: z.string().optional(),  // Comma-separated
  organisations: z.string().optional(),  // Comma-separated
  facebook: z.string().optional(),
  youtube: z.string().optional(),
});

export type SpeakerImportRow = z.infer<typeof SpeakerImportRowSchema>;
