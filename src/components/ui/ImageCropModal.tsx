'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crop, Maximize2, RotateCcw, X, ZoomIn, ZoomOut, Check, Loader2 } from 'lucide-react';

export type LogoCropPresetKey = 'square' | 'compact' | 'header';

interface CropPreset {
  key: LogoCropPresetKey;
  label: string;
  ratioLabel: string;
  width: number;
  height: number;
  boxW: number;
  boxH: number;
}

const LOGO_PRESETS: Record<LogoCropPresetKey, CropPreset> = {
  square: {
    key: 'square',
    label: 'Square Badge',
    ratioLabel: '1:1 · 256×256',
    width: 256,
    height: 256,
    boxW: 200,
    boxH: 200,
  },
  compact: {
    key: 'compact',
    label: 'Compact Logo',
    ratioLabel: '2:1 · 320×160',
    width: 320,
    height: 160,
    boxW: 300,
    boxH: 150,
  },
  header: {
    key: 'header',
    label: 'Storefront Header',
    ratioLabel: '3:1 · 360×120',
    width: 360,
    height: 120,
    boxW: 345,
    boxH: 115,
  },
};

interface ImageCropModalProps {
  file: File;
  title?: string;
  defaultPreset?: LogoCropPresetKey;
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  file,
  title = 'Crop & Resize Logo for Storefront',
  defaultPreset,
  onCancel,
  onConfirm,
}) => {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [presetKey, setPresetKey] = useState<LogoCropPresetKey>(defaultPreset || 'compact');
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const preset = LOGO_PRESETS[presetKey];

  // Fit scale maps the full image into the active crop box at zoom = 1
  const fitScale = useMemo(() => {
    if (!naturalSize) return 1;
    return Math.min(preset.boxW / naturalSize.w, preset.boxH / naturalSize.h);
  }, [naturalSize, preset.boxW, preset.boxH]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    imgRef.current = img;
    const w = img.naturalWidth || 1;
    const h = img.naturalHeight || 1;
    setNaturalSize({ w, h });

    if (!defaultPreset) {
      const ratio = w / h;
      if (ratio >= 2.2) {
        setPresetKey('header');
      } else if (ratio >= 1.35) {
        setPresetKey('compact');
      } else {
        setPresetKey('square');
      }
    }
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handlePresetChange = (key: LogoCropPresetKey) => {
    setPresetKey(key);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const handleFillFrame = () => {
    if (!naturalSize) return;
    const coverScale = Math.max(preset.boxW / naturalSize.w, preset.boxH / naturalSize.h);
    const nextZoom = Math.min(3, Math.max(0.5, Number((coverScale / fitScale).toFixed(2))));
    setZoom(nextZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setOffset({
      x: dragState.current.originX + dx,
      y: dragState.current.originY + dy,
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragState.current.active) {
      dragState.current.active = false;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((prev) => Math.min(3, Math.max(0.4, Number((prev + delta).toFixed(2)))));
  }, []);

  const dispW = naturalSize ? naturalSize.w * fitScale * zoom : 0;
  const dispH = naturalSize ? naturalSize.h * fitScale * zoom : 0;

  const handleConfirm = async () => {
    if (!imgRef.current || !naturalSize) return;
    setIsExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = preset.width;
      canvas.height = preset.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      ctx.clearRect(0, 0, preset.width, preset.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const ratio = preset.width / preset.boxW;
      const relX = (preset.boxW - dispW) / 2 + offset.x;
      const relY = (preset.boxH - dispH) / 2 + offset.y;

      ctx.drawImage(
        imgRef.current,
        relX * ratio,
        relY * ratio,
        dispW * ratio,
        dispH * ratio,
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png', 0.95),
      );
      if (!blob) throw new Error('Failed to generate cropped image');

      const baseName = file.name.replace(/\.[^.]+$/, '') || 'store-logo';
      const croppedFile = new File([blob], `${baseName}-cropped.png`, {
        type: 'image/png',
        lastModified: Date.now(),
      });
      onConfirm(croppedFile);
    } catch (err) {
      console.error('Logo crop error:', err);
      onConfirm(file);
    } finally {
      setIsExporting(false);
    }
  };

  // Live preview data URL for navbar scale preview
  const navbarPreviewStyle: React.CSSProperties | undefined = naturalSize
    ? {
        width: `${(dispW / preset.boxW) * 100}%`,
        height: `${(dispH / preset.boxH) * 100}%`,
        left: `${(((preset.boxW - dispW) / 2 + offset.x) / preset.boxW) * 100}%`,
        top: `${(((preset.boxH - dispH) / 2 + offset.y) / preset.boxH) * 100}%`,
      }
    : undefined;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Crop className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">{title}</h3>
              <p className="text-[11px] text-slate-500">
                Drag to reposition and zoom to trim excess padding before saving.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close cropper"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Aspect Ratio Presets */}
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(LOGO_PRESETS) as LogoCropPresetKey[]).map((key) => {
              const item = LOGO_PRESETS[key];
              const active = presetKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handlePresetChange(key)}
                  className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">{item.label}</div>
                  <div className="text-[10px] opacity-75 font-mono">{item.ratioLabel}</div>
                </button>
              );
            })}
          </div>

          {/* Interactive Crop Stage */}
          <div
            className="relative mx-auto flex items-center justify-center rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 select-none touch-none cursor-grab active:cursor-grabbing"
            style={{
              height: 250,
              backgroundImage:
                'linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
              backgroundColor: '#ffffff',
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onWheel={onWheel}
          >
            {/* Crop Frame */}
            <div
              className="relative border-2 border-indigo-500 rounded-xl shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] overflow-visible pointer-events-none"
              style={{
                width: preset.boxW,
                height: preset.boxH,
              }}
            >
              {imageUrl && (
                <img
                  ref={imgRef}
                  src={imageUrl}
                  alt="Crop preview"
                  draggable={false}
                  onLoad={handleImageLoad}
                  style={
                    naturalSize
                      ? {
                          position: 'absolute',
                          width: dispW,
                          height: dispH,
                          maxWidth: 'none',
                          left: (preset.boxW - dispW) / 2 + offset.x,
                          top: (preset.boxH - dispH) / 2 + offset.y,
                        }
                      : { opacity: 0, pointerEvents: 'none' }
                  }
                />
              )}
            </div>

            <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-mono pointer-events-none">
              Output: {preset.width}×{preset.height}px
            </div>
          </div>

          {/* Zoom & Quick Fit Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0.4}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-indigo-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-slate-500 w-10 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <button
              type="button"
              onClick={handleFillFrame}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Fill frame</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Live Storefront Navbar Preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Storefront Header Scale Preview
            </span>
            <div className="h-12 px-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="relative overflow-hidden shrink-0"
                  style={{
                    height: 32,
                    width: Math.round((32 * preset.width) / preset.height),
                  }}
                >
                  {imageUrl && navbarPreviewStyle && (
                    <img
                      src={imageUrl}
                      alt="Navbar logo preview"
                      style={{
                        position: 'absolute',
                        maxWidth: 'none',
                        ...navbarPreviewStyle,
                      }}
                    />
                  )}
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-4 text-[11px] font-medium text-slate-400">
                <span>Products</span>
                <span>Categories</span>
                <span>Cart (0)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/80">
          <button
            type="button"
            onClick={onCancel}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleConfirm()}
            disabled={isExporting || !naturalSize}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Cropping...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Crop &amp; Upload Logo</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;
