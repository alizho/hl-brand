import { useState, type ReactNode } from "react";

// A small, dependency-free highlighter tuned to the brand palette. It only
// needs to tell comments, strings, numbers, keywords and tags apart.
const RULES: [RegExp, string][] = [
  [/^(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/, "c-comment"],
  [/^("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)/, "c-string"],
  [/^(#[0-9a-fA-F]{3,8}\b)/, "c-number"],
  [/^(-?\d*\.?\d+(?:px|rem|em|ms|s|deg|%|svh|vw)?)\b/, "c-number"],
  [/^(<\/?[A-Za-z][\w.]*|\/?>)/, "c-tag"],
  [/^(import|from|export|default|function|return|const|let|type|if|else|for|of|new|true|false|null|undefined|await|async|@media|@supports|@keyframes|@font-face|:root)\b/, "c-keyword"],
  [/^(--[\w-]+)/, "c-var"],
];

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let plain = "";
  let i = 0;
  let key = 0;
  while (i < code.length) {
    const rest = code.slice(i);
    // Only start a token at a word boundary, so "important" isn't "import".
    const prev = code[i - 1] ?? " ";
    let matched = false;
    if (!/[\w$-]/.test(prev) || rest[0] === "<" || rest[0] === "/" || rest[0] === '"' || rest[0] === "'" || rest[0] === "`" || rest[0] === "#") {
      for (const [re, cls] of RULES) {
        const m = rest.match(re);
        if (m) {
          if (plain) out.push(plain);
          plain = "";
          out.push(
            <span key={key++} className={cls}>
              {m[0]}
            </span>,
          );
          i += m[0].length;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      plain += code[i];
      i++;
    }
  }
  if (plain) out.push(plain);
  return out;
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copy-button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        } catch {
          // Clipboard blocked: nothing to show.
        }
      }}
    >
      <span className="copy-label" data-hidden={copied ? "" : undefined}>{label}</span>
      <span className="copy-label" data-hidden={copied ? undefined : ""} aria-hidden={!copied}>Copied</span>
    </button>
  );
}

export function CodeBlock({ code, title, maxHeight }: { code: string; title?: string; maxHeight?: number }) {
  const text = code.replace(/\n+$/, "");
  return (
    <div className="code-block">
      <div className="code-bar">
        <span className="mono-label">{title ?? "Code"}</span>
        <CopyButton text={text} />
      </div>
      <pre style={maxHeight ? { maxHeight } : undefined}>
        <code>{highlight(text)}</code>
      </pre>
    </div>
  );
}
