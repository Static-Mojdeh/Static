import { useEffect, useMemo, useState } from 'react';
import { Check, FileText, RotateCcw, Save, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { SiteSetting } from '@/lib/supabase';
import { invalidate } from '@/lib/cache';
import { CONTENT_DEFAULTS, CONTENT_GROUPS } from '@/lib/content';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600';
const btnPrimary = 'inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50';
const btnGhost = 'inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100';

export default function ContentEditor({ settings, refreshSettings }: {
  settings: SiteSetting[];
  refreshSettings: () => void;
}) {
  const current = useMemo(() => {
    const map: Record<string, string> = { ...CONTENT_DEFAULTS };
    for (const s of settings) if (s.key in CONTENT_DEFAULTS) map[s.key] = s.value;
    return map;
  }, [settings]);

  const [values, setValues] = useState<Record<string, string>>(current);
  useEffect(() => setValues(current), [current]);
  const [activeGroup, setActiveGroup] = useState<string>(CONTENT_GROUPS[0].id);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const update = (key: string, value: string) => setValues((prev) => ({ ...prev, [key]: value }));

  const dirty = useMemo(() => Object.keys(CONTENT_DEFAULTS).some((k) => values[k] !== current[k]), [values, current]);

  const save = async () => {
    setBusy(true);
    setMessage(null);
    const rows = Object.entries(values).map(([key, value]) => ({
      key,
      value,
      description: CONTENT_GROUPS.flatMap((g) => g.fields).find((f) => f.key === key)?.label ?? null,
    }));
    const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
    setBusy(false);
    if (error) {
      setMessage('Could not save. Please try again.');
      return;
    }
    invalidate('site_settings');
    refreshSettings();
    window.dispatchEvent(new Event('site-settings-updated'));
    setMessage('Text saved. The public site is updated.');
  };

  const resetAll = () => setValues({ ...CONTENT_DEFAULTS });

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return CONTENT_GROUPS;
    const q = search.toLowerCase();
    return CONTENT_GROUPS.map((group) => ({
      ...group,
      fields: group.fields.filter((f) => f.label.toLowerCase().includes(q) || f.default.toLowerCase().includes(q) || (values[f.key] ?? '').toLowerCase().includes(q)),
    })).filter((group) => group.fields.length > 0);
  }, [search, values]);

  const activeGroupData = filteredGroups.find((g) => g.id === activeGroup) ?? filteredGroups[0];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-emerald-700"><FileText size={18} /><h3 className="font-serif text-xl font-bold text-slate-800">Text editor</h3></div>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Edit the words on every page — headings, paragraphs, buttons, and labels. Changes appear on the public site after you save.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={resetAll} className={btnGhost}><RotateCcw size={15} /> Reset to defaults</button>
            <button onClick={save} disabled={busy || !dirty} className={btnPrimary}><Save size={15} /> {busy ? 'Saving...' : 'Save text'}</button>
          </div>
        </div>

        {message && <p className="mt-3 text-sm font-semibold text-emerald-700"><Check className="mr-1 inline" size={15} />{message}</p>}

        <div className="mt-5 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input className={`${inputClass} pl-9`} placeholder="Search all text fields..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {CONTENT_GROUPS.map((group) => {
            const count = filteredGroups.find((g) => g.id === group.id)?.fields.length ?? 0;
            if (search.trim() && count === 0) return null;
            return (
              <button key={group.id} onClick={() => setActiveGroup(group.id)} className={`rounded-full px-4 py-2 text-sm font-bold transition ${activeGroupData?.id === group.id ? 'bg-emerald-700 text-white' : 'border border-slate-300 text-slate-600 hover:bg-slate-50'}`}>
                {group.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeGroupData && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h4 className="mb-4 font-serif text-lg font-bold text-slate-800">{activeGroupData.label}</h4>
          <div className="space-y-5">
            {activeGroupData.fields.map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea className={inputClass} rows={3} value={values[field.key] ?? ''} onChange={(e) => update(field.key, e.target.value)} />
                ) : (
                  <input className={inputClass} value={values[field.key] ?? ''} onChange={(e) => update(field.key, e.target.value)} />
                )}
                {(values[field.key] ?? '') !== field.default && (
                  <p className="mt-1 text-xs text-amber-600">Changed from default</p>
                )}
              </div>
            ))}
            {activeGroupData.fields.length === 0 && <p className="text-sm text-slate-400">No fields match your search.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
