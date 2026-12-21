<script setup lang="ts">
import { computed } from "vue";
import type { TabId } from "../types";
import { languageTag, scenarios } from "../store/data";
import { currentItem, repoFolderName, repoUrl, selectScenario, showDocsTab, showOutputTab, showPreviewTab, state, switchTab, toggleSidebar, writtenIn } from "../store/session";
import { toggleTheme } from "../store/theme";

const title = computed<string>(() =>
    currentItem.value ? currentItem.value.name + " Implementation" : "Select a language",
);

// The repo link reads as a label rather than a URL, and names the folder it points
// at inside the project the data came from.
const repoLabel = computed<string>(() =>
    repoFolderName.value ? "View " + repoFolderName.value + " on GitHub" : "",
);

// The active tab keeps its filled look; the others stay muted.  A tab an item cannot
// show is not rendered at all (a framework has no console capture, a browser-only
// language opens on its live board, and a folder with no README has no Docs tab).
function tabClass(tab: TabId): string {
    return "px-4 py-1.5 rounded text-sm font-medium transition " +
        (state.tab === tab ? "bg-mint-400 text-on-accent" : "text-fg-muted hover:text-fg");
}

function onScenarioChange(event: Event): void {
    selectScenario((event.target as HTMLSelectElement).value);
}
</script>

<template>
    <header class="bg-ink-900/80 backdrop-blur border-b border-line/5 px-4 sm:px-5 py-4 flex flex-wrap gap-3 justify-between items-center">
        <div class="flex items-start gap-3 min-w-0">
            <button type="button" @click="toggleSidebar()"
                    aria-label="Toggle navigation" :aria-expanded="state.sidebarOpen" aria-controls="sidebar"
                    class="lg:hidden shrink-0 mt-0.5 flex items-center justify-center w-9 h-9 rounded-md bg-ink-950 border border-line/10 text-fg-muted hover:text-accent hover:border-accent/40 transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l16 0" /> <path d="M4 12l16 0" /> <path d="M4 18l16 0" /></svg>
            </button>
            <div class="min-w-0">
                <p class="micro text-fg-dim">Selected implementation</p>
                <h2 class="mt-1.5 text-lg font-semibold tracking-tight truncate text-fg-strong">{{ title }}</h2>
                <p class="mt-0.5 text-xs text-fg-muted font-mono truncate">{{ currentItem?.file ?? "" }}</p>
                <a v-if="repoUrl" :href="repoUrl" :title="repoUrl" target="_blank" rel="noopener"
                   class="mt-1.5 inline-flex items-center gap-1.5 max-w-full text-[11px] font-mono text-fg-dim hover:text-accent transition">
                    <span class="shrink-0 flex" aria-hidden="true">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" /></svg>
                    </span>
                    <span class="truncate min-w-0">{{ repoLabel }}</span>
                </a>
                <!-- A framework's blue file-extension tags, so opening Blazor visibly
                     ties back to the C# language entry. -->
                <div v-if="writtenIn.length" class="mt-2 flex flex-wrap gap-1.5">
                    <span v-for="name in writtenIn" :key="name" class="lang-tag" :title="name">{{ languageTag(name) }}</span>
                </div>
            </div>
        </div>
        <div class="flex flex-wrap items-center gap-3">
            <!-- The capture picker keeps its own row below `sm` (where the header has
                 no space for it beside the tabs) and sits inline from `sm` up.  The
                 old page removed this element's `hidden` class from JavaScript, which
                 is what squeezed the tab bar on a phone; the layout is explicit here. -->
            <label v-if="showOutputTab" class="flex w-full sm:w-auto items-center gap-2 micro text-fg-dim">
                Console capture
                <select :value="state.scenarioId ?? ''" @change="onScenarioChange"
                        class="micro bg-ink-950 border border-line/10 rounded-md px-2 py-1.5 text-fg-soft
                               focus:outline-none focus:border-accent/60 transition">
                    <option v-for="scenario in scenarios()" :key="scenario.id" :value="scenario.id">{{ scenario.label }}</option>
                </select>
            </label>
            <!-- The tab bar wraps rather than overflowing: an item can offer three tabs
                 (Source Code, Docs and its console capture), and `body` clips, so a
                 bar wider than the screen would put its last tab out of reach.
                 `gap-1` spaces a wrapped row too, where `space-x-1` would not. -->
            <div class="flex flex-wrap gap-1 bg-ink-900 border border-line/5 p-1 rounded-md">
                <button type="button" @click="switchTab('code')" :class="tabClass('code')">Source Code</button>
                <button v-if="showDocsTab" type="button" @click="switchTab('docs')" :class="tabClass('docs')">Docs</button>
                <button v-if="showPreviewTab" type="button" @click="switchTab('preview')" :class="tabClass('preview')">Play</button>
                <button v-if="showOutputTab" type="button" @click="switchTab('output')" :class="tabClass('output')">Console Output</button>
            </div>
            <button type="button" @click="toggleTheme()" title="Switch colour theme" aria-label="Switch colour theme"
                    class="flex items-center justify-center w-9 h-9 rounded-md bg-ink-950 border border-line/10 text-fg-muted hover:text-accent hover:border-accent/40 transition">
                <span class="theme-icon-sun flex" aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /> <path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" /></svg>
                </span>
                <span class="theme-icon-moon flex" aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" /></svg>
                </span>
            </button>
        </div>
    </header>
</template>
