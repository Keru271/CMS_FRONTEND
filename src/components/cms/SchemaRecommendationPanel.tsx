'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Code2,
  Copy,
  Check,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';

export interface SchemaRecommendationItem {
  id: string;
  schemaType: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'RECOMMENDED';
  status: 'APPLIED' | 'MISSING';
  impact: string;
  reason: string;
  missingFields: string[];
  jsonLd: Record<string, any>;
}

export interface SchemaAuditPayload {
  storeId: string;
  storeName: string;
  siteUrl: string;
  score: number;
  appliedTypes: string[];
  recommendations: SchemaRecommendationItem[];
  combinedGraphJson: string;
  currentStructuredDataJson: string;
}

interface Props {
  onSchemaApplied: (newStructuredDataJson: string, message?: string) => void;
}

export function SchemaRecommendationPanel({ onSchemaApplied }: Props) {
  const [audit, setAudit] = useState<SchemaAuditPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadAudit = async () => {
    try {
      setLoading(true);
      const data = await cmsService.getSchemaRecommendations();
      setAudit(data);
    } catch (err) {
      console.error('Failed to load schema recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAudit();
  }, []);

  const handleApplyTypes = async (schemaTypes?: string[], actionId = 'all') => {
    try {
      setApplyingId(actionId);
      const updated = await cmsService.applySchemaRecommendations(schemaTypes);
      setAudit(updated);
      onSchemaApplied(
        updated.currentStructuredDataJson,
        schemaTypes?.length
          ? `Applied ${schemaTypes.join(', ')} schema markup to your storefront!`
          : 'Applied all recommended high-impact Schema.org JSON-LD blocks!'
      );
    } catch (err: any) {
      alert(err?.response?.data?.message || err?.message || 'Failed to apply schema markup');
    } finally {
      setApplyingId(null);
    }
  };

  const handleCopyJson = async (id: string, jsonObj: Record<string, any>) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonObj, null, 2));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  if (loading) {
    return (
      <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200 dark:border-border flex items-center justify-center gap-2 text-xs text-slate-500">
        <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
        <span>Analyzing store catalog, pages &amp; SEO metadata for Schema.org recommendations...</span>
      </div>
    );
  }

  if (!audit) return null;

  const appliedCount = audit.recommendations.filter((r) => r.status === 'APPLIED').length;

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200 dark:border-border space-y-5 shadow-sm">
      {/* Header + Score Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Schema Markup Recommendations
            </span>
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {appliedCount} / {audit.recommendations.length} Active
            </span>
          </div>
          <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
            Rich Results &amp; Structured Data Advisor
          </h3>
          <p className="text-xs text-slate-500">
            Tailored JSON-LD recommendations generated from {audit.storeName}&apos;s live products, pages, and FAQ blocks.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-muted border border-slate-200 dark:border-border text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Schema Score</div>
            <div className={`text-lg font-black ${audit.score >= 80 ? 'text-emerald-600' : audit.score >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
              {audit.score}%
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleApplyTypes(undefined, 'all')}
            disabled={applyingId !== null}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
          >
            {applyingId === 'all' ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            <span>{applyingId === 'all' ? 'Applying...' : 'Apply All Recommended'}</span>
          </button>
        </div>
      </div>

      {/* Recommendation Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {audit.recommendations.map((rec) => {
          const isExpanded = Boolean(expandedIds[rec.id]);
          const isApplied = rec.status === 'APPLIED';
          return (
            <div
              key={rec.id}
              className={`rounded-2xl border p-4 space-y-3 transition-all ${
                isApplied
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200 dark:border-emerald-900/50'
                  : 'bg-slate-50/60 dark:bg-muted/30 border-slate-200 dark:border-border hover:border-indigo-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[10px] font-bold">
                      {rec.schemaType}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rec.priority === 'CRITICAL'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : rec.priority === 'HIGH'
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {rec.priority}
                    </span>
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[10px] font-semibold">
                        <AlertCircle className="w-3 h-3 text-amber-500" /> Missing
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs pt-0.5">{rec.title}</h4>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyTypes([rec.schemaType], rec.id)}
                  disabled={applyingId !== null}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors disabled:opacity-50 ${
                    isApplied
                      ? 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-2xs'
                  }`}
                >
                  {applyingId === rec.id ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3 h-3" />
                  )}
                  <span>{isApplied ? 'Refresh' : 'Apply Schema'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{rec.impact}</p>
              <p className="text-[10px] text-slate-500 font-medium">{rec.reason}</p>

              {rec.missingFields.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-semibold text-amber-700">Missing optional fields:</span>
                  {rec.missingFields.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-[10px]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 dark:border-border/60">
                <button
                  type="button"
                  onClick={() => setExpandedIds((prev) => ({ ...prev, [rec.id]: !prev[rec.id] }))}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{isExpanded ? 'Hide JSON-LD' : 'Preview JSON-LD'}</span>
                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyJson(rec.id, rec.jsonLd)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  {copiedId === rec.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === rec.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {isExpanded && (
                <pre className="p-3 rounded-xl bg-slate-950 text-indigo-300 font-mono text-[10px] overflow-x-auto max-h-48 leading-relaxed">
                  {JSON.stringify(rec.jsonLd, null, 2)}
                </pre>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
