import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { loadPublicStories } from "@/lib/publicStories";
import { publicUrl } from "@/lib/portfolioSource";

/** First paragraph of a Story intro, used as a one-line editorial hook. */
const firstParagraph = (intro: string | null) => intro?.split(/\n+/).map((p) => p.trim()).find(Boolean) ?? "";

export default function FeaturedStoriesSection() {
  const { language } = useLanguage();
  const ro = language === "ro";
  const { data: stories = [] } = useQuery({ queryKey: ["public-stories"], queryFn: loadPublicStories });
  if (!stories.length) return null;

  return (
    <section className="px-6 md:px-12 lg:px-20 pb-20 md:pb-28 bg-background" aria-labelledby="featured-stories-heading">
      <div className="container-wide">
        <p id="featured-stories-heading" className="font-heading text-2xl md:text-3xl lg:text-4xl leading-snug max-w-3xl mb-12 md:mb-16">
          {ro
            ? "Câteva fotografii îți arată stilul. O poveste completă îți arată cum documentez o zi întreagă."
            : "A few photographs show the style. A complete story shows how I document an entire day."}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {stories.map((story) => {
            const name = ro ? story.title_ro : story.title_en;
            const hook = firstParagraph(ro ? story.intro_ro : story.intro_en);
            const meta = [story.venue, story.location].filter(Boolean).join(" · ");
            return (
              <Link key={story.id} to={`/stories/${encodeURIComponent(story.slug)}`} className="group block min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4">
                <article>
                  <div className="aspect-[4/3] bg-muted overflow-hidden mb-5">
                    {story.cover && <img src={publicUrl(story.cover.storage_path)} alt={(ro ? story.cover.alt_ro : story.cover.alt_en) || name} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
                  </div>
                  <h3 className="font-heading text-3xl leading-tight mb-1 break-words">{name}</h3>
                  {meta && <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground mb-3">{meta}</p>}
                  {hook && <p className="text-muted-foreground leading-relaxed line-clamp-3 mb-4">{hook}</p>}
                  <span className="text-sm border-b border-foreground/30 group-hover:border-foreground pb-0.5 transition-colors">{ro ? "Vezi povestea →" : "View story →"}</span>
                </article>
              </Link>
            );
          })}
        </div>
        <div className="mt-14">
          <Link to="/stories" className="text-sm text-muted-foreground hover:text-foreground border-b border-transparent hover:border-foreground pb-0.5 transition-colors">
            {ro ? "Toate poveștile →" : "All stories →"}
          </Link>
        </div>
      </div>
    </section>
  );
}
