import {
  Bath, HeartHandshake, Clock, Home, Coffee, Activity, Stethoscope, Dumbbell, Bandage, Pill, Brain,
  Hand, MessagesSquare, Syringe,
  type LucideIcon,
} from "lucide-react";

/**
 * The individual service pages (/services/{slug}): one naming set used by the routes, SEO tags,
 * footer, Services hub and homepage cards. Long page content lives in servicePages.tsx (loaded
 * only with the service page itself), keyed by the same slug.
 */
export type ServiceGroup = "in-home" | "clinical" | "nursing";

export interface ServiceIndexEntry {
  slug: string;
  name: string;
  /** One sentence for cards and link lists. */
  short: string;
  group: ServiceGroup;
  icon: LucideIcon;
  metaTitle: string;
  metaDescription: string;
}

export const SERVICE_GROUP_LABEL: Record<ServiceGroup, string> = {
  "in-home": "In-Home Care",
  clinical: "Specialized Care",
  nursing: "Nursing Care at Home",
};

/** Display order of the groups: menus, Services hub, area pages. */
export const SERVICE_GROUPS: ServiceGroup[] = ["in-home", "clinical", "nursing"];

/** Every service page (15), in three flat groups: no service is nested under another. */
export const ALL_SERVICES: ServiceIndexEntry[] = [
  {
    slug: "personal-care",
    name: "Personal Care",
    short: "Respectful help with bathing, dressing, grooming, toileting and moving safely around the home.",
    group: "in-home",
    icon: Bath,
    metaTitle: "Personal Care at Home in NJ | Bathing & Dressing Help | MintexCare",
    metaDescription: "Gentle help with bathing, dressing, grooming, toileting and moving safely at home. Certified, RN-supervised caregivers across New Jersey. Free in-home assessment.",
  },
  {
    slug: "companion-care",
    name: "Companion & Homemaking",
    short: "Friendly company plus light housekeeping, meals, laundry, errands and rides to appointments.",
    group: "in-home",
    icon: HeartHandshake,
    metaTitle: "Companion Care for Seniors in NJ | Homemaking | MintexCare",
    metaDescription: "Friendly company, meals, light housekeeping, laundry, errands and escorts to appointments for seniors at home in New Jersey. Licensed and RN-supervised.",
  },
  {
    slug: "hourly-care",
    name: "Hourly Care",
    short: "Flexible visits from a few hours a week to daily shifts, scheduled around your routine.",
    group: "in-home",
    icon: Clock,
    metaTitle: "Hourly Home Care in NJ | Flexible Caregiver Visits | MintexCare",
    metaDescription: "Hourly home care in New Jersey, from a few hours a week to daily visits. Mornings, evenings, weekends or overnight. Licensed, RN-supervised caregivers.",
  },
  {
    slug: "live-in-24-hour-care",
    name: "Live-In & 24-Hour Care",
    short: "Round-the-clock support at home with a live-in caregiver or rotating 24-hour shifts.",
    group: "in-home",
    icon: Home,
    metaTitle: "Live-In & 24-Hour Home Care in NJ | MintexCare",
    metaDescription: "Live-in caregivers or awake 24-hour shifts for seniors who shouldn't be alone, across New Jersey. Nurse-supervised care plans. Free in-home assessment.",
  },
  {
    slug: "respite-care",
    name: "Respite Care",
    short: "Short-term care that gives family caregivers time to rest, work or travel.",
    group: "in-home",
    icon: Coffee,
    metaTitle: "Respite Care for Family Caregivers in NJ | MintexCare",
    metaDescription: "A trained caregiver covers for a few hours, a weekend or several weeks, so family caregivers in New Jersey can rest, work or travel. Free in-home assessment.",
  },
  {
    slug: "post-surgery-care",
    name: "Post-Surgery & Hospital-to-Home",
    short: "Safe recovery at home after surgery or a hospital stay, from discharge day onward.",
    group: "clinical",
    icon: Activity,
    metaTitle: "Post-Surgery & Hospital-to-Home Care in NJ | MintexCare",
    metaDescription: "Help on discharge day and through recovery at home in New Jersey: mobility, fall prevention, medication reminders and nurse visits when ordered. Free assessment.",
  },
  {
    slug: "skilled-nursing",
    name: "Skilled Nursing (RN / LPN)",
    short: "Licensed RNs and LPNs for assessments, chronic condition care and medical tasks at home.",
    group: "clinical",
    icon: Stethoscope,
    metaTitle: "Skilled Nursing at Home in NJ | RN & LPN Care | MintexCare",
    metaDescription: "New Jersey-licensed RNs and LPNs at home: assessments, chronic condition care, wound care, IV therapy and medication management, following your doctor's orders.",
  },
  {
    slug: "therapy-support",
    name: "Rehab & Therapy Support",
    short: "Help rebuilding strength, mobility and independence alongside physical, occupational and speech therapy.",
    group: "clinical",
    icon: Dumbbell,
    metaTitle: "Rehab & Therapy Support at Home in NJ | MintexCare",
    metaDescription: "Help practicing physical, occupational and speech therapy goals at home in New Jersey after surgery, stroke, a fall or illness. Works with licensed therapists.",
  },
  {
    slug: "dementia-care",
    name: "Alzheimer's & Dementia Care",
    short: "Patient, specially trained caregivers who keep loved ones with memory loss safe, calm and engaged at home.",
    group: "clinical",
    icon: Brain,
    metaTitle: "Alzheimer's & Dementia Care at Home in NJ | MintexCare",
    metaDescription: "In-home dementia care in New Jersey from caregivers trained in dementia care: supervision, calm routines, personal care and wandering prevention. Free assessment.",
  },

  // ── Nursing Care at Home: the same six services, in the same order, as the homepage cards ──
  {
    slug: "physical-therapy",
    name: "Physical Therapy Support",
    short: "Help following the physical therapist's home exercise plan to rebuild strength, balance and mobility.",
    group: "nursing",
    icon: Dumbbell,
    metaTitle: "Physical Therapy Support at Home in NJ | MintexCare",
    metaDescription: "Help with home exercise programs, walking practice and fall prevention in New Jersey, following your licensed physical therapist's plan. Free in-home assessment.",
  },
  {
    slug: "occupational-therapy",
    name: "Occupational Therapy Support",
    short: "Practice with dressing, bathing, cooking and other daily tasks to regain independence at home.",
    group: "nursing",
    icon: Hand,
    metaTitle: "Occupational Therapy Support at Home in NJ | MintexCare",
    metaDescription: "Practice dressing, bathing, cooking and daily routines safely at home in New Jersey, following your licensed occupational therapist's plan. Free assessment.",
  },
  {
    slug: "speech-therapy",
    name: "Speech Therapy Support",
    short: "Support with speech, communication and swallowing exercises between therapy sessions.",
    group: "nursing",
    icon: MessagesSquare,
    metaTitle: "Speech Therapy Support at Home in NJ | MintexCare",
    metaDescription: "Help practicing speech, communication and swallowing exercises at home in New Jersey, following your licensed speech-language pathologist's plan.",
  },
  {
    slug: "iv-therapy",
    name: "IV Therapy at Home",
    short: "IV infusion at home by licensed nurses, following your physician's orders.",
    group: "nursing",
    icon: Syringe,
    metaTitle: "IV Therapy at Home in NJ | Licensed Nurses | MintexCare",
    metaDescription: "IV antibiotics, IV hydration and IV and PICC line care at home in New Jersey, given by licensed RNs and LPNs as your doctor orders. Free in-home assessment.",
  },
  {
    slug: "wound-care",
    name: "Wound Care at Home",
    short: "Nurse-led wound assessment, dressing changes and treatment at home, following your physician's orders.",
    group: "nursing",
    icon: Bandage,
    metaTitle: "Wound Care at Home in NJ | Licensed Nurses | MintexCare",
    metaDescription: "Surgical, pressure and diabetic wound care at home in New Jersey by licensed RNs and LPNs, following your doctor's orders. Free in-home assessment.",
  },
  {
    slug: "medication-management",
    name: "Medication Management",
    short: "Medication reviews, organizing, reminders and nurse oversight so every dose is taken right.",
    group: "nursing",
    icon: Pill,
    metaTitle: "Medication Management for Seniors at Home in NJ | MintexCare",
    metaDescription: "Nurse medication reviews, weekly pill organizers, reminders and monitoring at home in New Jersey, so doses aren't missed or doubled. Free in-home assessment.",
  },
];

/** The main service pages: menus, Services hub, footer and form dropdowns. */
export const SERVICE_INDEX: ServiceIndexEntry[] = ALL_SERVICES;

/** "Service needed" options for the contact forms: the same names as the service pages. */
export const CONTACT_SERVICE_OPTIONS = [...SERVICE_INDEX.map(s => s.name), "Facility Staffing", "Not sure / Other"];

export const SERVICE_PATHS = ALL_SERVICES.map(s => `/services/${s.slug}`);

export const serviceBySlug = (slug: string) => ALL_SERVICES.find(s => s.slug === slug);
