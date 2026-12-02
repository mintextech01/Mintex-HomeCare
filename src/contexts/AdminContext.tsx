import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from "react";
export type { SiteImages } from "@/config/siteImageConfig";
import { SiteImages, SiteImageKey, defaultSiteImages, pendingSiteImages, bakedSiteImages, imageFingerprint } from "@/config/siteImageConfig";
import { db, getAppAuth } from "@/lib/firebase";
// Public site: Firestore Lite (one-time reads + form submissions). Admin-only work (listeners,
// writes) goes through loadFull(), so the full SDK is never part of the public bundle.
import { doc, collection, getDoc, addDoc } from "firebase/firestore/lite";
import { sendSubmissionEmail, type ResumeFile } from "@/lib/emailAlert";
import { DEFAULT_BLOG_POSTS, type BlogPost } from "@/data/blog";
export type { BlogPost, BlogSection } from "@/data/blog";
/**
 * siteImageData/{key} -> its `fp` field (null if it has none), from one small REST request that
 * reads only that field (Firestore Lite can't limit fields). Runs once, 2 s after the page has
 * loaded, so it never competes with loading the page.
 */
let fingerprintsPromise: Promise<Map<string, string | null>> | null = null;
const siteImageFingerprints = () => {
  fingerprintsPromise ??= (async () => {
    if (document.readyState !== "complete") await new Promise(r => window.addEventListener("load", r, { once: true }));
    await new Promise(r => setTimeout(r, 2000));
    const { VITE_FIREBASE_PROJECT_ID: project, VITE_FIREBASE_API_KEY: key } = import.meta.env;
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/siteImageData?mask.fieldPaths=fp&pageSize=300&key=${key}`);
    if (!res.ok) throw new Error(`siteImageData fingerprints: ${res.status}`);
    const body = await res.json() as { documents?: { name: string; fields?: { fp?: { stringValue?: string } } }[] };
    return new Map((body.documents ?? []).map(d => [d.name.split("/").pop()!, d.fields?.fp?.stringValue ?? null]));
  })();
  return fingerprintsPromise;
};

const loadFull = async () => {
  const [sdk, { fullDb }] = await Promise.all([import("firebase/firestore"), import("@/lib/firestoreFull")]);
  return { ...sdk, fullDb };
};
export interface Testimonial {
  id: string;
  name: string;
  text: string;
  rating: number;
  location: string;
  /** Card label. Older testimonials have none and show as a family story. */
  category?: TestimonialCategory;
  /** Who wrote it, e.g. "Daughter of client" or "Home health aide, 3 years". */
  relationship?: string;
  /** Show the name as initials ("S.K.") for families who don't want their full name public. */
  initialsOnly?: boolean;
}

export type TestimonialCategory = "family" | "client" | "caregiver";

/** One line of the price table on /paying-for-care/cost (amount is free text such as "32" or "30–35"). */
export interface PriceItem {
  id: string;
  label: string;
  amount: string;
  unit: string;
  note: string;
}

/** Admin → Pricing. Prices appear on the website only when showPrices is on AND the line has an amount. */
export interface Pricing {
  showPrices: boolean;
  items: PriceItem[];
  minimumHours: string;
  note: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  photoUrl: string;
  bio: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "home" | "nursing";
}

export interface ContactSubmission {
  id: string;
  type: "contact" | "career";
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  date: string;
  read: boolean;
  status?: "new" | "reviewed" | "interview" | "hired" | "rejected";
  // career application fields
  position?: string;
  coverLetter?: string;
  resumeUrl?: string;
  resumeName?: string;
  resumeStoragePath?: string;
  resumeDataId?: string;
}

export type NewSubmission = Omit<ContactSubmission, "id" | "date" | "read" | "status" | "type"> & { type?: "contact" | "career" };

export interface JobPosition {
  id: string;
  title: string;
  type: string;
  description: string;
  requirements: string;
  active: boolean;
  /** YYYY-MM-DD the position was created in the Admin Dashboard (used for JobPosting.datePosted). */
  postedAt?: string;
  /** Pay range in USD, set in the Admin Dashboard. Shown on the site and in JobPosting.baseSalary. */
  payMin?: number;
  payMax?: number;
  payUnit?: "HOUR" | "YEAR";
}

export interface ContactInfo {
  phone: string;
  fax: string;
  email: string;
  address: string;
  hours: string;
  sectionEyebrow: string;
  sectionHeading: string;
  sectionDescription: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
}

interface AdminContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
  testimonials: Testimonial[];
  setTestimonials: React.Dispatch<React.SetStateAction<Testimonial[]>>;
  teamMembers: TeamMember[];
  setTeamMembers: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  gallery: GalleryImage[];
  setGallery: React.Dispatch<React.SetStateAction<GalleryImage[]>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  submissions: ContactSubmission[];
  setSubmissions: React.Dispatch<React.SetStateAction<ContactSubmission[]>>;
  /** resume: the job applicant's file, attached to the email alert (it is saved separately). */
  addSubmission: (sub: NewSubmission, resume?: ResumeFile) => Promise<string>;
  updateSubmission: (id: string, updates: Partial<ContactSubmission>) => Promise<void>;
  deleteSubmission: (id: string) => Promise<void>;
  jobPositions: JobPosition[];
  setJobPositions: React.Dispatch<React.SetStateAction<JobPosition[]>>;
  /** True once the live job list has been read (or failed); until then jobPositions holds the defaults. */
  jobsLoaded: boolean;
  /** Blog articles (Admin → Blog Articles). Until loaded, the starter posts in src/data/blog.ts. */
  blogPosts: BlogPost[];
  setBlogPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  /** True once the live article list has been read (or failed). */
  blogLoaded: boolean;
  pricing: Pricing;
  setPricing: React.Dispatch<React.SetStateAction<Pricing>>;
  contactInfo: ContactInfo;
  setContactInfo: React.Dispatch<React.SetStateAction<ContactInfo>>;
  siteImages: SiteImages;
  setSiteImages: React.Dispatch<React.SetStateAction<SiteImages>>;
  /** Public site: fetch these site images (no-op in admin mode, where all images are live). */
  requestSiteImages: (keys: readonly SiteImageKey[]) => Promise<void>;
  /** Public site: fetch team members (no-op in admin mode). */
  requestTeamMembers: () => Promise<void>;
}

// ── Default data ──────────────────────────────────────────────────────────────

// Testimonials and team members are added only through the Admin Dashboard,
// so no placeholder people or reviews ever appear on the public site.
const defaultPricing: Pricing = {
  showPrices: false,
  minimumHours: "",
  note: "Prices are a guide. Your exact rate depends on the care plan agreed after your free assessment.",
  items: [
    { id: "hourly",   label: "Hourly care (companion & personal care)", amount: "", unit: "per hour",  note: "" },
    { id: "live-in",  label: "Live-in care",                            amount: "", unit: "per day",   note: "" },
    { id: "24-hour",  label: "24-hour care (caregivers in shifts)",     amount: "", unit: "per hour",  note: "" },
    { id: "nursing",  label: "Skilled nursing visit (RN / LPN)",        amount: "", unit: "per visit", note: "" },
  ],
};

const defaultTestimonials: Testimonial[] = [];

const defaultTeamMembers: TeamMember[] = [];

const defaultJobPositions: JobPosition[] = [
  { id: "1", title: "Home Health Aide (HHA)", type: "Full-time / Part-time", description: "Provide daily living assistance including bathing, dressing, meal preparation, and companionship to clients in their homes. Work closely with care coordinators to follow individualized care plans.", requirements: "Valid HHA certification in NJ, CPR/First Aid certified, reliable transportation, compassionate attitude, minimum 1 year experience preferred.", active: true },
  { id: "2", title: "Certified Nursing Assistant (CNA)", type: "Full-time / Part-time", description: "Deliver hands-on patient care under the supervision of licensed nurses. Monitor vital signs, assist with mobility, and document patient progress.", requirements: "Active CNA certification in NJ, current CPR certification, strong communication skills, ability to lift up to 50 lbs.", active: true },
  { id: "3", title: "Licensed Practical Nurse (LPN)", type: "Full-time", description: "Provide skilled nursing care including medication administration, wound care, and patient education. Coordinate with RNs and physicians on care plans.", requirements: "Active LPN license in NJ, minimum 2 years clinical experience, IV certification preferred, strong assessment skills.", active: true },
  { id: "4", title: "Registered Nurse (RN)", type: "Full-time", description: "Lead patient assessments, develop care plans, supervise CNAs and HHAs, and ensure quality of care delivery. Serve as primary clinical liaison with healthcare providers.", requirements: "Active RN license in NJ, BSN preferred, minimum 3 years home health or clinical experience, excellent leadership skills.", active: true },
  { id: "5", title: "Companion Caregiver", type: "Part-time / Per Diem", description: "Provide friendly companionship, engage clients in social activities, assist with light housekeeping, meal prep, and accompany clients to appointments.", requirements: "High school diploma, compassionate personality, reliable transportation, background check clearance, no certification required.", active: true },
];

const defaultContactInfo: ContactInfo = {
  phone: "(732) 268-5112",
  fax: "(732) 515-9939",
  email: "info@mintexcare.com",
  address: "2163 Oak Tree Road, Suite 204, Edison, NJ 08820",
  hours: "Monday – Friday, 9 AM – 5 PM",
  sectionEyebrow: "Get in touch",
  sectionHeading: "Ready to get started?",
  sectionDescription: "Contact us today for a free, no-obligation consultation. Let us show you why families across New Jersey trust MintexCare.",
  facebookUrl: "https://www.facebook.com/profile.php?id=61566851474928",
  instagramUrl: "https://www.instagram.com/mintexhomecare/",
  linkedinUrl: "",
};

const defaultServices: ServiceItem[] = [
  { id: "h1", title: "Hourly Companion Care", description: "Flexible hourly visits providing companionship, supervision, and assistance with daily activities.", icon: "Clock", category: "home" },
  { id: "h2", title: "Live-in Companion Care", description: "Around-the-clock live-in caregivers for continuous support and peace of mind.", icon: "Home", category: "home" },
  { id: "h3", title: "Post-Surgery Care", description: "Specialized recovery support after surgical procedures to ensure safe and speedy healing.", icon: "Stethoscope", category: "home" },
  { id: "h4", title: "Rehab Support", description: "Assistance during rehabilitation to help regain strength, mobility, and independence.", icon: "Dumbbell", category: "home" },
  { id: "h5", title: "Facility Care", description: "Professional staffing support for skilled nursing facilities and assisted living communities.", icon: "Building2", category: "home" },
  { id: "h6", title: "Family Respite Care", description: "Temporary relief for family caregivers so they can rest and recharge.", icon: "HeartHandshake", category: "home" },
  { id: "h7", title: "Skilled Nursing", description: "Licensed nursing care including medication management, wound care, and health monitoring.", icon: "Syringe", category: "home" },
  { id: "h8", title: "Personal Care", description: "Help with bathing, grooming, dressing, toileting, and other personal hygiene needs.", icon: "Bath", category: "home" },
  { id: "h9", title: "Errand Support", description: "Assistance with grocery shopping, picking up prescriptions, and running essential errands.", icon: "ShoppingBag", category: "home" },
  { id: "h10", title: "Appointment Scheduling", description: "Help coordinating and accompanying clients to medical appointments.", icon: "CalendarCheck", category: "home" },
  { id: "h11", title: "Companionship", description: "Meaningful social interaction, conversation, games, and emotional support to combat loneliness.", icon: "Users", category: "home" },
  { id: "h12", title: "Respite Care", description: "Short-term care to give primary caregivers a much-needed break.", icon: "Timer", category: "home" },
  { id: "h13", title: "Medication Reminder", description: "Timely reminders to ensure medications are taken correctly and on schedule.", icon: "Pill", category: "home" },
  { id: "h14", title: "Housekeeping", description: "Light housekeeping including dusting, vacuuming, tidying, and maintaining a clean living environment.", icon: "SprayCan", category: "home" },
  { id: "h15", title: "Laundry Assistance", description: "Help with washing, drying, folding, and organizing clothes and linens.", icon: "Shirt", category: "home" },
  { id: "h16", title: "Meal Preparation", description: "Nutritious meal planning and cooking based on dietary needs and preferences.", icon: "UtensilsCrossed", category: "home" },
  { id: "n1", title: "Custodial Care", description: "Assistance with activities of daily living for patients in skilled nursing settings.", icon: "Heart", category: "nursing" },
  { id: "n2", title: "Wound Care", description: "Expert wound assessment, treatment, and management to promote healing.", icon: "Bandage", category: "nursing" },
  { id: "n3", title: "Post-Stroke Recovery", description: "Rehabilitation support to help stroke survivors regain function and independence.", icon: "Brain", category: "nursing" },
  { id: "n4", title: "Physical Therapy", description: "Exercise programs and mobility training to restore physical function.", icon: "Footprints", category: "nursing" },
  { id: "n5", title: "Speech Therapy", description: "Communication and swallowing therapy for patients with speech difficulties.", icon: "MessageSquare", category: "nursing" },
  { id: "n6", title: "Occupational Therapy", description: "Helping patients relearn daily tasks and regain independence in everyday activities.", icon: "Hand", category: "nursing" },
];

// ── Row mappers (DB snake_case ↔ TS camelCase) ────────────────────────────────

const fromTestimonialRow = (r: any): Testimonial => ({ id: r.id, name: r.name, text: r.text, rating: r.rating, location: r.location, category: r.category, relationship: r.relationship, initialsOnly: r.initials_only });
const toTestimonialRow = (t: Testimonial) => ({ id: t.id, name: t.name, text: t.text, rating: t.rating, location: t.location, category: t.category, relationship: t.relationship, initials_only: t.initialsOnly });

const fromTeamMemberRow = (r: any): TeamMember => ({ id: r.id, name: r.name, role: r.role, photoUrl: r.photo_url, bio: r.bio });
const toTeamMemberRow = (m: TeamMember) => ({ id: m.id, name: m.name, role: m.role, photo_url: m.photoUrl, bio: m.bio });

const fromGalleryRow = (r: any): GalleryImage => ({ id: r.id, url: r.url, caption: r.caption });
const toGalleryRow = (g: GalleryImage) => ({ id: g.id, url: g.url, caption: g.caption });

const fromServiceRow = (r: any): ServiceItem => ({ id: r.id, title: r.title, description: r.description, icon: r.icon, category: r.category });
const toServiceRow = (s: ServiceItem) => ({ id: s.id, title: s.title, description: s.description, icon: s.icon, category: s.category });

const fromPositionRow = (r: any): JobPosition => ({ id: r.id, title: r.title, type: r.type, description: r.description, requirements: r.requirements, active: r.active });
const toPositionRow = (p: JobPosition) => ({ id: p.id, title: p.title, type: p.type, description: p.description, requirements: p.requirements, active: p.active });

const fromSubmissionRow = (r: any): ContactSubmission => ({ id: r.id, type: r.type ?? "contact", name: r.name, email: r.email, phone: r.phone, service: r.service, message: r.message, date: r.date, read: r.read });
const toSubmissionRow = (s: ContactSubmission) => ({ id: s.id, name: s.name, email: s.email, phone: s.phone, service: s.service, message: s.message, date: s.date, read: s.read });

// ── Firestore Sync Helpers ─────────────

const AdminContext = createContext<AdminContextType | undefined>(undefined);

/**
 * "admin": the Admin Dashboard — real-time listeners on everything, auth, submissions.
 * "public": the public website — one-time reads of the small documents; the heavy
 *   site images and team photos are fetched only when a page asks for them
 *   (requestSiteImages / requestTeamMembers), so visitors don't download data they never see.
 */
export type AdminProviderMode = "admin" | "public";

/** Site data a prerendered page was built with (embedded by scripts/prerender.mjs). */
type PrerenderedSiteData = {
  testimonials: Testimonial[]; teamMembers: TeamMember[]; gallery: GalleryImage[];
  jobPositions: JobPosition[]; jobsLoaded: boolean; pricing: Pricing; contactInfo: ContactInfo;
  blogPosts?: BlogPost[]; blogLoaded?: boolean;
};
const prerenderedSiteData = typeof window !== "undefined"
  ? (window as unknown as { __SITE_DATA__?: PrerenderedSiteData }).__SITE_DATA__
  : undefined;

export const AdminProvider = ({ children, mode = "admin" }: { children: ReactNode; mode?: AdminProviderMode }) => {
  const isPublic = mode === "public";
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(!isPublic);

  // Initialize with the data the prerendered page was built with (so React can take over that HTML
  // as-is), otherwise with defaults until Firebase loads. Fresh data is still read below.
  const built = isPublic ? prerenderedSiteData : undefined;
  const [testimonials, setTestimonialsState] = useState<Testimonial[]>(built?.testimonials ?? defaultTestimonials);
  const [teamMembers, setTeamMembersState] = useState<TeamMember[]>(built?.teamMembers ?? defaultTeamMembers);
  const [gallery, setGalleryState] = useState<GalleryImage[]>(built?.gallery ?? []);
  const [services, setServicesState] = useState<ServiceItem[]>(defaultServices);
  const [submissions, setSubmissionsState] = useState<ContactSubmission[]>([]);
  const [jobPositions, setJobPositionsState] = useState<JobPosition[]>(built?.jobPositions ?? defaultJobPositions);
  const [jobsLoaded, setJobsLoaded] = useState(!isPublic || !!built?.jobsLoaded);
  const [blogPosts, setBlogPostsState] = useState<BlogPost[]>(built?.blogPosts ?? DEFAULT_BLOG_POSTS);
  const [blogLoaded, setBlogLoaded] = useState(!isPublic || !!built?.blogLoaded);
  const [pricing, setPricingState] = useState<Pricing>(built?.pricing ?? defaultPricing);
  const [contactInfo, setContactInfoState] = useState<ContactInfo>(built?.contactInfo ?? defaultContactInfo);
  // Public pages start with a blank placeholder (not the stock defaults) so the stock photo
  // isn't downloaded and then swapped for the uploaded one.
  // Images the build saved as static files are shown straight away (see bakedSiteImages).
  const [siteImages, setSiteImagesState] = useState<SiteImages>(() => isPublic
    ? { ...pendingSiteImages, ...Object.fromEntries(Object.entries(bakedSiteImages).map(([k, v]) => [k, v!.src])) }
    : defaultSiteImages);
  const requestedImageKeys = useRef(new Set<SiteImageKey>());
  const teamRequested = useRef(false);

  // While scripts/prerender.mjs snapshots a page (automated browser only), expose the data it was
  // rendered with, so the build can embed it in the page as window.__SITE_DATA__.
  useEffect(() => {
    if (!isPublic || !navigator.webdriver) return;
    (window as unknown as { __SITE_DATA_SNAPSHOT__: PrerenderedSiteData }).__SITE_DATA_SNAPSHOT__ =
      { testimonials, teamMembers, gallery, jobPositions, jobsLoaded, pricing, contactInfo, blogPosts, blogLoaded };
  }, [isPublic, testimonials, teamMembers, gallery, jobPositions, jobsLoaded, pricing, contactInfo, blogPosts, blogLoaded]);

  // ── Public site: read each small document once (no live listeners, no auth) ──
  useEffect(() => {
    if (!isPublic) return;
    const readOnce = <T,>(name: string, set: (v: T) => void) =>
      getDoc(doc(db, "appData", name))
        .then(d => { if (d.exists()) set(d.data().data as T); })
        .catch(err => console.debug(`[AdminContext] ${name}:`, err?.code ?? err));
    readOnce<Testimonial[]>("testimonials", setTestimonialsState);
    readOnce<GalleryImage[]>("gallery", setGalleryState);
    readOnce<JobPosition[]>("jobPositions", setJobPositionsState).finally(() => setJobsLoaded(true));
    readOnce<BlogPost[]>("blogPosts", setBlogPostsState).finally(() => setBlogLoaded(true));
    readOnce<ContactInfo>("contactInfo", setContactInfoState);
    readOnce<Pricing>("pricing", setPricingState);
  }, [isPublic]);

  const requestSiteImages = useCallback(async (keys: readonly SiteImageKey[]) => {
    if (!isPublic) return;
    const missing = keys.filter(k => !requestedImageKeys.current.has(k));
    if (missing.length === 0) return;
    missing.forEach(k => requestedImageKeys.current.add(k));
    const fetchImages = async (list: SiteImageKey[]) => {
      if (list.length === 0) return;
      const entries = await Promise.all(list.map(async (key) => {
        const baked = bakedSiteImages[key];
        try {
          const snap = await getDoc(doc(db, "siteImageData", key));
          const url = snap.exists() ? (snap.data().url as string | undefined) : undefined;
          // Unchanged since the build: keep the optimized static file.
          if (baked && url && imageFingerprint(url) === baked.fp) return [key, baked.src] as const;
          return [key, url || defaultSiteImages[key]] as const;
        } catch {
          return [key, baked?.src ?? defaultSiteImages[key]] as const;
        }
      }));
      setSiteImagesState(prev => ({ ...prev, ...Object.fromEntries(entries) }));
    };
    // Images without a static copy are needed now. Ones that already show their static copy are only
    // checked for Admin changes once the page has finished loading, using the small `fp` field Admin
    // saves with each image; the image itself is downloaded only if it changed since the build.
    // (The returned promise doesn't wait for that check, so callers can move on to the next images.)
    const bakedKeys = missing.filter(k => bakedSiteImages[k]);
    if (bakedKeys.length) {
      siteImageFingerprints()
        .then(current => fetchImages(bakedKeys.filter(k => {
          const fp = current.get(k);
          // null: saved before fingerprints existed, so it is the version the build copied.
          // undefined: the document is gone, so fetch it to fall back to the default image.
          return fp !== null && fp !== bakedSiteImages[k]!.fp;
        })))
        .catch(() => { /* keep the static copies */ });
    }
    await fetchImages(missing.filter(k => !bakedSiteImages[k]));
  }, [isPublic]);

  const requestTeamMembers = useCallback(async () => {
    if (!isPublic || teamRequested.current) return;
    teamRequested.current = true;
    try {
      const snap = await getDoc(doc(db, "appData", "teamMembers"));
      if (snap.exists()) setTeamMembersState(snap.data().data);
    } catch (err: any) {
      console.debug("[AdminContext] teamMembers:", err?.code ?? err);
    }
  }, [isPublic]);

  // ── Admin Dashboard: auth + real-time listeners ──
  useEffect(() => {
    if (isPublic) return;
    let cancelled = false;
    let unsubAuth = () => {};
    let unsubListeners = () => {};

    // Initialize any missing Firestore documents when the admin logs in.
    // Uses getDoc + setDoc in sequence (no race condition since we await getDoc first).
    const initMissingDoc = async (docName: string, defaultData: any) => {
      const { doc, getDoc, setDoc, fullDb } = await loadFull();
      const snap = await getDoc(doc(fullDb, "appData", docName));
      if (!snap.exists()) {
        await setDoc(doc(fullDb, "appData", docName), { data: defaultData });
      }
    };

    // Submissions are private: only listen while an admin is signed in,
    // so public visitors never open a listener on this collection.
    let unsubSubmissions: (() => void) | null = null;
    const stopSubmissions = () => {
      unsubSubmissions?.();
      unsubSubmissions = null;
    };

    const onUser = async (user: unknown) => {
      const { onSnapshot, collection, fullDb } = await loadFull();
      if (cancelled) return;
      setIsAuthenticated(!!user);
      setIsLoading(false);
      stopSubmissions();
      if (!user) {
        setSubmissionsState([]);
      } else {
        unsubSubmissions = onSnapshot(
          collection(fullDb, "submissions"),
          (snapshot) => {
            const docs = snapshot.docs
              // Exclude chunk documents (they live in submissions/ but are not real submissions)
              .filter(d => !d.data()._chunkOf)
              .map(d => ({ id: d.id, ...d.data() } as ContactSubmission));
            // Sort newest first in JS — avoids needing a Firestore composite index
            docs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setSubmissionsState(docs);
          },
          (error) => {
            console.debug("[AdminContext] submissions listener:", error.code);
          }
        );

        // Initialize each document separately so a failure on one doesn't block others
        initMissingDoc("testimonials", defaultTestimonials).catch(console.error);
        initMissingDoc("teamMembers", defaultTeamMembers).catch(console.error);
        initMissingDoc("gallery", []).catch(console.error);
        initMissingDoc("services", defaultServices).catch(console.error);
        initMissingDoc("submissions", []).catch(console.error);
        initMissingDoc("jobPositions", defaultJobPositions).catch(console.error);
        // First sign-in after the blog moved to Admin: copy the starter articles into Firestore.
        initMissingDoc("blogPosts", DEFAULT_BLOG_POSTS.map(p => ({ ...p, id: p.slug, published: true }))).catch(console.error);
        initMissingDoc("contactInfo", defaultContactInfo).catch(console.error);
        initMissingDoc("pricing", defaultPricing).catch(console.error);
        // siteImages are stored per-key in the "siteImageData" collection — no bulk init needed
      }
    };

    (async () => {
      const auth = await getAppAuth();
      const { onAuthStateChanged } = await import("firebase/auth");
      if (!cancelled) unsubAuth = onAuthStateChanged(auth, onUser);
    })().catch(console.error);

    // Real-time Firestore listeners
    loadFull().then(({ onSnapshot, doc, collection, fullDb }) => {
      if (cancelled) return;
      const unsubTestimonials = onSnapshot(doc(fullDb, "appData", "testimonials"), (d) => {
        if (d.exists()) setTestimonialsState(d.data().data);
      });
      const unsubTeam = onSnapshot(doc(fullDb, "appData", "teamMembers"), (d) => {
        if (d.exists()) setTeamMembersState(d.data().data);
      });
      const unsubGallery = onSnapshot(doc(fullDb, "appData", "gallery"), (d) => {
        if (d.exists()) setGalleryState(d.data().data);
      });
      const unsubServices = onSnapshot(doc(fullDb, "appData", "services"), (d) => {
        if (d.exists()) setServicesState(d.data().data);
      });
      const unsubPositions = onSnapshot(doc(fullDb, "appData", "jobPositions"), (d) => {
        if (d.exists()) setJobPositionsState(d.data().data);
      });
      const unsubBlog = onSnapshot(doc(fullDb, "appData", "blogPosts"), (d) => {
        if (d.exists()) setBlogPostsState(d.data().data);
      });
      const unsubContact = onSnapshot(doc(fullDb, "appData", "contactInfo"), (d) => {
        if (d.exists()) setContactInfoState(d.data().data);
      });
      const unsubPricing = onSnapshot(doc(fullDb, "appData", "pricing"), (d) => {
        if (d.exists()) setPricingState(d.data().data);
      });
      // Each site image lives in its own document: siteImageData/{key} → { url: "..." }
      // This avoids Firestore's 1MB per-document limit when images are stored as base64.
      const unsubImages = onSnapshot(collection(fullDb, "siteImageData"), (snapshot) => {
        setSiteImagesState(prev => {
          const next = { ...prev };
          snapshot.docs.forEach(d => {
            const url = d.data().url;
            if (url) next[d.id as keyof SiteImages] = url;
          });
          return next;
        });
      });
      unsubListeners = () => {
        unsubTestimonials(); unsubTeam(); unsubGallery(); unsubServices();
        unsubPositions(); unsubBlog(); unsubContact(); unsubPricing(); unsubImages();
      };
    }).catch(console.error);

    return () => {
      cancelled = true;
      unsubAuth();
      stopSubmissions();
      unsubListeners();
    };
  }, [isPublic]);

  // ── Wrapped setters: update React state AND sync to Firestore ────────────────

  const updateFirebase = (collectionName: string, data: any) => {
    loadFull().then(({ setDoc, doc, fullDb }) => setDoc(doc(fullDb, "appData", collectionName), { data })).catch((err) => {
      console.error(`[AdminContext] Failed to save "${collectionName}" to Firestore:`, err);
    });
  };

  const setTestimonials = useCallback((action: React.SetStateAction<Testimonial[]>) => {
    setTestimonialsState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("testimonials", next);
      return next;
    });
  }, []);

  const setTeamMembers = useCallback((action: React.SetStateAction<TeamMember[]>) => {
    setTeamMembersState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("teamMembers", next);
      return next;
    });
  }, []);

  const setGallery = useCallback((action: React.SetStateAction<GalleryImage[]>) => {
    setGalleryState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("gallery", next);
      return next;
    });
  }, []);

  const setServices = useCallback((action: React.SetStateAction<ServiceItem[]>) => {
    setServicesState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("services", next);
      return next;
    });
  }, []);

  const setSubmissions = useCallback((action: React.SetStateAction<ContactSubmission[]>) => {
    setSubmissionsState(action);
  }, []);

  const setJobPositions = useCallback((action: React.SetStateAction<JobPosition[]>) => {
    setJobPositionsState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("jobPositions", next);
      return next;
    });
  }, []);

  const setBlogPosts = useCallback((action: React.SetStateAction<BlogPost[]>) => {
    setBlogPostsState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("blogPosts", next);
      return next;
    });
  }, []);

  const setContactInfo = useCallback((action: React.SetStateAction<ContactInfo>) => {
    setContactInfoState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("contactInfo", next);
      return next;
    });
  }, []);

  const setPricing = useCallback((action: React.SetStateAction<Pricing>) => {
    setPricingState(prev => {
      const next = typeof action === "function" ? action(prev) : action;
      updateFirebase("pricing", next);
      return next;
    });
  }, []);

  // setSiteImages only updates local React state.
  // The actual Firestore write is done per-key in ImageField.save() → siteImageData/{key}.
  const setSiteImages = useCallback((action: React.SetStateAction<SiteImages>) => {
    setSiteImagesState(action);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(await getAppAuth(), email, password);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const logout = async () => {
    const { signOut } = await import("firebase/auth");
    await signOut(await getAppAuth());
  };

  const addSubmission = async (sub: NewSubmission, resume?: ResumeFile): Promise<string> => {
    // Firestore rejects undefined values (e.g. resumeName when no resume is attached), so drop them.
    const fields = Object.fromEntries(Object.entries(sub).filter(([, v]) => v !== undefined));
    const newSub = { ...fields, type: sub.type ?? "contact", date: new Date().toISOString(), read: false, status: "new" as const };
    const timeout = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Firestore timeout — check your connection")), 10000)
    );
    const ref = await Promise.race([addDoc(collection(db, "submissions"), newSub), timeout]);
    // Email alert (does not hold up the visitor; the message is already saved for Admin).
    sendSubmissionEmail({ ...sub, type: newSub.type, date: newSub.date }, resume)
      .catch(err => console.debug("[AdminContext] email alert:", err));
    return ref.id;
  };

  const updateSubmission = async (id: string, updates: Partial<ContactSubmission>) => {
    const { updateDoc, doc, fullDb } = await loadFull();
    await updateDoc(doc(fullDb, "submissions", id), updates as Record<string, unknown>);
  };

  const deleteSubmission = async (id: string) => {
    const { deleteDoc, doc, fullDb } = await loadFull();
    await deleteDoc(doc(fullDb, "submissions", id));
  };

  return (
    <AdminContext.Provider value={{
      isAuthenticated, login, logout, isLoading,
      testimonials, setTestimonials,
      teamMembers, setTeamMembers,
      gallery, setGallery,
      services, setServices,
      submissions, setSubmissions, addSubmission, updateSubmission, deleteSubmission,
      jobPositions, setJobPositions, jobsLoaded,
      blogPosts, setBlogPosts, blogLoaded,
      pricing, setPricing,
      contactInfo, setContactInfo,
      siteImages, setSiteImages,
      requestSiteImages, requestTeamMembers,
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
};
