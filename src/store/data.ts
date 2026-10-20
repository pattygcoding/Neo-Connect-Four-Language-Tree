import type { DashboardData, Item, Scenario, TabId } from "../types";

// Everything the dashboard displays, read straight from the generated payload.
// These helpers are pure lookups over `DATA` - the reactive selection on top of
// them lives in `session.ts`.
export const DATA: DashboardData | undefined = window.CONNECT_FOUR_DATA;

// A checkout that has not run the generator yet still boots and shows the empty
// state (which says how to generate the data) instead of throwing.
export const hasData: boolean = !!DATA && Array.isArray(DATA.languages) && DATA.languages.length > 0;

// The implementation the showcase falls back to when the address names none (`/`
// and `index.html` both land here).  C# is the reference walkthrough, so it opens
// first; a fork without it falls back to the first language present.
export const DEFAULT_LANG_ID = "csharp";

// The last-resort repository, for the one place a link cannot read `meta`: a
// checkout that has not generated the showcase data yet.  The generator writes the
// real one (git remote, else GITHUB_REPOSITORY, else this same default).
const DEFAULT_REPOSITORY = "https://github.com/pattygcoding/Neo-Connect-Four-Language-Tree";

export function languages(): Item[] {
    return DATA?.languages ?? [];
}

export function frameworks(): Item[] {
    return DATA?.frameworks ?? [];
}

// Both browse modes feed the same detail panel, so anything that decides whether
// an id is real (or which item to render) reads this union.
export function allItems(): Item[] {
    return languages().concat(frameworks());
}

export function itemById(id: string | null): Item | undefined {
    if (!id) {
        return undefined;
    }
    return allItems().find((item) => item.id === id);
}

export function knownLang(id: string | null | undefined): boolean {
    return !!id && allItems().some((item) => item.id === id);
}

export function isFramework(id: string | null): boolean {
    return !!id && frameworks().some((item) => item.id === id);
}

export function defaultLangId(): string | null {
    const all = languages();
    return (all.find((lang) => lang.id === DEFAULT_LANG_ID) ?? all[0])?.id ?? null;
}

export function scenarios(): Scenario[] {
    return DATA?.scenarios ?? [];
}

export function knownScenario(id: string | null | undefined): boolean {
    return !!id && scenarios().some((item) => item.id === id);
}

export function scenarioLabel(id: string | null): string {
    return scenarios().find((item) => item.id === id)?.label ?? "Console output";
}

export function outputFor(id: string | null): string {
    const text = id ? DATA?.outputs?.[id] : "";
    return text || "(no capture)";
}

// Whether an item can show a given tab: only a previewable item (HTML/CSS) has a
// Play tab, only an item with a README has a Docs tab, and only a console language
// has a Console Output tab - a framework or HTML/CSS has no golden capture.
export function tabAvailableFor(item: Item | undefined, tab: TabId): boolean {
    if (!item) {
        return tab === "code";
    }
    if (tab === "docs") {
        return !!item.readme;
    }
    if (tab === "preview") {
        return !!item.preview;
    }
    if (tab === "output") {
        return !isFramework(item.id) && !item.preview;
    }
    return true;
}

// The tab an item opens on when the address names none: a previewable item
// (HTML/CSS) opens on its live board, everything else on its code.
export function defaultTabFor(id: string | null): TabId {
    return itemById(id)?.preview ? "preview" : "code";
}

// The folder an implementation lives in, used for its GitHub link.  A framework
// sets `folder` explicitly, because its one shown file sits deep in the app while
// the link should point at the app root.
export function repoFolder(item: Item): string {
    if (item.folder) {
        return item.folder;
    }
    return (item.file || "languages/" + item.id).replace(/\/[^/]*$/, "");
}

// `<repository>/tree/<branch>/<folder>`, from the repository and branch the
// generator recorded (the git remote, else GITHUB_REPOSITORY, else its default),
// so a clone or a fork links to the right project.
export function repoUrlFor(item: Item): string {
    const repository = DATA?.meta?.repository;
    if (!repository) {
        return "";
    }
    return repository + "/tree/" + (DATA?.meta?.branch || "main") + "/" + repoFolder(item);
}

// GitHub's own URLs percent-encode the characters a path cannot carry: a space is
// `%20`, `C++` is `C%2B%2B` and - the one that silently breaks a link rather than
// merely looking untidy - `F#` is `F%23`, because a bare `#` turns everything after
// it into a fragment.  A `/` between segments stays a separator.
function encodeRepoPath(path: string): string {
    return path
        .split("/")
        .map((segment) =>
            segment
                .split("")
                .map((character) =>
                    /[A-Za-z0-9\-._~]/.test(character) ? character : encodeURIComponent(character),
                )
                .join(""),
        )
        .join("/");
}

