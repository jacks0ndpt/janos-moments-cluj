export type HomepageFeaturedVisibilityRow = {
  gallery_images?: {
    status: string;
    story_id: string;
  } | null;
};

/**
 * Homepage curation depends on a published image and a publicly visible
 * Portfolio category. Story publication is intentionally independent.
 */
export function isHomepageFeaturedVisible(
  row: HomepageFeaturedVisibilityRow,
  visibleStoryIds: ReadonlySet<string>,
): boolean {
  const image = row.gallery_images;
  return image?.status === "published" && visibleStoryIds.has(image.story_id);
}
