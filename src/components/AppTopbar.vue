<script setup lang="ts">
import { repoHomeUrl, state, toggleSidebar } from "../store/session";
import { toggleTheme } from "../store/theme";
</script>

<template>
    <header class="relative z-50 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line/10 bg-ink-950 px-3.5 lg:h-[62px] lg:px-6">
        <div class="flex min-w-0 items-center gap-2">
            <button type="button" @click="toggleSidebar()"
                    aria-label="Toggle navigation" :aria-expanded="state.sidebarOpen" aria-controls="sidebar"
                    class="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line/10 bg-ink-900 text-fg-muted transition hover:border-accent/40 hover:text-accent lg:hidden">
                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l16 0" /><path d="M4 12l16 0" /><path d="M4 18l16 0" /></svg>
            </button>
            <a href="https://pattygcoding.com" target="_blank" rel="noopener" title="pattygcoding.com"
               class="flex min-w-0 items-center gap-2.5">
                <img src="/favicon.svg" alt="" class="h-5 w-5 shrink-0" width="20" height="20">
                <span class="truncate text-sm font-semibold tracking-tight text-fg-strong">Connect Four</span>
            </a>
        </div>
        <nav class="flex items-center gap-2.5 text-xs text-fg-muted lg:gap-5">
            <a class="hidden hover:text-accent sm:inline" href="https://pattygcoding.com" target="_blank" rel="noopener">Portfolio</a>
            <a class="hidden hover:text-accent sm:inline" :href="repoHomeUrl" target="_blank" rel="noopener">Repository</a>
            <a class="flex h-11 w-11 items-center justify-center rounded-md border border-line/10 bg-ink-900 text-fg-muted transition hover:border-accent/40 hover:text-accent sm:hidden"
               :href="repoHomeUrl" target="_blank" rel="noopener" aria-label="Open the repository on GitHub">
                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5" /></svg>
            </a>
            <button type="button" @click="toggleTheme()" title="Switch colour theme" aria-label="Switch colour theme"
                    class="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-line/10 bg-ink-900 text-fg-muted transition hover:border-accent/40 hover:text-accent lg:h-9 lg:w-9">
                <span class="theme-icon-sun flex" aria-hidden="true">
                    <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7" /></svg>
                </span>
                <span class="theme-icon-moon flex" aria-hidden="true">
                    <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008" /></svg>
                </span>
            </button>
        </nav>
    </header>
</template>
