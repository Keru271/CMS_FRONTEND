'use client';

import React, { useEffect, useState } from 'react';
import { v1Api } from '@/src/lib/v1Api';
import { Layers, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';

export function ThemePortabilityPanel() {
  const [themes, setThemes] = useState<any[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>('');
  const [versions, setVersions] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const load = async () => {
    try {
      const [t, v] = await Promise.all([v1Api.listThemes(), v1Api.listThemeVersions()]);
      setThemes(t.data?.themes || []);
      setActiveSlug(t.data?.activeThemeSlug || '');
      setVersions(v.data?.versions || []);
    } catch {}
  };

  useEffect(() => {
    load();
  }, []);

  const handlePreviewSwitch = async (slug: string) => {
    const res = await v1Api.previewThemeSwitch(slug);
    setPreview(res.data);
  };

  const handleConfirmSwitch = async () => {
    if (!preview?.draftVersionId) return;
    await v1Api.confirmThemeSwitch(preview.draftVersionId);
    setStatusMsg('Theme switched safely without losing store content.');
    setPreview(null);
    load();
  };

  const handleRestore = async (versionId: string) => {
    await v1Api.restoreThemeVersion(versionId);
    setStatusMsg('Previous theme version restored.');
    load();
  };

  return (
    <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            Theme Portability, Compatibility & Version Rollback
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Active theme: <span className="font-semibold text-slate-800">{activeSlug}</span>. Products, collections, pages, and SEO URLs are separated from theme presentation.
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      {preview && (
        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50 space-y-2 text-xs">
          <div className="font-semibold text-indigo-950 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            Theme Switch Compatibility Report ({preview.compatibilityReport?.fromTheme} → {preview.compatibilityReport?.toTheme})
          </div>
          <div>Compatibility Score: <strong>{preview.compatibilityReport?.compatibilityScore}%</strong></div>
          <div>Preserved Content: {preview.compatibilityReport?.preservedObjects?.join(', ')}</div>
          <div>Mapped Sections: {preview.compatibilityReport?.mappedSections?.join(', ') || 'None'}</div>
          <div className="flex gap-2 pt-2">
            <button onClick={handleConfirmSwitch} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-medium">
              Confirm & Publish Switch
            </button>
            <button onClick={() => setPreview(null)} className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Preview Safe Theme Switch</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {themes.slice(0, 6).map((t) => (
              <div key={t.id} className="p-2.5 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{t.name}</div>
                  <div className="text-slate-500">{t.slug}</div>
                </div>
                <button
                  onClick={() => handlePreviewSwitch(t.slug)}
                  className="px-2.5 py-1 border border-indigo-300 text-indigo-700 rounded-md hover:bg-indigo-50 font-medium"
                >
                  Preview Switch
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Theme Version History ({versions.length})</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {versions.length === 0 ? (
              <p className="text-xs text-slate-400">No theme switches recorded yet.</p>
            ) : (
              versions.map((v) => (
                <div key={v.id} className="p-2.5 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">v{v.version} — {v.themeSlug}</div>
                    <div className="text-slate-500">{v.status}</div>
                  </div>
                  {v.status !== 'PUBLISHED' && (
                    <button
                      onClick={() => handleRestore(v.id)}
                      className="px-2.5 py-1 border border-slate-300 rounded-md hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Restore
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
