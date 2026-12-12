<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { Compartment, EditorState, type Extension } from '@codemirror/state';
  import {
    EditorView,
    highlightActiveLine,
    highlightActiveLineGutter,
    keymap,
    lineNumbers,
  } from '@codemirror/view';
  import {
    defaultKeymap,
    history,
    historyKeymap,
    indentWithTab,
  } from '@codemirror/commands';
  import {
    bracketMatching,
    HighlightStyle,
    syntaxHighlighting,
  } from '@codemirror/language';
  import { tags as t } from '@lezer/highlight';
  import { javascript } from '@codemirror/lang-javascript';
  import { python } from '@codemirror/lang-python';
  import { rust } from '@codemirror/lang-rust';
  import { cpp } from '@codemirror/lang-cpp';
  import { html } from '@codemirror/lang-html';
  import { css } from '@codemirror/lang-css';
  import { json } from '@codemirror/lang-json';
  import { yaml } from '@codemirror/lang-yaml';
  import type { SupportedLanguage, UiTheme } from '../types/index.js';
  import { getTranslations } from '../i18n/index.js';
  import { codeshotStore } from '../stores/codeshot.svelte.js';

  interface Props {
    code: string;
    language: SupportedLanguage;
    uiTheme: UiTheme;
    onChange: (nextCode: string) => void;
  }

  let { code, language, uiTheme, onChange }: Props = $props();

  let hostEl: HTMLDivElement | undefined = $state();
  let view: EditorView | null = null;
  let ignoreExternal = false;

  const langCompartment = new Compartment();
  const themeCompartment = new Compartment();
  const tr = $derived(getTranslations(codeshotStore.settings.locale));

  const catppuccinMochaHighlight = HighlightStyle.define([
    { tag: [t.keyword, t.modifier, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: '#cba6f7' },
    { tag: [t.operator, t.operatorKeyword, t.punctuation, t.separator], color: '#89dceb' },
    { tag: [t.bracket, t.paren, t.brace, t.squareBracket], color: '#9399b2' },
    { tag: [t.string, t.special(t.string), t.character], color: '#a6e3a1' },
    { tag: [t.number, t.integer, t.float, t.bool, t.atom, t.null], color: '#fab387' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: '#89b4fa' },
    { tag: [t.typeName, t.className, t.namespace, t.standard(t.typeName)], color: '#f9e2af' },
    { tag: [t.propertyName, t.attributeName], color: '#89b4fa' },
    { tag: [t.variableName], color: '#cdd6f4' },
    { tag: [t.definition(t.variableName)], color: '#f5e0dc' },
    { tag: [t.tagName], color: '#cba6f7' },
    { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: '#7f849c', fontStyle: 'italic' },
    { tag: [t.regexp, t.escape], color: '#f5c2e7' },
    { tag: [t.meta, t.annotation, t.processingInstruction], color: '#f9e2af' },
    { tag: [t.invalid], color: '#f38ba8', textDecoration: 'underline' },
  ]);

  const catppuccinLatteHighlight = HighlightStyle.define([
    { tag: [t.keyword, t.modifier, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: '#8839ef' },
    { tag: [t.operator, t.operatorKeyword, t.punctuation, t.separator], color: '#04a5e5' },
    { tag: [t.bracket, t.paren, t.brace, t.squareBracket], color: '#6c6f85' },
    { tag: [t.string, t.special(t.string), t.character], color: '#40a02b' },
    { tag: [t.number, t.integer, t.float, t.bool, t.atom, t.null], color: '#fe640b' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: '#1e66f5' },
    { tag: [t.typeName, t.className, t.namespace, t.standard(t.typeName)], color: '#df8e1d' },
    { tag: [t.propertyName, t.attributeName], color: '#1e66f5' },
    { tag: [t.variableName], color: '#4c4f69' },
    { tag: [t.definition(t.variableName)], color: '#dc8a78' },
    { tag: [t.tagName], color: '#8839ef' },
    { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: '#7c7f93', fontStyle: 'italic' },
    { tag: [t.regexp, t.escape], color: '#ea76cb' },
    { tag: [t.meta, t.annotation, t.processingInstruction], color: '#df8e1d' },
    { tag: [t.invalid], color: '#d20f39', textDecoration: 'underline' },
  ]);

  function getLanguageExtension(lang: SupportedLanguage): Extension {
    switch (lang) {
      case 'typescript':
        return javascript({ typescript: true, jsx: true });
      case 'javascript':
        return javascript({ jsx: true });
      case 'python':
        return python();
      case 'rust':
        return rust();
      case 'cpp':
        return cpp();
      case 'html':
        return html();
      case 'css':
        return css();
      case 'json':
        return json();
      case 'yaml':
        return yaml();
      case 'bash':
      default:
        return [];
    }
  }

  function getCatppuccinEditorTheme(mode: UiTheme): Extension {
    if (mode === 'dark') {
      return [
        EditorView.theme(
          {
            '&': {
              height: '100%',
              backgroundColor: '#1e1e2e',
              color: '#cdd6f4',
              fontFamily: 'var(--font-mono)',
              fontSize: '13.5px',
            },
            '.cm-content': {
              caretColor: '#f5e0dc',
              padding: '12px 0',
            },
            '.cm-cursor, .cm-dropCursor': {
              borderLeftColor: '#f5e0dc',
            },
            '.cm-gutters': {
              backgroundColor: '#181825',
              color: '#6c7086',
              borderRight: '1px solid #313244',
            },
            '.cm-activeLine': { backgroundColor: '#31324466' },
            '.cm-activeLineGutter': { backgroundColor: '#31324466', color: '#cdd6f4' },
            '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
              backgroundColor: '#45475a',
            },
            '&.cm-focused .cm-matchingBracket': {
              backgroundColor: '#45475a99',
              outline: '1px solid #89b4fa66',
            },
          },
          { dark: true }
        ),
        syntaxHighlighting(catppuccinMochaHighlight),
      ];
    }

    return [
      EditorView.theme(
        {
          '&': {
            height: '100%',
            backgroundColor: '#eff1f5',
            color: '#4c4f69',
            fontFamily: 'var(--font-mono)',
            fontSize: '13.5px',
          },
          '.cm-content': {
            caretColor: '#1e66f5',
            padding: '12px 0',
          },
          '.cm-cursor, .cm-dropCursor': {
            borderLeftColor: '#1e66f5',
          },
          '.cm-gutters': {
            backgroundColor: '#e6e9ef',
            color: '#8c8fa1',
            borderRight: '1px solid #ccd0da',
          },
          '.cm-activeLine': { backgroundColor: '#dce0e866' },
          '.cm-activeLineGutter': { backgroundColor: '#dce0e866', color: '#4c4f69' },
          '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
            backgroundColor: '#ccd0da',
          },
          '&.cm-focused .cm-matchingBracket': {
            backgroundColor: '#bcc0cc88',
            outline: '1px solid #1e66f566',
          },
        },
        { dark: false }
      ),
      syntaxHighlighting(catppuccinLatteHighlight),
    ];
  }

  onMount(() => {
    if (!hostEl) return;

    const state = EditorState.create({
      doc: code,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        bracketMatching(),
        history(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        langCompartment.of(getLanguageExtension(language)),
        themeCompartment.of(getCatppuccinEditorTheme(uiTheme)),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !ignoreExternal) {
            onChange(update.state.doc.toString());
          }
        }),
      ],
    });

    view = new EditorView({ state, parent: hostEl });
  });

  onDestroy(() => {
    view?.destroy();
    view = null;
  });

  $effect(() => {
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== code) {
      ignoreExternal = true;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: code },
      });
      ignoreExternal = false;
    }
  });

  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: langCompartment.reconfigure(getLanguageExtension(language)),
    });
  });

  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: themeCompartment.reconfigure(getCatppuccinEditorTheme(uiTheme)),
    });
  });
</script>

<section class="editor-pane" aria-label={tr.tabEditor}>
  <div class="cm-host" bind:this={hostEl}></div>
</section>

<style>
  .editor-pane {
    height: 100%;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--bg-surface);
  }

  .cm-host {
    flex: 1;
    min-height: 0;
    overflow: hidden;
  }

  .cm-host :global(.cm-editor) {
    height: 100%;
  }

  .cm-host :global(.cm-scroller) {
    overflow: auto;
    font-family: var(--font-mono);
    line-height: 1.55;
  }
</style>
