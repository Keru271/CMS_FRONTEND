'use client';

import React, { useEffect, useState } from 'react';
import { X, FlaskConical, Plus, Trophy, Trash2, RefreshCw } from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { PageExperiment, PageExperimentVariant } from '@/src/types';

interface ExperimentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pageId?: string;
}

export const ExperimentsModal: React.FC<ExperimentsModalProps> = ({
  isOpen,
  onClose,
  pageId,
}) => {
  const [experiments, setExperiments] = useState<PageExperiment[]>([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [goalMetric, setGoalMetric] = useState('CTA_CLICK');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    if (!pageId) return;
    setLoading(true);
    try {
      const data = await cmsService.getPageExperiments(pageId);
      setExperiments(data);
    } catch {
      setExperiments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pageId) load();
  }, [isOpen, pageId]);

  if (!isOpen) return null;

  const handleCreate = async () => {
    if (!pageId || !name.trim()) return;
    setCreating(true);
    try {
      await cmsService.createPageExperiment(pageId, {
        name: name.trim(),
        goalMetric,
        variants: [
          { id: 'var-a', name: 'Control (A)', weight: 50 },
          { id: 'var-b', name: 'Variant B', weight: 50 },
        ],
      });
      setName('');
      await load();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10060] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded bg-sky-50 text-sky-600 flex items-center justify-center">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">A/B Testing Experiments</h3>
              <p className="text-[11px] text-slate-500">
                Split traffic between variants and promote winning layouts
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
            <X className="w-4 h-4" />
          </button>
        </div>

        {pageId && (
          <div className="p-4 bg-sky-50/60 border-b border-sky-100 flex flex-wrap gap-2 items-center">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Experiment name (e.g. Hero CTA Copy Test)"
              className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-white border border-sky-200 rounded focus:outline-none focus:border-sky-500"
            />
            <select
              value={goalMetric}
              onChange={(e) => setGoalMetric(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white border border-sky-200 rounded"
            >
              <option value="CTA_CLICK">CTA Click</option>
              <option value="ADD_TO_CART">Add to Cart</option>
              <option value="FORM_SUBMIT">Form Submit</option>
              <option value="PURCHASE">Purchase Conversion</option>
            </select>
            <button
              onClick={handleCreate}
              disabled={!name.trim() || creating}
              className="px-3 py-1.5 bg-sky-600 text-white rounded text-xs font-semibold hover:bg-sky-700 disabled:opacity-50 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Start Test
            </button>
          </div>
        )}

        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          {!pageId ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Save this page first to launch A/B testing experiments.
            </div>
          ) : loading ? (
            <div className="py-10 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Loading experiments…
            </div>
          ) : experiments.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No A/B experiments yet. Create one above to test headlines, CTAs, or layouts.
            </div>
          ) : (
            experiments.map((exp) => {
              let variants: PageExperimentVariant[] = [];
              try {
                variants = JSON.parse(exp.variantsJson);
              } catch {
                variants = [];
              }
              return (
                <div key={exp.id} className="p-4 rounded border border-slate-200 bg-white space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{exp.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            exp.status === 'RUNNING'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {exp.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Goal: {exp.goalMetric}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await cmsService.deletePageExperiment(pageId, exp.id);
                        await load();
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {variants.map((v) => {
                      const rate = v.views > 0 ? ((v.conversions / v.views) * 100).toFixed(1) : '0.0';
                      const isWinner = exp.winnerVariantId === v.id;
                      return (
                        <div
                          key={v.id}
                          className={`p-3 rounded border ${
                            isWinner ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50'
                          } flex items-center justify-between gap-2`}
                        >
                          <div>
                            <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                              {isWinner && <Trophy className="w-3.5 h-3.5 text-emerald-600" />}
                              {v.name} ({v.weight}%)
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {v.views} views · {v.conversions} conv. ({rate}%)
                            </div>
                          </div>
                          {exp.status !== 'COMPLETED' && (
                            <button
                              onClick={async () => {
                                await cmsService.promoteExperimentWinner(pageId, exp.id, v.id);
                                await load();
                              }}
                              className="px-2.5 py-1 text-[10px] font-bold bg-emerald-600 text-white rounded-md hover:bg-emerald-700"
                            >
                              Promote
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
