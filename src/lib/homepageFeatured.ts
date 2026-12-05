export type HomepageFeaturedVisibilityRow = {
  gallery_images?: {
    status: string;
    story_id: string;
  } | null;
};

/**
 * Explicit homepage curation depends only on image publication, not
 * Portfolio membership or the parent Story's publication/category.
 */
export function isHomepageFeaturedVisible(
  row: HomepageFeaturedVisibilityRow,
): boolean {
  const image = row.gallery_images;
  return image?.status === "published";
}

export function selectHomepageFeatured<T extends HomepageFeaturedVisibilityRow>(
  rows: T[],
  limit?: number,
): T[] {
  const visible = rows.filter(isHomepageFeaturedVisible);
  return limit === undefined ? visible : visible.slice(0, limit);
}