// A README may write its links percent-encoded, so each segment is decoded before
// it is re-encoded; a stray `%` that is not an escape is kept as written.
function decodePathSegment(segment: string): string {
    try {
        return decodeURIComponent(segment);
    } catch {
        return segment;
    }
}

// Walk a relative path (`../csharp/README.md`) against the folder it was written in,
// so what a README meant by it is what GitHub is asked for.
function resolveRepoPath(folder: string, path: string): string {
    const segments = folder.split("/");
    for (const part of path.split("/")) {
        if (part === "" || part === ".") {
            continue;
        }
        if (part === "..") {
            segments.pop();
            continue;
        }
        segments.push(decodePathSegment(part));
    }
    return segments.join("/");
}

// `<repository>/blob/<branch>/<path>`, for a single file linked on GitHub - the
// README the Docs tab renders.
export function repoBlobUrl(path: string): string {
    const repository = DATA?.meta?.repository;
    if (!repository || !path) {
        return "";
    }
    return repository + "/blob/" + (DATA?.meta?.branch || "main") + "/" + encodeRepoPath(path);
}

// The raw file behind a repository path, for an image a README embeds: the Docs tab
// renders `banner.svg` beside the README, and GitHub serves it from raw where the
// blob page would answer with HTML.
export function rawUrlForRelative(folder: string, href: string): string {
    const repository = DATA?.meta?.repository;
    if (!repository || !folder) {
        return "";
    }
    const target = resolveRepoPath(folder, href);
    if (!target) {
        return "";
    }
    return (
        repository.replace("github.com", "raw.githubusercontent.com") + "/" +
        (DATA?.meta?.branch || "main") + "/" + encodeRepoPath(target)
    );
}

// A relative link inside a README, pointed at the file it names on GitHub.  The
// READMEs link to each other and to the project's own files (`../../README.md`), and
// those links mean nothing on the site: the Docs tab renders the README at the page's
// own address, so a relative href would resolve against that and 404.  Resolving it
// against the folder the README lives in is what the link meant in the first place.
// "" leaves the link as the README wrote it (an absolute URL, or a fragment pointing
// inside the same document).
export function githubUrlForRelative(folder: string, href: string): string {
    const repository = DATA?.meta?.repository;
    if (!repository || !folder) {
        return "";
    }
    const [path, fragment] = href.split("#", 2);
    if (!path) {
        return "";   // "#section": a jump inside the rendered README
    }
    const target = resolveRepoPath(folder, path);
    if (!target) {
        return "";
    }
    // A file is shown with `blob`, a directory with `tree` - the READMEs link to both.
    const kind = /\.[a-z0-9]+$/i.test(target) ? "blob" : "tree";
    return (
        repository + "/" + kind + "/" + (DATA?.meta?.branch || "main") + "/" +
        encodeRepoPath(target) + (fragment ? "#" + fragment : "")
    );
}

// The repository root itself, behind the sidebar's GitHub mark - the same generated
// `meta.repository` the per-folder links are built from, so a fork marks its own
// project.  A checkout that has not run the generator yet has no `meta` at all, so
// the committed default stands in (the generator's own last-resort default).
export function repoHomeUrl(): string {
    return DATA?.meta?.repository || DEFAULT_REPOSITORY;
}

// A language's short file-extension tag (".ts", ".cs") - how the language tags and
// the Language dropdown identify it.
export function languageTag(name: string): string {
    return DATA?.languageExtensions?.[name] ?? name;
}

// The line-number column beside the code: one number per line, trimmed of the
// trailing blank lines a file ends with.
export function lineNumbersFor(text: string): string {
    const normalized = text.replace(/\n+$/, "");
    const count = normalized.length ? normalized.split("\n").length : 1;
    const numbers: number[] = [];
    for (let line = 1; line <= count; line += 1) {
        numbers.push(line);
    }
    return numbers.join("\n");
}

// Fixed reading order for the Stack facet, with the short badge (FE/BE/FS) used in
// the sidebar and the fuller label used in the dropdown.
export const STACK_ORDER = ["Frontend", "Backend", "Full stack"];

export const STACK_TAG: Record<string, string> = {
    Frontend: "FE",
    Backend: "BE",
    "Full stack": "FS",
};

export const STACK_LABEL: Record<string, string> = {
    Frontend: "Frontend (FE)",
    Backend: "Backend (BE)",
    "Full stack": "Full Stack (FS)",
};
