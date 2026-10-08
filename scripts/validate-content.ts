import { validateContent } from "../lib/posts";

const result = validateContent();
console.log(`Contenido válido: ${result.milestones} hitos y ${result.posts} posts.`);
