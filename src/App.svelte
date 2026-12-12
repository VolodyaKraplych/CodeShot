<script lang="ts">
  import { tick } from 'svelte';
  import CodeEditor from './components/CodeEditor.svelte';
  import PreviewCanvas from './components/PreviewCanvas.svelte';
  import SettingsDrawer from './components/SettingsDrawer.svelte';
  import TopBar from './components/TopBar.svelte';
  import {
    copyToClipboard,
    exportToPng,
    exportToSvg,
  } from './features/export/imageExporter.js';
  import {
    DEFAULT_DARK_SYNTAX_THEME,
    DEFAULT_LIGHT_SYNTAX_THEME,
  } from './features/themes/syntaxThemes.js';
  import { getTranslations } from './i18n/index.js';
  import { codeshotStore } from './stores/codeshot.svelte.js';

  type MobileTab = 'editor' | 'preview' | 'settings';

  let settingsOpen = $state(false);
  let mobileTab = $state<MobileTab>('preview');
  let editorWidthPct = $state(42);
  let draggingSplit = $state(false);
  let exportBusy = $state(false);
  let copied = $state(false);
  let statusError = $state<string | null>(null);

  let workspaceEl: HTMLElement | undefined = $state();
  let captureEl: HTMLDivElement | undefined = $state();

  let copiedTimer: ReturnType<typeof setTimeout> | undefined;
  let errorTimer: ReturnType<typeof setTimeout> | undefined;
  let lastUiTheme = codeshotStore.resolvedUiTheme;

  const t = $derived(getTranslations(codeshotStore.settings.locale));

  $effect(() => {
    const uiTheme = codeshotStore.resolvedUiTheme;
    const locale = codeshotStore.settings.locale;

    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = uiTheme;
      document.documentElement.lang = locale === 'ua' ? 'uk' : 'en';
    }

    if (uiTheme !== lastUiTheme) {
      const currentSyntax = codeshotStore.settings.syntaxTheme;
      if (
        currentSyntax === DEFAULT_DARK_SYNTAX_THEME ||
        currentSyntax === DEFAULT_LIGHT_SYNTAX_THEME
      ) {
        codeshotStore.update(
          'syntaxTheme',
          uiTheme === 'dark' ? DEFAULT_DARK_SYNTAX_THEME : DEFAULT_LIGHT_SYNTAX_THEME
        );
      }
      lastUiTheme = uiTheme;
    }
  });

  function showError(message: string): void {
    statusError = message;
    clearTimeout(errorTimer);
    errorTimer = setTimeout(() => {
      statusError = null;
    }, 4000);
  }

  async function ensureCaptureVisible(): Promise<HTMLDivElement | null> {
    if (typeof window !== 'undefined' && window.innerWidth < 960 && mobileTab !== 'preview') {
      mobileTab = 'preview';
      await tick();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    return captureEl ?? null;
  }

  async function handleCopyPng(): Promise<void> {
    if (exportBusy) return;
    const target = await ensureCaptureVisible();
    if (!target) return;

    exportBusy = true;
    statusError = null;
    try {
      const result = await copyToClipboard(target, {
        scale: codeshotStore.settings.exportScale,
        filename: codeshotStore.settings.filename,
      });
      if (result === 'copied') {
        copied = true;
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => {
          copied = false;
        }, 1800);
      } else {
        showError(t.copyFailed);
      }
    } catch {
      showError(t.copyFailed);
    } finally {
      exportBusy = false;
    }
  }

  async function handleExportPng(): Promise<void> {
    if (exportBusy) return;
    const target = await ensureCaptureVisible();
    if (!target) return;

    exportBusy = true;
    statusError = null;
    try {
      await exportToPng(target, {
        scale: codeshotStore.settings.exportScale,
        filename: codeshotStore.settings.filename,
      });
    } catch {
      showError(t.exportFailed);
    } finally {
      exportBusy = false;
    }
  }

  async function handleExportSvg(): Promise<void> {
    if (exportBusy) return;
    const target = await ensureCaptureVisible();
    if (!target) return;

    exportBusy = true;
    statusError = null;
    try {
      await exportToSvg(target, {
        scale: codeshotStore.settings.exportScale,
        filename: codeshotStore.settings.filename,
      });
    } catch {
      showError(t.exportFailed);
    } finally {
      exportBusy = false;
    }
  }

  function handleToggleSettings(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 960) {
      mobileTab = mobileTab === 'settings' ? 'preview' : 'settings';
      return;
    }
    settingsOpen = !settingsOpen;
  }

  function startSplitDrag(event: PointerEvent): void {
    event.preventDefault();
    draggingSplit = true;
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
  }

  function moveSplitDrag(event: PointerEvent): void {
    if (!draggingSplit || !workspaceEl) return;
    const rect = workspaceEl.getBoundingClientRect();
    const drawerWidth = settingsOpen ? 280 : 0;
    const availableWidth = Math.max(rect.width - drawerWidth, 320);
    const pct = ((event.clientX - rect.left) / availableWidth) * 100;
    editorWidthPct = Math.min(68, Math.max(24, Math.round(pct * 10) / 10));
  }

  function endSplitDrag(event: PointerEvent): void {
    if (!draggingSplit) return;
    draggingSplit = false;
    const target = event.currentTarget as HTMLElement;
    if (target.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
  }

  function handleSplitterKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      editorWidthPct = Math.max(24, editorWidthPct - 2);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      editorWidthPct = Math.min(68, editorWidthPct + 2);
    }
  }

  function handleWindowKeydown(event: KeyboardEvent): void {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;

    if (event.key.toLowerCase() === 's') {
      event.preventDefault();
      void handleExportPng();
    } else if (event.shiftKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      void handleCopyPng();
    }
  }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="app-shell">
  <TopBar
    {settingsOpen}
    {exportBusy}
    {copied}
    onToggleSettings={handleToggleSettings}
    onCopyPng={handleCopyPng}
    onExportPng={handleExportPng}
  />

  <nav class="mobile-tabs" aria-label="Workspace views">
    <button
      type="button"
      class:active={mobileTab === 'editor'}
      onclick={() => (mobileTab = 'editor')}
    >
      {t.tabEditor}
    </button>
    <button
      type="button"
      class:active={mobileTab === 'preview'}
      onclick={() => (mobileTab = 'preview')}
    >
      {t.tabPreview}
    </button>
    <button
      type="button"
      class:active={mobileTab === 'settings'}
      onclick={() => (mobileTab = 'settings')}
    >
      {t.tabSettings}
    </button>
  </nav>

  <main
    class="workspace"
    class:dragging={draggingSplit}
    bind:this={workspaceEl}
  >
    <div
      class="pane pane-editor"
      class:mobile-active={mobileTab === 'editor'}
      style:--editor-basis={`${editorWidthPct}%`}
    >
      <CodeEditor
        code={codeshotStore.code}
        language={codeshotStore.settings.language}
        uiTheme={codeshotStore.resolvedUiTheme}
        onChange={(next) => codeshotStore.setCode(next)}
      />
    </div>

    <button
      type="button"
      class="splitter"
      aria-label="Resize editor"
      onpointerdown={startSplitDrag}
      onpointermove={moveSplitDrag}
      onpointerup={endSplitDrag}
      onpointercancel={endSplitDrag}
      onkeydown={handleSplitterKeydown}
    ></button>

    <div
      class="pane pane-preview"
      class:mobile-active={mobileTab === 'preview'}
    >
      <PreviewCanvas bind:captureEl />
    </div>

    {#if settingsOpen || mobileTab === 'settings'}
      <div
        class="pane pane-settings"
        class:desktop-open={settingsOpen}
        class:mobile-active={mobileTab === 'settings'}
      >
        <SettingsDrawer
          {exportBusy}
          onExportSvg={handleExportSvg}
          onClose={() => {
            settingsOpen = false;
            if (mobileTab === 'settings') mobileTab = 'preview';
          }}
        />
      </div>
    {/if}
  </main>

  {#if statusError}
    <div class="status-toast" role="status" aria-live="polite">
      {statusError}
    </div>
  {/if}
</div>

<style>
  .app-shell {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    width: 100%;
    overflow: hidden;
    background: var(--bg-shell);
    color: var(--ink-primary);
  }

  .mobile-tabs {
    display: none;
  }

  .workspace {
    flex: 1;
    min-height: 0;
    display: flex;
    position: relative;
    overflow: hidden;
  }

  .workspace.dragging {
    user-select: none;
    cursor: col-resize;
  }

  .pane {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .pane-editor {
    flex: 0 0 var(--editor-basis, 42%);
    min-width: 240px;
  }

  .pane-preview {
    flex: 1 1 auto;
    min-width: 300px;
  }

  .pane-settings {
    flex: 0 0 280px;
    display: none;
  }

  .pane-settings.desktop-open {
    display: flex;
  }

  .splitter {
    flex: 0 0 5px;
    padding: 0;
    border: 0;
    cursor: col-resize;
    background: transparent;
    position: relative;
    z-index: 5;
    margin: 0 -2px;
  }

  .splitter::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 2px;
    width: 1px;
    background: var(--border-subtle);
    transition: background-color 120ms ease;
  }

  .splitter:hover::after,
  .splitter:focus-visible::after,
  .workspace.dragging .splitter::after {
    background: var(--accent);
    width: 2px;
    left: 1.5px;
  }

  .splitter:focus-visible {
    outline: none;
  }

  .status-toast {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 50;
    padding: 8px 12px;
    border-radius: 6px;
    border: 1px solid var(--danger);
    background: var(--bg-control);
    color: var(--ink-primary);
    font-size: 13px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  }

  @media (max-width: 959px) {
    .mobile-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg-surface);
      flex-shrink: 0;
    }

    .mobile-tabs button {
      min-height: 44px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--ink-secondary);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }

    .mobile-tabs button.active {
      color: var(--accent);
      border-bottom-color: var(--accent);
      background: var(--bg-shell);
    }

    .splitter {
      display: none;
    }

    .pane-editor,
    .pane-preview,
    .pane-settings,
    .pane-settings.desktop-open {
      display: none;
      flex: 1 1 100%;
      width: 100%;
      min-width: 0;
    }

    .pane.mobile-active {
      display: flex;
    }
  }
</style>
