import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import timelineData from "../data/timeline.json";
import type { Milestone, Post, PostFrontmatter } from "../types";
import { BIRTH_DATE, parseDate } from "./dates";
import { parseContent } from "./markdown";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePattern = /^[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp|avif)$/i;

export function validateMilestones(value: unknown): Milestone[] {
  if (!Array.isArray(value)) throw new Error("La timeline debe ser un array.");
  const ids = new Set<number>();
  const slugs = new Set<string>();
  let previousDate = BIRTH_DATE;
  return value.map((item: unknown, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Hito ${index + 1}: formato inválido.`);
    }
    const record = item as Record<string, unknown>;
    const { id, date, title, description, image, slug } = record;
    if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1 || ids.has(id)) {
      throw new Error(`Hito ${index + 1}: ID inválido o duplicado.`);
    }
    if (typeof date !== "string") throw new Error(`Hito ${id}: falta date.`);
    parseDate(date);
    if (date < previousDate) throw new Error(`Hito ${id}: fecha fuera de orden.`);
    if (typeof title !== "string" || !title.trim()) {
      throw new Error(`Hito ${id}: falta title.`);
    }
    if (typeof description !== "string") throw new Error(`Hito ${id}: falta description.`);
    if (image !== undefined && (typeof image !== "string" || !imagePattern.test(image))) {
      throw new Error(`Hito ${id}: nombre de imagen inválido.`);
    }
    if (slug !== undefined && (typeof slug !== "string" || !slugPattern.test(slug) || slugs.has(slug))) {
      throw new Error(`Hito ${id}: slug inválido o duplicado.`);
    }
    ids.add(id);
    if (typeof slug === "string") slugs.add(slug);
    previousDate = date;
    return { id, date, title, description, ...(image ? { image } : {}), ...(slug ? { slug } : {}) };
  });
}

export function parseFrontmatter(value: unknown, slug: string): PostFrontmatter {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Post ${slug}: frontmatter inválido.`);
  }
  const record = value as Record<string, unknown>;
  function stringArray(key: string, pattern: RegExp): string[] {
    const field = record[key] ?? [];
    if (!Array.isArray(field) || !field.every((item) => typeof item === "string" && pattern.test(item))) {
      throw new Error(`Post ${slug}: ${key} debe ser un array de valores válidos.`);
    }
    return field;
  }
  return { gallery: stringArray("gallery", imagePattern), tweets: stringArray("tweets", /^\d+$/) };
}

export function getMilestones(): Milestone[] {
  return validateMilestones(timelineData);
}

export function getPost(slug: string, root = process.cwd()): Post | undefined {
  if (!slugPattern.test(slug)) return undefined;
  const milestone = getMilestones().find((item) => item.slug === slug);
  if (!milestone) return undefined;
  const filename = path.join(root, "posts", `${slug}.md`);
  let source: string;
  try {
    source = fs.readFileSync(filename, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
  const { data, content } = matter(source);
  if (!content.trim()) throw new Error(`Post ${slug}: contenido vacío.`);
  return { milestone, content, frontmatter: parseFrontmatter(data, slug) };
}

export function getPostNavigation(slug: string) {
  const posts = getMilestones().filter((item) => item.slug);
  const index = posts.findIndex((item) => item.slug === slug);
  return {
    previous: index > 0 ? posts[index - 1] : undefined,
    next: index >= 0 ? posts[index + 1] : undefined,
  };
}

export function validateContent(root = process.cwd()): { milestones: number; posts: number } {
  const milestones = getMilestones();
  const slugs = new Set(milestones.flatMap((item) => item.slug ? [item.slug] : []));
  function validateImage(image: string) {
    if (!imagePattern.test(image) || !fs.existsSync(path.join(root, "public/images_opt", image))) {
      throw new Error(`Imagen inexistente o inválida: ${image}`);
    }
  }
  validateImage("damiancatanzaro.png");
  for (const milestone of milestones) {
    if (milestone.image) validateImage(milestone.image);
    if (!milestone.slug) continue;
    const post = getPost(milestone.slug, root);
    if (!post) throw new Error(`Post inexistente: ${milestone.slug}`);
    post.frontmatter.gallery.forEach(validateImage);
    for (const block of parseContent(post.content)) {
      if (block.type === "gallery") block.images.forEach(validateImage);
      if (block.type === "markdown") {
        for (const match of block.content.matchAll(/!\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)) {
          if (!match[1].startsWith("/images_opt/")) {
            throw new Error(`Post ${milestone.slug}: usar imágenes locales en /images_opt/.`);
          }
          validateImage(match[1].slice("/images_opt/".length));
        }
      }
    }
  }
  for (const file of fs.readdirSync(path.join(root, "posts"))) {
    if (file.endsWith(".md") && !slugs.has(file.slice(0, -3))) {
      throw new Error(`Post fuera de la timeline: ${file}`);
    }
  }
  return { milestones: milestones.length, posts: slugs.size };
}
