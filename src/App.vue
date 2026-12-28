<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import AppSidebar from "./components/AppSidebar.vue";
import AppTopbar from "./components/AppTopbar.vue";
import HomePage from "./components/HomePage.vue";
import Workspace from "./components/Workspace.vue";
import { closeMenus, closeSidebar, state } from "./store/session";

// Menus are custom dropdowns (an OS-drawn <select> popup cannot be height-capped),
// so an outside click or Escape closes them; Escape also puts the mobile drawer
// away.  The listeners live here so they are torn down with the app.
function onDocumentClick(): void {
    closeMenus();
}

function onKeydown(event: KeyboardEvent): void {
    if (event.key !== "Escape") {
        return;
    }
    closeMenus();
    closeSidebar();
}

onMounted(() => {
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
    document.removeEventListener("click", onDocumentClick);
    document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
    <div class="flex h-full w-full flex-col overflow-hidden">
        <AppTopbar />
        <HomePage v-if="state.home" />
        <div v-else class="flex min-h-0 flex-1 overflow-hidden">
            <!-- Scrim behind the mobile sidebar drawer -->
            <div :class="['fixed inset-0 top-14 z-30 bg-ink-950/60 lg:hidden',
                          state.sidebarOpen ? '' : 'hidden']"
                 @click="closeSidebar()"></div>
            <AppSidebar />
            <Workspace />
        </div>
    </div>
</template>
