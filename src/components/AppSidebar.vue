<script setup lang="ts">
import { computed } from "vue";
import { DATA } from "../store/data";
import { categoryOptions, facetsApply, languageOptions, searchPlaceholder, setFacet, setMode, setQuery, setSortMode, stackOptions, state, closeSidebar } from "../store/session";
import FacetDropdown from "./FacetDropdown.vue";
import ItemList from "./ItemList.vue";

const MODES = ["languages", "frameworks"] as const;
const languageCount = DATA?.meta?.languageCount || DATA?.languages?.length || 0;
const frameworkCount = DATA?.meta?.frameworkCount || DATA?.frameworks?.length || 0;

const drawerClass = computed<string>(() =>
    state.sidebarOpen ? "translate-x-0" : "-translate-x-full",
);
</script>

<template>
    <aside id="sidebar"
           :class="['fixed bottom-0 left-0 top-14 z-40 flex w-[286px] max-w-[86vw] shrink-0 flex-col border-r border-line/10 bg-ink-900 transition-transform duration-200 ease-out lg:static lg:z-auto lg:top-auto lg:w-[286px] lg:max-w-none lg:translate-x-0',
                    drawerClass]">
        <div class="flex items-center justify-between border-b border-line/10 px-3 py-2.5 lg:hidden">
            <span class="text-[11px] font-medium text-fg-soft">Browse {{ languageCount }} languages · {{ frameworkCount }} frameworks</span>
            <button type="button" @click="closeSidebar()" aria-label="Close navigation"
                    class="flex h-11 w-11 items-center justify-center rounded-md border border-line/10 bg-ink-950 text-fg-muted hover:text-accent">
                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6l-12 12" /><path d="M6 6l12 12" /></svg>
            </button>
        </div>
        <div class="space-y-2 border-b border-line/10 p-3">
            <input type="search" :placeholder="searchPlaceholder" :value="state.query"
                   aria-label="Search implementations"
                   @input="setQuery(($event.target as HTMLInputElement).value)"
                   class="min-h-11 w-full rounded-md border border-line/10 bg-ink-950 px-3 py-2 text-[13px] lg:min-h-0 text-fg outline-none transition placeholder:text-fg-dim focus:border-accent/60" />
            <div role="tablist" aria-label="Browse languages or frameworks"
                 class="flex gap-1 rounded-md border border-line/10 bg-ink-950 p-1">
                <button v-for="mode in MODES" :key="mode" type="button" role="tab"
                        :aria-selected="state.mode === mode" @click="setMode(mode)"
                        :class="['min-h-11 flex-1 rounded px-2 py-1.5 text-[11px] transition lg:min-h-0',
                                 state.mode === mode ? 'bg-mint-400 font-semibold text-on-accent' : 'text-fg-muted hover:text-fg']">
                    {{ mode === "languages" ? "Languages" : "Frameworks" }}
                </button>
            </div>
            <div class="flex items-center gap-2">
                <p class="micro w-[4.25rem] shrink-0 text-fg-dim">Sort</p>
                <div role="tablist" aria-label="Sort directory" class="flex flex-1 gap-1 rounded-md border border-line/10 bg-ink-950 p-1">
                    <button type="button" role="tab" :aria-selected="state.sortMode === 'category'" @click="setSortMode('category')"
                            :class="['min-h-11 flex-1 rounded px-2 py-1.5 text-[11px] transition lg:min-h-0', state.sortMode === 'category' ? 'bg-mint-400 font-semibold text-on-accent' : 'text-fg-muted hover:text-fg']">Category</button>
                    <button type="button" role="tab" :aria-selected="state.sortMode === 'alpha'" @click="setSortMode('alpha')"
                            :class="['min-h-11 flex-1 rounded px-2 py-1.5 text-[11px] transition lg:min-h-0', state.sortMode === 'alpha' ? 'bg-mint-400 font-semibold text-on-accent' : 'text-fg-muted hover:text-fg']">A to Z</button>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <p class="micro w-[4.25rem] shrink-0 text-fg-dim">Category</p>
                <FacetDropdown id="category" :options="categoryOptions" @pick="setFacet('category', $event)" />
            </div>
            <div v-if="facetsApply" class="flex items-center gap-2">
                <p class="micro w-[4.25rem] shrink-0 text-fg-dim">Stack</p>
                <FacetDropdown id="stack" :options="stackOptions" @pick="setFacet('stack', $event)" />
            </div>
            <div v-if="facetsApply" class="flex items-center gap-2">
                <p class="micro w-[4.25rem] shrink-0 text-fg-dim">Language</p>
                <FacetDropdown id="language" :options="languageOptions" @pick="setFacet('language', $event)" />
            </div>
        </div>
        <ItemList />
    </aside>
</template>
