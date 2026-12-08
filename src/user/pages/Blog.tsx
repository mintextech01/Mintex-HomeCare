import { WHATSAPP_URL } from "@/config/contact";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { applyPageMeta } from "@/hooks/usePageTitle";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import AccessibilityButton from "@/components/AccessibilityButton";
import { useAdmin } from "@/contexts/AdminContext";
import { BLOG_PATH_PREFIX, DEFAULT_AUTHOR, postBySlug, publishedPosts, type BlogPost } from "@/data/blog";
import { useBlogCover } from "@/lib/blogCovers";
import { ArrowRight, ArrowUpRight, ArrowLeft, CalendarDays, Newspaper, Check, ListChecks, Info, MessageCircle, Loader2, Mail } from "lucide-react";
import {
  Badge, PillLink, Crumbs, CtaPanel, SplitSection, RowGrid, RowCard,
  CARD, CARD_HOVER, ICON_CIRCLE, LINE, TEXT_INK, TEXT_MUTED, HERO_BG, PHOTO_SHADOW,
} from "@/components/site/ui";

// /blog (article list) and /blog/{slug} (article template) share this chunk.
// Articles come live from Admin → Blog Articles (AdminContext.blogPosts); drafts are hidden.
// Layout follows the Mintex Staffing "Insights" pages: image cards with a category filter on the
// list; on the article: back link, category, title, date · author · read time, cover image, body,
// share by email, related articles with images, then a call-to-action.

const formatDate = (iso: string, month: "long" | "short" = "long") =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month, day: "numeric", year: "numeric" });

/** 16:9 cover image, or a calm mist-blue placeholder when the article has none (or while it loads). */
const Cover = ({ post, className = "", eager = false }: { post: BlogPost; className?: string; eager?: boolean }) => {
  const src = useBlogCover(post);
  return (
    <div className={`relative aspect-[16/9] overflow-hidden bg-[#EEF3FA] dark:bg-[#1B1F25] ${className}`}>
      {src ? (
        <img src={src} alt={post.title} className="absolute inset-0 w-full h-full object-cover" loading={eager ? "eager" : "lazy"} decoding="async" />
      ) : (
        <Newspaper className="absolute inset-0 m-auto w-12 h-12 text-primary/25" strokeWidth={1.5} aria-hidden="true" />
      )}
    </div>
  );
};

/** Article card, homepage style: cover thumbnail, category, title with arrow, date (the whole card is one link). */
const PostCard = ({ post, as = "h2" }: { post: BlogPost; as?: "h2" | "h3" }) => {
  const src = useBlogCover(post);
  return (
    <RowCard
      to={`/blog/${post.slug}`}
      image={src || undefined}
      icon={Newspaper}
      eyebrow={post.category}
      title={post.title}
      text={formatDate(post.date)}
      as={as}
    />
  );
};

/**
 * Large article card for the /blog list (like the Mintex Staffing Insights cards, in this theme):
 * framed cover with the category pill on it, title, description, date chip and a round arrow
 * button that fills blue on hover. The whole card is one link.
 */
