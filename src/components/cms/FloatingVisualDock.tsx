'use client';

import React, { useEffect, useState } from 'react';
import {
  Scan,
  Type,
  Pencil,
  Palette,
  X,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Plus,
  Check,
  RefreshCw,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { SectionBlock, SectionDefinition } from '@/src/services/websiteService';

export type VisualToolMode = 'none' | 'select' | 'text' | 'style' | 'color';

export interface SelectedElementPayload {
  tagName: string;
  text: string;
  sectionId: string | null;
  color: string;
  bgColor: string;
  fontSize: string;
  textAlign: string;
}

interface Props {
  visualTool: VisualToolMode;
  onChangeTool: (tool: VisualToolMode) => void;
  selectedElement: SelectedElementPayload | null;
  selectedSection: SectionBlock | undefined;
  selectedSectionDef: SectionDefinition | undefined;
  sections: SectionBlock[];
  onSelectSectionId: (id: string) => void;
  onUpdateElement: (
    patch: { text?: string; color?: string; bgColor?: string; fontSize?: string; textAlign?: string },
    commitSummary?: string
  ) => void;
  onUpdateSectionProp: (sectionId: string, key: string, val: any) => void;
  onMoveSection: (index: number, dir: 'up' | 'down') => void;
  onToggleVisibility: (sectionId: string) => void;
  onAddSection: () => void;
  onSaveSections: () => void;
  hasUnsavedChanges: boolean;
  isSavingSections: boolean;
}

const COLOR_SWATCHES = ['#0f172a', '#ffffff', '#2563eb', '#4f46e5', '#059669', '#d97706', '#e11d48', '#64748b'];

export function FloatingVisualDock({
  visualTool,
  onChangeTool,
  selectedElement,
  selectedSection,
  selectedSectionDef,
  sections,
  onSelectSectionId,
  onUpdateElement,
  onUpdateSectionProp,
  onMoveSection,
  onToggleVisibility,
  onAddSection,
  onSaveSections,
  hasUnsavedChanges,
  isSavingSections,
}: Props) {
  const [draftText, setDraftText] = useState('');
  const [originalText, setOriginalText] = useState('');
  const [textColor, setTextColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');

  useEffect(() => {
    if (selectedElement) {
      setDraftText(selectedElement.text || '');
      setOriginalText(selectedElement.text || '');
    } else {
      setDraftText('');
      setOriginalText('');
    }
  }, [selectedElement?.tagName, selectedElement?.text, selectedElement?.sectionId]);

  const selectedSectionIndex = selectedSection
    ? sections.findIndex((s) => s.id === selectedSection.id)
    : -1;

  const toggleTool = (tool: VisualToolMode) => {
    onChangeTool(visualTool === tool ? 'none' : tool);
  };

  const handleApplyTextEdit = () => {
    if (!selectedElement) return;
    const summary =
      originalText && originalText !== draftText
        ? `Changed "${originalText.slice(0, 32)}" to "${draftText.slice(0, 32)}"`
        : `Updated <${selectedElement.tagName}> text to "${draftText.slice(0, 32)}"`;
    onUpdateElement({ text: draftText }, summary);
    setOriginalText(draftText);
  };

  return (
    <>
      {/* FLOATING INSPECTOR POPOVER ABOVE DOCK */}
      {visualTool !== 'none' && (
        <div className="absolute bottom-18 left-1/2 -translate-x-1/2 z-40 w-[390px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-xs">
          {/* Popover Header */}
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {selectedElement ? (
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[10px] font-bold uppercase shrink-0">
                  &lt;{selectedElement.tagName}&gt;
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700 text-[10px] font-bold uppercase shrink-0">
                  Visual Inspector
                </span>
              )}
              <select
                value={selectedSection?.id || ''}
                onChange={(e) => onSelectSectionId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 truncate focus:outline-none cursor-pointer max-w-[165px]"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              {selectedSection && (
                <>
                  <button
                    type="button"
                    onClick={() => onMoveSection(selectedSectionIndex, 'up')}
                    disabled={selectedSectionIndex <= 0}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Move section up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSection(selectedSectionIndex, 'down')}
                    disabled={selectedSectionIndex < 0 || selectedSectionIndex >= sections.length - 1}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Move section down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVisibility(selectedSection.id)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title={selectedSection.isVisible ? 'Hide section' : 'Show section'}
                  >
                    {selectedSection.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onAddSection}
                className="p-1 rounded hover:bg-slate-200 text-slate-600 cursor-pointer"
                title="Add new section"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeTool('none')}
                className="p-1 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-800 cursor-pointer"
                title="Close inspector"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Popover Body */}
          <div className="p-3.5 space-y-3 max-h-64 overflow-y-auto">
            {!selectedElement && (visualTool === 'select' || visualTool === 'text') && (
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-800 text-[11px] leading-relaxed">
                Click any <strong>section</strong>, <strong>div</strong>, <strong>p</strong>, <strong>heading</strong>, or <strong>button</strong> on the preview to inspect and edit it live.
              </div>
            )}

            {/* Text Editing */}
            {selectedElement && (visualTool === 'select' || visualTool === 'text') && (
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-700">
                  Element Text (&lt;{selectedElement.tagName}&gt;)
                </label>
                <textarea
                  rows={2}
                  value={draftText}
                  onChange={(e) => {
                    setDraftText(e.target.value);
                    onUpdateElement({ text: e.target.value });
                  }}
                  placeholder="Edit element text..."
                  className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleApplyTextEdit}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] flex items-center gap-1 cursor-pointer shadow-xs"
                  >
                    <Check className="w-3 h-3" />
                    <span>Save Visual Edit</span>
                  </button>
                </div>
              </div>
            )}

            {/* Color Editing */}
            {visualTool === 'color' && (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-700">Text Color</span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => {
                        setTextColor(e.target.value);
                        onUpdateElement({ color: e.target.value }, `Updated <${selectedElement?.tagName || 'section'}> text color to ${e.target.value}`);
                      }}
                      className="w-6 h-5 rounded cursor-pointer border border-slate-200"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={`fg-${hex}`}
                        type="button"
                        onClick={() => {
                          setTextColor(hex);
                          onUpdateElement({ color: hex }, `Set text color to ${hex}`);
                        }}
                        className="w-6 h-6 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-700">Background Color</span>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => {
                        setBgColor(e.target.value);
                        onUpdateElement({ bgColor: e.target.value }, `Updated background color to ${e.target.value}`);
                      }}
                      className="w-6 h-5 rounded cursor-pointer border border-slate-200"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={`bg-${hex}`}
                        type="button"
                        onClick={() => {
                          setBgColor(hex);
                          onUpdateElement({ bgColor: hex }, `Set background color to ${hex}`);
                        }}
                        className="w-6 h-6 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Style & Section Properties */}
            {visualTool === 'style' && (
              <div className="space-y-3">
                {selectedElement && (
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-1">
                      <span className="text-[11px] font-semibold text-slate-600 mr-1">Size:</span>
                      <select
                        onChange={(e) =>
                          onUpdateElement(
                            { fontSize: e.target.value },
                            `Changed <${selectedElement.tagName}> font size to ${e.target.value}`
                          )
                        }
                        defaultValue=""
                        className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] text-slate-800 cursor-pointer"
                      >
                        <option value="" disabled>
                          Default
                        </option>
                        {['12px', '14px', '16px', '20px', '28px', '36px', '48px'].map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                      {(['left', 'center', 'right'] as const).map((align) => (
                        <button
                          key={align}
                          type="button"
                          onClick={() =>
                            onUpdateElement({ textAlign: align }, `Aligned <${selectedElement.tagName}> ${align}`)
                          }
                          className="p-1 rounded hover:bg-white text-slate-700 cursor-pointer"
                          title={`Align ${align}`}
                        >
                          {align === 'left' ? (
                            <AlignLeft className="w-3.5 h-3.5" />
                          ) : align === 'center' ? (
                            <AlignCenter className="w-3.5 h-3.5" />
                          ) : (
                            <AlignRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSection && selectedSectionDef?.schema && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      {selectedSection.name} Properties
                    </span>
                    {Object.entries(selectedSectionDef.schema)
                      .slice(0, 6)
                      .map(([propKey, schemaDef]) => {
                        const val = selectedSection.props?.[propKey] ?? schemaDef.default ?? '';
                        if (schemaDef.type === 'boolean') {
                          return (
                            <div key={propKey} className="flex items-center justify-between">
                              <span className="text-[11px] font-medium text-slate-700">{schemaDef.label}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateSectionProp(selectedSection.id, propKey, !val)}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                  val ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {val ? 'On' : 'Off'}
                              </button>
                            </div>
                          );
                        }
                        return (
                          <div key={propKey}>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                              {schemaDef.label}
                            </label>
                            <input
                              type={schemaDef.type === 'number' ? 'number' : 'text'}
                              value={val}
                              onChange={(e) =>
                                onUpdateSectionProp(
                                  selectedSection.id,
                                  propKey,
                                  schemaDef.type === 'number' ? Number(e.target.value) : e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FLOATING BOTTOM VISUAL DOCK */}
      <div
        data-testid="floating-visual-dock"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-900/85 backdrop-blur-md text-white rounded-2xl px-2 py-1.5 shadow-2xl border border-white/10 flex items-center gap-1"
      >
        <button
          type="button"
          onClick={() => toggleTool('select')}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            visualTool === 'select' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          title="Select section, div, p, or text"
        >
          <Scan className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => toggleTool('text')}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            visualTool === 'text' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          title="Edit text"
        >
          <Type className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => toggleTool('style')}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            visualTool === 'style' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          title="Edit styles & section properties"
        >
          <Pencil className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => toggleTool('color')}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            visualTool === 'color' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          title="Colors"
        >
          <Palette className="w-4 h-4" />
        </button>

        {hasUnsavedChanges && (
          <>
            <div className="w-px h-5 bg-white/15 mx-1" />
            <button
              type="button"
              onClick={onSaveSections}
              disabled={isSavingSections}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {isSavingSections ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
              <span>Save</span>
            </button>
          </>
        )}
      </div>
    </>
  );
}
