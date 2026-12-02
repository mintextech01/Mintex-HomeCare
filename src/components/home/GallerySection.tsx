import { useAdmin } from "@/contexts/AdminContext";

/**
 * Audit Phase 1: a photo strip instead of framed cards — the first photo is large (2×2 on
 * desktop), the rest sit beside and below it at one tidy 4:3 size. No white card frames,
 * small 6px corners, captions as plain small text under each photo, no scroll fades.
 * Heading moved left; label "Our gallery" hidden (kept in a comment). Captions unchanged.
 */
const GallerySection = () => {
  const { gallery } = useAdmin();

  if (gallery.length === 0) return null;

  return (
    <section className="py-14 md:py-20">
      <div className="container mx-auto px-6 md:px-10">
        <div className="mb-8 md:mb-10">
          {/* Label hidden per audit: <div className="el-eyebrow mb-3">Our gallery</div> */}
          <h2 className="text-3xl md:text-[2.625rem] font-serif font-bold text-foreground leading-tight">
            Our caregivers at work
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-5 md:gap-x-4 md:gap-y-6">
          {gallery.map((img, i) => {
            const lead = i === 0;
            return (
              <figure
                key={img.id}
                className={`flex flex-col ${lead ? "col-span-2 lg:row-span-2" : ""}`}
              >
                <div
                  className={`relative overflow-hidden rounded-md bg-muted ${
                    lead ? "aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[320px]" : "aspect-[4/3]"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.caption || "Gallery image"}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                {img.caption && (
                  <figcaption className="pt-2.5 text-sm text-muted-foreground font-sans leading-snug">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GallerySection;
