import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Download,
  Instagram,
  Link2,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { zipSync } from "fflate";
import {
  DEFAULT_CTA_LABEL,
  DEFAULT_POST_DOWNLOAD_HEADING,
  DEFAULT_POST_DOWNLOAD_MESSAGE,
  GOOGLE_REVIEW_URL,
  INSTAGRAM_URL,
  deliveryHeading,
  fetchPublishedPreview,
  formatAvailableUntil,
  formatWeddingDate,
  previewImageUrl,
  previewOverline,
  previewPublicUrl,
  projectTypeLabel,
  slugifyNames,
  type PreviewImageRow,
  type PreviewRow,
} from "@/lib/samedayPreview";


type Group =
  | { kind: "single"; images: [PreviewImageRow] }
  | { kind: "pair"; images: [PreviewImageRow, PreviewImageRow] };

/** Editorial rhythm: two consecutive portraits pair up, everything else breathes full width. */
function groupImages(images: PreviewImageRow[]): Group[] {
  const isPortrait = (i: PreviewImageRow) =>
    i.orientation === "portrait" || (!!i.width && !!i.height && i.height > i.width);
  const groups: Group[] = [];
  let i = 0;
  while (i < images.length) {
    const a = images[i];
    const b = images[i + 1];
    if (b && isPortrait(a) && isPortrait(b)) {
      groups.push({ kind: "pair", images: [a, b] });
      i += 2;
    } else {
      groups.push({ kind: "single", images: [a] });
      i += 1;
    }
  }
  return groups;
}

