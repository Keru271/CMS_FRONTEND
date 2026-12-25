'use client';

import React, { useMemo, useState } from 'react';
import {
  X,
  Globe,
  Share2,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import DragDropUpload from '@/src/components/ui/DragDropUpload';

export interface SeoState {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  structuredDataJson: string;
  noIndex: boolean;
  noFollow: boolean;
}

interface SeoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  pageTitle: string;
  pageSlug: string;
  blocks: any[];
  seo: SeoState;
  onChange: (next: SeoState) => void;
}

const JSON_LD_PRESETS: Record<string, (title: string) => string> = {
  FAQPage: (title) =>
    JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        name: title,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How fast is shipping?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Orders ship within 24–48 business hours with live tracking.',
            },
          },
        ],
      },
      null,
      2
    ),
  WebPage: (title) =>
    JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description: `Official page for ${title}`,
      },
      null,
      2
    ),
  BreadcrumbList: (title) =>
    JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://example.com/' },
          { '@type': 'ListItem', position: 2, name: title, item: 'https://example.com/page' },
        ],
      },
      null,
      2
    ),
};

export const SeoPanel: React.FC<SeoPanelProps> = ({
  isOpen,
  onClose,
  pageTitle,
  pageSlug,
  blocks,
  seo,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<'search' | 'social' | 'schema' | 'audit'>('search');

  const jsonError = useMemo(() => {
    if (!seo.structuredDataJson.trim()) return null;
    try {
      JSON.parse(seo.structuredDataJson);
      return null;
    } catch (e: any) {
      return e.message || 'Invalid JSON';
    }
  }, [seo.structuredDataJson]);

  const auditChecks = useMemo(() => {
    const titleLen = (seo.metaTitle || pageTitle).length;
    const descLen = (seo.metaDescription || '').length;
    const hasHeading = blocks.some(
      (b) => b.isVisible && (b.type === 'hero' || b.type === 'heading' || b.type === 'image_slider')
    );
    const imagesMissingAlt = blocks.filter(
      (b) => b.isVisible && (b.data?.imageUrl || b.data?.image) && !b.data?.alt && !b.data?.imageAlt
    ).length;
    const checks = [
      {
        label: 'SEO Title Length (30–65 chars)',
        ok: titleLen >= 30 && titleLen <= 65,
        detail: `${titleLen} characters`,
      },
      {
        label: 'Meta Description (70–160 chars)',
        ok: descLen >= 70 && descLen <= 160,
        detail: `${descLen} characters`,
      },
      {
        label: 'Primary Headline / Hero Present',
        ok: hasHeading,
        detail: hasHeading ? 'Found on canvas' : 'Add a Hero or Heading block',
      },
      {
        label: 'Image Alt Text Coverage',
        ok: imagesMissingAlt === 0,
        detail: imagesMissingAlt === 0 ? 'All image blocks labeled' : `${imagesMissingAlt} image block(s) missing alt text`,
      },
      {
        label: 'Valid JSON-LD Structured Data',
        ok: !jsonError,
        detail: jsonError ? jsonError : seo.structuredDataJson ? 'Valid JSON-LD' : 'Optional (recommended)',
      },
    ];
    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
    return { checks, score };
  }, [seo, pageTitle, blocks, jsonError]);

  if (!isOpen) return null;

  const update = (patch: Partial<SeoState>) => onChange({ ...seo, ...patch });

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#DCFCE7]/60 text-[#15803D] flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">SEO, Social & Accessibility</h3>
              <p className="text-[11px] text-slate-500">
                Optimize search snippets, OpenGraph cards, structured data, and a11y health
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                auditChecks.score >= 80
                  ? 'bg-emerald-50 text-emerald-700'
                  : auditChecks.score >= 60
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              Score: {auditChecks.score}/100
            </span>
            <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 pt-3 border-b border-slate-200 flex gap-2 bg-slate-50/60">
          {[
            { id: 'search', label: 'Search & Robots', icon: Globe },
            { id: 'social', label: 'Social / OG Card', icon: Share2 },
            { id: 'schema', label: 'JSON-LD Schema', icon: Code2 },
            { id: 'audit', label: 'SEO & A11y Audit', icon: ShieldCheck },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#16A34A] text-[#15803D]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {activeTab === 'search' && (
            <>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-slate-700">Meta Title</label>
                  <span className="text-[11px] text-slate-400">{seo.metaTitle.length}/65</span>
                </div>
                <input
                  value={seo.metaTitle}
                  onChange={(e) => update({ metaTitle: e.target.value })}
                  placeholder={pageTitle}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <label className="font-semibold text-slate-700">Meta Description</label>
                  <span className="text-[11px] text-slate-400">{seo.metaDescription.length}/160</span>
                </div>
                <textarea
                  rows={3}
                  value={seo.metaDescription}
                  onChange={(e) => update({ metaDescription: e.target.value })}
                  placeholder="Write a compelling summary for search engines..."
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Canonical URL</label>
                <input
                  value={seo.canonicalUrl}
                  onChange={(e) => update({ canonicalUrl: e.target.value })}
                  placeholder={`https://yourstore.com${pageSlug}`}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={seo.noIndex}
                    onChange={(e) => update({ noIndex: e.target.checked })}
                    className="rounded border-slate-300 text-[#15803D]"
                  />
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  noindex (hide from search)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={seo.noFollow}
                    onChange={(e) => update({ noFollow: e.target.checked })}
                    className="rounded border-slate-300 text-[#15803D]"
                  />
                  nofollow (do not follow links)
                </label>
              </div>
              {/* Google SERP Preview */}
              <div className="p-4 rounded border border-slate-200 bg-slate-50">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Google Search Preview
                </p>
                <div className="text-[11px] text-emerald-700 truncate">
                  https://yourstore.com{pageSlug}
                </div>
                <div className="text-sm font-semibold text-[#15803D] hover:underline mt-0.5 truncate">
                  {seo.metaTitle || pageTitle || 'Untitled Page'}
                </div>
                <div className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {seo.metaDescription || 'Add a meta description to improve click-through rates from search results.'}
                </div>
              </div>
            </>
          )}

          {activeTab === 'social' && (
            <>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">OpenGraph Title</label>
                <input
                  value={seo.ogTitle}
                  onChange={(e) => update({ ogTitle: e.target.value })}
                  placeholder={seo.metaTitle || pageTitle}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">OpenGraph Description</label>
                <textarea
                  rows={2}
                  value={seo.ogDescription}
                  onChange={(e) => update({ ogDescription: e.target.value })}
                  placeholder={seo.metaDescription || 'Social share description...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-[#16A34A]"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Social Share Image (OG Image)</label>
                <DragDropUpload
                  folder="seo"
                  fileType="IMAGE"
                  currentUrl={seo.ogImage || undefined}
                  onUploadComplete={(url) => update({ ogImage: url })}
                  hint="Recommended: 1200×630 JPG/PNG/WebP"
                  previewShape="rect"
                  maxSizeMB={10}
                />
              </div>
              <div className="rounded border border-slate-200 overflow-hidden bg-slate-50">
                {seo.ogImage ? (
                  <img loading="lazy" decoding="async" src={seo.ogImage} alt="OG preview" className="w-full h-36 object-cover" />
                ) : (
                  <div className="w-full h-24 flex items-center justify-center text-slate-400 text-xs">
                    No social preview image selected
                  </div>
                )}
                <div className="p-3 bg-white border-t border-slate-200">
                  <div className="text-[10px] uppercase text-slate-400">yourstore.com</div>
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {seo.ogTitle || seo.metaTitle || pageTitle}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-2">
                    {seo.ogDescription || seo.metaDescription || 'Preview card description'}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'schema' && (
            <>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold text-slate-700">JSON-LD Structured Data</span>
                <div className="flex gap-1.5">
                  {Object.keys(JSON_LD_PRESETS).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => update({ structuredDataJson: JSON_LD_PRESETS[preset](pageTitle) })}
                      className="px-2.5 py-1 text-[11px] font-medium bg-[#DCFCE7]/60 text-[#15803D] rounded-md hover:bg-[#DCFCE7] flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={12}
                value={seo.structuredDataJson}
                onChange={(e) => update({ structuredDataJson: e.target.value })}
                placeholder='{ "@context": "https://schema.org", "@type": "WebPage" }'
                className={`w-full px-3 py-2 font-mono text-[11px] border rounded focus:outline-none ${
                  jsonError ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 focus:border-[#16A34A]'
                }`}
              />
              {jsonError && (
                <p className="text-rose-600 text-[11px] flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> {jsonError}
                </p>
              )}
            </>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-2.5">
              {auditChecks.checks.map((c) => (
                <div
                  key={c.label}
                  className="p-3 rounded border border-slate-200 flex items-center justify-between bg-white"
                >
                  <div className="flex items-center gap-2.5">
                    {c.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <div>
                      <div className="font-semibold text-slate-800">{c.label}</div>
                      <div className="text-[11px] text-slate-500">{c.detail}</div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      c.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {c.ok ? 'PASS' : 'FIX'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 flex justify-end bg-slate-50/60">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#16A34A] text-white rounded text-xs font-semibold hover:bg-[#15803D]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
