import { expect, test } from "bun:test";
import { isHomepageFeaturedVisible } from "../src/lib/homepageFeatured";

const visibleDefaultStory = new Set(["weddings-default"]);

test("a published featured image remains visible when its default Story is archived", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "published", story_id: "weddings-default" },
  }, visibleDefaultStory)).toBe(true);
});

test("an archived featured image is not publicly visible", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "archived", story_id: "weddings-default" },
  }, visibleDefaultStory)).toBe(false);
});

test("a featured image without a publicly visible Portfolio category is hidden", () => {
  expect(isHomepageFeaturedVisible({
    gallery_images: { status: "published", story_id: "archived-category-story" },
  }, visibleDefaultStory)).toBe(false);
});
