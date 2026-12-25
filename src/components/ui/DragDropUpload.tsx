'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, X, CheckCircle2, AlertCircle, Image as ImageIcon, Loader2, Link2, Sparkles, RefreshCw } from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import ImageCropModal from '@/src/components/ui/ImageCropModal';

interface DragDropUploadProps {
  /** Called with the CDN URL or dataUrl after a successful upload */
  onUploadComplete: (url: string) => void;
  /** Current image URL (used to show existing preview) */
  currentUrl?: string;
  /** Folder name on storage, e.g. 'blogs', 'products', 'uploads' */
  folder?: string;
  /** Backend fileType tag, e.g. 'IMAGE', 'BLOG_FEATURED', 'LOGO', 'FAVICON' */
  fileType?: string;
  /** Label shown above the drop zone */
  label?: string;
  /** Helper text shown below the zone */
  hint?: string;
  helperText?: string;
  /** Max file size in MB (default 10) */
  maxSizeMB?: number;
  /** Accepted MIME types string for the file input */
  accept?: string;
  /** Shape of the preview: 'rect' | 'rectangle' | 'square' | 'favicon' */
  previewShape?: 'rect' | 'rectangle' | 'square' | 'favicon';
  /** Allow switching between Drag & Drop and manual URL input */
  showUrlToggle?: boolean;
  /** Open interactive crop & resize modal before uploading (defaults to true for LOGO) */
  enableCrop?: boolean;
  /** Optional className override for the outer container */
  className?: string;
}