export default function Preview() {
  const { slug = "" } = useParams();
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "missing" }
    | { status: "error" }
    | { status: "ready"; preview: PreviewRow; images: PreviewImageRow[] }
  >({ status: "loading" });
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [Lightbox, setLightboxComponent] = useState<
    null | typeof import("@/components/preview/PreviewLightbox").default
  >(null);
  const [zipping, setZipping] = useState(false);
  const [zipDone, setZipDone] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [shareInView, setShareInView] = useState(false);
  const shareSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);



  useEffect(() => {
    const el = shareSectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setShareInView(e.isIntersecting), {
      rootMargin: "0px 0px 80px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [state.status]);

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    fetchPublishedPreview(slug)
      .then((res) => {
        if (!active) return;
        if (!res) setState({ status: "missing" });
        else setState({ status: "ready", preview: res.preview, images: res.images });
      })
      .catch((err) => {
        console.error("Same Day Preview failed to load", err);
        if (active) setState({ status: "error" });
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (lightbox === null || Lightbox) return;
    let active = true;
    import("@/components/preview/PreviewLightbox")
      .then((m) => {
        // Wrap in a factory: passing a component to setState would be treated
        // as a state updater and invoked with the previous state.
        if (active) setLightboxComponent(() => m.default);
      })
      .catch((err) => console.error("Lightbox failed to load", err));
    return () => {
      active = false;
    };
  }, [lightbox, Lightbox]);


  const ready = state.status === "ready" ? state : null;
  const images = ready?.images ?? [];
  const cover = useMemo(() => {
    if (!ready) return null;
    return (
      images.find((i) => i.id === ready.preview.cover_image_id) ?? images[0] ?? null
    );
  }, [ready, images]);
  const galleryImages = useMemo(
    () => (cover ? images.filter((i) => i.id !== cover.id) : images),
    [images, cover],
  );
  const groups = useMemo(() => groupImages(galleryImages), [galleryImages]);
  // Single ordered collection for lightbox + Download All: hero first, then
  // the remaining gallery images. Each image appears exactly once.
  const allImages = useMemo(
    () => (cover ? [cover, ...galleryImages] : galleryImages),
    [cover, galleryImages],
  );
  const shareUrl = previewPublicUrl(slug);
  const mode = ready?.preview.delivery_mode ?? "preview";
  const showPreviewContent = mode !== "full";
  const showDelivery = mode !== "preview";
  // The mobile Share / Download All bar and the Back to top button share the
  // bottom-right corner, so the button only lifts above the bar while it shows.
  const actionBarsVisible = showTop && !shareInView && lightbox === null;

  async function share() {
    const title = ready
      ? `${ready.preview.couple_names} — Jimmy Hada Photography`
      : "Jimmy Hada Photography";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch {
        /* dismissed — fall through to copy */
      }
    }
    copyLink();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  const openAt = (image: PreviewImageRow) => {
    const i = allImages.findIndex((x) => x.id === image.id);
    if (i >= 0) setLightbox(i);
  };

// Post-download sheet: shown at most once per delivery per browser session.
const [postSheet, setPostSheet] = useState<"zip" | "gallery" | null>(null);

function triggerPostSheet(kind: "zip" | "gallery") {
  if (!ready || ready.preview.post_download_cta === "off") return;

  const key = `delivery-post-sheet:${ready.preview.id}`;

  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // storage unavailable - still show once this session
  }

  setPostSheet(kind);
}

  async function downloadAll() {
    if (!ready || zipping || allImages.length === 0) return;
    const base = slugifyNames(ready.preview.couple_names) || "same-day";
    setZipping(true);
    setZipDone(0);
    const files: Record<string, Uint8Array> = {};
    let failed = 0;
    try {
      for (let i = 0; i < allImages.length; i++) {
        try {
          const res = await fetch(previewImageUrl(allImages[i].storage_path));
          if (!res.ok) throw new Error(String(res.status));
          const buf = new Uint8Array(await res.arrayBuffer());
          files[`${base}-${String(i + 1).padStart(2, "0")}.jpg`] = buf;
        } catch {
          failed += 1;
        }
        setZipDone(i + 1);
      }
      const names = Object.keys(files);
      if (names.length === 0) {
        toast.error("Could not prepare the download");
        return;
      }
      const zipped = zipSync(files, { level: 0 });
      const blob = new Blob([zipped as unknown as BlobPart], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${base}-same-day-preview.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (failed > 0) toast.warning(`${failed} photo(s) could not be included`);
      triggerPostSheet("zip");
    } catch (err) {
      console.error("Download all failed", err);
      toast.error("Could not prepare the download");
    } finally {
      setZipping(false);
      setZipDone(0);
    }
  }




  return (
    <div className="preview-theme min-h-screen bg-background text-foreground font-body antialiased">
      <Helmet>
        <title>
          {ready
            ? `${ready.preview.couple_names} — Jimmy Hada Photography`
            : "Jimmy Hada Photography"}
        </title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="googlebot" content="noindex, nofollow" />
        <link rel="canonical" href={shareUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Jimmy Hada Photography" />
        <meta property="og:url" content={shareUrl} />
        <meta
          property="og:title"
          content={ready ? ready.preview.couple_names : "Jimmy Hada Photography"}
        />
        <meta property="og:description" content="Photography by Jimmy Hada" />
        {cover && ready?.preview.link_preview_image !== "default" && <meta property="og:image" content={previewImageUrl(cover.storage_path)} />}
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Restrained branding */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="https://jimmyhada.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-heading text-lg tracking-wide text-foreground drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)] transition-colors hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          Jimmy Hada
        </a>

      </header>

      {state.status === "loading" && (
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Loading…</p>
        </div>
      )}

      {(state.status === "missing" || state.status === "error") && (
        <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="text-[11px] uppercase tracking-[0.3em] text-primary">
            Jimmy Hada Photography
          </p>
          <h1 className="mt-6 font-heading text-3xl sm:text-4xl">
            {state.status === "missing" ? "This page is not available" : "Something went wrong"}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            {state.status === "missing"
              ? "The link may have changed or the page is no longer published. Please check with us and we will send it again."
              : "We could not load this page right now. Please try again in a moment."}
          </p>
          <Link
            to="/"
            className="mt-8 text-xs uppercase tracking-[0.2em] text-primary hover:opacity-80"
          >
            Go to jimmyhada.com
          </Link>
        </main>
      )}

      {ready && (
        <main className="relative">
          {/* Hero */}
          <section className="relative flex h-[100svh] min-h-[560px] w-full items-end overflow-hidden">
            {cover && showPreviewContent && (
              <button
                type="button"
                onClick={() => setLightbox(0)}
                aria-label="Open cover photograph"
                className="absolute inset-0 z-[5] cursor-zoom-in focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
              />
            )}
            {cover && (
              <img
                src={previewImageUrl(cover.storage_path)}
                alt={`${ready.preview.couple_names} — cover photograph`}
                width={cover.width ?? undefined}
                height={cover.height ?? undefined}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/85"
            />
            <div className="pointer-events-none relative z-10 w-full px-6 pb-20 text-center sm:pb-24">
              <p className="text-[10px] uppercase tracking-[0.35em] text-primary sm:text-[11px]">
                {showPreviewContent
                  ? previewOverline(ready.preview.project_type)
                  : projectTypeLabel(ready.preview.project_type).toUpperCase()}
              </p>
              <h1 className="mt-5 font-heading text-4xl font-light leading-tight sm:text-6xl lg:text-7xl">
                {ready.preview.couple_names}
              </h1>
              <p className="mt-5 text-[11px] uppercase tracking-[0.28em] text-foreground/80">
                {formatWeddingDate(ready.preview.wedding_date)}
              </p>
              {ready.preview.message && (
                <p className="mx-auto mt-7 max-w-md font-heading text-lg italic text-foreground/85 sm:text-xl">
                  {ready.preview.message}
                </p>
              )}
            </div>
            <ChevronDown
              aria-hidden="true"
              className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 animate-bounce text-foreground/60"
              size={22}
            />
          </section>

          {/* Gallery */}
          {showPreviewContent && (
            <section
              aria-label="Photographs"
              className="mx-auto max-w-6xl px-3 py-12 sm:px-6 sm:py-20"
            >
              <div className="space-y-4 sm:space-y-8">
                {groups.map((group, gi) =>
                  group.kind === "pair" ? (
                    <div key={gi} className="grid grid-cols-2 gap-3 sm:gap-6">
                      {group.images.map((img) => (
                        <PreviewPhoto
                          key={img.id}
                          image={img}
                          coupleNames={ready.preview.couple_names}
                          onOpen={openAt}
                          sizes="(max-width: 640px) 50vw, 45vw"
                        />
                      ))}
                    </div>
                  ) : (
                    <PreviewPhoto
                      key={group.images[0].id}
                      image={group.images[0]}
                      coupleNames={ready.preview.couple_names}
                      onOpen={openAt}
                      sizes="(max-width: 640px) 100vw, 90vw"
                    />
                  ),
                )}
              </div>

              {galleryImages.length === 0 && (
                <p className="py-16 text-center text-sm text-muted-foreground">
                  More photographs are on their way.
                </p>
              )}
            </section>
          )}

          {/* Final delivery */}
          {showDelivery && ready.preview.full_gallery_url && (
            <section className="border-t border-border px-6 py-16 text-center sm:py-20">
              <h2 className="mx-auto max-w-2xl font-heading text-3xl font-light sm:text-4xl">
                {showPreviewContent
                  ? "Your complete gallery is ready"
                  : deliveryHeading(ready.preview.project_type)}
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                Your complete photo collection is available below.
              </p>
              <a
                href={ready.preview.full_gallery_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerPostSheet("gallery")}
                className="mt-8 inline-flex items-center gap-2 rounded-full border border-primary bg-primary/10 px-8 py-3 text-xs uppercase tracking-[0.18em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {ready.preview.cta_label?.trim() || DEFAULT_CTA_LABEL}
                <ArrowRight size={14} aria-hidden="true" />
              </a>
              {ready.preview.available_until && (
                <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  Available until {formatAvailableUntil(ready.preview.available_until)}
                </p>
              )}
            </section>
          )}

          {/* Share */}
          <section ref={shareSectionRef} className="border-t border-border px-6 py-14 text-center">
            <h2 className="font-heading text-2xl">Share this page</h2>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <Share2 size={15} aria-hidden="true" /> Share
              </button>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <Link2 size={15} aria-hidden="true" /> Copy link
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                WhatsApp
              </a>
              {showPreviewContent && allImages.length > 0 && (
                <button
                  type="button"
                  onClick={downloadAll}
                  disabled={zipping}
                  aria-label="Download all photos as a ZIP archive"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download size={15} aria-hidden="true" />
                  {zipping ? `Preparing ${zipDone} of ${allImages.length}…` : "Download all"}
                </button>
              )}
            </div>
          </section>

          {/* Brand connection */}
          <footer className="border-t border-border px-6 py-16 text-center">
            <p className="font-heading text-2xl sm:text-3xl">Like the way this story feels?</p>
            <a
              href="/portfolio/weddings"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary transition-opacity hover:opacity-80"
            >
              Explore more weddings <ArrowRight size={14} aria-hidden="true" />
            </a>

            <div className="mt-12 flex flex-col items-center gap-3 text-muted-foreground">
              <a
                href="https://jimmyhada.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-heading text-base tracking-wide transition-colors hover:text-primary"
              >
                Jimmy Hada Photography
              </a>
              <a
                href="https://instagram.com/jimmyhada.studio"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs tracking-wide transition-colors hover:text-primary"
              >
                <Instagram size={14} aria-hidden="true" /> @jimmyhada.studio
              </a>
            </div>
          </footer>
        </main>
      )}

      {ready && showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className={`fixed right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background/80 text-foreground/80 backdrop-blur-sm transition-colors hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
            actionBarsVisible
              ? "bottom-5 max-sm:bottom-[calc(env(safe-area-inset-bottom,0px)_+_80px)]"
              : "bottom-5"
          }`}
        >
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      )}


      {ready && (
        <div
          aria-hidden={!actionBarsVisible}
          className={`fixed inset-x-0 z-40 flex justify-center transition-opacity duration-300 sm:hidden ${
            actionBarsVisible ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 20px)" }}
        >
          <div className="flex items-center rounded-full border border-foreground/15 bg-background/85 p-1 shadow-lg backdrop-blur-md">
            <button
              type="button"
              onClick={share}
              tabIndex={actionBarsVisible ? 0 : -1}
              className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[11px] uppercase tracking-[0.16em] text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <Share2 size={15} aria-hidden="true" /> Share
            </button>
            {showPreviewContent && allImages.length > 0 && (
              <>
                <span aria-hidden="true" className="h-5 w-px bg-foreground/20" />
                <button
                  type="button"
                  onClick={downloadAll}
                  disabled={zipping}
                  tabIndex={actionBarsVisible ? 0 : -1}
                  className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[11px] uppercase tracking-[0.16em] text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-60"
                >
                  <Download size={15} aria-hidden="true" />
                  {zipping ? `${zipDone} / ${allImages.length}` : "Download all"}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {ready && Lightbox && lightbox !== null && allImages[lightbox] && (
        <Lightbox
          images={allImages}
          shareUrl={shareUrl}
          index={lightbox}
          coupleNames={ready.preview.couple_names}
          onClose={() => setLightbox(null)}
          onIndexChange={setLightbox}
        />
      )}

      {ready && postSheet && ready.preview.post_download_cta !== "off" && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-background/60 md:items-center md:p-6"
          onClick={(e) => e.target === e.currentTarget && setPostSheet(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-sheet-title"
            className="w-full max-w-lg rounded-t-2xl border border-border bg-card px-6 pb-8 pt-6 text-center shadow-2xl animate-[fadeIn_0.25s_ease-out] md:rounded-2xl md:px-10 md:py-10"
          >
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-border md:hidden" aria-hidden="true" />
            <h2 id="post-sheet-title" className="font-heading text-2xl sm:text-3xl">
              {ready.preview.post_download_heading?.trim() ||
                (postSheet === "zip" ? "Your photos are downloading" : DEFAULT_POST_DOWNLOAD_HEADING)}
            </h2>
            <p className="mx-auto mt-3 max-w-sm whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {ready.preview.post_download_message?.trim() || DEFAULT_POST_DOWNLOAD_MESSAGE}
            </p>
            <a
              href={ready.preview.post_download_cta === "google_review" ? GOOGLE_REVIEW_URL : INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-primary bg-primary/10 px-6 py-3 text-xs uppercase tracking-[0.18em] text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:w-auto"
            >
              {ready.preview.post_download_cta === "google_review"
                ? "Leave a Google review"
                : "Follow @jimmyhada.studio"}
            </a>
            <button
              type="button"
              onClick={() => setPostSheet(null)}
              className="mt-4 block w-full text-xs tracking-wide text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Continue viewing gallery
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewPhoto({
  image,
  coupleNames,
  onOpen,
  sizes,
}: {
  image: PreviewImageRow;
  coupleNames: string;
  onOpen: (image: PreviewImageRow) => void;
  sizes: string;
}) {
  const ratio =
    image.width && image.height ? `${image.width} / ${image.height}` : "3 / 2";
  return (
    <button
      type="button"
      onClick={() => onOpen(image)}
      aria-label={`Open photograph of ${coupleNames} fullscreen`}
      className="group block w-full overflow-hidden focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      style={{ aspectRatio: ratio }}
    >
      <img
        src={previewImageUrl(image.storage_path)}
        alt={`${coupleNames} — photograph`}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        loading="lazy"
        decoding="async"
        sizes={sizes}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      />
    </button>
  );
}
