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
import { ArrowRight, ArrowLeft, Phone, Newspaper, Check, ListChecks, Info, MessageCircle, Loader2, Mail } from "lucide-react";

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
    <div className={`relative aspect-[16/9] overflow-hidden bg-accent ${className}`}>
      {src ? (
        <img src={src} alt={post.title} className="absolute inset-0 w-full h-full object-cover" loading={eager ? "eager" : "lazy"} decoding="async" />
      ) : (
        <Newspaper className="absolute inset-0 m-auto w-12 h-12 text-primary/25" strokeWidth={1.5} aria-hidden="true" />
      )}
    </div>
  );
};

/** Article card: cover image, category, title, date (the whole card is one link). */
const PostCard = ({ post }: { post: BlogPost }) => (
  <Link to={`/blog/${post.slug}`}
    className="group h-full flex flex-col bg-background rounded-xl border border-border overflow-hidden transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    <Cover post={post} className="transition-transform" />
    <div className="px-5 pt-4 pb-5 flex flex-col flex-1">
      <span className="text-xs font-bold uppercase tracking-wider text-primary mb-2">{post.category}</span>
      <h2 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug mb-3 flex-1">{post.title}</h2>
      <span className="text-sm text-muted-foreground">{formatDate(post.date)}</span>
    </div>
  </Link>
);

