// The Docs tab renders each implementation's own README, and those READMEs are a
// small, regular subset of GitHub markdown: a banner image, a title, a summary, a
// two-column table, then sections of prose, lists, quotes and fenced code.  This
// module turns exactly that subset into blocks the view can render, so a static
// showcase needs no markdown dependency; fenced blocks keep their info string as a
// Prism class, which is what makes the code inside a README highlight like the
// Source tab does.

import { PLAIN, escapeHtml } from "./prism";

export interface HeadingBlock { kind: "heading"; level: number; html: string }
export interface ParagraphBlock { kind: "paragraph"; html: string }
export interface ListBlock { kind: "list"; ordered: boolean; items: string[] }
export interface CodeBlock { kind: "code"; code: string; prism: string }
export interface TableBlock { kind: "table"; head: string[]; rows: string[][] }
export interface QuoteBlock { kind: "quote"; html: string }
export interface ImageBlock { kind: "image"; src: string; alt: string }
export interface RuleBlock { kind: "rule" }

export type Block =
    | HeadingBlock
    | ParagraphBlock
    | ListBlock
    | CodeBlock
    | TableBlock
    | QuoteBlock
    | ImageBlock
    | RuleBlock;

const FENCE = /^```(.*)$/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const RULE = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/;
const BULLET = /^[-*+]\s+(.*)$/;
const ORDERED = /^\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;
const TABLE_ROW = /^\|(.*)\|$/;
const TABLE_SEPARATOR = /^\|[\s:|-]+\|$/;
// A raw-HTML tag standing alone on its own line.  The only one these READMEs carry
// is the banner every generated language README opens with - `<img src="banner.svg"
// alt="C# - Connect Four banner" width="100%">` - which GitHub renders as an image
// and which the Docs tab has to render the same way rather than print as text.
const HTML_TAG = /^<([a-zA-Z][\w-]*)((?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>$/;
const HTML_ATTR = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;

export type LinkResolver = (href: string) => string;
export type ImageResolver = (src: string) => string;

export function parseMarkdown(
    text: string,
    resolveLink?: LinkResolver,
    resolveImage?: ImageResolver,
): Block[] {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const blocks: Block[] = [];
    let index = 0;

    while (index < lines.length) {
        const line = lines[index];
        if (!line.trim()) {
            index += 1;
            continue;
        }

        const fence = FENCE.exec(line.trim());
        if (fence) {
            const prism = fencePrism(fence[1].trim());
            const code: string[] = [];
            index += 1;
            while (index < lines.length && !FENCE.test(lines[index].trim())) {
                code.push(lines[index]);
                index += 1;
            }
            index += 1;   // past the closing fence, or the end of the file
            blocks.push({ kind: "code", code: code.join("\n"), prism });
            continue;
        }

        // A bare HTML tag: the README banner becomes an image, and any other tag
        // (there are none today) is dropped rather than printed as escaped markup.
        const tag = HTML_TAG.exec(line.trim());
        if (tag) {
            if (tag[1].toLowerCase() === "img") {
                const src = attribute(tag[2], "src");
                if (src) {
                    blocks.push({
                        kind: "image",
                        src: resolveImage ? resolveImage(src) || src : src,
                        alt: attribute(tag[2], "alt"),
                    });
                }
            }
            index += 1;
            continue;
        }

        const heading = HEADING.exec(line);
        if (heading) {
            blocks.push({
                kind: "heading",
                level: heading[1].length,
                html: inlineHtml(heading[2], resolveLink, resolveImage),
            });
            index += 1;
            continue;
        }

        if (RULE.test(line)) {
            blocks.push({ kind: "rule" });
            index += 1;
            continue;
        }

        // A table is a row of cells followed by its separator line.
        if (TABLE_ROW.test(line.trim()) && index + 1 < lines.length && TABLE_SEPARATOR.test(lines[index + 1].trim())) {
            const head = splitRow(line, resolveLink, resolveImage);
            index += 2;
            const rows: string[][] = [];
            while (index < lines.length && TABLE_ROW.test(lines[index].trim())) {
                rows.push(splitRow(lines[index], resolveLink, resolveImage));
                index += 1;
            }
            blocks.push({ kind: "table", head, rows });
            continue;
        }

        const quote = QUOTE.exec(line);
        if (quote) {
            const parts: string[] = [];
            while (index < lines.length) {
                const match = QUOTE.exec(lines[index]);
                if (!match) {
                    break;
                }
                parts.push(match[1]);
                index += 1;
            }
            blocks.push({ kind: "quote", html: inlineHtml(parts.join(" "), resolveLink, resolveImage) });
            continue;
        }

        const bullet = BULLET.exec(line);
        const ordered = ORDERED.exec(line);
        if (bullet || ordered) {
            const isOrdered = !bullet;
            const pattern = isOrdered ? ORDERED : BULLET;
            const items: string[] = [];
            while (index < lines.length) {
                const match = pattern.exec(lines[index]);
                if (match) {
                    items.push(match[1].trim());
                    index += 1;
                    continue;
                }
                // An indented line under an item is the rest of that item's text.
                if (items.length && lines[index].trim() && /^\s+\S/.test(lines[index])) {
                    items[items.length - 1] += " " + lines[index].trim();
                    index += 1;
                    continue;
                }
                break;
            }
            blocks.push({
                kind: "list",
                ordered: isOrdered,
                items: items.map((item) => inlineHtml(item, resolveLink, resolveImage)),
            });
            continue;
        }

        const paragraph: string[] = [];
        while (index < lines.length && lines[index].trim() && !startsBlock(lines[index])) {
            paragraph.push(lines[index].trim());
            index += 1;
        }
        if (paragraph.length) {
            blocks.push({ kind: "paragraph", html: inlineHtml(paragraph.join(" "), resolveLink, resolveImage) });
        } else {
            index += 1;   // a line this parser does not know: never stall on it
        }
    }
    return blocks;
}

function startsBlock(line: string): boolean {
    const trimmed = line.trim();
    return (
        FENCE.test(trimmed) ||
        HTML_TAG.test(trimmed) ||
        HEADING.test(line) ||
        RULE.test(line) ||
        QUOTE.test(line) ||
        BULLET.test(line) ||
        ORDERED.test(line) ||
        TABLE_ROW.test(trimmed)
    );
}

// A table row splits on `|`, but a cell can hold a code span with a pipe in it
// (`` `curl -fsSL https://ollama.com/install.sh | sh` ``), so a pipe inside backticks
// is part of the cell rather than a cell boundary.
function splitRow(line: string, resolveLink?: LinkResolver, resolveImage?: ImageResolver): string[] {
    const trimmed = line.trim().replace(/^\||\|$/g, "");
    const cells: string[] = [];
    let current = "";
    let inCode = false;
    for (const character of trimmed) {
        if (character === "`") {
            inCode = !inCode;
        } else if (character === "|" && !inCode) {
            cells.push(current);
            current = "";
            continue;
        }
        current += character;
    }
    cells.push(current);
    return cells.map((cell) => inlineHtml(cell.trim(), resolveLink, resolveImage));
}

// The value of one attribute in a raw HTML tag's attribute string, or "" when it is
// absent.  The tag never reaches the DOM as markup - only `src` and `alt` are read
// from it - so nothing a README writes can inject an element.
function attribute(attributes: string, name: string): string {
    HTML_ATTR.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = HTML_ATTR.exec(attributes)) !== null) {
        if (match[1].toLowerCase() === name) {
            return match[2] ?? match[3] ?? match[4] ?? "";
        }
    }
    return "";
}