const FeatureCard = ({ post }: { post: BlogPost }) => (
  <Link to={`/blog/${post.slug}`}
    className="group h-full flex flex-col rounded-[28px] p-2 bg-[#FFFFFF] dark:bg-[#1B1F25] border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)]
               shadow-[0_16px_40px_-24px_rgba(15,42,79,0.18)] transition-all duration-300
               hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(15,42,79,0.3)]
               focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
    <div className="relative rounded-[22px] overflow-hidden ring-1 ring-[#E3E8EF] dark:ring-[rgba(255,255,255,0.08)]">
      <Cover post={post} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#0F2A4F] shadow-sm">
        {post.category}
      </span>
    </div>
    <div className="flex flex-col flex-1 px-3 pt-5 pb-3">
      <h2 className={`text-lg font-bold ${TEXT_INK} leading-snug mb-2 group-hover:text-primary transition-colors`}>{post.title}</h2>
      <p className={`text-sm ${TEXT_MUTED} leading-relaxed mb-5 line-clamp-2`}>{post.description}</p>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-2 rounded-lg bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.05)] px-3 py-1.5 text-[13px] font-medium ${TEXT_MUTED}`}>
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> {formatDate(post.date)}
        </span>
        <span className="grid place-items-center h-10 w-10 shrink-0 rounded-full bg-white dark:bg-[#232831] text-primary shadow-[0_6px_16px_-6px_rgba(15,42,79,0.35)]
                         transition-colors duration-300 group-hover:bg-primary group-hover:text-white" aria-hidden="true">
          <ArrowUpRight className="h-4 w-4 group-hover:hidden" />
          <ArrowRight className="h-4 w-4 hidden group-hover:block" />
        </span>
      </div>
    </div>
  </Link>
);

/** Closing call-to-action: the shared mist-blue panel. */
const CtaBlock = ({ tel, phone, light, bold, text }: { tel: string; phone: string; light: ReactNode; bold: ReactNode; text: ReactNode }) => (
  <section className="pt-4 pb-16 md:pb-24">
    <div className="container mx-auto px-6 md:px-10">
      <CtaPanel
        light={light}
        bold={bold}
        text={text}
        ctaTo="/free-consultation"
        ctaLabel="Free Consultation"
        tel={tel}
        phone={phone}
        extra={<a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
          <MessageCircle className="h-4 w-4" /> WhatsApp</a>}
      />
    </div>
  </section>
);

/* ════════════════════════════════════════════
   /blog
   ════════════════════════════════════════════ */

const BlogIndex = ({ posts, tel, phone }: { posts: BlogPost[]; tel: string; phone: string }) => {
  const [category, setCategory] = useState<string | null>(null);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    posts.forEach(p => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [posts]);
  const shown = category ? posts.filter(p => p.category === category) : posts;

  const filterBtn = (label: string, count: number, value: string | null) => {
    const active = category === value;
    return (
      <button key={label} type="button" onClick={() => setCategory(value)} aria-pressed={active}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors
                    ${active ? "bg-primary text-white border-primary" : `${CARD} ${TEXT_INK} hover:border-primary/50`}`}>
        <span>{label}</span>
        <span className={`text-xs tabular-nums ${active ? "text-white/80" : TEXT_MUTED}`}>{count}</span>
      </button>
    );
  };

  return (
    <>
      <section className={`pt-32 md:pt-40 pb-10 md:pb-14 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <Crumbs items={[{ label: "Home", to: "/" }, { label: "Insights" }]} />
            <Badge>Blog</Badge>
            <h1 className="font-bold text-primary leading-[1.12] tracking-[-0.01em] mb-5" style={{ fontSize: "clamp(2.1rem, 3.6vw, 3.25rem)" }}>
              Insights
            </h1>
            <p className={`${TEXT_MUTED} text-base md:text-[17px] leading-relaxed max-w-[600px]`}>
              Practical advice for families caring for an aging parent or a loved one recovering at home.
            </p>
          </div>
        </div>
      </section>

      <section className="pt-2 pb-12 md:pb-16">
        <div className="container mx-auto px-6 md:px-10">
          {posts.length === 0 ? (
            <p className={`${TEXT_MUTED} py-6`}>New articles are on their way. Please check back soon.</p>
          ) : (
            <>
              {/* Category filter: chips above the cards */}
              <div className="mb-8">
                <div className="flex items-center gap-4 mb-3">
                  <p className={`text-sm font-bold ${TEXT_INK}`}>Filter by category</p>
                  {category && (
                    <button type="button" onClick={() => setCategory(null)} className="text-xs font-semibold text-primary hover:underline underline-offset-4">Reset all</button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {filterBtn("All articles", posts.length, null)}
                  {categories.map(([c, n]) => filterBtn(c, n, c))}
                </div>
              </div>

              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                {shown.map(p => <li key={p.slug}><FeatureCard post={p} /></li>)}
              </ul>
            </>
          )}

          {/* Row card linking to the guides */}
          <div className="mt-10">
            <RowCard to="/resources/guides" icon={ListChecks} title="Family Guides & Checklists" as="p"
              text="Printable checklists for home safety, hospital discharge and choosing a home care agency." />
          </div>
        </div>
      </section>

      <CtaBlock tel={tel} phone={phone} light="Have a question" bold="about care?" text="Our care coordinators are happy to talk through your situation." />
    </>
  );
};

/* ════════════════════════════════════════════
   /blog/{slug} — article template
   ════════════════════════════════════════════ */

const ARTICLE_SCHEMA_ID = "article-schema";

const ShareByEmail = ({ post, url }: { post: BlogPost; url: string }) => (
  <a
    href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(`${post.description}\n\n${url}`)}`}
    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${CARD} ${TEXT_INK} ${CARD_HOVER} hover:text-primary`}
  >
    <Mail className="h-4 w-4 text-primary" /> Share by email
  </a>
);

const Article = ({ post, posts, tel, phone }: { post: BlogPost; posts: BlogPost[]; tel: string; phone: string }) => {
  // Related articles: same category first, then the newest others.
  const others = useMemo(() => {
    const rest = posts.filter(p => p.slug !== post.slug);
    return [...rest.filter(p => p.category === post.category), ...rest.filter(p => p.category !== post.category)].slice(0, 3);
  }, [posts, post]);
  const url = `https://mintexcare.com/blog/${post.slug}`;
  const author = post.author || DEFAULT_AUTHOR;
  const cover = useBlogCover(post);

  // BlogPosting structured data (replaces the prerendered copy). The cover is used as the image
  // when it is a static file from the build; otherwise the logo.
  useEffect(() => {
    document.getElementById(ARTICLE_SCHEMA_ID)?.remove();
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = ARTICLE_SCHEMA_ID;
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      "headline": post.title,
      "description": post.description,
      "datePublished": post.date,
      "dateModified": post.date,
      "url": url,
      "mainEntityOfPage": url,
      "author": { "@type": "Organization", "name": author, "url": "https://mintexcare.com/about" },
      "publisher": { "@id": "https://mintexcare.com/#organization" },
      "image": cover?.startsWith("/") ? `https://mintexcare.com${cover}` : "https://mintexcare.com/favicon-512.png",
      "articleSection": post.category,
      "inLanguage": "en-US",
    });
    document.head.appendChild(script);
    return () => { document.getElementById(ARTICLE_SCHEMA_ID)?.remove(); };
  }, [post, url, author, cover]);

  return (
    <>
      {/* Header: back link, category, title, meta, share */}
      <section className={`pt-32 md:pt-40 pb-8 md:pb-10 ${HERO_BG}`}>
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-4xl mx-auto">
            <Link to="/blog" className={`inline-flex items-center gap-2 text-sm font-semibold ${TEXT_MUTED} hover:text-primary transition-colors mb-6`}>
              <ArrowLeft className="h-4 w-4" /> Back to Insights
            </Link>
            <div>
              <Link to="/blog" className="inline-block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <Badge className="mb-5 transition-colors hover:border-primary/60">{post.category}</Badge>
              </Link>
            </div>
            <h1 className={`font-bold ${TEXT_INK} leading-[1.12] tracking-[-0.01em] mb-5`} style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>{post.title}</h1>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className={`text-sm ${TEXT_MUTED}`}>
                {formatDate(post.date, "short")} · By <span className={`font-semibold ${TEXT_INK}`}>{author}</span> · {post.readMinutes} min read
              </p>
              <ShareByEmail post={post} url={url} />
            </div>
          </div>
        </div>
      </section>

      {/* Cover image, framed like the homepage photo */}
      <section className="pb-10 md:pb-12">
        <div className="container mx-auto px-6 md:px-10">
          <div className={`max-w-4xl mx-auto rounded-[32px] p-2 ${CARD} ${PHOTO_SHADOW}`}>
            <div className="rounded-[26px] overflow-hidden">
              <Cover post={post} eager />
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="pb-12 md:pb-16">
        <div className="container mx-auto px-6 md:px-10">
          <article className="max-w-3xl mx-auto">
            <p className={`text-lg md:text-xl ${TEXT_INK} leading-relaxed border-l-4 border-primary pl-5 md:pl-6 mb-12`}>{post.intro}</p>

            <div className="space-y-10">
              {post.sections.map((s, i) => (
                <section key={`${i}-${s.heading}`}>
                  <h2 className={`text-xl md:text-2xl font-bold ${TEXT_INK} mb-4`}>{s.heading}</h2>
                  {s.paragraphs?.map((para, j) => <p key={j} className={`${TEXT_MUTED} leading-[1.8] mb-4 last:mb-0`}>{para}</p>)}
                  {s.list && (
                    <ul className="space-y-3 mt-4">
                      {s.list.map((item, j) => (
                        <li key={j} className={`flex items-start gap-3 ${TEXT_MUTED} leading-relaxed`}>
                          <Check className="h-4 w-4 text-primary shrink-0 mt-1.5" strokeWidth={2.5} aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className={`mt-12 flex gap-3 rounded-2xl ${CARD} p-5 text-sm ${TEXT_MUTED} leading-relaxed`}>
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p>This article is general information and isn't medical advice. Talk to your loved one's doctor about their specific situation, and call 911 in an emergency.</p>
            </div>

            {post.related.length > 0 && <div className="mt-10">
              <p className={`text-sm font-semibold ${TEXT_MUTED} mb-4`}>Related</p>
              <div className="flex flex-wrap gap-3">
                {post.related.map(r => (
                  <Link key={r.to} to={r.to} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${CARD} ${TEXT_INK} ${CARD_HOVER} hover:text-primary`}>
                    {r.label} <ArrowRight className="h-3.5 w-3.5 text-primary" />
                  </Link>
                ))}
              </div>
            </div>}

            {/* Share again at the end */}
            <div className={`mt-10 pt-6 border-t ${LINE} flex flex-wrap items-center gap-3`}>
              <span className={`text-sm font-semibold ${TEXT_INK}`}>Share</span>
              <ShareByEmail post={post} url={url} />
            </div>
          </article>
        </div>
      </section>

      {others.length > 0 && (
        <SplitSection flip light="More" bold="articles" after={<PillLink to="/blog">All articles</PillLink>}>
          <RowGrid>
            {others.map(p => <li key={p.slug}><PostCard post={p} as="h3" /></li>)}
          </RowGrid>
        </SplitSection>
      )}

      <CtaBlock tel={tel} phone={phone} light="Talk to a" bold="care coordinator" text="Get answers about your loved one's situation and arrange a free in-home assessment, with no obligation." />
    </>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

/** Shown at /blog/{slug} when the article doesn't exist or was hidden in Admin. */
const ArticleGone = () => (
  <section className={`pt-32 md:pt-40 pb-16 md:pb-20 min-h-[70svh] ${HERO_BG}`}>
    <div className="container mx-auto px-6 md:px-10 max-w-3xl text-center">
      <span className={`${ICON_CIRCLE} h-16 w-16 mx-auto mb-6`}><Newspaper className="w-8 h-8" strokeWidth={1.5} aria-hidden="true" /></span>
      <h1 className={`text-3xl md:text-4xl font-bold ${TEXT_INK} mb-3`}>This article is no longer available</h1>
      <p className={`${TEXT_MUTED} mb-8 max-w-md mx-auto leading-relaxed`}>
        It may have been moved or removed. Take a look at our other care articles.
      </p>
      <PillLink to="/blog">All care articles</PillLink>
    </div>
  </section>
);

const Blog = () => {
  const { pathname } = useLocation();
  const { contactInfo, blogPosts, blogLoaded } = useAdmin();
  const tel = contactInfo.phone.replace(/[^\d+]/g, "");
  const phone = contactInfo.phone;
  const posts = useMemo(() => publishedPosts(blogPosts), [blogPosts]);
  const slug = pathname.startsWith(BLOG_PATH_PREFIX) ? pathname.slice(BLOG_PATH_PREFIX.length) : "";
  const post = slug ? postBySlug(blogPosts, slug) : undefined;

  // Article pages set their own title / description / canonical (the content comes from Admin).
  useEffect(() => {
    if (!slug) return;
    const canonical = `https://mintexcare.com${BLOG_PATH_PREFIX}${slug}`;
    const parent = [
      { name: "Insights", url: "https://mintexcare.com/blog" },
    ];
    if (post) {
      applyPageMeta({ title: `${post.title} | MintexCare`, description: post.description, canonical, crumb: post.title, parent });
    } else if (blogLoaded) {
      applyPageMeta({
        title: "Article Not Found | MintexCare",
        description: "This article is no longer available. See our other care articles for families.",
        canonical, crumb: "Article not found", parent, noindex: true,
      });
    }
  }, [slug, post, blogLoaded]);

  return (
    <>
      <Header />
      <main className="theme-el overflow-x-clip">
        {!slug ? <BlogIndex posts={posts} tel={tel} phone={phone} />
          : post ? <Article key={post.slug} post={post} posts={posts} tel={tel} phone={phone} />
          : !blogLoaded ? (
            <section className="pt-40 pb-32 min-h-[70svh] flex items-center justify-center">
              <p className={`flex items-center gap-3 ${TEXT_MUTED}`}><Loader2 className="h-5 w-5 animate-spin text-primary" /> Loading article…</p>
            </section>
          ) : <ArticleGone />}
      </main>
      <Footer />
      <ScrollToTop />
      <WhatsAppButton />
      <AccessibilityButton />
    </>
  );
};

export default Blog;
