'use client';
import { getStorefrontUrl, formatStorefrontDisplay } from '@/src/utils/storefront';

import React, { useState, useEffect } from 'react';
import { Button } from '@heroui/react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  X,
  Save,
  Package,
  Image as ImageIcon,
  Tag,
  Sparkles,
  Wand2,
  Check,
  Search,
  Globe,
  Share2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Smartphone,
  Monitor,
  Box,
  QrCode,
  Lock,
  Loader2,
} from 'lucide-react';
import { CMSProduct, ProductFormData } from '@/src/types';
import { Input } from '@/src/components/ui/Input';
import DragDropUpload from '@/src/components/ui/DragDropUpload';
import { ThreeDViewer } from '@/src/components/ui/ThreeDViewer';
import { cmsService } from '@/src/services/cmsService';
import { useCMSContext } from '@/src/context/CMSContext';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: ProductFormData) => Promise<void>;
  initialProduct?: CMSProduct | null;
  categories: string[];
}

const productValidationSchema = Yup.object({
  name: Yup.string()
    .min(3, 'Product name must be at least 3 characters')
    .required('Product name is required'),
  sku: Yup.string().required('SKU code is required'),
  category: Yup.string().required('Category is required'),
  price: Yup.number()
    .typeError('Price must be a number')
    .positive('Price must be positive')
    .required('Price is required'),
  originalPrice: Yup.number()
    .typeError('Price must be a number')
    .positive('Price must be positive')
    .nullable(),
  stockQuantity: Yup.number()
    .typeError('Quantity must be a number')
    .integer('Quantity must be an integer')
    .min(0, 'Cannot be negative')
    .required('Stock quantity is required'),
  status: Yup.string().oneOf(['active', 'draft', 'archived']).required('Status is required'),
  image: Yup.string().url('Must be a valid image URL').required('Product image is required'),
  description: Yup.string()
    .min(10, 'Description must be at least 10 characters')
    .required('Description is required'),
});

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialProduct,
  categories,
}) => {
  const { activeStore, merchantData, currencySymbol = '₹' } = useCMSContext();
  const isEditing = !!initialProduct;

  const storeName = merchantData?.store?.storeName || 'miordr';
  const storeDomain = formatStorefrontDisplay(
    getStorefrontUrl(activeStore || merchantData?.store),
  );

  const userRole = (merchantData?.merchant?.role || 'OWNER').toUpperCase();
  const userPermissions = merchantData?.merchant?.permissions || null;
  const isOwnerOrAdmin = userRole === 'OWNER' || userRole === 'ADMIN' || userRole === 'MERCHANT';
  const has3DPrivilege = isOwnerOrAdmin || userPermissions?.canManage3DModels !== false;

  // SEO Governance Accordion & Preview State
  const [isSeoExpanded, setIsSeoExpanded] = useState(false);
  const [is3dExpanded, setIs3dExpanded] = useState(true);
  const [seoPreviewDevice, setSeoPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isGeneratingSeoAi, setIsGeneratingSeoAi] = useState(false);

  // AI Product Generator State
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(true);
  const [aiKeywords, setAiKeywords] = useState('');
  const [aiTone, setAiTone] = useState('premium');
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [generatedFeatures, setGeneratedFeatures] = useState<string[]>([]);
  const [aiSuccessToast, setAiSuccessToast] = useState<string | null>(null);

  const initialUrlSlug =
    initialProduct?.urlSlug ||
    (initialProduct?.name
      ? initialProduct.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
      : '');

  const formik = useFormik<ProductFormData>({
    enableReinitialize: true,
    initialValues: {
      name: initialProduct?.name || '',
      sku: initialProduct?.sku || `SKU-`,
      category: initialProduct?.category || categories[0] || 'Electronics',
      categories:
        initialProduct?.categories ||
        (initialProduct?.category ? [initialProduct.category] : [categories[0] || 'Electronics']),
      price: initialProduct?.price ?? '',
      originalPrice: initialProduct?.originalPrice ?? '',
      stockQuantity: initialProduct?.stockQuantity ?? 10,
      isTaxInclusive: initialProduct?.isTaxInclusive || false,
      status: initialProduct?.status || 'active',
      image:
        initialProduct?.image ||
        'https://d3np7brhs8m17p.cloudfront.net/assets/unsplash/photo-1505740420928-5e560c06d30e.jpg',
      description: initialProduct?.description || '',
      tags: initialProduct?.tags ? initialProduct.tags.join(', ') : '',
      // SEO Governance Fields
      seoTitle: initialProduct?.seoTitle || initialProduct?.metaTitle || initialProduct?.name || '',
      seoDescription:
        initialProduct?.seoDescription ||
        initialProduct?.metaDescription ||
        (initialProduct?.description ? initialProduct.description.slice(0, 160) : ''),
      metaTitle:
        initialProduct?.metaTitle || initialProduct?.seoTitle || initialProduct?.name || '',
      metaDescription:
        initialProduct?.metaDescription ||
        initialProduct?.seoDescription ||
        (initialProduct?.description ? initialProduct.description.slice(0, 160) : ''),
      urlSlug: initialUrlSlug,
      ogImage: initialProduct?.ogImage || initialProduct?.image || '',
      canonicalUrl:
        initialProduct?.canonicalUrl ||
        (initialUrlSlug ? `https://${storeDomain}/products/${initialUrlSlug}` : ''),
      model3dUrl: initialProduct?.model3dUrl || '',
      model3dFormat: initialProduct?.model3dFormat || 'glb',
      model3dPoster: initialProduct?.model3dPoster || '',
      model3dConfigJson: initialProduct?.model3dConfigJson || '',
    },
    validationSchema: productValidationSchema,
    onSubmit: async (values, helpers) => {
      try {
        const resolvedSlug =
          values.urlSlug ||
          values.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-');
        const resolvedSeoTitle = values.seoTitle || values.metaTitle || values.name;
        const resolvedSeoDesc =
          values.seoDescription ||
          values.metaDescription ||
          (values.description ? values.description.slice(0, 160) : '');
        const resolvedOgImage = values.ogImage || values.image || '';
        const resolvedCanonical =
          values.canonicalUrl || `https://${storeDomain}/products/${resolvedSlug}`;

        await onSubmit({
          ...values,
          urlSlug: resolvedSlug,
          seoTitle: resolvedSeoTitle,
          metaTitle: resolvedSeoTitle,
          seoDescription: resolvedSeoDesc,
          metaDescription: resolvedSeoDesc,
          ogImage: resolvedOgImage,
          canonicalUrl: resolvedCanonical,
        });
        helpers.resetForm();
        onClose();
      } catch (err) {
        console.error('Form submission error:', err);
      }
    },
  });

  // Master AI Product Generator Function
  const handleGenerateEverything = async (mode: 'all' | 'description' | 'seo' = 'all') => {
    if (mode === 'all') setIsGeneratingAll(true);
    if (mode === 'description') setIsGeneratingDesc(true);
    if (mode === 'seo') setIsGeneratingSeoAi(true);

    try {
      const generated = await cmsService.generateProductContent({
        productName: formik.values.name,
        category: formik.values.category,
        keywords: aiKeywords || formik.values.tags,
        brandName: storeName,
        tone: aiTone,
        generateMode: mode,
      });

      if (mode === 'all' || !formik.values.name) {
        formik.setFieldValue('name', generated.name);
      }

      if (mode === 'all' || mode === 'description') {
        formik.setFieldValue('description', generated.description);
        setGeneratedFeatures(generated.features || []);
      }

      if (mode === 'all' || mode === 'seo') {
        formik.setFieldValue('seoTitle', generated.seoTitle);
        formik.setFieldValue('metaTitle', generated.seoTitle);
        formik.setFieldValue('seoDescription', generated.metaDescription);
        formik.setFieldValue('metaDescription', generated.metaDescription);
        formik.setFieldValue('urlSlug', generated.urlSlug);
        formik.setFieldValue('canonicalUrl', `https://${storeDomain}/products/${generated.urlSlug}`);
      }

      if (mode === 'all') {
        if (generated.tags && generated.tags.length > 0) {
          formik.setFieldValue('tags', generated.tags.join(', '));
        }
        if (!formik.values.price && generated.suggestedPrice) {
          formik.setFieldValue('price', generated.suggestedPrice);
        }
      }

      setAiSuccessToast(
        mode === 'all'
          ? '✨ Generated entire product suite: Name, Description, Features, SEO, Tags & Slug!'
          : mode === 'description'
          ? '✨ Generated rich product description & key features!'
          : '✨ Generated SEO metadata & search ranking attributes!'
      );
      setTimeout(() => setAiSuccessToast(null), 4000);
    } catch (err) {
      console.error('Failed to generate product content:', err);
    } finally {
      setIsGeneratingAll(false);
      setIsGeneratingDesc(false);
      setIsGeneratingSeoAi(false);
    }
  };

  // AI Generate Product SEO Title & Description
  const handleAutoGenerateSeo = () => {
    handleGenerateEverything('seo');
  };

  const effectiveSeoTitle =
    formik.values.seoTitle || formik.values.name || 'Product Title | miordr';
  const effectiveSeoDesc =
    formik.values.seoDescription ||
    (formik.values.description
      ? formik.values.description.slice(0, 160)
      : 'High quality product available with fast shipping.');
  const effectiveSlug =
    formik.values.urlSlug ||
    (formik.values.name
      ? formik.values.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
      : 'product-item');
  const effectiveOgImage =
    formik.values.ogImage ||
    formik.values.image ||
    'https://d3np7brhs8m17p.cloudfront.net/assets/unsplash/photo-1505740420928-5e560c06d30e.jpg';

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-modal="true"
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden w-full h-full min-h-screen h-[100dvh]"
    >
      <div className="bg-[#ffffff] dark:bg-card border border-slate-200/90 dark:border-border rounded-3xl w-[90vw] max-w-[90vw] h-[90vh] max-h-[90vh] shadow-2xl relative flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Fixed Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-border px-6 py-4 sm:px-8 sm:py-4.5 bg-white/95 dark:bg-card/95 backdrop-blur-md shrink-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold shadow-xs">
              <Package className="w-5 h-5 text-[#00E5FF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-sans font-bold text-lg text-slate-900 dark:text-white leading-tight">
                  {isEditing ? 'Edit Item Specification' : 'Create New Catalog Item'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-accent text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-border">
                  {isEditing ? 'ID: ' + initialProduct?.id?.slice(0, 8) : 'Catalog Studio'}
                </span>
              </div>
              <p className="text-xs font-sans text-slate-500 dark:text-slate-400">
                Manage product details, pricing, AI copywriting, 3D viewport, and SEO attributes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-accent transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={formik.handleSubmit} className="flex-1 flex flex-col overflow-hidden font-sans">
          {/* Scrollable Form Body */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
            {/* AI Success Toast Notification */}
            {aiSuccessToast && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in duration-200">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{aiSuccessToast}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAiSuccessToast(null)}
                  className="text-indigo-400 hover:text-indigo-700 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          {/* ─── AI PRODUCT GENERATOR STUDIO ────────────────── */}
          <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-purple-50/40 to-white p-4 sm:p-5 shadow-xs transition-all">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      AI Product Generator
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200/60">
                      Auto-Copilot
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Provide a name, category, or keywords — AI will automatically generate the description, features, SEO title, meta description, and tags.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
                className="text-xs text-indigo-600 font-bold hover:underline cursor-pointer shrink-0"
              >
                {isAiPanelOpen ? 'Hide' : '✨ AI Studio'}
              </button>
            </div>

            {isAiPanelOpen && (
              <div className="space-y-3 pt-3 border-t border-indigo-100/80">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Product Name Input */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Premium Leather Wallet"
                      value={formik.values.name}
                      onChange={(e) => formik.setFieldValue('name', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Category Selector */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={formik.values.category}
                      onChange={(e) => {
                        formik.setFieldValue('category', e.target.value);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Keywords */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Keywords / Specs
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. leather, premium, handmade"
                      value={aiKeywords}
                      onChange={(e) => setAiKeywords(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  {/* Tone Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-600">Tone:</span>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 text-[10px]">
                      {['premium', 'luxury', 'minimal', 'energetic', 'technical'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setAiTone(t)}
                          className={`px-2 py-0.5 rounded capitalize font-bold transition cursor-pointer ${
                            aiTone === t
                              ? 'bg-indigo-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Master Action Button */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isGeneratingAll}
                      onClick={() => handleGenerateEverything('all')}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 hover:from-indigo-700 hover:to-violet-800 text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingAll ? (
                        <>
                          <Wand2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating Everything with AI...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>✨ Generate Everything</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Generated Features Checklist Preview */}
                {generatedFeatures.length > 0 && (
                  <div className="p-3 rounded-xl bg-white border border-indigo-100 space-y-1.5 mt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-indigo-900 uppercase tracking-wider">
                        ✨ Generated Highlights & Selling Points
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Synced to Form
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                      {generatedFeatures.map((feat, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 text-[11px] font-medium bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                        >
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          {/* Row 1: Title & SKU */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <Input
                name="name"
                label="Product Title *"
                placeholder="e.g. AeroPulse Wireless Headphones"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                isInvalid={formik.touched.name && Boolean(formik.errors.name)}
                errorMessage={formik.touched.name && formik.errors.name}
              />
            </div>
            <Input
              name="sku"
              label="SKU Code *"
              placeholder="e.g. AUDIO-01"
              value={formik.values.sku}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.sku && Boolean(formik.errors.sku)}
              errorMessage={formik.touched.sku && formik.errors.sku}
            />
          </div>

          {/* Row 2: Category & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5 w-full">
              <div className="flex items-center justify-between">
                <label className="text-xs font-sans font-medium text-[#191a1b]">
                  Primary Category *
                </label>
                <span className="text-[10px] text-indigo-600 font-bold">
                  {(formik.values.categories || []).length} assigned
                </span>
              </div>
              <select
                name="category"
                value={formik.values.category}
                onChange={(e) => {
                  const newCat = e.target.value;
                  formik.setFieldValue('category', newCat);
                  const currCats = formik.values.categories || [];
                  if (!currCats.includes(newCat)) {
                    formik.setFieldValue('categories', [newCat, ...currCats]);
                  }
                }}
                onBlur={formik.handleBlur}
                className="bg-[#ffffff] border border-[#cbd5e0] text-xs rounded-lg p-2.5 text-[#191a1b] focus:outline-none focus:border-[#cbc2ea] font-medium cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Multi-category Quick Toggle Chips */}
              {categories.length > 1 && (
                <div className="flex flex-wrap gap-1 mt-1 max-h-20 overflow-y-auto p-1.5 bg-slate-50 rounded-lg border border-slate-200">
                  {categories.map((cat) => {
                    const isSelected = (formik.values.categories || []).includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          const curr = formik.values.categories || [];
                          const next = isSelected ? curr.filter((c) => c !== cat) : [...curr, cat];
                          formik.setFieldValue('categories', next.length > 0 ? next : [cat]);
                          if (!isSelected && !formik.values.category) {
                            formik.setFieldValue('category', cat);
                          }
                        }}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition flex items-center gap-1 cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{cat}</span>
                        {isSelected && <Check className="w-2.5 h-2.5" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-xs font-sans font-medium text-[#191a1b]">CMS Status *</label>
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="bg-[#ffffff] border border-[#cbd5e0] text-xs rounded-lg p-2.5 text-[#191a1b] focus:outline-none focus:border-[#cbc2ea] font-medium cursor-pointer"
              >
                <option value="active">Active (Visible in Store)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Row 3: Price, Original Price, Stock Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              name="price"
              type="number"
              step="0.01"
              label={`Price (${currencySymbol}) *`}
              placeholder="199.99"
              value={formik.values.price}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.price && Boolean(formik.errors.price)}
              errorMessage={formik.touched.price && formik.errors.price}
            />

            <Input
              name="originalPrice"
              type="number"
              step="0.01"
              label={`Original Price (${currencySymbol})`}
              placeholder="249.99"
              value={formik.values.originalPrice}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.originalPrice && Boolean(formik.errors.originalPrice)}
              errorMessage={formik.touched.originalPrice && formik.errors.originalPrice}
            />

            <Input
              name="stockQuantity"
              type="number"
              label="Stock Quantity *"
              placeholder="45"
              value={formik.values.stockQuantity}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.stockQuantity && Boolean(formik.errors.stockQuantity)}
              errorMessage={formik.touched.stockQuantity && formik.errors.stockQuantity}
            />
          </div>

          {/* Tax Inclusive Setting */}
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <input
              type="checkbox"
              id="isTaxInclusive"
              name="isTaxInclusive"
              checked={Boolean(formik.values.isTaxInclusive)}
              onChange={formik.handleChange}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 cursor-pointer"
            />
            <label
              htmlFor="isTaxInclusive"
              className="text-xs font-bold text-slate-800 cursor-pointer"
            >
              Product price is inclusive of tax (Tax is included in the listed price)
            </label>
          </div>

          {/* Row 4: Product Image Upload & Tags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Product Image — Drag & Drop */}
            <div className="space-y-1.5">
              <DragDropUpload
                folder="products"
                fileType="PRODUCT_IMAGE"
                label="Product Image *"
                currentUrl={formik.values.image || undefined}
                onUploadComplete={(url) => {
                  formik.setFieldValue('image', url);
                  formik.setFieldTouched('image', true);
                }}
                hint="Recommended: 1000×1000px JPG or PNG."
                previewShape="square"
                maxSizeMB={5}
              />
              {/* URL fallback */}
              <input
                type="url"
                name="image"
                placeholder="Or paste image URL…"
                value={formik.values.image}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {formik.touched.image && formik.errors.image && (
                <p className="text-[10px] text-rose-500 font-semibold">{formik.errors.image}</p>
              )}
            </div>

            <Input
              name="tags"
              label="Tags (Comma-separated)"
              placeholder="Audio, Wireless, Premium"
              startContent={<Tag className="w-4 h-4 text-[#5e5a5a]" />}
              value={formik.values.tags}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
          </div>

          {/* Row 5: Description Textarea */}
          <div className="flex flex-col gap-1.5 w-full">
            <div className="flex items-center justify-between">
              <label className="text-xs font-sans font-medium text-[#191a1b]">
                Product Description *
              </label>
              <button
                type="button"
                onClick={() => handleGenerateEverything('description')}
                disabled={isGeneratingDesc}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition border border-indigo-200/60 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingDesc ? (
                  <>
                    <Wand2 className="w-3 h-3 animate-spin text-indigo-600" />
                    <span>Generating…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-indigo-600" />
                    <span>✨ Generate with AI</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              name="description"
              rows={4}
              placeholder="Provide detailed features, specifications, and selling points..."
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full bg-[#ffffff] border rounded-lg p-2.5 text-xs font-sans outline-none text-[#191a1b] placeholder:text-[#beb9b3] transition-all ${
                formik.touched.description && formik.errors.description
                  ? 'border-[#ef4444] focus:border-[#ef4444]'
                  : 'border-[#cbd5e0] focus:border-[#cbc2ea]'
              }`}
            />
            {formik.touched.description && formik.errors.description && (
              <span className="text-[10px] text-[#ef4444] font-medium">
                {formik.errors.description}
              </span>
            )}
          </div>

          {/* ─── SEO GOVERNANCE & SEARCH RANKING SECTION ────────────────── */}
          <div className="border border-indigo-100 rounded-2xl bg-slate-50/70 overflow-hidden transition-all shadow-xs">
            {/* Accordion Toggle Header */}
            <div
              onClick={() => setIsSeoExpanded(!isSeoExpanded)}
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-100/70 transition select-none bg-gradient-to-r from-indigo-50/50 via-white to-white"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900">
                      SEO Governance & Social Meta
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      Auto-Synced with SEO Studio
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Customize search engine ranking title, snippet description, URL slug, and
                    OpenGraph social share card
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAutoGenerateSeo();
                  }}
                  disabled={isGeneratingSeoAi}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition flex items-center gap-1 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingSeoAi ? (
                    <Loader2 className="w-3 h-3 animate-spin text-white" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{isGeneratingSeoAi ? 'Generating…' : '✨ Auto-Generate SEO'}</span>
                </button>
                <div className="text-slate-400 p-1">
                  {isSeoExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </div>
            </div>

            {isSeoExpanded && (
              <div className="p-4 pt-2 border-t border-slate-200/80 space-y-4 bg-white">
                {/* Live SERP & Social Previews */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Google Search Snippet Card */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                        <Search className="w-3.5 h-3.5 text-blue-600" />
                        <span>Google Search SERP Preview</span>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md text-[10px]">
                        <button
                          type="button"
                          onClick={() => setSeoPreviewDevice('desktop')}
                          className={`px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${
                            seoPreviewDevice === 'desktop'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <Monitor className="w-2.5 h-2.5" /> Desktop
                        </button>
                        <button
                          type="button"
                          onClick={() => setSeoPreviewDevice('mobile')}
                          className={`px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${
                            seoPreviewDevice === 'mobile'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          <Smartphone className="w-2.5 h-2.5" /> Mobile
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#202124]">
                        <div className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center text-[9px] font-bold text-indigo-700">
                          {storeName.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-800">{storeName}</span>
                        <span className="text-slate-400">›</span>
                        <span className="text-slate-600 truncate text-[10px]">
                          products › {effectiveSlug}
                        </span>
                      </div>
                      <h5 className="text-sm font-medium text-[#1a0dab] hover:underline leading-snug cursor-pointer line-clamp-1">
                        {effectiveSeoTitle}
                      </h5>
                      <p className="text-[11px] text-[#4d5156] leading-relaxed line-clamp-2">
                        {effectiveSeoDesc}
                      </p>
                    </div>
                  </div>

                  {/* Social Share (OpenGraph) Preview Card */}
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                        <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Social Share (OpenGraph) Preview</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Facebook / Twitter / iMessage
                      </span>
                    </div>

                    <div className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                      <div className="h-20 bg-slate-200 relative overflow-hidden">
                        {effectiveOgImage ? (
                          <img loading="lazy" decoding="async"
                            src={effectiveOgImage}
                            alt="Social Share Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-mono">
                            No Social Image
                          </div>
                        )}
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 bg-black/60 text-white rounded text-[9px] font-bold uppercase tracking-wider">
                          OpenGraph
                        </span>
                      </div>
                      <div className="p-2 space-y-0.5">
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">
                          {storeDomain}
                        </span>
                        <p className="text-[11px] font-bold text-slate-900 line-clamp-1 leading-tight">
                          {effectiveSeoTitle}
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          {effectiveSeoDesc}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEO Input Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {/* SEO Page Title */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-800">SEO Page Title</label>
                      <span
                        className={`text-[10px] font-mono ${
                          (formik.values.seoTitle?.length || 0) > 65
                            ? 'text-amber-600 font-bold'
                            : 'text-slate-400'
                        }`}
                      >
                        {formik.values.seoTitle?.length || 0}/65 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      name="seoTitle"
                      placeholder="e.g. AeroPulse Noise-Cancelling Headphones | miordr"
                      value={formik.values.seoTitle}
                      onChange={(e) => {
                        formik.handleChange(e);
                        formik.setFieldValue('metaTitle', e.target.value);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Product URL Slug */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-800">
                        URL Slug / Handle
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const slug = formik.values.name
                            .toLowerCase()
                            .trim()
                            .replace(/[^a-z0-9]+/g, '-');
                          formik.setFieldValue('urlSlug', slug);
                          formik.setFieldValue(
                            'canonicalUrl',
                            `https://${storeDomain}/products/${slug}`,
                          );
                        }}
                        className="text-[10px] font-bold text-indigo-600 hover:underline"
                      >
                        Reset from Title
                      </button>
                    </div>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500">
                      <span className="px-2.5 py-2 bg-slate-50 text-[11px] text-slate-400 border-r border-slate-200 font-mono">
                        /products/
                      </span>
                      <input
                        type="text"
                        name="urlSlug"
                        placeholder="aeropulse-wireless-headphones"
                        value={formik.values.urlSlug}
                        onChange={(e) => {
                          const slugVal = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                          formik.setFieldValue('urlSlug', slugVal);
                          formik.setFieldValue(
                            'canonicalUrl',
                            `https://${storeDomain}/products/${slugVal}`,
                          );
                        }}
                        className="w-full px-2.5 py-2 text-xs font-mono text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* SEO Meta Description */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-800">
                      SEO Meta Description
                    </label>
                    <span
                      className={`text-[10px] font-mono ${
                        (formik.values.seoDescription?.length || 0) > 160
                          ? 'text-amber-600 font-bold'
                          : 'text-slate-400'
                      }`}
                    >
                      {formik.values.seoDescription?.length || 0}/160 chars
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    name="seoDescription"
                    placeholder="Provide a concise 120-160 character snippet summarizing key product benefits for search engine results..."
                    value={formik.values.seoDescription}
                    onChange={(e) => {
                      formik.handleChange(e);
                      formik.setFieldValue('metaDescription', e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* OpenGraph Image & Canonical URL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-800">
                        Social Share Image (OpenGraph)
                      </label>
                      {formik.values.image && formik.values.ogImage !== formik.values.image && (
                        <button
                          type="button"
                          onClick={() => formik.setFieldValue('ogImage', formik.values.image)}
                          className="text-[10px] font-bold text-indigo-600 hover:underline"
                        >
                          Use Main Image
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      name="ogImage"
                      placeholder="https://..."
                      value={formik.values.ogImage}
                      onChange={formik.handleChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-800">
                      Canonical URL (Optional)
                    </label>
                    <input
                      type="url"
                      name="canonicalUrl"
                      placeholder={`https://${storeDomain}/products/...`}
                      value={formik.values.canonicalUrl}
                      onChange={formik.handleChange}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ─── 3D INTERACTIVE MODEL & AUGMENTED REALITY (AR) SECTION ───── */}
          <div className="border border-indigo-200 rounded-2xl bg-slate-900 text-white overflow-hidden transition-all shadow-md">
            {/* Accordion Toggle Header */}
            <div
              onClick={() => setIs3dExpanded(!is3dExpanded)}
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-800/80 transition select-none bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md">
                  <Box className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-black text-white tracking-wide">
                      3D Interactive Model & AR Viewer
                    </h4>
                    {formik.values.model3dUrl ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        3D Asset Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        No 3D Attached
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Enable 360° interactive product rotation and smartphone Augmented Reality (AR) on your storefront.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/3d"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>✨ 3D AI Studio</span>
                </a>
                <div className="text-slate-400 p-1">
                  {is3dExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </div>
            </div>

            {is3dExpanded && (
              <div className="p-5 border-t border-slate-800 space-y-4 bg-slate-950">
                {!has3DPrivilege && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Notice: Your staff role lacks the <code>canManage3DModels</code> privilege. Contact Store Administrator to edit 3D assets.
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Left Controls & URL inputs */}
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                        <span>3D Asset Model URL (.GLB / .GLTF)</span>
                        <span className="text-[10px] text-slate-500 font-mono">Web / Android</span>
                      </label>
                      <input
                        type="url"
                        name="model3dUrl"
                        disabled={!has3DPrivilege}
                        placeholder="https://.../model.glb"
                        value={formik.values.model3dUrl || ''}
                        onChange={formik.handleChange}
                        className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs font-mono text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Quick Demo Samples Picker */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 block">
                        Quick Preset Demo Models:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {[
                          {
                            name: '👟 Sneaker',
                            url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Shoe/glTF-Binary/Shoe.glb',
                          },
                          {
                            name: '🪖 Helmet',
                            url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb',
                          },
                          {
                            name: '🏮 Lantern',
                            url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Lantern/glTF-Binary/Lantern.glb',
                          },
                          {
                            name: '🍶 Bottle',
                            url: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb',
                          },
                        ].map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={!has3DPrivilege}
                            onClick={() => formik.setFieldValue('model3dUrl', preset.url)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold border border-slate-700 transition"
                          >
                            {preset.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 3D Features Guidance Card */}
                    <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-900/60 text-xs text-indigo-200 space-y-1.5">
                      <div className="flex items-center gap-2 font-bold text-indigo-300">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI 3D Photogrammetry Studio</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Need a 3D model for this product? Open the <strong>3D AI Studio</strong> section in CMS to synthesize a custom 3D asset from 4-5 photos!
                      </p>
                      <a
                        href="/3d"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 underline pt-1"
                      >
                        Launch 3D Studio in New Tab <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Right: Live 3D Interactive Viewport Preview */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Live 3D Viewport Simulation</span>
                    </span>
                    <ThreeDViewer
                      modelUrl={formik.values.model3dUrl}
                      productName={formik.values.name || 'Product'}
                      height="240px"
                      showControls={true}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          </div>

          {/* Fixed Footer CTA Buttons */}
          <div className="flex items-center justify-between border-t border-slate-200/80 dark:border-border px-6 py-4 sm:px-8 bg-slate-50/90 dark:bg-card/95 backdrop-blur-md shrink-0 z-10">
            <div className="text-xs font-bold text-slate-500">
              {formik.values.name ? (
                <span className="truncate max-w-xs block font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  Drafting: {formik.values.name}
                </span>
              ) : (
                <span>* Required fields must be completed</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={formik.isSubmitting}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-accent border border-slate-200 dark:border-border hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formik.isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#00E5FF]" />
                ) : (
                  <Save className="w-4 h-4 text-[#00E5FF]" />
                )}
                <span>
                  {formik.isSubmitting ? (isEditing ? 'Updating Item...' : 'Creating Item...') : isEditing ? 'Update Item' : 'Create Item'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
