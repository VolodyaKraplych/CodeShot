<script lang="ts">
  import {
    getThemeBackgroundColor,
    highlightCode,
  } from '../features/highlighting/shikiEngine.js';
  import { getTranslations } from '../i18n/index.js';
  import { codeshotStore } from '../stores/codeshot.svelte.js';
  import type { ShadowPreset } from '../types/index.js';

  interface Props {
    captureEl?: HTMLDivElement | undefined;
  }

  let { captureEl = $bindable(undefined) }: Props = $props();

  let highlightedHtml = $state('');
  let windowBg = $state('#1e1e2e');
  let highlightSeq = 0;

  const t = $derived(getTranslations(codeshotStore.settings.locale));
  const s = $derived(codeshotStore.settings);
  const bgCss = $derived(codeshotStore.resolvedBackgroundCss);

  function getShadowCss(preset: ShadowPreset): string {
    switch (preset) {
      case 'none':
        return 'none';
      case 'subtle':
        return '0 8px 24px rgba(0, 0, 0, 0.16)';
      case 'medium':
        return '0 18px 44px rgba(0, 0, 0, 0.28)';
      case 'deep':
        return '0 28px 68px rgba(0, 0, 0, 0.44)';
    }
  }

  function isLightColor(hex: string): boolean {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 155;
  }

  const isLightWindow = $derived(isLightColor(windowBg));

  $effect(() => {
    const code = codeshotStore.code;
    const lang = s.language;
    const theme = s.syntaxTheme;
    const seq = ++highlightSeq;

    void Promise.all([
      highlightCode(code, lang, theme),
      getThemeBackgroundColor(theme),
    ]).then(([html, bg]) => {
      if (seq !== highlightSeq) return;
      highlightedHtml = html;
      windowBg = bg;
    });
  });
</script>

<section class="preview-pane" aria-label={t.tabPreview}>
  <div class="preview-scroll">
    <div class="preview-stage" class:checkerboard={s.bgMode === 'transparent'}>
      <div
        class="capture-frame"
        bind:this={captureEl}
        style:background={bgCss}
        style:padding={`${s.padding}px`}
      >
        <div
          class="code-window"
          class:light-window={isLightWindow}
          style:background={windowBg}
          style:border-radius={`${s.borderRadius}px`}
          style:box-shadow={getShadowCss(s.shadowPreset)}
        >
          {#if s.windowControlsStyle !== 'none' || s.showFilename}
            <div class="window-header">
              <div class="window-controls">
                {#if s.windowControlsStyle === 'mac'}
                  <span class="dot red"></span>
                  <span class="dot yellow"></span>
                  <span class="dot green"></span>
                {:else if s.windowControlsStyle === 'minimal'}
                  <span class="dot mono"></span>
                  <span class="dot mono"></span>
                  <span class="dot mono"></span>
                {/if}
              </div>

              {#if s.showFilename}
                <input
                  type="text"
                  class="filename-input"
                  aria-label={t.showFilename}
                  placeholder={t.filenamePlaceholder}
                  value={s.filename}
                  oninput={(e) =>
                    codeshotStore.update(
                      'filename',
                      (e.currentTarget as HTMLInputElement).value
                    )}
                />
              {/if}

              <div class="window-controls-right">
                {#if s.windowControlsStyle === 'windows'}
                  <span class="win-glyph">–</span>
                  <span class="win-glyph">□</span>
                  <span class="win-glyph">×</span>
                {/if}
              </div>
            </div>
          {/if}

          <div
            class="code-body"
            class:hide-line-numbers={!s.showLineNumbers}
            style:font-family={s.fontFamily}
            style:font-size={`${s.fontSize}px`}
            style:line-height={s.lineHeight}
          >
            {@html highlightedHtml}
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style>
  .preview-pane {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    background: var(--bg-canvas);
  }

  .preview-scroll {
    flex: 1;
    overflow: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 28px;
  }

  .preview-stage {
    border-radius: var(--radius-md);
    max-width: 100%;
  }

  .preview-stage.checkerboard {
    background-image:
      linear-gradient(45deg, var(--checker-a) 25%, transparent 25%),
      linear-gradient(-45deg, var(--checker-a) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, var(--checker-a) 75%),
      linear-gradient(-45deg, transparent 75%, var(--checker-a) 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    background-color: var(--checker-b);
  }

  .capture-frame {
    display: inline-block;
    max-width: 100%;
  }

  .code-window {
    min-width: 340px;
    max-width: 820px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .code-window.light-window {
    border-color: rgba(0, 0, 0, 0.12);
  }

  .window-header {
    height: 36px;
    padding: 0 14px;
    display: grid;
    grid-template-columns: 60px 1fr 60px;
    align-items: center;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }

  .light-window .window-header {
    border-bottom-color: rgba(0, 0, 0, 0.07);
  }

  .window-controls,
  .window-controls-right {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .window-controls-right {
    justify-content: flex-end;
  }

  .dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    display: inline-block;
  }

  .dot.red { background: #f38ba8; }
  .dot.yellow { background: #f9e2af; }
  .dot.green { background: #a6e3a1; }
  .dot.mono {
    background: rgba(255, 255, 255, 0.22);
  }
  .light-window .dot.mono {
    background: rgba(0, 0, 0, 0.2);
  }

  .win-glyph {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.55);
    user-select: none;
  }

  .light-window .win-glyph {
    color: rgba(0, 0, 0, 0.5);
  }

  .filename-input {
    width: 100%;
    border: none;
    background: transparent;
    text-align: center;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.65);
    outline: none;
  }

  .light-window .filename-input {
    color: rgba(0, 0, 0, 0.6);
  }

  .code-body {
    padding: 16px 20px;
    overflow-x: auto;
  }

  .code-body :global(pre.shiki) {
    margin: 0;
    padding: 0;
    background: transparent !important;
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .code-body :global(code) {
    display: block;
    font-family: inherit;
  }

  .code-body :global(.line),
  .code-body :global(.shiki-line) {
    display: block;
    min-height: 1.5em;
    white-space: pre;
  }

  .code-body :global(.shiki-line-number) {
    display: inline-block;
    width: 2.2em;
    margin-right: 1.2em;
    text-align: right;
    user-select: none;
    opacity: 0.4;
  }

  .code-body.hide-line-numbers :global(.shiki-line-number) {
    display: none;
  }
</style>
