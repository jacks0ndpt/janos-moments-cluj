import { expect, test } from "bun:test";
import { comparePublicStories, publishedStories } from "../src/lib/publicStories";

const story = (id: string, sort_order: number | null, event_date: string | null, created_at: string) => ({
  id, sort_order, event_date, created_at,
});

test("public overview includes only published Stories", () => {
  expect(publishedStories([
    { id: "visible", status: "published" },
    { id: "draft", status: "draft" },
    { id: "archived", status: "archived" },
  ]).map((story) => story.id)).toEqual(["visible"]);
});

test("public Stories use ascending manual order", () => {
  const stories = [
    story("third", 20, "2026-08-01", "2026-01-01T00:00:00Z"),
    story("first", 1, "2026-06-01", "2026-01-01T00:00:00Z"),
    story("second", 10, "2026-07-01", "2026-01-01T00:00:00Z"),
  ];
  expect(stories.sort(comparePublicStories).map((item) => item.id)).toEqual(["first", "second", "third"]);
});

test("unnumbered public Stories appear after numbered Stories", () => {
  const stories = [
    story("unnumbered", null, "2026-08-01", "2026-01-01T00:00:00Z"),
    story("numbered", 100, "2026-06-01", "2026-01-01T00:00:00Z"),
  ];
  expect(stories.sort(comparePublicStories).map((item) => item.id)).toEqual(["numbered", "unnumbered"]);
});

test("equal or empty manual order uses newest event date first", () => {
  const stories = [
    story("older", 5, "2026-06-01", "2026-01-01T00:00:00Z"),
    story("newer", 5, "2026-08-01", "2026-01-01T00:00:00Z"),
    story("unnumbered-older", null, "2025-06-01", "2026-01-01T00:00:00Z"),
    story("unnumbered-newer", null, "2025-08-01", "2026-01-01T00:00:00Z"),
  ];
  expect(stories.sort(comparePublicStories).map((item) => item.id)).toEqual(["newer", "older", "unnumbered-newer", "unnumbered-older"]);
});

test("matching manual and event dates use newest creation date first", () => {
  const stories = [
    story("created-first", null, "2026-08-01", "2026-01-01T00:00:00Z"),
    story("created-last", null, "2026-08-01", "2026-02-01T00:00:00Z"),
  ];
  expect(stories.sort(comparePublicStories).map((item) => item.id)).toEqual(["created-last", "created-first"]);
});
