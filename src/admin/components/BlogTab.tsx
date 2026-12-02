import React, { useMemo, useRef, useState } from "react";
import { doc, setDoc, deleteDoc } from "firebase/firestore";
import { useAdmin, type BlogPost } from "@/contexts/AdminContext";
import { DEFAULT_AUTHOR, blogCoverKey, estimateReadMinutes, slugifyTitle } from "@/data/blog";
import { SERVICE_INDEX } from "@/data/serviceIndex";
import { fullDb as db } from "@/lib/firestoreFull";
import { BLOG_COVER_FRAME, imageFingerprint } from "@/config/siteImageConfig";
import { FramedImageCropper } from "@/admin/components/FramedImageCropper";
import { loadImageFile, assertFitsFrame, idealSizeFor } from "@/admin/components/imageFit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, ExternalLink, ArrowUp, ArrowDown, X, Newspaper, Upload, ImageOff, Loader2 } from "lucide-react";

/**
 * Admin → Blog Articles. Saves to Firestore appData/blogPosts (via setBlogPosts in AdminContext);
 * the public /blog and /blog/{slug} pages read it live. Drafts (published = false) stay hidden.
 * Cover images are cropped to 16:9 and saved like the other site photos, one document each in
 * siteImageData/blog-{id} (the post keeps only the image's fingerprint, coverFp).
 */

// The admin is its own site in production, so links to public pages need the public domain.
const PUBLIC_SITE = import.meta.env.DEV ? "" : "https://mintexcare.com";

type SectionForm = { heading: string; paragraphs: string; list: string };
type LinkForm = { label: string; to: string };
type ArticleForm = {
  /** Always set (new articles get one up front, so the cover can be saved under it). */
  id: string;
  isNew: boolean;
  title: string;
  author: string;
  /** Newly cropped cover (data URI) waiting to be saved; null = unchanged. */
  coverData: string | null;
  /** true = remove the existing cover on save. */
  removeCover: boolean;
  slug: string;
  /** true once the admin edits the address by hand (it then stops following the title). */
  slugTouched: boolean;
  category: string;
  date: string;
  description: string;
  intro: string;
  sections: SectionForm[];
  related: LinkForm[];
  published: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);
const emptySection = (): SectionForm => ({ heading: "", paragraphs: "", list: "" });
const emptyForm = (): ArticleForm => ({
  id: `post-${Date.now()}`, isNew: true, title: "", author: "", coverData: null, removeCover: false,
  slug: "", slugTouched: false, category: "", date: today(),
  description: "", intro: "", sections: [emptySection()], related: [], published: true,
});

const toForm = (p: BlogPost): ArticleForm => ({
  id: p.id ?? p.slug,
  isNew: false,
  title: p.title,
  author: p.author ?? "",
  coverData: null,
  removeCover: false,
  slug: p.slug,
  slugTouched: true,
  category: p.category,
  date: p.date,
  description: p.description,
  intro: p.intro,
  sections: p.sections.length
    ? p.sections.map(s => ({ heading: s.heading, paragraphs: (s.paragraphs ?? []).join("\n\n"), list: (s.list ?? []).join("\n") }))
    : [emptySection()],
  related: p.related.map(r => ({ ...r })),
  published: p.published !== false,
});

/** Paragraphs are separated by a blank line; list items by a new line. Empty parts are dropped. */
const splitParagraphs = (s: string) => s.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
const splitLines = (s: string) => s.split("\n").map(l => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);

/** Builds the saved article. Firestore rejects `undefined`, so empty optional parts are left out. */
const fromForm = (f: ArticleForm, coverFp: string | undefined): BlogPost => {
  const sections = f.sections
    .filter(s => s.heading.trim() || s.paragraphs.trim() || s.list.trim())
    .map(s => {
      const paragraphs = splitParagraphs(s.paragraphs);
      const list = splitLines(s.list);
      return { heading: s.heading.trim(), ...(paragraphs.length && { paragraphs }), ...(list.length && { list }) };
    });
  const base = { intro: f.intro.trim(), sections };
  return {
    id: f.id,
    published: f.published,
    ...(coverFp && { coverFp }),
    ...(f.author.trim() && { author: f.author.trim() }),
    slug: f.slug,
    title: f.title.trim(),
    description: f.description.trim(),
    category: f.category.trim() || "Care Tips",
    date: f.date || today(),
    readMinutes: estimateReadMinutes(base),
    ...base,
    related: f.related.map(r => ({ label: r.label.trim(), to: r.to.trim() })).filter(r => r.label && r.to),
  };
};

