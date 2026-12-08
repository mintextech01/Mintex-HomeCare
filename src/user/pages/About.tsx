import PhotoFacts from "@/components/PhotoFacts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { usePageImages } from "@/hooks/usePageImages";
import { useEffect } from "react";
import {
  Target, Eye, Heart, Check, Users, MapPin, Award,
  ShieldCheck, Clock, Star,
} from "lucide-react";
import {
  Badge, TwoTone, SectionHead, PillLink, SoftPill, Crumbs, CtaPanel,
  CARD, ICON_CIRCLE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

/**
 * About Us, in the homepage design language (shared pieces from components/site/ui):
 * badge + two-tone headings, framed photos, white cards with thin borders, mist-blue CTA panel.
 * No grey bands, no hover motion. Wording unchanged.
 */

const stats = [
  { value: "500+", label: "Families served",     icon: Users       },
  { value: "10+",  label: "Years of experience", icon: Award       },
  { value: "99%",  label: "Client satisfaction", icon: Star        },
  { value: "Mon–Fri", label: "Office hours, 9 AM – 5 PM", icon: Clock },
];

const values = [
  { label: "Compassion",     desc: "We treat every client like family."           },
  { label: "Integrity",      desc: "Honest, transparent care you can count on."   },
  { label: "Excellence",     desc: "High standards in every service we deliver."  },
  { label: "Respect",        desc: "Dignity and privacy for every individual."    },
  { label: "Accountability", desc: "We take ownership of outcomes."               },
];

const About = () => {
  const { teamMembers, siteImages, requestTeamMembers, contactInfo } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  usePageImages("/about", ["aboutPageHero"]);
  useEffect(() => { requestTeamMembers(); }, [requestTeamMembers]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-hidden">

        {/* ══════════════════════════════════════
            HERO — breadcrumb, badge, two-tone title, pill buttons; framed photo on the right
        ══════════════════════════════════════ */}
        <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 xl:gap-16 items-center">

              {/* LEFT: Text */}
              <div>
                <Crumbs items={[{ label: "Home", to: "/" }, { label: "About Us" }]} />

                <Badge>Who we are</Badge>

                <TwoTone as="h1" size="hero" breakLine light="Caring for NJ families" bold="since 2014" className="mb-5" />

                <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed mb-8 max-w-[520px]`}>
                  MintexCare is a trusted home healthcare agency based in Edison, New Jersey,
                  dedicated to providing compassionate, high-quality care to individuals
                  in the comfort of their own homes.
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
                  <PillLink to="/contact">Get in Touch</PillLink>
                  <SoftPill to="/services">Our Services</SoftPill>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  {[
                    { icon: ShieldCheck, label: "NJ State Licensed" },
                    { icon: Award,       label: "Bonded & Insured"  },
                    { icon: MapPin,      label: "Serving All 21 NJ Counties" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className={`flex items-center gap-2 text-sm font-semibold ${TEXT_INK} opacity-85`}>
                      <Icon className="w-4 h-4 text-primary" />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT: original size (fills the column, 560px tall) in the homepage About photo frame
                  (white rim, rounded corners, soft shadow) + the promise line */}
              <div className="relative">
                <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
                  <div className="relative rounded-[26px] overflow-hidden aspect-[4/5] max-h-[560px] lg:aspect-auto lg:h-[544px]">
                    <img
                      src={siteImages.aboutPageHero}
                      alt="MintexCare caregiver with patient"
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                </div>
                <div className="mt-6">
                  <p className={`text-sm font-semibold ${TEXT_MUTED} mb-1`}>Our promise</p>
                  <p className={`text-lg font-bold ${TEXT_INK} leading-snug`}>Dignified, personalized care in the comfort of home.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            STATS — four numbers in one white panel
        ══════════════════════════════════════ */}
        <section className="pb-12 md:pb-16">
          <div className="container mx-auto px-6 md:px-10">
            <ul className={`grid grid-cols-2 lg:grid-cols-4 rounded-3xl ${CARD} overflow-hidden`}>
              {stats.map(({ value, label }, i) => (
                <li key={label}
                  className={[
                    "px-5 py-6 md:px-7 md:py-7",
                    i % 2 === 1 ? `border-l ${LINE}` : "",
                    i >= 2 ? `border-t lg:border-t-0 ${LINE}` : "",
                    i === 2 ? "lg:border-l" : "",
                  ].join(" ")}>
                  <span className="block text-2xl md:text-[28px] font-bold text-primary leading-none">{value}</span>
                  <span className={`block text-sm ${TEXT_MUTED} leading-snug mt-2`}>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══════════════════════════════════════
            OUR STORY — framed photo left, text right
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">

              {/* Original size (fills the column) in the homepage About photo frame */}
              <div className="relative">
                <div className={`rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
                  <div className="relative rounded-[26px] overflow-hidden">
                    <img
                      src={siteImages.aboutPageStory}
                      alt="MintexCare team providing home care"
                      className="w-full h-[404px] md:h-[504px] object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
                <PhotoFacts plain facts={[{ icon: ShieldCheck, title: "NJ State Licensed", text: "Bonded & insured" }]} />
              </div>

              <div>
                <SectionHead badge="Our story" light="Who" bold="we are" className="mb-6" />

                <div className={`space-y-4 ${TEXT_MUTED} leading-relaxed text-[15px] md:text-base mb-8`}>
                  <p>
                    MintexCare was founded with a simple yet powerful vision: to provide compassionate,
                    high-quality home care services that allow individuals to age with dignity in
                    the comfort of their own homes.
                  </p>
                  <p>
                    Based in New Jersey, we have grown from a small team of dedicated caregivers into a
                    trusted healthcare agency serving families across the state. Our commitment to
                    excellence, personalized attention, and genuine compassion sets us apart.
                  </p>
                  <p>
                    Every member of our team shares a deep passion for improving lives and supporting
                    families through life's most challenging moments.
                  </p>
                </div>

                <div className={`flex items-center gap-3 pt-5 border-t ${LINE}`}>
                  <Heart className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className={`text-base font-bold ${TEXT_INK}`}>
                    Trusted by NJ Families Since 2014
                  </span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            MISSION · VISION · VALUES — three white cards
        ══════════════════════════════════════ */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-6 md:px-10">
            <SectionHead
              light="Mission, vision"
              bold="& values"
              intro="The principles that guide every interaction and decision at MintexCare."
            />

            <div className="grid md:grid-cols-3 gap-4 md:gap-5">
              <div className={`rounded-2xl ${CARD} p-6 md:p-7`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-5`}><Target className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></span>
                <h3 className={`font-bold ${TEXT_INK} text-xl leading-snug mb-3`}>Mission</h3>
                <p className={`${TEXT_MUTED} leading-relaxed`}>
                  To deliver exceptional, client-centered home care services that promote independence,
                  dignity, and peace of mind for our clients and their families.
                </p>
              </div>

              <div className={`rounded-2xl ${CARD} p-6 md:p-7`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-5`}><Eye className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></span>
                <h3 className={`font-bold ${TEXT_INK} text-xl leading-snug mb-3`}>Vision</h3>
                <p className={`${TEXT_MUTED} leading-relaxed`}>
                  To be the most trusted home care provider in New Jersey, known for compassion,
                  reliability, and excellence in care — transforming lives one family at a time.
                </p>
              </div>

              <div className={`rounded-2xl ${CARD} p-6 md:p-7`}>
                <span className={`${ICON_CIRCLE} h-11 w-11 mb-5`}><Heart className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" /></span>
                <h3 className={`font-bold ${TEXT_INK} text-xl leading-snug mb-4`}>Values</h3>
                <ul className="space-y-3">
                  {values.map(({ label, desc }) => (
                    <li key={label} className="flex items-start gap-3">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-1" strokeWidth={2.5} />
                      <p className={`${TEXT_MUTED} leading-snug`}>
                        <span className={`font-bold ${TEXT_INK}`}>{label}</span> — {desc}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════
            MEET OUR TEAM — like the homepage Nursing section: heading on the left (stays in view),
            team cards filling the right, so the full width is used with no empty sides
        ══════════════════════════════════════ */}
        {teamMembers.length > 0 && (
          <section className="py-12 md:py-16">
            <div className="container mx-auto px-6 md:px-10">

              <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)] gap-10 lg:gap-14 items-start">
              <div className="lg:sticky lg:top-36">
                <SectionHead
                  badge="The people"
                  light="Meet our"
                  bold="team"
                  intro="Dedicated professionals who bring expertise and heart to every interaction."
                  className="mb-0"
                />
              </div>

              {/* Photo in the homepage frame (white rim, rounded corners); name, role, short bio under it.
                  items-start: opening one long bio grows only that card, not the whole row. */}
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 items-start gap-5 md:gap-6">
                {teamMembers.map(m => (
                  <div key={m.id} className={`w-full rounded-[28px] p-2 ${CARD}`}>
                    <div className="relative aspect-[4/4.4] w-full overflow-hidden rounded-[22px] bg-[#EEF3FA] dark:bg-[#232A33]">
                      {m.photoUrl ? (
                        <img
                          src={m.photoUrl}
                          alt={m.role ? `${m.name}, ${m.role} at MintexCare` : m.name}
                          className="absolute inset-0 w-full h-full object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-primary/50">
                          {m.name.split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="px-4 pt-5 pb-4 text-center">
                      <h3 className={`text-lg font-bold ${TEXT_INK} leading-snug`}>{m.name}</h3>
                      {m.role && (
                        <p className="inline-block mt-2 rounded-full bg-[#EEF3FA] dark:bg-[rgba(255,255,255,0.08)] px-3 py-1 text-xs font-semibold text-primary">
                          {m.role}
                        </p>
                      )}
                      {m.bio && (
                        <details className="group mt-4 text-left">
                          <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                            <span className={`line-clamp-3 text-[14.5px] leading-relaxed ${TEXT_MUTED} group-open:line-clamp-none`}>
                              {m.bio}
                            </span>
                            <span className="mt-2 block text-[13.5px] font-semibold text-primary group-open:hidden">Read more</span>
                            <span className="mt-2 hidden text-[13.5px] font-semibold text-primary group-open:block">Read less</span>
                          </summary>
                        </details>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════
            CTA — mist-blue panel (shared)
        ══════════════════════════════════════ */}
        <section className="pt-4 pb-16 md:pb-24">
          <div className="container mx-auto px-6 md:px-10">
            <CtaPanel
              light="Talk to our"
              bold="care team"
              text="Our care coordinators are ready to build a personalized plan for your loved one — at no obligation."
              ctaTo="/contact"
              ctaLabel="Get in Touch"
              tel={tel}
              phone={contactInfo.phone}
              note="Licensed & insured"
            />
          </div>
        </section>

      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default About;