const DragDropUpload: React.FC<DragDropUploadProps> = ({
  onUploadComplete,
  currentUrl,
  folder = 'blogs',
  fileType = 'IMAGE',
  label,
  hint,
  helperText,
  maxSizeMB = 10,
  accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif',
  previewShape = 'rect',
  showUrlToggle = true,
  enableCrop,
  className = '',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [urlInputValue, setUrlInputValue] = useState('');
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiPreviewDataUri, setAiPreviewDataUri] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isAcceptingAi, setIsAcceptingAi] = useState(false);

  const supportsImageGeneration = accept.toLowerCase().includes('image');

  const handleGenerateAiImage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = aiPrompt.trim();
    if (!trimmed) {
      setAiError('Please describe the image you want to generate.');
      return;
    }
    setAiError(null);
    setIsGeneratingAi(true);
    try {
      const res = await cmsService.generateAiImage(trimmed);
      if (!res?.imageDataUri) {
        throw new Error('No image was returned.');
      }
      setAiPreviewDataUri(res.imageDataUri);
    } catch (err: any) {
      setAiError(
        err?.response?.data?.message || err?.message || 'Failed to generate image. Please try again.',
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAcceptAiImage = async () => {
    if (!aiPreviewDataUri) return;
    setAiError(null);
    setIsAcceptingAi(true);
    try {
      const res = await fetch(aiPreviewDataUri);
      const blob = await res.blob();
      const mime = blob.type || 'image/png';
      const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : mime.includes('webp') ? 'webp' : 'png';
      const file = new File([blob], `ai-generated-${Date.now()}.${ext}`, { type: mime });
      const result = await cmsService.uploadMedia(file, folder, fileType);
      const effectiveUrl = result.url || result.cdnUrl;
      if (!effectiveUrl || effectiveUrl.startsWith('data:')) {
        throw new Error('Server did not return a hosted file URL.');
      }
      setUploadedUrl(effectiveUrl);
      setLocalPreview(null);
      setUrlInputValue(effectiveUrl);
      setIsUrlMode(false);
      onUploadComplete(effectiveUrl);
      setIsAiModalOpen(false);
      setAiPreviewDataUri(null);
      setAiPrompt('');
    } catch (err: any) {
      setAiError(err?.response?.data?.message || err?.message || 'Failed to upload image to storage.');
    } finally {
      setIsAcceptingAi(false);
    }
  };

  // Sync with currentUrl when changed externally
  useEffect(() => {
    if (currentUrl) {
      setUploadedUrl(currentUrl);
      setUrlInputValue(currentUrl);
    } else {
      setUploadedUrl(null);
      setLocalPreview(null);
      setUrlInputValue('');
    }
  }, [currentUrl]);

  const activeUrl = uploadedUrl || currentUrl || null;
  const previewSrc = localPreview || activeUrl;

  const uploadProcessedFile = useCallback(
    (fileToUpload: File) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        setLocalPreview(dataUrl);
        setIsUploading(true);

        try {
          const result = await cmsService.uploadMedia(fileToUpload, folder, fileType);
          const effectiveUrl = result.url || result.cdnUrl;
          if (!effectiveUrl || effectiveUrl.startsWith('data:')) {
            throw new Error('Server did not return a hosted file URL.');
          }
          setUploadedUrl(effectiveUrl);
          setLocalPreview(null);
          setUrlInputValue(effectiveUrl);
          onUploadComplete(effectiveUrl);
        } catch (err: any) {
          console.error('Server upload failed:', err);
          const serverMsg =
            err?.response?.data?.message ||
            err?.message ||
            'Upload failed. Please try again.';
          setError(serverMsg);
          setLocalPreview(null);
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(fileToUpload);
    },
    [folder, fileType, onUploadComplete],
  );

  const validateAndUpload = useCallback(
    async (file: File) => {
      setError(null);

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setError(`File too large. Maximum size is ${maxSizeMB}MB.`);
        return;
      }

      // Check mime type (or extension fallback)
      const allowed = accept.split(',').map((t) => t.trim().toLowerCase());
      const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
      const isMimeAllowed = allowed.includes(file.type.toLowerCase());
      const isExtAllowed = allowed.some((t) => t.endsWith(fileExt));

      if (!isMimeAllowed && !isExtAllowed) {
        setError(`Unsupported file type (${file.type || fileExt}). Please upload an image.`);
        return;
      }

      const shouldCrop = (enableCrop ?? fileType === 'LOGO') && file.type !== 'image/svg+xml' && fileExt !== '.svg';
      if (shouldCrop) {
        setPendingCropFile(file);
        return;
      }

      uploadProcessedFile(file);
    },
    [accept, enableCrop, fileType, maxSizeMB, uploadProcessedFile],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) validateAndUpload(file);
    },
    [validateAndUpload],
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndUpload(file);
    e.target.value = '';
  };

  const handleClear = async () => {
    const toDeleteUrl = uploadedUrl || activeUrl;
    setLocalPreview(null);
    setUploadedUrl(null);
    setUrlInputValue('');
    setError(null);
    onUploadComplete('');

    if (
      toDeleteUrl &&
      !toDeleteUrl.startsWith('data:') &&
      !toDeleteUrl.includes('unsplash.com') &&
      !toDeleteUrl.includes('images.unsplash')
    ) {
      await cmsService.deleteMediaByUrl(toDeleteUrl).catch(() => {});
    }
  };

  const handleUrlChange = (val: string) => {
    setUrlInputValue(val);
    setUploadedUrl(val);
    setLocalPreview(null);
    onUploadComplete(val.trim());
  };

  const previewClass =
    previewShape === 'favicon'
      ? 'w-16 h-16 rounded-xl'
      : previewShape === 'square'
        ? 'w-24 h-24 rounded-2xl'
        : 'w-full h-36 rounded-2xl';

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Header / Mode Switcher */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {label && (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">
            {label}
          </label>
        )}
        <div className="flex items-center gap-3 ml-auto">
          {supportsImageGeneration && (
            <button
              type="button"
              onClick={() => {
                setAiError(null);
                setIsAiModalOpen(true);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Generate from AI</span>
            </button>
          )}
          {showUrlToggle && (
            <button
              type="button"
              onClick={() => setIsUrlMode(!isUrlMode)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
            >
              {isUrlMode ? (
                <>
                  <Upload className="w-3 h-3" />
                  <span>Upload File / Drag & Drop</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3 h-3" />
                  <span>Paste Image URL</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {isUrlMode ? (
        /* Manual URL Input Mode */
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={urlInputValue}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 focus:outline-none text-slate-900 dark:text-white"
            />
            {urlInputValue && (
              <button
                type="button"
                onClick={handleClear}
                className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {previewSrc && (
            <div className="relative mt-2 h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm bg-slate-100 dark:bg-slate-800">
              <img loading="lazy" decoding="async" src={previewSrc} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      ) : (
        /* Drag & Drop Zone */
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => !isUploading && inputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 p-4 group
            ${
              isDragging
                ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30 scale-[1.01]'
                : error
                  ? 'border-rose-400 bg-rose-50/50 dark:bg-rose-950/20'
                  : previewSrc
                    ? 'border-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/20'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:border-violet-400 hover:bg-violet-50/30 dark:hover:border-violet-500 dark:hover:bg-violet-950/20'
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={onFileChange}
            disabled={isUploading}
          />

          {/* Preview Image */}
          {previewSrc && !isUploading ? (
            <div className="relative flex flex-col items-center gap-2 w-full">
              <div
                className={`relative overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm ${
                  fileType === 'LOGO' ? 'w-36 h-16 rounded-xl bg-white dark:bg-slate-900 p-1.5' : previewClass
                }`}
              >
                <img loading="lazy" decoding="async"
                  src={previewSrc}
                  alt="Uploaded preview"
                  className={`w-full h-full ${fileType === 'LOGO' ? 'object-contain' : 'object-cover'}`}
                />
              </div>
              <div className="flex items-center justify-between w-full px-1">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Image Attached
                  </span>
                  <span className="text-[10px] text-slate-400">· Click or drag to replace</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClear();
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-[10px] font-bold transition-all cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : isUploading ? (
            <div className="flex flex-col items-center gap-2 py-3">
              {localPreview && (
                <div
                  className={`relative overflow-hidden border border-slate-200 dark:border-slate-700 opacity-60 ${previewClass}`}
                >
                  <img loading="lazy" decoding="async" src={localPreview} alt="Uploading..." className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                  Uploading image...
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-2">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all
                ${isDragging ? 'bg-violet-100 dark:bg-violet-900/50' : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-violet-50 dark:group-hover:bg-violet-950/30'}
              `}
              >
                {isDragging ? (
                  <Upload className="w-5 h-5 text-violet-600 animate-bounce" />
                ) : (
                  <ImageIcon className="w-5 h-5 text-slate-400 group-hover:text-violet-500 transition-colors" />
                )}
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isDragging ? 'Drop image to upload' : 'Drag & drop image here, or browse'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  PNG, JPG, WEBP, GIF, SVG · Max {maxSizeMB}MB
                </p>
              </div>
            </div>
          )}

          {/* Drag overlay glow */}
          {isDragging && (
            <div className="absolute inset-0 rounded-2xl bg-violet-500/10 pointer-events-none" />
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {(hint || helperText) && <p className="text-[10px] text-slate-400">{hint || helperText}</p>}

      {pendingCropFile && (
        <ImageCropModal
          file={pendingCropFile}
          onCancel={() => setPendingCropFile(null)}
          onConfirm={(croppedFile) => {
            setPendingCropFile(null);
            uploadProcessedFile(croppedFile);
          }}
        />
      )}

      {isAiModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isGeneratingAi && !isAcceptingAi) {
              setIsAiModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Generate Image from AI
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Describe the image you need, preview it, and accept to upload.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isGeneratingAi && !isAcceptingAi && setIsAiModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {aiError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  Image Description
                </label>
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Minimalist running shoe studio product photo on a clean soft gray background"
                  disabled={isGeneratingAi || isAcceptingAi}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {aiPreviewDataUri && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Generated Preview
                  </label>
                  <div className="relative w-full h-52 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                    <img loading="lazy" decoding="async"
                      src={aiPreviewDataUri}
                      alt="AI generated preview"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                disabled={isGeneratingAi || isAcceptingAi}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleGenerateAiImage()}
                disabled={isGeneratingAi || isAcceptingAi}
                className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAi ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : aiPreviewDataUri ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Regenerate</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate</span>
                  </>
                )}
              </button>

              {aiPreviewDataUri && (
                <button
                  type="button"
                  onClick={handleAcceptAiImage}
                  disabled={isGeneratingAi || isAcceptingAi}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
                >
                  {isAcceptingAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accept & Upload</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DragDropUpload;
