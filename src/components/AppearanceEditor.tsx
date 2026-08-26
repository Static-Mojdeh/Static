import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Image as ImageIcon, Palette, RotateCcw, Sparkles, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { SiteAsset, SiteSetting } from '@/lib/supabase';
import { appearanceFromSettings, appearanceSettingDescriptions, APPEARANCE_PRESETS, DEFAULT_APPEARANCE, type Appearance, type MotionMode } from '@/lib/appearance';
import { uploadFile } from '@/lib/admin';
import { invalidate } from '@/lib/cache';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600';
const buttonClass = 'inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100';
const colorFields: Array<{ key: keyof Appearance; label: string }> = [
  { key: 'page', label: 'Page background' },
  { key: 'surface', label: 'Cards and panels' },
  { key: 'primary', label: 'Primary brand' },
  { key: 'primaryDeep', label: 'Headings' },
  { key: 'accent', label: 'Action buttons' },
  { key: 'accentDeep', label: 'Accent text' },
  { key: 'ink', label: 'Main text' },
  { key: 'muted', label: 'Secondary text' },
  { key: 'border', label: 'Borders' },
  { key: 'section', label: 'Alternating sections' },
  { key: 'gold', label: 'Highlights' },
];

export default function AppearanceEditor({ settings, assets, refreshSettings, refreshAssets }: {
  settings: SiteSetting[];
  assets: SiteAsset[];
  refreshSettings: () => void;
  refreshAssets: () => void;
}) {
  const initial = useMemo(() => appearanceFromSettings(settings), [settings]);
  const [appearance, setAppearance] = useState<Appearance>(initial);
  useEffect(() => setAppearance(initial), [initial]);
  const [preset, setPreset] = useState('Custom');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const updateColor = (key: keyof Appearance, value: string) => setAppearance((current) => ({ ...current, [key]: value }));

  const applyPreset = (name: string) => {
    setPreset(name);
    if (name !== 'Custom') setAppearance((current) => ({ ...APPEARANCE_PRESETS[name], wallpaperUrl: current.wallpaperUrl, hideDecorativeImages: current.hideDecorativeImages }));
  };

  const save = async () => {
    setBusy(true);
    setMessage(null);
    const rows = Object.entries(appearance).map(([key, value]) => ({
      key,
      value: String(value),
      description: appearanceSettingDescriptions[key as keyof Appearance],
    }));
    const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
    setBusy(false);
    if (error) {
      setMessage('Could not save the appearance. Please try again.');
      return;
    }
    invalidate('site_settings');
    refreshSettings();
    window.dispatchEvent(new Event('site-settings-updated'));
    setMessage('Appearance saved. The public site is updated.');
  };

  const reset = () => {
    setPreset('Forest');
    setAppearance({ ...DEFAULT_APPEARANCE });
  };

  const replaceAsset = async (asset: SiteAsset, file: File) => {
    const url = await uploadFile(file, `site-assets/${asset.slot}-${Date.now()}-${file.name}`);
    if (!url) return;
    await supabase.from('site_assets').update({ url }).eq('id', asset.id);
    invalidate('site_assets');
    refreshAssets();
    window.dispatchEvent(new Event('site-assets-updated'));
  };

  const handleWallpaperUpload = async (file: File) => {
    const url = await uploadFile(file, `site-assets/wallpaper-${Date.now()}-${file.name}`);
    if (!url) return;
    setAppearance((current) => ({ ...current, wallpaperUrl: url }));
  };

  const clearWallpaper = () => setAppearance((current) => ({ ...current, wallpaperUrl: '' }));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-emerald-700"><Palette size={18} /><h3 className="font-serif text-xl font-bold text-slate-800">Appearance studio</h3></div>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Experiment with the school's colors, wallpaper, and motion. Nothing changes for visitors until you press Save appearance.</p>
          </div>
          <button onClick={reset} className={buttonClass}><RotateCcw size={15} /> Reset</button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_280px]">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Start with a mood</label>
            <div className="flex flex-wrap gap-2">
              {Object.keys(APPEARANCE_PRESETS).map((name) => (
                <button key={name} onClick={() => applyPreset(name)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${preset === name ? 'bg-emerald-700 text-white' : 'border border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
                  {name}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {colorFields.map(({ key, label }) => (
                <label key={key} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
                  <input type="color" value={appearance[key]} onChange={(event) => { setPreset('Custom'); updateColor(key, event.target.value); }} className="h-10 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
                  <span className="min-w-0"><span className="block text-sm font-bold text-slate-700">{label}</span><span className="block text-xs uppercase text-slate-400">{appearance[key]}</span></span>
                </label>
              ))}
            </div>

            <div className="mt-5 max-w-sm">
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Animation style</label>
              <select className={inputClass} value={appearance.motion} onChange={(event) => setAppearance((current) => ({ ...current, motion: event.target.value as MotionMode }))}>
                <option value="lively">Lively — gentle lift and movement</option>
                <option value="calm">Calm — subtle transitions</option>
                <option value="still">Still — no decorative motion</option>
              </select>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2"><ImageIcon size={16} className="text-emerald-700" /><h4 className="text-sm font-bold text-slate-700">Full-page wallpaper</h4></div>
              <p className="mt-1 text-xs leading-5 text-slate-500">Upload an image to cover the entire page behind all content. Leave empty to use a solid color background.</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {appearance.wallpaperUrl && (
                  <div className="relative h-20 w-32 overflow-hidden rounded-lg border border-slate-200">
                    <img src={appearance.wallpaperUrl} alt="Wallpaper preview" className="h-full w-full object-cover" />
                  </div>
                )}
                <label className={buttonClass}><Upload size={15} /> {appearance.wallpaperUrl ? 'Replace' : 'Upload wallpaper'}<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleWallpaperUpload(file); }} /></label>
                {appearance.wallpaperUrl && <button onClick={clearWallpaper} className={buttonClass}><Trash2 size={15} /> Remove</button>}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <button onClick={() => setAppearance((current) => ({ ...current, hideDecorativeImages: !current.hideDecorativeImages }))} className={`flex h-6 w-11 items-center rounded-full transition ${appearance.hideDecorativeImages ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                <span className={`h-5 w-5 transform rounded-full bg-white shadow transition ${appearance.hideDecorativeImages ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
              <div className="flex items-center gap-2">
                {appearance.hideDecorativeImages ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                <span className="text-sm font-bold text-slate-700">Hide decorative photo-frame images</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-5 transition-colors" style={{ background: appearance.wallpaperUrl ? undefined : appearance.page, color: appearance.ink, backgroundImage: appearance.wallpaperUrl ? `url(${appearance.wallpaperUrl})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: appearance.accentDeep }}>Live preview</p>
            <div className="mt-4 rounded-2xl p-5 shadow-sm" style={{ background: appearance.surface, border: `1px solid ${appearance.border}` }}>
              <Sparkles size={22} style={{ color: appearance.gold }} />
              <h4 className="mt-4 font-serif text-2xl font-bold" style={{ color: appearance.primaryDeep }}>A new story begins here.</h4>
              <p className="mt-2 text-sm leading-6" style={{ color: appearance.muted }}>Your colors will flow through the navigation, cards, buttons, headings, and page backgrounds.</p>
              <button className="mt-5 rounded-full px-4 py-2 text-sm font-bold text-white" style={{ background: appearance.accent }}>Explore the school</button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          {message && <p className="mr-auto text-sm font-semibold text-emerald-700"><Check className="mr-1 inline" size={15} />{message}</p>}
          <button onClick={save} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50">{busy ? 'Saving...' : 'Save appearance'}</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2"><ImageIcon size={18} className="text-emerald-700" /><h3 className="font-serif text-xl font-bold text-slate-800">School artwork</h3></div>
        <p className="mt-1 text-sm text-slate-500">Replace the images used across the homepage and library. Changes appear after saving the image.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div key={asset.id} className="overflow-hidden rounded-xl border border-slate-200">
              <div className="h-36 bg-slate-100">{asset.url && <img src={asset.url} alt={asset.alt_text || asset.label} className="h-full w-full object-cover" />}</div>
              <div className="p-3"><p className="text-sm font-bold text-slate-800">{asset.label}</p><label className={`${buttonClass} mt-3 w-full justify-center`}><Upload size={15} /> Replace image<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void replaceAsset(asset, file); }} /></label></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