// Inline markdown.  Links and images are matched on the raw text before anything is
// escaped or split, because their label is routinely a code span in these READMEs
// (`[`tests/inputs/`](../../tests/inputs)`); a fragment-at-a-time pass would see the
// `[` and the `](...)` as two unrelated pieces and leave both as literal text.  Code
// spans come out of the same pass and stay literal, so the `*` inside them is never
// read as emphasis.
const INLINE = /(!?)\[([^\]]*)\]\(([^)\s]+)\)|`([^`]+)`/g;

function inlineHtml(text: string, resolveLink?: LinkResolver, resolveImage?: ImageResolver): string {
    let html = "";
    let last = 0;
    let match: RegExpExecArray | null;
    INLINE.lastIndex = 0;
    while ((match = INLINE.exec(text)) !== null) {
        const end = INLINE.lastIndex;
        html += emphasise(escapeHtml(text.slice(last, match.index)), resolveLink);
        if (match[4] !== undefined) {
            html += "<code>" + escapeHtml(match[4]) + "</code>";
        } else if (match[1] === "!") {
            html += image(escapeHtml(match[2]), match[3], resolveImage);
        } else {
            // A label routinely holds a code span, so it is rendered recursively; the
            // outer scan resumes from `end`, because that nested call is free to move
            // the shared regex's cursor.
            html += link(inlineHtml(match[2], resolveLink, resolveImage), match[3], resolveLink);
        }
        INLINE.lastIndex = end;
        last = end;
    }
    html += emphasise(escapeHtml(text.slice(last)), resolveLink);
    return html;
}

// Emphasis and autolinks, on text that has already been escaped.
function emphasise(escaped: string, resolveLink?: LinkResolver): string {
    return escaped
        // `<http://localhost:5173>` is GitHub's autolink, and the escape above turned
        // its brackets into entities, so it is matched in that form.
        .replace(/&lt;(https?:\/\/[^&\s]+)&gt;/g, (_match, url: string) => link(url, url, resolveLink))
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
}

