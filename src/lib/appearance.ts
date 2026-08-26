import type { SiteSetting } from '@/lib/supabase';

export type MotionMode = 'calm' | 'lively' | 'still';

export type Appearance = {
  page: string;
  surface: string;
  primary: string;
  primaryDeep: string;
  accent: string;
  accentDeep: string;
  ink: string;
  muted: string;
  border: string;
  section: string;
  gold: string;
  motion: MotionMode;
  wallpaperUrl: string;
  hideDecorativeImages: boolean;
};

export const DEFAULT_APPEARANCE: Appearance = {
  page: '#f8f1e4',
  surface: '#fffaf1',
  primary: '#315b4a',
  primaryDeep: '#294236',
  accent: '#d48b55',
  accentDeep: '#a2673e',
  ink: '#263b32',
  muted: '#53685b',
  border: '#d8c7a8',
  section: '#e8dfcb',
  gold: '#f6d788',
  motion: 'lively',
  wallpaperUrl: '',
  hideDecorativeImages: false,
};

export const APPEARANCE_PRESETS: Record<string, Appearance> = {
  Forest: DEFAULT_APPEARANCE,
  Ocean: {
    ...DEFAULT_APPEARANCE,
    page: '#edf5f5', surface: '#fbffff', primary: '#1f6170', primaryDeep: '#164653',
    accent: '#e08b59', accentDeep: '#ad5f3d', ink: '#203c43', muted: '#527078',
    border: '#bfd8d8', section: '#d9eceb', gold: '#f2d27e',
  },
  Sunrise: {
    ...DEFAULT_APPEARANCE,
    page: '#fff4e8', surface: '#fffaf4', primary: '#7b4f42', primaryDeep: '#56372f',
    accent: '#dd7656', accentDeep: '#ad4f3d', ink: '#4b322d', muted: '#765d55',
    border: '#e8c9ae', section: '#f7dfc9', gold: '#f5c86f',
  },
  Midnight: {
    ...DEFAULT_APPEARANCE,
    page: '#edf1f0', surface: '#fbfdfc', primary: '#254e5a', primaryDeep: '#18343d',
    accent: '#c97655', accentDeep: '#93503c', ink: '#1c3035', muted: '#52676b',
    border: '#c7d4d1', section: '#dfe9e6', gold: '#e5c56f', motion: 'calm',
  },
  Rose: {
    ...DEFAULT_APPEARANCE,
    page: '#fdf2f4', surface: '#fff7f8', primary: '#9d3b52', primaryDeep: '#6e2939',
    accent: '#d47b6a', accentDeep: '#a8543f', ink: '#4a2630', muted: '#7a5660',
    border: '#eccdd2', section: '#f7e0e4', gold: '#f3d88f',
  },
  Lavender: {
    ...DEFAULT_APPEARANCE,
    page: '#f3f0fa', surface: '#faf8fe', primary: '#5d4b8a', primaryDeep: '#413562',
    accent: '#c97a5b', accentDeep: '#9a543e', ink: '#3a3350', muted: '#6b6480',
    border: '#d8d0e8', section: '#e8e2f2', gold: '#f0d87e',
  },
  Sand: {
    ...DEFAULT_APPEARANCE,
    page: '#faf6f0', surface: '#fffcf7', primary: '#8a6d3b', primaryDeep: '#5e4b28',
    accent: '#c4854f', accentDeep: '#94612f', ink: '#4a3e2e', muted: '#7a6e5a',
    border: '#e6dac6', section: '#f0e8d8', gold: '#f2d878',
  },
  Slate: {
    ...DEFAULT_APPEARANCE,
    page: '#f0f1f3', surface: '#fafbfc', primary: '#3d4f5c', primaryDeep: '#2a3742',
    accent: '#d48b55', accentDeep: '#a2673e', ink: '#2d3742', muted: '#5a6b78',
    border: '#d0d7de', section: '#e4e9ee', gold: '#f0d078', motion: 'calm',
  },
  Coral: {
    ...DEFAULT_APPEARANCE,
    page: '#fff5f0', surface: '#fffaf6', primary: '#c25a3e', primaryDeep: '#8a3e28',
    accent: '#e0a040', accentDeep: '#b07528', ink: '#4a2e22', muted: '#7a5e50',
    border: '#f0d4c4', section: '#fae8dc', gold: '#f5d068',
  },
  Sage: {
    ...DEFAULT_APPEARANCE,
    page: '#f2f5ef', surface: '#f9fbf7', primary: '#4a6b3d', primaryDeep: '#344928',
    accent: '#c98a4e', accentDeep: '#9a6438', ink: '#2e3a28', muted: '#5e6e55',
    border: '#d0dcc6', section: '#e4ede0', gold: '#eed87a',
  },
  Berry: {
    ...DEFAULT_APPEARANCE,
    page: '#f5f0f7', surface: '#fbf8fc', primary: '#6b3a6e', primaryDeep: '#4a284c',
    accent: '#d4855a', accentDeep: '#a6603e', ink: '#3a2840', muted: '#6a5870',
    border: '#dccfe0', section: '#ece2f0', gold: '#f0d078',
  },
  Ember: {
    ...DEFAULT_APPEARANCE,
    page: '#fdf3ee', surface: '#fff9f5', primary: '#a04432', primaryDeep: '#6e2e20',
    accent: '#e09040', accentDeep: '#b06828', ink: '#4a2820', muted: '#7a5a50',
    border: '#f0d0c2', section: '#fae0d4', gold: '#f5cc60',
  },
  Teal: {
    ...DEFAULT_APPEARANCE,
    page: '#eef6f6', surface: '#f9fdfd', primary: '#1a6b6b', primaryDeep: '#124a4a',
    accent: '#d48b55', accentDeep: '#a2673e', ink: '#1c3a3a', muted: '#507070',
    border: '#c0d8d8', section: '#d8eeee', gold: '#f0d078',
  },
};

