/**
 * Minimal renderer for our content bodies: "## " headings, "- " list items,
 * everything else a paragraph. Inline **bold** is supported because the
 * dispatches lean on it for source names, and [label](url) makes a link.
 */
const LINK = /\[([^\]]+)\]\(((?:https:\/\/|\/)[^)\s]+)\)/g;

function bold(text: string, keyPrefix: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, i) =>
    chunk.startsWith('**') && chunk.endsWith('**') ? (
      <strong key={`${keyPrefix}-${i}`} className="font-semibold text-ink">
        {chunk.slice(2, -2)}
      </strong>
    ) : (
      <span key={`${keyPrefix}-${i}`}>{chunk}</span>
    )
  );
}

/** Inline **bold** plus [label](https://...) or [label](/internal) links. */
export function inline(text: string, keyPrefix: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const match of text.matchAll(LINK)) {
    const start = match.index ?? 0;
    if (start > last) out.push(...bold(text.slice(last, start), `${keyPrefix}-t${n}`));
    const [, label, href] = match;
    const external = href.startsWith('https://');
    out.push(
      <a
        key={`${keyPrefix}-a${n}`}
        href={href}
        className="font-semibold text-sun hover:text-sun-deep"
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {label}
      </a>
    );
    last = start + match[0].length;
    n += 1;
  }
  if (last < text.length) out.push(...bold(text.slice(last), `${keyPrefix}-t${n}`));
  return out;
}

export default function Prose({ body }: { body: string[] }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];

  const flushList = (key: string) => {
    if (list.length === 0) return;
    blocks.push(
      <ul key={`ul-${key}`}>
        {list.map((item, i) => (
          <li key={`${key}-${i}`}>{inline(item, `${key}-${i}`)}</li>
        ))}
      </ul>
    );
    list = [];
  };

  body.forEach((line, index) => {
    const key = String(index);
    if (line.startsWith('- ')) {
      list.push(line.slice(2));
      return;
    }
    flushList(key);
    if (line.startsWith('## ')) {
      // "## Heading {#anchor}" gives the heading an id to link to.
      const m = line.slice(3).match(/^(.*?)\s*\{#([a-z0-9-]+)\}$/);
      blocks.push(
        <h2 key={key} id={m ? m[2] : undefined} className={m ? 'scroll-mt-28' : undefined}>
          {m ? m[1] : line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      blocks.push(<h3 key={key}>{line.slice(4)}</h3>);
    } else {
      blocks.push(<p key={key}>{inline(line, key)}</p>);
    }
  });
  flushList('end');

  return <div className="prose-local max-w-prose">{blocks}</div>;
}