// Suggested pages for "Related links" (any page of the site can be typed in).
const LINK_SUGGESTIONS = [
  ...SERVICE_INDEX.map(s => ({ to: `/services/${s.slug}`, label: s.name })),
  { to: "/free-consultation", label: "Free consultation" },
  { to: "/resources/guides", label: "Family guides & checklists" },
  { to: "/paying-for-care", label: "Costs & payment" },
  { to: "/areas-we-serve", label: "Areas we serve" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

const Label = ({ children, hint }: { children: React.ReactNode; hint?: string }) => (
  <label className="block text-sm font-medium text-foreground font-sans mb-1">
    {children}{hint && <span className="font-normal text-muted-foreground"> · {hint}</span>}
  </label>
);

export const BlogTab = ({ posts, setPosts, toast }: {
  posts: BlogPost[];
  setPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  toast: (t: { title: string; description?: string; variant?: "destructive" }) => void;
}) => {
  const [form, setForm] = useState<ArticleForm | null>(null);
  const [cropSource, setCropSource] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState<"" | "image" | "saving">("");
  const fileRef = useRef<HTMLInputElement>(null);
  // Admin listens to every siteImageData document, so saved covers are in siteImages by key.
  const { siteImages } = useAdmin();
  const savedCover = (p: Pick<BlogPost, "id" | "slug" | "coverFp">) =>
    p.coverFp ? (siteImages as unknown as Record<string, string | undefined>)[blogCoverKey(p)] : undefined;
  const sorted = useMemo(() => posts.slice().sort((a, b) => b.date.localeCompare(a.date)), [posts]);
  const categories = useMemo(() => [...new Set(posts.map(p => p.category).filter(Boolean))], [posts]);
  const original = form && !form.isNew ? posts.find(p => (p.id ?? p.slug) === form.id) : undefined;
  // What the cover box shows: a new crop, else the saved cover (unless marked for removal).
  const coverPreview = form?.coverData ?? (form && !form.removeCover && original ? savedCover(original) : undefined);

  const pickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy("image");
    try {
      const img = await loadImageFile(file);
      assertFitsFrame(img, BLOG_COVER_FRAME);
      setCropSource(img);
    } catch (err) {
      toast({ title: "Image not accepted", description: err instanceof Error ? err.message : undefined, variant: "destructive" });
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const set = <K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) => setForm(f => f && { ...f, [key]: value });
  const setTitle = (title: string) =>
    setForm(f => f && { ...f, title, slug: f.slugTouched ? f.slug : slugifyTitle(title) });
  const setSection = (i: number, key: keyof SectionForm, value: string) =>
    setForm(f => f && { ...f, sections: f.sections.map((s, j) => (j === i ? { ...s, [key]: value } : s)) });
  const moveSection = (i: number, dir: -1 | 1) =>
    setForm(f => {
      if (!f) return f;
      const j = i + dir;
      if (j < 0 || j >= f.sections.length) return f;
      const sections = f.sections.slice();
      [sections[i], sections[j]] = [sections[j], sections[i]];
      return { ...f, sections };
    });
  const setLink = (i: number, key: keyof LinkForm, value: string) =>
    setForm(f => f && { ...f, related: f.related.map((r, j) => (j === i ? { ...r, [key]: value } : r)) });

  const save = async () => {
    if (!form || busy) return;
    const errors: string[] = [];
    if (!form.title.trim()) errors.push("Title");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(form.slug)) errors.push("Web address (lowercase letters, numbers and dashes only)");
    if (!form.description.trim()) errors.push("Short summary");
    if (!form.intro.trim()) errors.push("Intro paragraph");
    if (!form.sections.some(s => s.heading.trim() && (s.paragraphs.trim() || s.list.trim()))) errors.push("At least one section with a heading and some text");
    if (form.related.some(r => (r.label.trim() || r.to.trim()) && !r.to.trim().startsWith("/"))) errors.push("Related links must start with / (a page on this site)");
    if (posts.some(p => p.slug === form.slug && (p.id ?? p.slug) !== form.id)) errors.push("Web address is already used by another article");
    if (errors.length) {
      toast({ title: "Please check the article", description: errors.join(" · "), variant: "destructive" });
      return;
    }
    // Save / remove the cover image first (its own document), then the article.
    let coverFp = form.removeCover ? undefined : original?.coverFp;
    setBusy("saving");
    try {
      const key = blogCoverKey({ id: form.id, slug: form.slug });
      if (form.coverData) {
        coverFp = imageFingerprint(form.coverData);
        await setDoc(doc(db, "siteImageData", key), { url: form.coverData, fp: coverFp });
      } else if (form.removeCover && original?.coverFp) {
        await deleteDoc(doc(db, "siteImageData", key));
      }
    } catch (err) {
      setBusy("");
      toast({ title: "Cover image could not be saved", description: err instanceof Error ? err.message : "Please try again.", variant: "destructive" });
      return;
    }
    setBusy("");

    const post = fromForm(form, coverFp);
    if (!form.isNew) {
      setPosts(prev => prev.map(p => ((p.id ?? p.slug) === form.id ? post : p)));
      toast({ title: "Article updated", description: post.published ? "The change is live on the website." : "Saved as a draft (hidden from the website)." });
    } else {
      setPosts(prev => [post, ...prev]);
      toast({ title: post.published ? "Article published" : "Draft saved", description: post.published ? `Live at /blog/${post.slug}` : "It stays hidden until you switch on “Published”." });
    }
    setForm(null);
  };

  const remove = (p: BlogPost) => {
    if (!window.confirm(`Delete “${p.title}”? This can't be undone. (To hide it for now, switch “Published” off instead.)`)) return;
    setPosts(prev => prev.filter(x => (x.id ?? x.slug) !== (p.id ?? p.slug)));
    if (p.coverFp) deleteDoc(doc(db, "siteImageData", blogCoverKey(p))).catch(console.error);
    if (form?.id === (p.id ?? p.slug)) setForm(null);
    toast({ title: "Article deleted" });
  };

  const togglePublished = (p: BlogPost) =>
    setPosts(prev => prev.map(x => ((x.id ?? x.slug) === (p.id ?? p.slug) ? { ...x, published: x.published === false } : x)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
        <h1 className="text-2xl font-serif font-bold text-foreground">Blog Articles</h1>
        {!form && <Button onClick={() => setForm(emptyForm())} className="font-sans"><Plus className="h-4 w-4 mr-1" /> New Article</Button>}
      </div>
      <p className="text-sm text-muted-foreground font-sans mb-6 max-w-3xl">
        Articles appear on the website under Insights (/blog), linked from the header and footer. Changes go live straight away.
        Switch “Published” off to hide an article without deleting it.
      </p>

      {/* ── Editor ── */}
      {form && (
        <Card className="mb-6 shadow-sm">
          <CardContent className="pt-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold font-sans text-foreground">{form.isNew ? "New article" : "Edit article"}</h2>
              <label className="flex items-center gap-2 text-sm font-sans">
                <Switch checked={form.published} onCheckedChange={v => set("published", v)} />
                {form.published ? "Published" : "Draft (hidden)"}
              </label>
            </div>

            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setTitle(e.target.value)} placeholder="e.g. 5 Ways to Make a Home Safer for Seniors" className="font-sans" />
            </div>

            {/* Cover image (16:9) — shown on the article cards and at the top of the article */}
            <div>
              <Label hint={`16:9, ideally ${idealSizeFor(BLOG_COVER_FRAME).w}×${idealSizeFor(BLOG_COVER_FRAME).h}px; shown on the article card and at the top of the article`}>Cover image</Label>
              <div className="grid sm:grid-cols-[320px_1fr] gap-4 items-start">
                <div className="relative aspect-[16/9] rounded-lg overflow-hidden border border-border bg-accent">
                  {coverPreview ? (
                    <img src={coverPreview} alt="Cover preview" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-primary/50">
                      <Newspaper className="h-8 w-8" />
                      <span className="text-xs font-sans text-muted-foreground">No cover image</span>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border border-input bg-background font-sans text-sm cursor-pointer hover:bg-surface transition-colors ${busy ? "opacity-50 cursor-not-allowed" : ""}`}>
                    {busy === "image" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {busy === "image" ? "Processing…" : coverPreview ? "Change image" : "Upload from PC"}
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" disabled={!!busy} onChange={pickCover} />
                  </label>
                  {coverPreview && (
                    <div>
                      <Button type="button" variant="ghost" size="sm" className="font-sans text-destructive px-2"
                        onClick={() => setForm(f => f && { ...f, coverData: null, removeCover: !!original?.coverFp })}>
                        <ImageOff className="h-4 w-4 mr-1" /> Remove image
                      </Button>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground font-sans">JPG, PNG or WEBP. After choosing, drag and zoom to pick what shows. The image is saved when you save the article.</p>
                </div>
              </div>
              {cropSource && (
                <div className="mt-3">
                  <FramedImageCropper
                    image={cropSource}
                    frame={BLOG_COVER_FRAME}
                    onApply={url => { setForm(f => f && { ...f, coverData: url, removeCover: false }); setCropSource(null); toast({ title: "Cover cropped. Save the article to keep it." }); }}
                    onCancel={() => setCropSource(null)}
                    onError={message => { setCropSource(null); toast({ title: "Image not accepted", description: message, variant: "destructive" }); }}
                  />
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-[1fr_200px_180px] gap-3">
              <div>
                <Label hint="filled from the title">Web address *</Label>
                <div className="flex items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
                  <span className="pl-3 text-sm text-muted-foreground font-sans whitespace-nowrap">/blog/</span>
                  <input
                    value={form.slug}
                    onChange={e => setForm(f => f && { ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), slugTouched: true })}
                    onBlur={() => set("slug", slugifyTitle(form.slug))}
                    className="flex-1 h-10 bg-transparent px-1 pr-3 text-sm font-sans outline-none min-w-0"
                    aria-label="Web address"
                  />
                </div>
                {original && original.published !== false && original.slug !== form.slug && (
                  <p className="text-xs text-destructive font-sans mt-1">Changing the address of a published article breaks links people already shared.</p>
                )}
              </div>
              <div>
                <Label>Category</Label>
                <Input value={form.category} onChange={e => set("category", e.target.value)} placeholder="e.g. Planning Care" list="blog-categories" className="font-sans" />
                <datalist id="blog-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={e => set("date", e.target.value)} className="font-sans" />
              </div>
            </div>

            <div>
              <Label hint={`shown as “By …” on the article; leave empty for “${DEFAULT_AUTHOR}”`}>Author</Label>
              <Input value={form.author} onChange={e => set("author", e.target.value)} placeholder={DEFAULT_AUTHOR} className="font-sans" />
            </div>

            <div>
              <Label hint="shown in Google results and when the article is shared, about 1–2 sentences">Short summary *</Label>
              <Textarea value={form.description} onChange={e => set("description", e.target.value)} rows={2} maxLength={300} className="font-sans" />
              <p className="text-xs text-muted-foreground font-sans mt-1 text-right">{form.description.length}/300</p>
            </div>

            <div>
              <Label hint="the first paragraph, shown larger at the top of the article">Intro paragraph *</Label>
              <Textarea value={form.intro} onChange={e => set("intro", e.target.value)} rows={4} className="font-sans" />
            </div>

            {/* Sections */}
            <div>
              <Label hint="each section = a heading, then paragraphs and/or a bullet list">Sections *</Label>
              <div className="space-y-3">
                {form.sections.map((s, i) => (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-3 bg-surface">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted-foreground font-sans w-6">{i + 1}.</span>
                      <Input value={s.heading} onChange={e => setSection(i, "heading", e.target.value)} placeholder="Section heading" className="font-sans font-semibold bg-background" />
                      <Button type="button" size="icon" variant="ghost" onClick={() => moveSection(i, -1)} disabled={i === 0} aria-label="Move section up"><ArrowUp className="h-4 w-4" /></Button>
                      <Button type="button" size="icon" variant="ghost" onClick={() => moveSection(i, 1)} disabled={i === form.sections.length - 1} aria-label="Move section down"><ArrowDown className="h-4 w-4" /></Button>
                      <Button type="button" size="icon" variant="ghost" onClick={() => set("sections", form.sections.filter((_, j) => j !== i))} disabled={form.sections.length === 1} aria-label="Remove section"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                    <Textarea value={s.paragraphs} onChange={e => setSection(i, "paragraphs", e.target.value)} rows={4}
                      placeholder="Paragraphs. Leave an empty line between paragraphs." className="font-sans bg-background" />
                    <Textarea value={s.list} onChange={e => setSection(i, "list", e.target.value)} rows={3}
                      placeholder="Bullet list (optional). One item per line." className="font-sans bg-background" />
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => set("sections", [...form.sections, emptySection()])} className="font-sans mt-3">
                <Plus className="h-4 w-4 mr-1" /> Add section
              </Button>
            </div>

            {/* Related links */}
            <div>
              <Label hint="optional buttons at the end of the article, to pages on this site">Related links</Label>
              <div className="space-y-2">
                {form.related.map((r, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <Input value={r.label} onChange={e => setLink(i, "label", e.target.value)} placeholder="Button text, e.g. Personal care" className="font-sans" />
                    <Input value={r.to} onChange={e => setLink(i, "to", e.target.value)} placeholder="/services/personal-care" list="blog-link-suggestions" className="font-sans" />
                    <Button type="button" size="icon" variant="ghost" onClick={() => set("related", form.related.filter((_, j) => j !== i))} aria-label="Remove link"><X className="h-4 w-4" /></Button>
                  </div>
                ))}
                <datalist id="blog-link-suggestions">{LINK_SUGGESTIONS.map(l => <option key={l.to} value={l.to}>{l.label}</option>)}</datalist>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => set("related", [...form.related, { label: "", to: "" }])} className="font-sans mt-2" disabled={form.related.length >= 6}>
                <Plus className="h-4 w-4 mr-1" /> Add link
              </Button>
            </div>

            <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
              <Button onClick={save} disabled={!!busy} className="font-sans mt-3">
                {busy === "saving" && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
                {busy === "saving" ? "Saving…" : !form.isNew ? "Save changes" : form.published ? "Publish article" : "Save draft"}
              </Button>
              <Button variant="outline" onClick={() => { setForm(null); setCropSource(null); }} disabled={busy === "saving"} className="font-sans mt-3">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── List ── */}
      <Card className="shadow-sm overflow-hidden"><div className="overflow-x-auto"><Table>
        <TableHeader><TableRow>
          <TableHead>Title</TableHead><TableHead className="hidden md:table-cell">Category</TableHead><TableHead>Date</TableHead><TableHead>Published</TableHead><TableHead>Actions</TableHead>
        </TableRow></TableHeader>
        <TableBody>
          {sorted.length === 0 && (
            <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground font-sans py-10">
              <Newspaper className="h-6 w-6 mx-auto mb-2" /> No articles yet. Click “New Article” to write the first one.
            </TableCell></TableRow>
          )}
          {sorted.map(p => {
            const live = p.published !== false;
            return (
              <TableRow key={p.id ?? p.slug} className={live ? "" : "opacity-60"}>
                <TableCell className="font-sans">
                  <div className="flex items-center gap-3">
                    <div className="relative w-20 aspect-[16/9] rounded-md overflow-hidden bg-accent shrink-0">
                      {savedCover(p)
                        ? <img src={savedCover(p)} alt="" className="absolute inset-0 w-full h-full object-cover" />
                        : <Newspaper className="absolute inset-0 m-auto h-4 w-4 text-primary/40" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium">{p.title}</p>
                      <p className="text-xs text-muted-foreground">/blog/{p.slug}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-sans text-sm hidden md:table-cell">{p.category}</TableCell>
                <TableCell className="font-sans text-sm whitespace-nowrap">{p.date}</TableCell>
                <TableCell><Switch checked={live} onCheckedChange={() => togglePublished(p)} aria-label={live ? "Unpublish" : "Publish"} /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {live && (
                      <Button size="icon" variant="ghost" asChild>
                        <a href={`${PUBLIC_SITE}/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View on website"><ExternalLink className="h-4 w-4" /></a>
                      </Button>
                    )}
                    <Button size="icon" variant="ghost" onClick={() => { setForm(toForm(p)); document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Edit"><Edit className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(p)} aria-label="Delete"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table></div></Card>
    </div>
  );
};
