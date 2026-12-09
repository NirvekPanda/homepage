"use client";

import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";

// Descriptions, blog posts and the hero text are Markdown:
//
//   blank line          new paragraph
//   Enter               line break (remark-breaks), as typed in the upload forms
//   - item              bullet; indent two spaces (or a tab) for a sub-bullet
//   1. item             numbered list
//   **bold**  *italic*  [text](https://...)
//
// Raw HTML is shown as text, never rendered, and links with unsafe protocols
// (javascript: and the like) are dropped: both are react-markdown defaults.
//
// Older content split lines with a literal backslash-n (typed as \n, "\\n" in
// a JS string) and used "-- " for a sub-bullet. legacyToMarkdown converts it,
// so it renders as it did before.

const LEGACY_BREAK = "\\n";
const BLOCK_START = /^(?:[#>+*-]|\d+[.)])(?:\s|$)/;

const escapeBlockStart = (line) =>
  BLOCK_START.test(line) ? line.replace(/^(\d+)?(.)/, "$1\\$2") : line;

export function legacyToMarkdown(text) {
  if (!text.includes(LEGACY_BREAK)) return text;

  // Each segment was one block, with its whitespace collapsed by HTML; only a
  // segment that itself began with "- " or "-- " was a bullet.
  const blocks = text
    .split(LEGACY_BREAK)
    .filter((segment) => segment.trim())
    .map((segment) => {
      const line = segment.replace(/\s+/g, " ").trim();
      if (segment.startsWith("-- ")) return { item: true, md: `  - ${line.slice(3)}` };
      if (segment.startsWith("- ")) return { item: true, md: `- ${line.slice(2)}` };
      return { item: false, md: escapeBlockStart(line) };
    });

  return blocks
    .map((block, i) => {
      if (i === 0) return block.md;
      // consecutive bullets stay one list; anything else is a new paragraph
      return (block.item && blocks[i - 1].item ? "\n" : "\n\n") + block.md;
    })
    .join("");
}

// react-markdown passes the syntax-tree `node` to each component; keep it off
// the DOM element.
const tag = (Tag, className) => {
  // eslint-disable-next-line no-unused-vars
  const Component = ({ node, ...props }) => <Tag className={className} {...props} />;
  Component.displayName = `Markdown(${Tag})`;
  return Component;
};

const components = {
  p: tag("p", "mb-2"),
  ul: tag("ul", "list-disc pl-6 mb-2 space-y-1 [&_ul]:list-[circle] [&_ul]:mt-1 [&_ul]:mb-0"),
  ol: tag("ol", "list-decimal pl-6 mb-2 space-y-1 [&_ol]:mt-1 [&_ol]:mb-0"),
  strong: tag("strong", "font-semibold"),
  em: tag("em", "italic"),
  h1: tag("h3", "text-xl font-semibold mb-2"),
  h2: tag("h3", "text-xl font-semibold mb-2"),
  h3: tag("h4", "text-lg font-semibold mb-2"),
  h4: tag("h4", "text-lg font-semibold mb-2"),
  blockquote: tag("blockquote", "border-l-4 border-gray-400/60 pl-3 italic mb-2 opacity-90"),
  code: tag("code", "font-mono text-[0.9em] px-1 rounded bg-black/10 dark:bg-white/10"),
  pre: tag("pre", "mb-2 p-3 overflow-x-auto rounded bg-black/10 dark:bg-white/10 text-sm [&_code]:bg-transparent [&_code]:p-0"),
  hr: tag("hr", "my-3 opacity-30"),
  // eslint-disable-next-line no-unused-vars
  a: ({ node, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline" />
  ),
};

// Renders text as formatted content; returns its blocks without a wrapper, so
// the caller's container (and spacing utilities like space-y-*) applies.
export function parseContent(content) {
  if (!content) return null;
  return (
    <Markdown remarkPlugins={[remarkBreaks]} components={components}>
      {legacyToMarkdown(String(content))}
    </Markdown>
  );
}
