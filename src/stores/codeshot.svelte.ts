import {
  DEFAULT_SNIPPETS,
  SUPPORTED_LANGUAGES,
} from '../features/languages/languagePresets.js';
import {
  BACKGROUND_PRESETS,
} from '../features/themes/backgroundPresets.js';
import {
  DEFAULT_DARK_SYNTAX_THEME,
  DEFAULT_LIGHT_SYNTAX_THEME,
} from '../features/themes/syntaxThemes.js';
import type {
  CodeShotSettings,
  Locale,
  SupportedLanguage,
  UiTheme,
} from '../types/index.js';

const STORAGE_KEY = 'codeshot.state.v2';

export function detectOsLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

  for (const lang of langs) {
    if (!lang) continue;
    const base = lang.toLowerCase().split('-')[0];
    if (base === 'uk') return 'ua';
    if (base === 'en') return 'en';
  }
  return 'en';
}

export function detectOsTheme(): UiTheme {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function getDefaultSettings(): CodeShotSettings {
  const osTheme = detectOsTheme();
  return {
    themePreference: 'system',
    locale: detectOsLocale(),
    language: 'typescript',
    syntaxTheme:
      osTheme === 'dark' ? DEFAULT_DARK_SYNTAX_THEME : DEFAULT_LIGHT_SYNTAX_THEME,
    bgMode: 'transparent',
    bgPresetId: 'midnight-slate',
    customBgColor: '#eff1f5',
    customGradientStart: '#1e1e2e',
    customGradientEnd: '#313244',
    customGradientAngle: 135,
    padding: 36,
    borderRadius: 10,
    fontSize: 14,
    lineHeight: 1.6,
    fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace',
    showLineNumbers: true,
    windowControlsStyle: 'mac',
    showFilename: true,
    filename: 'counter.ts',
    shadowPreset: 'medium',
    exportScale: 2,
  };
}

interface PersistedState {
  code: string;
  settings: Partial<CodeShotSettings>;
}

function loadInitial(): { code: string; settings: CodeShotSettings } {
  const defaults = getDefaultSettings();
  if (typeof localStorage === 'undefined') {
    return { code: DEFAULT_SNIPPETS[defaults.language], settings: defaults };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { code: DEFAULT_SNIPPETS[defaults.language], settings: defaults };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const settings: CodeShotSettings = { ...defaults, ...(parsed.settings ?? {}) };
    const code =
      typeof parsed.code === 'string'
        ? parsed.code
        : DEFAULT_SNIPPETS[settings.language];
    return { code, settings };
  } catch {
    return { code: DEFAULT_SNIPPETS[defaults.language], settings: defaults };
  }
}

class CodeShotStore {
  code = $state<string>('');
  settings = $state<CodeShotSettings>(getDefaultSettings());
  systemTheme = $state<UiTheme>(detectOsTheme());

  constructor() {
    const initial = loadInitial();
    this.code = initial.code;
    this.settings = initial.settings;

    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      media.addEventListener('change', (event) => {
        this.systemTheme = event.matches ? 'dark' : 'light';
      });
    }
  }

  get resolvedUiTheme(): UiTheme {
    return this.settings.themePreference === 'system'
      ? this.systemTheme
      : this.settings.themePreference;
  }

  get resolvedBackgroundCss(): string {
    const s = this.settings;
    if (s.bgMode === 'transparent') return 'transparent';
    if (s.bgMode === 'white') return '#ffffff';
    if (s.bgMode === 'solid') return s.customBgColor;
    if (s.bgMode === 'gradient') {
      return `linear-gradient(${s.customGradientAngle}deg, ${s.customGradientStart} 0%, ${s.customGradientEnd} 100%)`;
    }
    const preset = BACKGROUND_PRESETS.find((p) => p.id === s.bgPresetId);
    return preset?.value ?? 'transparent';
  }

  setCode(nextCode: string): void {
    this.code = nextCode;
    this.persist();
  }

  update<K extends keyof CodeShotSettings>(
    key: K,
    value: CodeShotSettings[K]
  ): void {
    this.settings[key] = value;
    this.persist();
  }

  setLanguage(lang: SupportedLanguage): void {
    const prevLang = this.settings.language;
    const langDef = SUPPORTED_LANGUAGES.find((l) => l.id === lang);
    const prevDef = SUPPORTED_LANGUAGES.find((l) => l.id === prevLang);

    this.settings.language = lang;

    if (langDef && (!this.settings.filename || this.settings.filename === prevDef?.defaultFilename)) {
      this.settings.filename = langDef.defaultFilename;
    }

    if (this.code.trim() === '' || this.code === DEFAULT_SNIPPETS[prevLang]) {
      this.code = DEFAULT_SNIPPETS[lang];
    }

    this.persist();
  }

  resetDefaults(): void {
    const defaults = getDefaultSettings();
    this.settings = defaults;
    this.code = DEFAULT_SNIPPETS[defaults.language];
    this.persist();
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const payload: PersistedState = {
        code: this.code,
        settings: this.settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors.
    }
  }
}

export const codeshotStore = new CodeShotStore();