const CtaBlock = ({ tel, phone, title, text }: { tel: string; phone: string; title: string; text: ReactNode }) => (
  <div className="rounded-2xl bg-accent px-6 py-10 sm:px-10 text-center">
    <div className="max-w-xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-accent-foreground leading-snug mb-3">{title}</h2>
      <p className="text-accent-foreground/75 text-sm md:text-base leading-relaxed mb-7">{text}</p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3">
        <Link to="/free-consultation" className="el-btn-primary whitespace-nowrap">
          Free Consultation <ArrowRight className="h-4 w-4" />
        </Link>
        <a href={`tel:+1${tel}`} className="el-btn bg-background text-foreground hover:text-primary whitespace-nowrap">
          <Phone className="h-4 w-4" /> {phone}
        </a>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="el-btn bg-background text-foreground hover:text-primary whitespace-nowrap">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      </div>
    </div>
  </div>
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
        className={`w-full flex items-center justify-between gap-3 text-left text-sm py-2.5 border-b border-border transition-colors ${active ? "text-primary font-bold" : "text-foreground hover:text-primary"}`}>
        <span>{label}</span>
        <span className={`text-xs tabular-nums ${active ? "text-primary" : "text-muted-foreground"}`}>{count}</span>
      </button>
    );
  };

  return (
    <>
      <section className="pt-32 md:pt-40 pb-10 md:pb-12">
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-8 flex flex-wrap items-center gap-2">
              <Link to="/" className="transition-colors hover:text-primary">Home</Link>
              <span className="text-foreground/30">/</span>
              <span className="text-foreground font-semibold" aria-current="page">Insights</span>
            </nav>
            <div className="el-eyebrow mb-3">
              <Newspaper className="w-3.5 h-3.5 text-primary" />
              Blog
            </div>
            <h1 className="font-bold text-foreground leading-[1.07] mb-6" style={{ fontSize: "clamp(2.3rem, 5vw, 3.6rem)" }}>
              Insights
            </h1>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[600px]">
              Practical advice for families caring for an aging parent or a loved one recovering at home.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-surface">
        <div className="container mx-auto px-6 md:px-10">
          {posts.length === 0 ? (
            <p className="text-muted-foreground py-6">New articles are on their way. Please check back soon.</p>
          ) : (
            <div className="grid lg:grid-cols-[220px_1fr] gap-8 lg:gap-12 items-start">
              {/* Category filter (sidebar on desktop, above the cards on phones) */}
              <aside className="lg:sticky lg:top-32">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-foreground">Filter by category</p>
                  {category && (
                    <button type="button" onClick={() => setCategory(null)} className="text-xs font-semibold text-primary hover:underline underline-offset-4">Reset all</button>
                  )}
                </div>
                <div className="border-t border-border">
                  {filterBtn("All articles", posts.length, null)}
                  {categories.map(([c, n]) => filterBtn(c, n, c))}
                </div>
              </aside>

              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {shown.map(p => <PostCard key={p.slug} post={p} />)}
              </div>
            </div>
          )}

          {/* Bordered row with a plain icon */}
          <Link to="/resources/guides" className="group mt-12 flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-6 md:px-8 hover:border-primary transition-colors">
            <ListChecks className="w-8 h-8 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-bold text-foreground group-hover:text-primary transition-colors">Family Guides & Checklists</span>
              <span className="block text-sm text-muted-foreground">Printable checklists for home safety, hospital discharge and choosing a home care agency.</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <CtaBlock tel={tel} phone={phone} title="Have a question about care?" text="Our care coordinators are happy to talk through your situation." />
        </div>
      </section>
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
    className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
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
      <section className="pt-32 md:pt-40 pb-8 md:pb-10">
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-4xl mx-auto">
            <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors mb-8">
              <ArrowLeft className="h-4 w-4" /> Back to Insights
            </Link>
            <div>
              <Link to="/blog" className="inline-block text-xs font-bold uppercase tracking-wider text-primary hover:underline underline-offset-4 mb-4">{post.category}</Link>
            </div>
            <h1 className="font-bold text-foreground leading-[1.1] mb-5" style={{ fontSize: "clamp(2rem, 4.6vw, 3.2rem)" }}>{post.title}</h1>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                {formatDate(post.date, "short")} · By <span className="font-semibold text-foreground">{author}</span> · {post.readMinutes} min read
              </p>
              <ShareByEmail post={post} url={url} />
            </div>
          </div>
        </div>
      </section>

      {/* Cover image */}
      <section className="pb-10 md:pb-12">
        <div className="container mx-auto px-6 md:px-10">
          <Cover post={post} eager className="max-w-4xl mx-auto rounded-2xl" />
        </div>
      </section>

      {/* Body */}
      <section className="pb-12 md:pb-14">
        <div className="container mx-auto px-6 md:px-10">
          <article className="max-w-3xl mx-auto">
            <p className="text-lg md:text-xl text-foreground leading-relaxed border-l-4 border-primary pl-5 md:pl-6 mb-12">{post.intro}</p>

            <div className="space-y-10">
              {post.sections.map((s, i) => (
                <section key={`${i}-${s.heading}`}>
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">{s.heading}</h2>
                  {s.paragraphs?.map((para, j) => <p key={j} className="text-muted-foreground leading-[1.8] mb-4 last:mb-0">{para}</p>)}
                  {s.list && (
                    <ul className="space-y-3 mt-4">
                      {s.list.map((item, j) => (
                        <li key={j} className="flex items-start gap-3 text-muted-foreground leading-relaxed">
                          <Check className="h-4 w-4 text-primary shrink-0 mt-1.5" strokeWidth={2.5} aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-12 flex gap-3 rounded-lg bg-accent p-5 text-sm text-muted-foreground leading-relaxed">
              <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <p>This article is general information and isn't medical advice. Talk to your loved one's doctor about their specific situation, and call 911 in an emergency.</p>
            </div>

            {post.related.length > 0 && <div className="mt-10">
              <p className="text-sm font-semibold text-muted-foreground mb-4">Related</p>
              <div className="flex flex-wrap gap-3">
                {post.related.map(r => (
                  <Link key={r.to} to={r.to} className="group inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground bg-background border border-border transition-colors hover:border-primary hover:text-primary">
                    {r.label} <ArrowRight className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </div>}

            {/* Share again at the end */}
            <div className="mt-10 pt-6 border-t border-border flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-foreground">Share</span>
              <ShareByEmail post={post} url={url} />
            </div>

            <div className="mt-12">
              <CtaBlock tel={tel} phone={phone} title="Talk to a care coordinator" text="Get answers about your loved one's situation and arrange a free in-home assessment, with no obligation." />
            </div>
          </article>
        </div>
      </section>

      {others.length > 0 && (
        <section className="py-12 md:py-16 bg-surface">
          <div className="container mx-auto px-6 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">More articles</h2>
              <Link to="/blog" className="el-link self-start sm:self-auto">
                <ArrowLeft className="h-4 w-4" /> All articles
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {others.map(p => <PostCard key={p.slug} post={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

/* ════════════════════════════════════════════
   PAGE
   ════════════════════════════════════════════ */

/** Shown at /blog/{slug} when the article doesn't exist or was hidden in Admin. */
const ArticleGone = () => (
  <section className="pt-32 md:pt-40 pb-16 md:pb-20 min-h-[70svh]">
    <div className="container mx-auto px-6 md:px-10 max-w-3xl text-center">
      <Newspaper className="w-12 h-12 text-primary mx-auto mb-6" strokeWidth={1.5} aria-hidden="true" />
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">This article is no longer available</h1>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
        It may have been moved or removed. Take a look at our other care articles.
      </p>
      <Link to="/blog" className="el-btn-primary">
        All care articles <ArrowRight className="h-4 w-4" />
      </Link>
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
              <p className="flex items-center gap-3 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin text-primary" /> Loading article…</p>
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
