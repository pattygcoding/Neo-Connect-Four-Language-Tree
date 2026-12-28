<script setup lang="ts">
import { DATA } from "../store/data";
import { entryUrl, metaLine, repoHomeUrl } from "../store/session";

const languageCount = DATA?.meta?.languageCount || DATA?.languages?.length || 0;
const frameworkCount = DATA?.meta?.frameworkCount || DATA?.frameworks?.length || 0;
const description = `Implementations in ${languageCount} languages and ${frameworkCount} frameworks. Read the source, open the docs, view the console output, or play the HTML/CSS build.`;
</script>

<template>
    <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto flex w-full max-w-[1180px] flex-col gap-8 px-5 py-9 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-12 lg:px-8 lg:py-16">
            <section class="min-w-0">
                <h1 class="text-[42px] font-semibold leading-[1.0] tracking-[-0.04em] text-fg-strong lg:text-[58px]">Connect Four</h1>
                <p class="mt-4 max-w-[54ch] text-sm leading-relaxed text-fg-soft lg:text-base">{{ description }}</p>
                <p class="micro mt-3 whitespace-pre-line text-fg-dim">{{ metaLine }}</p>
                <div class="mt-7 flex flex-wrap items-center gap-3">
                    <a :href="entryUrl" class="inline-flex h-12 items-center justify-center rounded-md bg-mint-400 px-5 text-sm font-semibold text-on-accent transition hover:bg-mint-500">Open the showcase</a>
                    <a :href="repoHomeUrl" target="_blank" rel="noopener"
                       class="inline-flex h-12 items-center justify-center rounded-md border border-line/10 bg-ink-900 px-4 text-sm text-fg-soft transition hover:border-accent/40 hover:text-accent">View source on GitHub</a>
                </div>
            </section>
            <section class="rounded-lg border border-line/10 bg-ink-900">
                <div class="border-b border-line/10 px-4 py-3">
                    <span class="micro text-fg-dim">HTML/CSS build</span>
                    <h2 class="mt-0.5 text-[16px] font-semibold leading-tight tracking-[-0.015em] text-fg-strong">Live board</h2>
                </div>
                <div class="mx-4 my-4 flex justify-center rounded-md border border-line/10 bg-ink-850 p-3">
                    <img src="/board-preview.png" alt="Connect Four game board with red and yellow pieces" width="418" height="358" class="h-auto w-full max-w-[300px]">
                </div>
                <div class="flex justify-between gap-2 px-4 pb-3 text-[11px] text-fg-muted">
                    <span class="text-danger">Red to play</span><span>Runs in the browser</span>
                </div>
            </section>
        </div>
    </main>
</template>