// Only the link shapes these READMEs use become anchors, and a target that could
// break out of the attribute is left as plain text.  A relative target is handed to
// the resolver first: on the site a README's link to the repository's own README has
// to point at GitHub, because there is no such file next to the page.
function link(label: string, href: string, resolveLink?: LinkResolver): string {
    let target = href.trim();
    if (/["']/.test(target)) {
        return label;
    }
    const isRelativePath = !/^(https?:\/\/|mailto:|\/|#)/i.test(target);
    if (isRelativePath && resolveLink) {
        target = resolveLink(target) || target;
    }
    const isExternal = /^https?:/i.test(target);
    if (!isExternal && !/^(mailto:|\/|\.|#)/i.test(target)) {
        return label;
    }
    return (
        '<a href="' + target + '"' + (isExternal ? ' target="_blank" rel="noopener"' : "") +
        ' class="text-accent hover:underline">' + label + "</a>"
    );
}

// An image, the same way: a relative `src` (the banner's `banner.svg`) is resolved
// to the raw file it names, because the page it is rendered on holds no such file.
function image(alt: string, src: string, resolveImage?: ImageResolver): string {
    let target = src.trim();
    if (/["']/.test(target)) {
        return alt;
    }
    if (!/^(https?:\/\/|data:|\/)/i.test(target) && resolveImage) {
        target = resolveImage(target) || target;
    }
    return (
        '<img src="' + target + '" alt="' + alt.replace(/"/g, "&quot;") +
        '" class="cf-docs-image" loading="lazy">'
    );
}

// The info string a fenced block carries (`sh`, `cs`, `text`) -> the Prism class for
// it.  Anything absent here is plain text, exactly like the console captures.
const FENCE_PRISM: Record<string, string> = {
    ada: "language-ada",
    asm: "language-nasm",
    assembly: "language-nasm",
    bash: "language-bash",
    c: "language-c",
    clj: "language-clojure",
    clojure: "language-clojure",
    cobol: "language-cobol",
    cpp: "language-cpp",
    cs: "language-csharp",
    csharp: "language-csharp",
    css: "language-css",
    cql: "language-sql",
    d: "language-d",
    dart: "language-dart",
    dockerfile: "language-docker",
    elixir: "language-elixir",
    elm: "language-elm",
    erl: "language-erlang",
    erlang: "language-erlang",
    ex: "language-elixir",
    exs: "language-elixir",
    f90: "language-fortran",
    fortran: "language-fortran",
    fs: "language-fsharp",
    fsx: "language-fsharp",
    go: "language-go",
    groovy: "language-groovy",
    hbs: "language-handlebars",
    handlebars: "language-handlebars",
    haskell: "language-haskell",
    hs: "language-haskell",
    html: "language-markup",
    hx: "language-haxe",
    java: "language-java",
    javascript: "language-javascript",
    jl: "language-julia",
    js: "language-javascript",
    json: "language-json",
    jsx: "language-jsx",
    kt: "language-kotlin",
    kotlin: "language-kotlin",
    lisp: "language-lisp",
    lua: "language-lua",
    ml: "language-ocaml",
    nim: "language-nim",
    "objective-c": "language-objectivec",
    objc: "language-objectivec",
    pas: "language-pascal",
    pascal: "language-pascal",
    perl: "language-perl",
    php: "language-php",
    pl: "language-perl",
    plsql: "language-sql",
    powershell: "language-powershell",
    prolog: "language-prolog",
    ps1: "language-powershell",
    py: "language-python",
    python: "language-python",
    r: "language-r",
    rb: "language-ruby",
    ruby: "language-ruby",
    rs: "language-rust",
    rust: "language-rust",
    scala: "language-scala",
    scss: "language-scss",
    sh: "language-bash",
    shell: "language-bash",
    sql: "language-sql",
    surql: "language-sql",
    swift: "language-swift",
    toml: "language-toml",
    ts: "language-typescript",
    tsx: "language-tsx",
    typescript: "language-typescript",
    v: "language-v",
    vb: "language-vbnet",
    vbnet: "language-vbnet",
    xml: "language-markup",
    yaml: "language-yaml",
    yml: "language-yaml",
};

export function fencePrism(info: string): string {
    return FENCE_PRISM[info.toLowerCase()] ?? PLAIN;
}