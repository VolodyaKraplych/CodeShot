export type Locale = 'en' | 'ua';
export type UiTheme = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

export type SupportedLanguage =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'rust'
  | 'cpp'
  | 'html'
  | 'css'
  | 'json'
  | 'bash'
  | 'yaml';

export type WindowControlsStyle = 'mac' | 'windows' | 'minimal' | 'none';
export type ShadowPreset = 'none' | 'subtle' | 'medium' | 'deep';
export type BackgroundMode = 'transparent' | 'white' | 'preset' | 'solid' | 'gradient';

export interface BackgroundPreset {
  id: string;
  name: string;
  type: 'gradient' | 'solid';
  value: string;
  dark: boolean;
}

export interface CodeShotSettings {
  themePreference: ThemePreference;
  locale: Locale;
  language: SupportedLanguage;
  syntaxTheme: string;
  bgMode: BackgroundMode;
  bgPresetId: string;
  customBgColor: string;
  customGradientStart: string;
  customGradientEnd: string;
  customGradientAngle: number;
  padding: number;
  borderRadius: number;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  showLineNumbers: boolean;
  windowControlsStyle: WindowControlsStyle;
  showFilename: boolean;
  filename: string;
  shadowPreset: ShadowPreset;
  exportScale: 1 | 2 | 3;
}

export interface LanguageDefinition {
  id: SupportedLanguage;
  name: string;
  extension: string;
  defaultFilename: string;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  type: 'dark' | 'light';
  previewBg: string;
}
