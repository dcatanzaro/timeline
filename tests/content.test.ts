import assert from "node:assert/strict";
import { test } from "node:test";
import { getMilestones, getPost, getPostNavigation, parseFrontmatter, validateContent, validateMilestones } from "../lib/posts";
import { omitTitle, parseContent } from "../lib/markdown";

test("el contenido actual tiene referencias completas", () => {
  const milestones = getMilestones();
  assert.deepEqual(validateContent(), { milestones: milestones.length, posts: milestones.filter((item) => item.slug).length });
  assert.ok(getPost("cafecito-part1")?.frontmatter.gallery.length);
  assert.equal(getPost("../package"), undefined);
  assert.equal(getPost("inexistente"), undefined);
});

test("rechaza IDs/slugs duplicados, campos faltantes y fechas desordenadas", () => {
  const item = { id: 1, date: "2000-01-01", title: "Hito", description: "", slug: "hito" };
  assert.throws(() => validateMilestones([item, item]), /ID/);
  assert.throws(() => validateMilestones([item, { ...item, id: 2 }]), /slug/);
  assert.throws(() => validateMilestones([{ ...item, description: undefined }]), /description/);
  assert.throws(() => validateMilestones([item, { ...item, id: 2, slug: "otro", date: "1999-01-01" }]), /orden/);
  assert.throws(() => validateMilestones([{ ...item, image: "../secret.png" }]), /imagen/);
  assert.throws(() => validateMilestones([{ ...item, date: "2025-02-30" }]), /Fecha/);
  assert.ok(getMilestones().length > 0);
});

test("frontmatter tipado y tweets conservados como strings", () => {
  assert.deepEqual(parseFrontmatter({}, "post"), { gallery: [], tweets: [] });
  const id = "1819408643005337743";
  assert.deepEqual(parseFrontmatter({ tweets: [id] }, "post").tweets, [id]);
  assert.throws(() => parseFrontmatter({ tweets: [1819408643005337743] }, "post"), /tweets/);
  assert.throws(() => parseFrontmatter({ gallery: "foto.png" }, "post"), /gallery/);
  assert.throws(() => parseFrontmatter({ gallery: ["../foto.png"] }, "post"), /gallery/);
});

test("navegación ignora hitos sin post y no inventa vecinos", () => {
  assert.equal(getPostNavigation("argentum-online").previous, undefined);
  assert.equal(getPostNavigation("argentum-online").next?.slug, "my-first-code");
  assert.equal(getPostNavigation("galiopay").next, undefined);
  assert.deepEqual(getPostNavigation("inexistente"), { previous: undefined, next: undefined });
});

test("marcadores, líneas adyacentes y código no pierden Markdown", () => {
  const blocks = parseContent("Texto\n\n{{tweet:123}}\n{{gallery: uno.png, dos.png}}\n\nFinal");
  assert.deepEqual(blocks.map((block) => block.type), ["markdown", "tweet", "markdown", "gallery", "markdown"]);
  assert.deepEqual(blocks.find((block) => block.type === "gallery"), { type: "gallery", images: ["uno.png", "dos.png"] });
  assert.deepEqual(parseContent("```text\n{{tweet:123}}\n```"), [{ type: "markdown", content: "```text\n{{tweet:123}}\n```" }]);
  const nestedFence = "````text\n```\n{{tweet:123}}\n````";
  assert.deepEqual(parseContent(nestedFence), [{ type: "markdown", content: nestedFence }]);
  const indentedCode = "    {{tweet:123}}";
  assert.deepEqual(parseContent(indentedCode), [{ type: "markdown", content: indentedCode }]);
  assert.equal(parseContent("Texto {{tweet:123}} inline")[0].type, "markdown");
  assert.throws(() => parseContent("{{tweet:abc}}"), /tweet/);
  assert.throws(() => parseContent("{{gallery:uno.png,}}"), /vacía/);
});

test("solo se elimina el título inicial duplicado", () => {
  assert.equal(omitTitle("## Europa\n\nTexto", "Europa"), "\nTexto");
  assert.equal(omitTitle("## Otra cosa\n\nTexto", "Europa"), "## Otra cosa\n\nTexto");
});
