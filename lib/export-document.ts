export type ExportFormat = "md" | "txt";

const entityMap: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

function decodeEntities(value: string) {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith("#")) {
      const radix = code[1]?.toLowerCase() === "x" ? 16 : 10;
      const number = Number.parseInt(code.slice(radix === 16 ? 2 : 1), radix);
      return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
    }
    return entityMap[code.toLowerCase()] ?? entity;
  });
}

function stripTags(value: string) {
  return decodeEntities(value.replace(/<[^>]*>/g, ""));
}

function inlineMarkdown(value: string) {
  return stripTags(value
    .replace(/<(strong|b)>/gi, "**").replace(/<\/(strong|b)>/gi, "**")
    .replace(/<(em|i)>/gi, "*").replace(/<\/(em|i)>/gi, "*")
    .replace(/<u>/gi, "\u0001underline-open\u0002").replace(/<\/u>/gi, "\u0001underline-close\u0002")
    .replace(/<br\s*\/?>/gi, "\n"))
    .replace(/\u0001underline-open\u0002/g, "<u>")
    .replace(/\u0001underline-close\u0002/g, "</u>");
}

export function richTextToMarkdown(html: string) {
  let output = html.replace(/\r/g, "");
  output = output.replace(/<ol>([\s\S]*?)<\/ol>/gi, (_list, items: string) => {
    let index = 0;
    return items.replace(/<li>([\s\S]*?)<\/li>/gi, (_item, content: string) => `${++index}. ${inlineMarkdown(content)}\n`);
  });
  output = output.replace(/<ul>([\s\S]*?)<\/ul>/gi, (_list, items: string) =>
    items.replace(/<li>([\s\S]*?)<\/li>/gi, (_item, content: string) => `- ${inlineMarkdown(content)}\n`));
  output = output
    .replace(/<h1>([\s\S]*?)<\/h1>/gi, (_match, content: string) => `# ${inlineMarkdown(content)}\n\n`)
    .replace(/<h2>([\s\S]*?)<\/h2>/gi, (_match, content: string) => `## ${inlineMarkdown(content)}\n\n`)
    .replace(/<(p|div)>([\s\S]*?)<\/\1>/gi, (_match, _tag: string, content: string) => `${inlineMarkdown(content)}\n\n`);
  return inlineMarkdown(output).replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

export function richTextToPlainText(html: string) {
  return stripTags(html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li>([\s\S]*?)<\/li>/gi, (_match, content: string) => `• ${stripTags(content)}\n`)
    .replace(/<\/(h1|h2|p|div|ul|ol)>/gi, "\n"))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd() + "\n";
}

export function exportFilename(title: string, format: ExportFormat) {
  const safeTitle = title.trim().replace(/[<>:"/\\|?*\u0000-\u001F]/g, "-").replace(/\s+/g, " ").slice(0, 100) || "Untitled document";
  return `${safeTitle}.${format}`;
}
