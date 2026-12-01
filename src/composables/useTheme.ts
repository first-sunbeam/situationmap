import { computed, onMounted, onUnmounted, ref, watch } from "vue";

const THEME_STORAGE_KEY = "analiza-tools-theme";
type ThemePreference = "system" | "light" | "dark";

function isPreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function useTheme() {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const systemDark = ref(media.matches);
  const preference = ref<ThemePreference>("system");
  try {
    const shared = localStorage.getItem(THEME_STORAGE_KEY);
    if (isPreference(shared)) preference.value = shared;
    else {
      const legacy = localStorage.getItem("situationmap-theme");
      if (isPreference(legacy)) {
        preference.value = legacy;
        localStorage.setItem(THEME_STORAGE_KEY, legacy);
      }
    }
  } catch {
    // Theme switching remains usable without local storage.
  }
  const theme = computed(() => preference.value === "system"
    ? (systemDark.value ? "dark" : "light") : preference.value);
  const isDarkTheme = computed(() => theme.value === "dark");
  watch(theme, (value) => {
    document.documentElement.dataset.theme = value;
  }, { immediate: true });

  function toggleTheme() {
    preference.value = isDarkTheme.value ? "light" : "dark";
    try { localStorage.setItem(THEME_STORAGE_KEY, preference.value); } catch {
      // Keep the manual choice in memory when it cannot be saved.
    }
  }
  const onSystemChange = (event: MediaQueryListEvent) => { systemDark.value = event.matches; };
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      preference.value = isPreference(event.newValue) ? event.newValue : "system";
    }
  };
  onMounted(() => {
    media.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  });
  onUnmounted(() => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  });
  return { theme, isDarkTheme, toggleTheme };
}
