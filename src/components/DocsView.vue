<script setup lang="ts">
import { docsPath, docsText, docsUrl, resolveDocImage, resolveDocLink } from "../store/session";
import MarkdownView from "./MarkdownView.vue";
</script>

<template>
    <section class="flex-1 flex flex-col min-h-0">
        <div class="flex items-center justify-between gap-3 mb-2">
            <span class="micro text-fg-dim truncate">{{ docsPath }}</span>
            <a v-if="docsUrl" :href="docsUrl" target="_blank" rel="noopener"
               class="micro text-accent/70 hover:text-accent transition shrink-0">On GitHub</a>
        </div>
        <!-- The implementation's own README, rendered: what it is, its prerequisites,
             the exact build commands, the skills it shows and where the full project
             lives.  Its relative links and its banner are resolved to the repository,
             because neither exists next to this page. -->
        <div class="flex-1 min-h-0 overflow-auto rounded-lg bg-ink-850 border border-line/5 px-4 py-4 sm:px-6 sm:py-5">
            <MarkdownView v-if="docsText" :text="docsText"
                          :resolve-link="resolveDocLink" :resolve-image="resolveDocImage" />
            <p v-else class="text-sm text-fg-muted">This implementation has no README.</p>
        </div>
    </section>
</template>