const settingKeys: Array<keyof Appearance> = [
  'page', 'surface', 'primary', 'primaryDeep', 'accent', 'accentDeep',
  'ink', 'muted', 'border', 'section', 'gold', 'motion',
  'wallpaperUrl', 'hideDecorativeImages',
];

export function appearanceFromSettings(settings: SiteSetting[]): Appearance {
  const values: Partial<Appearance> = {};
  for (const setting of settings) {
    if (settingKeys.includes(setting.key as keyof Appearance)) {
      if (setting.key === 'hideDecorativeImages') {
        values.hideDecorativeImages = setting.value === 'true';
      } else {
        (values as Record<string, unknown>)[setting.key] = setting.value;
      }
    }
  }

  const appearance = { ...DEFAULT_APPEARANCE, ...values };
  for (const key of settingKeys) {
    if (key === 'motion' || key === 'wallpaperUrl' || key === 'hideDecorativeImages') continue;
    if (!/^#[0-9a-fA-F]{6}$/.test(appearance[key])) appearance[key] = DEFAULT_APPEARANCE[key];
  }
  if (!['calm', 'lively', 'still'].includes(appearance.motion)) appearance.motion = DEFAULT_APPEARANCE.motion;
  return appearance;
}

export const appearanceSettingDescriptions: Record<keyof Appearance, string> = {
  page: 'Main page background color',
  surface: 'Cards and panels background color',
  primary: 'Main buttons and navigation color',
  primaryDeep: 'Headings and deep brand color',
  accent: 'Bright action color',
  accentDeep: 'Accent text and shadow color',
  ink: 'Main text color',
  muted: 'Secondary text color',
  border: 'Borders and outlines color',
  section: 'Alternating section background color',
  gold: 'Highlight and reward color',
  motion: 'Animation style across the site',
  wallpaperUrl: 'Full-page background wallpaper image URL',
  hideDecorativeImages: 'Hide gold-bordered decorative images',
};

export function appearanceCssVariables(appearance: Appearance): Record<string, string> {
  return {
    '--color-page': appearance.page,
    '--color-surface': appearance.surface,
    '--color-primary': appearance.primary,
    '--color-primary-deep': appearance.primaryDeep,
    '--color-accent': appearance.accent,
    '--color-accent-deep': appearance.accentDeep,
    '--color-ink': appearance.ink,
    '--color-muted': appearance.muted,
    '--color-border': appearance.border,
    '--color-section': appearance.section,
    '--color-gold': appearance.gold,
  };
}
