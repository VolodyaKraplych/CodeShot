<script lang="ts">
  import { BACKGROUND_PRESETS } from '../features/themes/backgroundPresets.js';
  import { getTranslations } from '../i18n/index.js';
  import { codeshotStore } from '../stores/codeshot.svelte.js';
  import type {
    BackgroundMode,
    ShadowPreset,
    WindowControlsStyle,
  } from '../types/index.js';

  interface Props {
    exportBusy: boolean;
    onExportSvg: () => void;
    onClose?: () => void;
  }

  let { exportBusy, onExportSvg, onClose }: Props = $props();

  const t = $derived(getTranslations(codeshotStore.settings.locale));
  const s = $derived(codeshotStore.settings);

  const bgModes: { value: BackgroundMode; key: 'bgTransparent' | 'bgWhite' | 'bgPreset' | 'bgSolid' | 'bgGradient' }[] = [
    { value: 'transparent', key: 'bgTransparent' },
    { value: 'white', key: 'bgWhite' },
    { value: 'preset', key: 'bgPreset' },
    { value: 'solid', key: 'bgSolid' },
    { value: 'gradient', key: 'bgGradient' },
  ];

  const nonTransparentPresets = BACKGROUND_PRESETS.filter(
    (p) => p.id !== 'transparent'
  );

  const fontOptions = [
    { label: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, Menlo, monospace' },
    { label: 'Fira Code', value: '"Fira Code", ui-monospace, Menlo, monospace' },
    { label: 'IBM Plex Mono', value: '"IBM Plex Mono", ui-monospace, Menlo, monospace' },
    { label: 'System Mono', value: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
  ];
</script>

<aside class="drawer" aria-label={t.settings}>
  <div class="drawer-header">
    <span>{t.settings}</span>
    {#if onClose}
      <button type="button" class="close-btn" onclick={onClose} aria-label={t.close}>
        ×
      </button>
    {/if}
  </div>

  <div class="drawer-scroll">
    <section class="section">
      <h3>{t.background}</h3>

      <div class="chip-grid">
        {#each bgModes as m}
          <button
            type="button"
            class="chip"
            class:active={s.bgMode === m.value}
            onclick={() => codeshotStore.update('bgMode', m.value)}
          >
            {t[m.key]}
          </button>
        {/each}
      </div>

      {#if s.bgMode === 'preset'}
        <div class="swatch-grid">
          {#each nonTransparentPresets as preset}
            <button
              type="button"
              class="swatch"
              class:active={s.bgPresetId === preset.id}
              title={preset.name}
              aria-label={preset.name}
              style:background={preset.value}
              onclick={() => codeshotStore.update('bgPresetId', preset.id)}
            ></button>
          {/each}
        </div>
      {:else if s.bgMode === 'solid'}
        <label class="color-row">
          <span>{t.color}</span>
          <input
            type="color"
            value={s.customBgColor}
            oninput={(e) =>
              codeshotStore.update(
                'customBgColor',
                (e.currentTarget as HTMLInputElement).value
              )}
          />
        </label>
      {:else if s.bgMode === 'gradient'}
        <div class="color-pair">
          <label class="color-row">
            <span>{t.gradientStart}</span>
            <input
              type="color"
              value={s.customGradientStart}
              oninput={(e) =>
                codeshotStore.update(
                  'customGradientStart',
                  (e.currentTarget as HTMLInputElement).value
                )}
            />
          </label>
          <label class="color-row">
            <span>{t.gradientEnd}</span>
            <input
              type="color"
              value={s.customGradientEnd}
              oninput={(e) =>
                codeshotStore.update(
                  'customGradientEnd',
                  (e.currentTarget as HTMLInputElement).value
                )}
            />
          </label>
        </div>
        <label class="range-field">
          <div class="range-head">
            <span>{t.angle}</span>
            <span>{s.customGradientAngle}°</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            step="15"
            value={s.customGradientAngle}
            oninput={(e) =>
              codeshotStore.update(
                'customGradientAngle',
                Number((e.currentTarget as HTMLInputElement).value)
              )}
          />
        </label>
      {/if}
    </section>

    <section class="section">
      <h3>{t.frame}</h3>

      <label class="range-field">
        <div class="range-head">
          <span>{t.padding}</span>
          <span>{s.padding}px</span>
        </div>
        <input
          type="range"
          min="0"
          max="96"
          step="4"
          value={s.padding}
          oninput={(e) =>
            codeshotStore.update(
              'padding',
              Number((e.currentTarget as HTMLInputElement).value)
            )}
        />
      </label>

      <label class="range-field">
        <div class="range-head">
          <span>{t.radius}</span>
          <span>{s.borderRadius}px</span>
        </div>
        <input
          type="range"
          min="0"
          max="24"
          step="2"
          value={s.borderRadius}
          oninput={(e) =>
            codeshotStore.update(
              'borderRadius',
              Number((e.currentTarget as HTMLInputElement).value)
            )}
        />
      </label>

      <label class="field">
        <span>{t.shadow}</span>
        <select
          value={s.shadowPreset}
          onchange={(e) =>
            codeshotStore.update(
              'shadowPreset',
              (e.currentTarget as HTMLSelectElement).value as ShadowPreset
            )}
        >
          <option value="none">{t.shadowNone}</option>
          <option value="subtle">{t.shadowSubtle}</option>
          <option value="medium">{t.shadowMedium}</option>
          <option value="deep">{t.shadowDeep}</option>
        </select>
      </label>

      <label class="field">
        <span>{t.windowControls}</span>
        <select
          value={s.windowControlsStyle}
          onchange={(e) =>
            codeshotStore.update(
              'windowControlsStyle',
              (e.currentTarget as HTMLSelectElement).value as WindowControlsStyle
            )}
        >
          <option value="mac">{t.controlsMac}</option>
          <option value="windows">{t.controlsWindows}</option>
          <option value="minimal">{t.controlsMinimal}</option>
          <option value="none">{t.controlsNone}</option>
        </select>
      </label>

      <label class="toggle-row">
        <input
          type="checkbox"
          checked={s.showFilename}
          onchange={(e) =>
            codeshotStore.update(
              'showFilename',
              (e.currentTarget as HTMLInputElement).checked
            )}
        />
        <span>{t.showFilename}</span>
      </label>
    </section>

    <section class="section">
      <h3>{t.typography}</h3>

      <label class="field">
        <span>{t.fontFamily}</span>
        <select
          value={s.fontFamily}
          onchange={(e) =>
            codeshotStore.update(
              'fontFamily',
              (e.currentTarget as HTMLSelectElement).value
            )}
        >
          {#each fontOptions as f}
            <option value={f.value}>{f.label}</option>
          {/each}
        </select>
      </label>

      <label class="range-field">
        <div class="range-head">
          <span>{t.fontSize}</span>
          <span>{s.fontSize}px</span>
        </div>
        <input
          type="range"
          min="11"
          max="22"
          step="1"
          value={s.fontSize}
          oninput={(e) =>
            codeshotStore.update(
              'fontSize',
              Number((e.currentTarget as HTMLInputElement).value)
            )}
        />
      </label>

      <label class="range-field">
        <div class="range-head">
          <span>{t.lineHeight}</span>
          <span>{s.lineHeight.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min="1.2"
          max="2.0"
          step="0.1"
          value={s.lineHeight}
          oninput={(e) =>
            codeshotStore.update(
              'lineHeight',
              Number((e.currentTarget as HTMLInputElement).value)
            )}
        />
      </label>

      <label class="toggle-row">
        <input
          type="checkbox"
          checked={s.showLineNumbers}
          onchange={(e) =>
            codeshotStore.update(
              'showLineNumbers',
              (e.currentTarget as HTMLInputElement).checked
            )}
        />
        <span>{t.showLineNumbers}</span>
      </label>
    </section>

    <section class="section">
      <h3>{t.export}</h3>

      <div class="field">
        <span>{t.scale}</span>
        <div class="scale-row">
          {#each [1, 2, 3] as sc}
            <button
              type="button"
              class="chip"
              class:active={s.exportScale === sc}
              onclick={() => codeshotStore.update('exportScale', sc as 1 | 2 | 3)}
            >
              {sc}x
            </button>
          {/each}
        </div>
      </div>

      <button
        type="button"
        class="btn-secondary"
        disabled={exportBusy}
        onclick={onExportSvg}
      >
        {t.exportSvg}
      </button>

      <button
        type="button"
        class="btn-secondary"
        onclick={() => codeshotStore.resetDefaults()}
      >
        {t.resetDefaults}
      </button>
    </section>
  </div>
</aside>

<style>
  .drawer {
    width: 280px;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--bg-surface);
    border-left: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }

  .drawer-header {
    height: 36px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border-subtle);
    font-weight: 600;
    font-size: 12px;
    color: var(--ink-secondary);
  }

  .close-btn {
    width: 26px;
    height: 26px;
    border: none;
    background: transparent;
    color: var(--ink-secondary);
    font-size: 17px;
    line-height: 1;
    border-radius: var(--radius-sm);
  }

  .close-btn:hover {
    background: var(--bg-control-hover);
    color: var(--ink-primary);
  }

  .drawer-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--border-subtle);
  }

  .section:last-child {
    border-bottom: none;
  }

  .section h3 {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
  }

  .chip-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }

  .scale-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }

  .chip {
    height: 28px;
    padding: 0 9px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: var(--bg-control);
    font-size: 12px;
  }

  .chip.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 500;
  }

  .swatch-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 6px;
  }

  .swatch {
    aspect-ratio: 1;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-strong);
    padding: 0;
  }

  .swatch.active {
    outline: 2px solid var(--accent);
    outline-offset: 1px;
  }

  .color-pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .color-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    color: var(--ink-secondary);
  }

  .color-row input[type='color'] {
    width: 34px;
    height: 26px;
    padding: 0;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: transparent;
  }

  .field,
  .range-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .field span,
  .range-head {
    font-size: 11.5px;
    color: var(--ink-secondary);
  }

  .range-head {
    display: flex;
    justify-content: space-between;
  }

  .field select {
    height: 30px;
    padding: 0 8px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: var(--bg-control);
  }

  .range-field input[type='range'] {
    width: 100%;
    accent-color: var(--accent);
  }

  .toggle-row {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    user-select: none;
  }

  .toggle-row input {
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }

  .btn-secondary {
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    background: var(--bg-control);
    font-weight: 500;
  }

  .btn-secondary:hover:not(:disabled) {
    background: var(--bg-control-hover);
  }

  @media (max-width: 960px) {
    .drawer {
      width: 100%;
      border-left: none;
    }
  }
</style>
