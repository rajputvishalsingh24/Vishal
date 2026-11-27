import React from "react";

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Parse **bold**, *italic*, `code`, and [label](url) safely as React nodes
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\))/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={match.index}
          className="rounded-md bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono-meta text-[0.85em] text-[var(--text-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = href.startsWith("http");
        parts.push(
          <a
            key={match.index}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-medium text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 hover:decoration-[var(--accent)]"
          >
            {label}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export function RichContentRenderer({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="my-4 space-y-2 pl-5 list-disc">
        {listBuffer.map((item, idx) => (
          <li
            key={idx}
            className="text-base leading-relaxed text-[var(--text-secondary)]"
          >
            {renderInlineFormatting(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    // Standalone image syntax: ![alt](url)
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
    if (imgMatch) {
      flushList(index);
      const [, alt, src] = imgMatch;
      if (
        src.startsWith("https://") ||
        src.startsWith("http://") ||
        src.startsWith("/")
      ) {
        blocks.push(
          <figure
            key={`img-${index}`}
            className="my-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt || "Article illustration"}
              loading="lazy"
              className="max-h-[440px] w-full object-cover"
            />
            {alt && (
              <figcaption className="border-t border-[var(--border)] px-4 py-2 text-xs text-[var(--text-muted)]">
                {alt}
              </figcaption>
            )}
          </figure>
        );
      }
      return;
    }

    if (line.startsWith("### ")) {
      flushList(index);
      blocks.push(
        <h3
          key={`h3-${index}`}
          className="mt-7 mb-2 text-xl font-bold text-[var(--text-primary)]"
        >
          {renderInlineFormatting(line.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith("## ")) {
      flushList(index);
      blocks.push(
        <h2
          key={`h2-${index}`}
          className="mt-9 mb-3 text-2xl font-bold text-[var(--text-primary)]"
        >
          {renderInlineFormatting(line.slice(3))}
        </h2>
      );
      return;
    }

    if (line.startsWith("# ")) {
      flushList(index);
      blocks.push(
        <h2
          key={`h1-${index}`}
          className="mt-9 mb-3 text-2xl font-bold text-[var(--text-primary)]"
        >
          {renderInlineFormatting(line.slice(2))}
        </h2>
      );
      return;
    }

    if (line.startsWith("> ")) {
      flushList(index);
      blocks.push(
        <blockquote
          key={`bq-${index}`}
          className="my-5 border-l-2 border-[var(--accent)] bg-[var(--surface-muted)]/60 py-3 pl-4 pr-4 text-sm italic leading-relaxed text-[var(--text-secondary)] rounded-r-xl"
        >
          {renderInlineFormatting(line.slice(2))}
        </blockquote>
      );
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listBuffer.push(line.slice(2));
      return;
    }

    flushList(index);
    blocks.push(
      <p
        key={`p-${index}`}
        className="my-3.5 text-base leading-[1.8] text-[var(--text-secondary)]"
      >
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="max-w-none">{blocks}</div>;
}
