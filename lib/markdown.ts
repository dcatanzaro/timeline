export type ContentBlock =
  | { type: "markdown"; content: string }
  | { type: "tweet"; id: string }
  | { type: "gallery"; images: string[] };

// Embeds must occupy their own paragraph, so lists, links and code aren't split.
export function parseContent(content: string): ContentBlock[] {
  const pattern = /^ {0,3}\{\{(tweet|gallery):([^}\n]+)\}\}[\t ]*\r?$/gm;
  const blocks: ContentBlock[] = [];
  let start = 0;
  let fence: { marker: string; length: number } | undefined;
  const fencedLines = new Set<number>();
  let offset = 0;
  for (const line of content.split("\n")) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (marker && !fence) fence = { marker: marker[1][0], length: marker[1].length };
    else if (
      marker && fence && marker[1][0] === fence.marker &&
      marker[1].length >= fence.length &&
      !line.slice(marker[0].length).trim()
    ) {
      fencedLines.add(offset);
      fence = undefined;
    }
    if (fence) fencedLines.add(offset);
    offset += line.length + 1;
  }

  for (const match of content.matchAll(pattern)) {
    const index = match.index;
    const lineStart = content.lastIndexOf("\n", index - 1) + 1;
    if (fencedLines.has(lineStart)) continue;
    const value = match[2].trim();
    if (match[1] === "tweet" && !/^\d+$/.test(value)) {
      throw new Error(`ID de tweet inválido: ${value}`);
    }
    const images = value.split(",").map((image) => image.trim());
    if (match[1] === "gallery" && images.some((image) => !image)) {
      throw new Error("La galería contiene una imagen vacía.");
    }
    if (index > start) {
      blocks.push({ type: "markdown", content: content.slice(start, index) });
    }
    blocks.push(
      match[1] === "tweet"
        ? { type: "tweet", id: value }
        : { type: "gallery", images },
    );
    start = index + match[0].length;
  }
  if (start < content.length) {
    blocks.push({ type: "markdown", content: content.slice(start) });
  }
  return blocks;
}

export function omitTitle(content: string, title: string): string {
  const heading = content.match(/^\s*#{1,2}\s+(.+)\r?\n/);
  return heading?.[1].trim().toLocaleLowerCase("es") === title.toLocaleLowerCase("es")
    ? content.slice(heading[0].length)
    : content;
}
