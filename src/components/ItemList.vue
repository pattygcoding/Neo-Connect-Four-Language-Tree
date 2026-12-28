<script setup lang="ts">
import { computed } from "vue";
import { STACK_LABEL, STACK_TAG, languageTag } from "../store/data";
import type { Item } from "../types";
import { listMessage, selectLanguage, state, stateUrl, visibleItems } from "../store/session";

const groups = computed<{ name: string; items: Item[] }[]>(() => {
    if (state.sortMode === "alpha") {
        return [{ name: "", items: [...visibleItems.value].sort((a, b) => a.name.localeCompare(b.name)) }];
    }
    const byCategory: Record<string, Item[]> = {};
    for (const item of visibleItems.value) {
        const name = item.category || "Other";
        (byCategory[name] ??= []).push(item);
    }
    return Object.keys(byCategory)
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ name, items: byCategory[name] }));
});

function shortExt(item: Item): string {
    const tag = languageTag(item.name);
    if (tag.startsWith(".")) {
        return tag;
    }
    const match = (item.file || "").match(/(\.[A-Za-z0-9+#]+)$/);
    return match ? match[1] : "";
}

// The list is real links, so every implementation can be copied, bookmarked or
// opened in a new tab; a plain left click stays in the page.
function onSelect(event: MouseEvent, id: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
    }
    event.preventDefault();
    selectLanguage(id);
}
</script>

<template>
    <nav class="min-h-0 flex-1 overflow-y-auto px-1.5 pb-3" aria-label="Implementations">
        <p v-if="visibleItems.length === 0" class="micro px-3 py-2 text-fg-dim">{{ listMessage }}</p>
        <template v-else v-for="group in groups" :key="group.name">
            <div v-if="group.name" class="flex items-baseline justify-between px-2.5 pb-1 pt-3 text-[10px] leading-4 text-fg-dim">
                <span class="font-medium text-fg-muted">{{ group.name }}</span>
                <span class="tabular-nums">{{ group.items.length }}</span>
            </div>
            <a v-for="item in group.items" :key="item.id"
               :href="stateUrl(item.id, state.tab, state.scenarioId)"
               :aria-current="item.id === state.langId ? 'page' : undefined"
               :class="['flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium transition lg:min-h-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent',
                        item.id === state.langId
                            ? 'bg-accent/10 text-accent'
                            : 'text-fg-soft hover:bg-line/5 hover:text-fg']"
               @click="onSelect($event, item.id)">
                <span class="truncate">{{ item.name }}</span>
                <span class="flex shrink-0 items-center gap-1">
                    <span v-if="item.stack" :title="STACK_LABEL[item.stack] || item.stack"
                          class="micro rounded border border-accent/30 px-1 py-0.5 text-accent/90">{{ STACK_TAG[item.stack] || item.stack }}</span>
                    <span v-for="name in item.languages || []" :key="name" class="lang-tag" :title="name">{{ languageTag(name) }}</span>
                    <span v-if="!item.stack && !(item.languages && item.languages.length)"
                          class="font-mono text-[10px] text-fg-dim">{{ shortExt(item) }}</span>
                </span>
            </a>
        </template>
    </nav>
</template>
