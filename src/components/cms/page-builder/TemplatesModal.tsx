'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  LayoutTemplate,
  Download,
  Upload,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { PageBuilderTemplate } from '@/src/types';

interface TemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPageTitle: string;
  currentBlocks: any[];
  onApplyTemplate: (blocks: any[], name: string) => void;
  onExportJson?: () => void;
  onImportJson?: (payload: any) => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  isOpen,
  onClose,
  currentPageTitle,
  currentBlocks,
  onApplyTemplate,
  onExportJson,
  onImportJson,
}) => {
  const [templates, setTemplates] = useState<PageBuilderTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('ALL');
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async (cat = category) => {
    setLoading(true);
    try {
      const data = await cmsService.getPageTemplates(cat);
      setTemplates(data);
    } catch {
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) load(category);
  }, [isOpen, category]);

  if (!isOpen) return null;

  const handleSaveCurrent = async () => {
    if (!saveName.trim()) return;
    setSaving(true);
    try {
      await cmsService.createPageTemplate({
        name: saveName.trim(),
        category: 'CUSTOM',
        description: `Saved from "${currentPageTitle}"`,
        blocksJson: JSON.stringify(currentBlocks),
      });
      setSaveName('');
      await load(category);
    } finally {
      setSaving(false);
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportJson) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(String(reader.result));
        onImportJson(json);
        onClose();
      } catch {
        alert('Invalid page JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <LayoutTemplate className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Templates & JSON Portability</h3>
              <p className="text-[11px] text-slate-500">
                Apply curated layouts, save reusable store templates, or import/export JSON
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onExportJson && (
              <button
                onClick={onExportJson}
                className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded hover:bg-slate-50 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
            )}
            {onImportJson && (
              <label className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded hover:bg-slate-50 flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Import JSON
                <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
              </label>
            )}
            <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5 flex-wrap">
            {['ALL', 'LANDING_PAGE', 'FLASH_SALE', 'BRAND_STORY', 'VIP_LOYALTY', 'FAQ_SUPPORT', 'CUSTOM'].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-full ${
                    category === cat
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-300'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              )
            )}
          </div>
          {currentBlocks.length > 0 && (
            <div className="flex items-center gap-1.5">
              <input
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="Save current page as template…"
                className="px-2.5 py-1 text-xs border border-slate-200 rounded bg-white focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleSaveCurrent}
                disabled={!saveName.trim() || saving}
                className="px-2.5 py-1 bg-emerald-600 text-white rounded text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          )}
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Loading templates…
            </div>
          ) : templates.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No templates found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded border border-slate-200 overflow-hidden bg-white hover:shadow-md transition-shadow flex flex-col"
                >
                  {tpl.thumbnailUrl ? (
                    <img loading="lazy" decoding="async" src={tpl.thumbnailUrl} alt={tpl.name} className="w-full h-32 object-cover" />
                  ) : (
                    <div className="w-full h-24 bg-gradient-to-br from-emerald-50 to-indigo-50 flex items-center justify-center text-slate-400 text-xs">
                      Custom Store Template
                    </div>
                  )}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{tpl.name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {tpl.isCurated ? 'CURATED' : 'SAVED'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 flex-1">{tpl.description}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => {
                          try {
                            const parsed = JSON.parse(tpl.blocksJson);
                            onApplyTemplate(Array.isArray(parsed) ? parsed : [], tpl.name);
                            onClose();
                          } catch {
                            alert('Template JSON is invalid.');
                          }
                        }}
                        className="flex-1 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs font-semibold hover:bg-emerald-700"
                      >
                        Apply Template
                      </button>
                      {!tpl.isCurated && (
                        <button
                          onClick={async () => {
                            await cmsService.deletePageTemplate(tpl.id);
                            await load(category);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
