import { expect, test } from "bun:test";
import { isHomepageFeaturedVisible, selectHomepageFeatured } from "../src/lib/homepageFeatured";

test("a published featured image remains visible when its default Story is archived", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "published", story_id: "weddings-default" },
  })).toBe(true);
});

test("an archived featured image is not publicly visible", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "archived", story_id: "weddings-default" },
  })).toBe(false);
});

test("a published featured Story photo is visible without Portfolio membership", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "published", story_id: "story-with-no-portfolio-images" },
  })).toBe(true);
});

test("all eight curated published photos are returned in saved order without a cap", () => {
  const rows = Array.from({ length: 8 }, (_, index) => ({
    position: (index + 1) * 1000,
    gallery_images: { status: "published", story_id: `story-${index}` },
  }));
  expect(selectHomepageFeatured(rows)).toEqual(rows);
  expect(selectHomepageFeatured(rows)).toHaveLength(8);
});

test("explicit limited callers retain their cap after excluding unpublished photos", () => {
  const rows = ["draft", "published", "archived", "published", "published", "published"].map((status, index) => ({
    id: index,
    gallery_images: { status, story_id: "story" },
  }));
  expect(selectHomepageFeatured(rows, 3).map((row) => row.id)).toEqual([1, 3, 4]);
});

test("missing featured image relationships remain hidden", () => {
  expect(isHomepageFeaturedVisible({ gallery_images: null })).toBe(false);
});
