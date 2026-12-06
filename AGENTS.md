# Project architecture

- Keep the JPEG encoder binary in `public/wasm` and load it by URL only during browser optimization; source WASM imports and eager initialization break deployment bundles.

- Stories editing uses the existing `gallery_stories` records and a nested admin editor route; this preserves category, image and publishing relationships instead of introducing a parallel content system.
- Story covers reference existing `gallery_images` IDs from the same story; selecting a cover never uploads or copies storage objects.
- Gallery and Story photo ordering share `galleryOrderMove` and the existing `set_image_positions` RPC; Story reordering includes every image status to preserve a single saved order for public rendering.
- Story-specific uploads and deletion use `storyManagement` with the existing optimizer and Storage-first deletion; this keeps file handling consistent without modifying the main Gallery. System default Stories remain protected because Gallery uploads depend on them.
- Editorial Story text retains separate Romanian and English values to match the site's bilingual content model.
- Story detail pages reuse the Portfolio back-to-top control with explicit visibility, preserving its mobile behavior and hiding it during lightbox viewing.
- The public Stories overview reads published existing gallery_stories and resolves covers through gallery_images IDs and the existing public URL helper; this preserves the single content and storage system.- The sitemap is generated at build time by vite-plugin-sitemap; published Story URLs are fetched from the database during the build, so new Stories appear in the sitemap only after the next build/deploy.
- Social link previews for /delivery and /preview are served by public/bot-preview.php via a crawler-only .htaccess rewrite on cPanel; crawlers don't run JS and the host is a static SPA.
- Homepage featured selection uses published images explicitly curated in homepage_featured, independent of Portfolio membership and Story/category publication; the homepage requests all selections while other callers may supply a cap. Category metadata is descriptive only, never a visibility gate.

- Main public pages use PageMetadata to temporarily replace static head fallbacks with one bilingual, self-referencing canonical and matching social tags; Stories and Deliveries retain their own metadata handlers.
- Keep a single primary business entity in the static head; page-specific structured data references its stable @id rather than duplicating business details.
- Shared section headings accept page context so full pages have an H1 without changing embedded homepage headings; responsive Experience headings use exactly one H1 at the active breakpoint.
