<script setup lang="ts">
import { computed } from "vue";
import type { TabId } from "../types";
import { DATA, hasData, languageTag, scenarios } from "../store/data";
import { consoleCaption, currentItem, metaLine, outputText, repoFolderName, repoUrl, selectLanguage, selectScenario, setMode, showDocsTab, showOutputTab, showPreviewTab, state, switchTab, toggleSidebar, writtenIn } from "../store/session";
import ConsoleView from "./ConsoleView.vue";
import DocsView from "./DocsView.vue";
import EmptyState from "./EmptyState.vue";
import PreviewView from "./PreviewView.vue";
import SourceView from "./SourceView.vue";

const languageCount = DATA?.meta?.languageCount || DATA?.languages?.length || 0;
const frameworkCount = DATA?.meta?.frameworkCount || DATA?.frameworks?.length || 0;

const siteDescription = `Implementations in ${languageCount} languages and ${frameworkCount} frameworks. Read the source, open the docs, view the console output, or play the HTML/CSS build.`;

const title = computed<string>(() =>
    currentItem.value ? currentItem.value.name + " Implementation" : "Select a language",
);

const repoLabel = computed<string>(() =>
    repoFolderName.value ? "View " + repoFolderName.value + " on GitHub" : "",
);

function tabClass(tab: TabId): string {
    return "rounded px-2.5 py-1.5 text-xs font-medium transition " +
        (state.tab === tab ? "bg-mint-400 text-on-accent" : "text-fg-muted hover:text-fg");
}

function onScenarioChange(event: Event): void {
    selectScenario((event.target as HTMLSelectElement).value);
}

function openPlay(): void {
    if (state.mode !== "languages") {
        setMode("languages");
    }
    selectLanguage("htmlcss");
    switchTab("preview");
}
</script>

