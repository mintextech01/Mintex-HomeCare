import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore/lite";
import { db } from "@/lib/firebase";
import { bakedSiteImages } from "@/config/siteImageConfig";
import { blogCoverKey, type BlogPost } from "@/data/blog";

/**
 * Blog cover images (public site). Each cover lives in siteImageData/blog-{id}, like the other
 * admin-uploaded photos, and the build saves it as an optimized WebP (scripts/prerender.mjs).
 * The static file is used while it still matches the post's coverFp; a cover changed in Admin
 * after the build is read from Firestore instead (once per page load).
 */

const baked = bakedSiteImages as Record<string, { src: string; fp: string } | undefined>;
const loaded = new Map<string, Promise<string | undefined>>();

/** The build's static copy, if it is the current cover (available on the first render). */
const bakedCover = (post: BlogPost) => {
  const b = post.coverFp ? baked[blogCoverKey(post)] : undefined;
  return b && b.fp === post.coverFp ? b.src : undefined;
};

const fetchCover = (post: BlogPost) => {
  const key = `${blogCoverKey(post)}:${post.coverFp}`;
  let p = loaded.get(key);
  if (!p) {
    p = getDoc(doc(db, "siteImageData", blogCoverKey(post)))
      .then(d => (d.exists() ? (d.data().url as string | undefined) : undefined))
      .catch(() => undefined);
    loaded.set(key, p);
  }
  return p;
};

/** Cover image URL for an article, or undefined while loading / when it has none. */
export const useBlogCover = (post: BlogPost) => {
  const [src, setSrc] = useState<string | undefined>(() => bakedCover(post));
  useEffect(() => {
    const b = bakedCover(post);
    if (b || !post.coverFp) { setSrc(b); return; }
    let live = true;
    fetchCover(post).then(url => { if (live) setSrc(url); });
    return () => { live = false; };
    // coverFp changes whenever the image changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id, post.slug, post.coverFp]);
  return src;
};
