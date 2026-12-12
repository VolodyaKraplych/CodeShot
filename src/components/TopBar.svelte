<script lang="ts">
  import { SUPPORTED_LANGUAGES } from '../features/languages/languagePresets.js';
  import { SYNTAX_THEMES } from '../features/themes/syntaxThemes.js';
  import { getTranslations } from '../i18n/index.js';
  import { codeshotStore } from '../stores/codeshot.svelte.js';
  import type { SupportedLanguage } from '../types/index.js';

  interface Props {
    settingsOpen: boolean;
    exportBusy: boolean;
    copied: boolean;
    onToggleSettings: () => void;
    onCopyPng: () => void;
    onExportPng: () => void;
  }

  let {
    settingsOpen,
    exportBusy,
    copied,
    onToggleSettings,
    onCopyPng,
    onExportPng,
  }: Props = $props();

  const t = $derived(getTranslations(codeshotStore.settings.locale));
</script>

<header class="topbar">
  <div class="topbar-left">
    <span class="brand" aria-label={t.appName}>
      <svg class="brand-mark" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1.5" y="2.5" width="13" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
        <path d="M5.5 6.5 L3.8 8 L5.5 9.5 M10.5 6.5 L12.2 8 L10.5 9.5 M8.6 5.8 L7.4 10.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span>{t.appName}</span>
    </span>

    <select
      class="control-select"
      aria-label={t.language}
      value={codeshotStore.settings.language}
      onchange={(e) =>
        codeshotStore.setLanguage(
          (e.currentTarget as HTMLSelectElement).value as SupportedLanguage
        )}
    >
      {#each SUPPORTED_LANGUAGES as lang}
        <option value={lang.id}>{lang.name}</option>
      {/each}
    </select>

    <select
      class="control-select theme-select"
      aria-label={t.syntaxTheme}
      value={codeshotStore.settings.syntaxTheme}
      onchange={(e) =>
        codeshotStore.update(
          'syntaxTheme',
          (e.currentTarget as HTMLSelectElement).value
        )}
    >
      {#each SYNTAX_THEMES as theme}
        <option value={theme.id}>{theme.name}</option>
      {/each}
    </select>
  </div>

  <div class="topbar-right">
    <div class="segmented" role="group" aria-label="UI theme">
      <button
        type="button"
        class:active={codeshotStore.settings.themePreference === 'system'}
        onclick={() => codeshotStore.update('themePreference', 'system')}
      >
        {t.themeSystem}
      </button>
      <button
        type="button"
        class:active={codeshotStore.settings.themePreference === 'light'}
        onclick={() => codeshotStore.update('themePreference', 'light')}
      >
        {t.themeLight}
      </button>
      <button
        type="button"
        class:active={codeshotStore.settings.themePreference === 'dark'}
        onclick={() => codeshotStore.update('themePreference', 'dark')}
      >
        {t.themeDark}
      </button>
    </div>

    <button
      type="button"
      class="btn-secondary"
      class:active={settingsOpen}
      aria-pressed={settingsOpen}
      onclick={onToggleSettings}
    >
      {t.settings}
    </button>

    <button
      type="button"
      class="btn-secondary locale-btn"
      onclick={() =>
        codeshotStore.update(
          'locale',
          codeshotStore.settings.locale === 'ua' ? 'en' : 'ua'
        )}
    >
      {codeshotStore.settings.locale.toUpperCase()}
    </button>

    <button
      type="button"
      class="btn-secondary"
      disabled={exportBusy}
      onclick={onCopyPng}
    >
      {copied ? t.copied : t.copyPng}
    </button>

    <button
      type="button"
      class="btn-primary"
      disabled={exportBusy}
      onclick={onExportPng}
    >
      {t.exportPng}
    </button>
  </div>
</header>

<style>
  .topbar {
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 0 12px;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }

  .topbar-left,
  .topbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-weight: 600;
    font-size: 13px;
    letter-spacing: -0.01em;
    color: var(--ink-primary);
    margin-right: 4px;
    white-space: nowrap;
  }

  .control-select {
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: var(--bg-control);
    color: var(--ink-primary);
  }

  .control-select:hover {
    border-color: var(--border-strong);
  }

  .theme-select {
    max-width: 170px;
  }

  .segmented {
    display: inline-flex;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    overflow: hidden;
    background: var(--bg-control);
  }

  .segmented button {
    height: 26px;
    padding: 0 9px;
    border: none;
    background: transparent;
    color: var(--ink-secondary);
    font-weight: 500;
  }

  .segmented button + button {
    border-left: 1px solid var(--border-subtle);
  }

  .segmented button.active {
    background: var(--bg-subtle);
    color: var(--ink-primary);
  }

  .btn-secondary,
  .btn-primary {
    height: 28px;
    padding: 0 10px;
    border-radius: var(--radius-sm);
    font-weight: 500;
    white-space: nowrap;
  }

  .btn-secondary {
    background: var(--bg-control);
    border: 1px solid var(--border-subtle);
    color: var(--ink-primary);
  }

  .btn-secondary:hover:not(:disabled) {
    background: var(--bg-control-hover);
    border-color: var(--border-strong);
  }

  .btn-secondary.active {
    background: var(--bg-subtle);
    border-color: var(--border-strong);
  }

  .btn-primary {
    background: var(--accent);
    border: 1px solid var(--accent);
    color: var(--accent-ink);
  }

  .btn-primary:hover:not(:disabled) {
    filter: brightness(0.95);
  }

  .locale-btn {
    min-width: 38px;
    text-align: center;
  }

  @media (max-width: 960px) {
    .topbar {
      height: auto;
      min-height: 48px;
      flex-wrap: wrap;
      padding: 6px 10px;
      gap: 6px;
    }

    .control-select,
    .btn-secondary,
    .btn-primary {
      min-height: 36px;
    }

    .segmented button {
      min-height: 34px;
    }
  }
</style>