<template>
    <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header class="hidden shrink-0 items-end justify-between gap-5 border-b border-line/10 px-5 pb-4 pt-4 lg:flex">
            <div class="min-w-0">
                <h1 class="text-[27px] font-semibold leading-none tracking-[-0.03em] text-fg-strong">Connect Four</h1>
                <p class="mt-2 max-w-[66ch] text-xs leading-relaxed text-fg-muted">{{ siteDescription }}</p>
            </div>
            <div class="flex shrink-0 flex-wrap items-center justify-end gap-2.5">
                <label v-if="showOutputTab" class="flex items-center gap-2 text-[11px] text-fg-dim">
                    Console capture
                    <select :value="state.scenarioId ?? ''" @change="onScenarioChange"
                            class="rounded-md border border-line/10 bg-ink-950 px-2 py-1.5 text-[11px] text-fg-soft outline-none focus:border-accent/60">
                        <option v-for="scenario in scenarios()" :key="scenario.id" :value="scenario.id">{{ scenario.label }}</option>
                    </select>
                </label>
                <div class="flex flex-wrap gap-1 rounded-md border border-line/10 bg-ink-950 p-1">
                    <button type="button" @click="switchTab('code')" :class="tabClass('code')">Source Code</button>
                    <button v-if="showDocsTab" type="button" @click="switchTab('docs')" :class="tabClass('docs')">Docs</button>
                    <button v-if="showPreviewTab" type="button" @click="switchTab('preview')" :class="tabClass('preview')">Play</button>
                    <button v-if="showOutputTab" type="button" @click="switchTab('output')" :class="tabClass('output')">Console Output</button>
                </div>
            </div>
        </header>

        <div class="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
            <main class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto px-3.5 py-3.5 pb-5 lg:overflow-hidden lg:px-4 lg:pb-4 lg:pt-4">
                <template v-if="hasData">
                    <section class="mb-3 lg:hidden">
                        <h1 class="text-[25px] font-semibold leading-[1.05] tracking-[-0.03em] text-fg-strong">Connect Four</h1>
                        <p class="mt-1.5 text-xs leading-relaxed text-fg-soft">{{ siteDescription }}</p>
                        <p class="micro mt-1.5 whitespace-pre-line text-fg-dim">{{ metaLine }}</p>
                    </section>

                    <section class="mb-3 rounded-lg border border-line/10 bg-ink-900 lg:hidden">
                        <div class="flex items-start justify-between gap-3 border-b border-line/10 px-3 py-2.5">
                            <div>
                                <span class="micro text-fg-dim">HTML/CSS build</span>
                                <h2 class="mt-0.5 text-[15px] font-semibold leading-tight tracking-[-0.015em] text-fg-strong">Live board</h2>
                            </div>
                            <button type="button" @click="openPlay()" class="text-xs text-accent hover:underline">Open Play</button>
                        </div>
                        <div class="mx-3 mt-2.5 flex justify-center rounded-md border border-line/10 bg-ink-850 p-2.5">
                            <img src="/board-preview.png" alt="Connect Four game board with red and yellow pieces" width="418" height="358" class="h-auto w-full max-w-[245px]">
                        </div>
                        <div class="flex justify-between gap-2 px-3 pb-2.5 pt-2 text-[10.5px] text-fg-muted">
                            <span class="text-danger">Red to play</span><span>Runs in the browser</span>
                        </div>
                    </section>

                    <section class="mb-3 lg:hidden">
                        <div class="flex items-end justify-between gap-2">
                            <div class="min-w-0">
                                <span class="micro text-fg-dim">Selected implementation</span>
                                <h2 class="mt-0.5 text-[17px] font-semibold leading-tight tracking-[-0.02em] text-fg-strong">{{ title }}</h2>
                                <div v-if="currentItem?.file" class="mt-1 break-all font-mono text-[10px] text-fg-muted">{{ currentItem.file }}</div>
                                <a v-if="repoUrl" :href="repoUrl" :title="repoUrl" target="_blank" rel="noopener"
                                   class="mt-1 inline-block text-[11px] text-accent hover:underline">{{ repoLabel }}</a>
                                <div v-if="writtenIn.length" class="mt-1.5 flex flex-wrap gap-1.5">
                                    <span v-for="name in writtenIn" :key="name" class="lang-tag" :title="name">{{ languageTag(name) }}</span>
                                </div>
                            </div>
                            <a v-if="repoUrl" :href="repoUrl" target="_blank" rel="noopener" aria-label="View on GitHub"
                               class="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line/10 bg-ink-900 text-fg-muted hover:border-accent/40 hover:text-accent">
                                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" /></svg>
                            </a>
                        </div>
                        <div class="mt-2.5 flex gap-1 rounded-md border border-line/10 bg-ink-950 p-1">
                            <button type="button" @click="switchTab('code')" :class="[tabClass('code'), 'min-h-11 flex-1']">Source Code</button>
                            <button v-if="showDocsTab" type="button" @click="switchTab('docs')" :class="[tabClass('docs'), 'min-h-11 flex-1']">Docs</button>
                            <button v-if="showPreviewTab" type="button" @click="switchTab('preview')" :class="[tabClass('preview'), 'min-h-11 flex-1']">Play</button>
                            <button v-if="showOutputTab" type="button" @click="switchTab('output')" :class="[tabClass('output'), 'min-h-11 flex-1']">Console Output</button>
                        </div>
                        <label v-if="showOutputTab" class="mt-2 flex items-center gap-2 text-[11px] text-fg-dim">
                            Console capture
                            <select :value="state.scenarioId ?? ''" @change="onScenarioChange"
                                    class="flex-1 rounded-md border border-line/10 bg-ink-950 px-2 py-1.5 text-[11px] text-fg-soft outline-none focus:border-accent/60">
                                <option v-for="scenario in scenarios()" :key="scenario.id" :value="scenario.id">{{ scenario.label }}</option>
                            </select>
                        </label>
                    </section>

                    <section class="flex min-h-[420px] min-w-0 flex-col rounded-lg border border-line/10 bg-ink-900 p-3 lg:hidden">
                        <SourceView v-if="state.tab === 'code'" />
                        <DocsView v-else-if="state.tab === 'docs'" />
                        <PreviewView v-else-if="state.tab === 'preview'" />
                        <ConsoleView v-else />
                    </section>

                    <section class="hidden min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-line/10 bg-ink-900 lg:flex">
                        <div class="flex shrink-0 items-end justify-between gap-3 border-b border-line/10 px-3.5 py-3">
                            <div class="min-w-0">
                                <span class="micro text-fg-dim">Selected implementation</span>
                                <h2 class="mt-0.5 text-[17px] font-semibold leading-tight tracking-[-0.015em] text-fg-strong">{{ title }}</h2>
                                <div v-if="currentItem?.file" class="mt-0.5 break-all font-mono text-[10px] text-fg-muted">
                                    {{ currentItem.file }}
                                    <span v-if="repoUrl"> · <a :href="repoUrl" :title="repoUrl" target="_blank" rel="noopener" class="text-accent hover:underline">{{ repoLabel }}</a></span>
                                </div>
                                <div v-if="writtenIn.length" class="mt-1.5 flex flex-wrap gap-1.5">
                                    <span v-for="name in writtenIn" :key="name" class="lang-tag" :title="name">{{ languageTag(name) }}</span>
                                </div>
                            </div>
                            <span class="micro shrink-0 text-fg-dim">Source code</span>
                        </div>
                        <div class="flex min-h-0 flex-1 flex-col p-3">
                            <SourceView v-if="state.tab === 'code'" />
                            <DocsView v-else-if="state.tab === 'docs'" />
                            <PreviewView v-else-if="state.tab === 'preview'" />
                            <ConsoleView v-else />
                        </div>
                    </section>
                </template>
                <EmptyState v-else />
            </main>

            <aside class="hidden w-[346px] shrink-0 flex-col gap-4 overflow-y-auto px-4 pb-4 pt-4 lg:flex">
                <section class="rounded-lg border border-line/10 bg-ink-900">
                    <div class="flex items-start justify-between gap-3 border-b border-line/10 px-3.5 py-3">
                        <div>
                            <span class="micro text-fg-dim">HTML/CSS build</span>
                            <h2 class="mt-0.5 text-[15px] font-semibold leading-tight tracking-[-0.015em] text-fg-strong">Live board</h2>
                        </div>
                        <button type="button" @click="openPlay()" class="text-xs text-accent hover:underline">Open Play</button>
                    </div>
                    <div class="mx-3.5 my-3.5 flex justify-center rounded-md border border-line/10 bg-ink-850 p-3">
                        <img src="/board-preview.png" alt="Connect Four game board with red and yellow pieces" width="418" height="358" class="h-auto w-full max-w-[270px]">
                    </div>
                </section>
                <section v-if="showOutputTab" class="rounded-lg border border-line/10 bg-ink-900">
                    <div class="flex items-start justify-between gap-3 border-b border-line/10 px-3.5 py-3">
                        <div>
                            <span class="micro text-fg-dim">Capture</span>
                            <h2 class="mt-0.5 text-[15px] font-semibold leading-tight tracking-[-0.015em] text-fg-strong">{{ consoleCaption }}</h2>
                        </div>
                        <span class="micro text-fg-dim">Console output</span>
                    </div>
                    <pre class="max-h-[196px] overflow-hidden whitespace-pre rounded-b-lg bg-ink-850 px-3.5 py-3 font-mono text-[11px] leading-relaxed text-accent/90"><code>{{ outputText }}</code></pre>
                </section>
            </aside>
        </div>

        <footer class="flex h-[68px] shrink-0 items-center gap-2 border-t border-line/10 bg-ink-900 px-3 lg:hidden">
            <button type="button" @click="toggleSidebar()"
                    class="flex h-12 min-w-0 flex-1 items-center justify-center rounded-md bg-mint-400 px-2 text-center text-[11px] font-semibold leading-tight text-on-accent transition hover:bg-mint-500">
                Browse {{ languageCount }} languages · {{ frameworkCount }} frameworks
            </button>
            <button type="button" @click="openPlay()" title="Play the HTML/CSS board" aria-label="Play the HTML/CSS board"
                    class="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-md border border-line/10 bg-ink-950 px-2.5 text-xs font-medium text-fg-soft transition hover:border-accent/40 hover:text-accent">
                <img src="/board-preview.png" alt="" class="h-7 w-8 rounded-sm" width="32" height="28">
                <span>HTML/CSS</span>
            </button>
        </footer>
    </div>
</template>
