import {
  createHighlighter,
  type BundledLanguage,
  type BundledTheme,
  type Highlighter,
} from 'shiki';
import type { SupportedLanguage } from '../../types/index.js';

let highlighterPromise: Promise<Highlighter> | null = null;
const loadedLanguages = new Set<string>();
const loadedThemes = new Set<string>();

const INITIAL_LANGUAGES: BundledLanguage[] = ['typescript', 'javascript'];
const INITIAL_THEMES: BundledTheme[] = ['catppuccin-mocha', 'catppuccin-latte'];

const THEME_BG_FALLBACKS: Record<string, string> = {
  'catppuccin-mocha': '#1e1e2e',
  'catppuccin-latte': '#eff1f5',
  'one-dark-pro': '#282c34',
  'github-dark': '#0d1117',
  'github-light': '#ffffff',
  dracula: '#282a36',
  nord: '#2e3440',
  'vitesse-dark': '#121212',
  'tokyo-night': '#1a1b26',
  'rose-pine': '#191724',
};

export async function getHighlighterInstance(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      langs: INITIAL_LANGUAGES,
      themes: INITIAL_THEMES,
    }).then((h) => {
      INITIAL_LANGUAGES.forEach((l) => loadedLanguages.add(l));
      INITIAL_THEMES.forEach((t) => loadedThemes.add(t));
      return h;
    });
  }
  return highlighterPromise;
}

export async function ensureLanguageAndThemeLoaded(
  lang: SupportedLanguage,
  theme: string
): Promise<Highlighter> {
  const highlighter = await getHighlighterInstance();
  const tasks: Promise<void>[] = [];

  if (!loadedLanguages.has(lang)) {
    tasks.push(
      highlighter
        .loadLanguage(lang as BundledLanguage)
        .then(() => {
          loadedLanguages.add(lang);
        })
        .catch(() => {
          // Fallback to plain text if language bundle fails to load.
        })
    );
  }

  if (!loadedThemes.has(theme)) {
    tasks.push(
      highlighter
        .loadTheme(theme as BundledTheme)
        .then(() => {
          loadedThemes.add(theme);
        })
        .catch(() => {
          // Fallback to default Catppuccin Mocha if theme fails to load.
        })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }

  return highlighter;
}

export async function highlightCode(
  code: string,
  lang: SupportedLanguage,
  theme: string
): Promise<string> {
  try {
    const highlighter = await ensureLanguageAndThemeLoaded(lang, theme);
    const validLang = loadedLanguages.has(lang) ? lang : 'text';
    const validTheme = loadedThemes.has(theme) ? theme : 'catppuccin-mocha';
    const sourceCode = code.length === 0 ? ' ' : code;

    const rawHtml = highlighter.codeToHtml(sourceCode, {
      lang: validLang,
      theme: validTheme,
      transformers: [
        {
          line(node, line) {
            this.addClassToHast(node, 'shiki-line');
            node.children.unshift({
              type: 'element',
              tagName: 'span',
              properties: { class: 'shiki-line-number' },
              children: [{ type: 'text', value: String(line) }],
            });
          },
        },
      ],
    });

    // Remove raw text newlines between block-level line spans so empty lines don't double-space.
    return rawHtml.replace(/<\/span>\n(?=<span class=)/g, '</span>');
  } catch {
    const lines = (code || ' ').split('\n');
    const htmlLines = lines
      .map(
        (line, idx) =>
          `<span class="line shiki-line"><span class="shiki-line-number">${idx + 1}</span>${escapeHtml(line) || ' '}</span>`
      )
      .join('');
    return `<pre class="shiki fallback" style="background-color: #1e1e2e; color: #cdd6f4;"><code>${htmlLines}</code></pre>`;
  }
}

export async function getThemeBackgroundColor(theme: string): Promise<string> {
  try {
    const highlighter = await ensureLanguageAndThemeLoaded('typescript', theme);
    if (loadedThemes.has(theme)) {
      const themeObj = highlighter.getTheme(theme as BundledTheme);
      if (themeObj?.bg) {
        return themeObj.bg;
      }
    }
  } catch {
    // Fall back to static map below.
  }
  return THEME_BG_FALLBACKS[theme] ?? '#1e1e2e';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
