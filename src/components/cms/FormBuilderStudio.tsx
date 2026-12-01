'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Save,
  Eye,
  Settings,
  Share2,
  Trash2,
  Copy,
  Plus,
  ArrowUp,
  ArrowDown,
  Monitor,
  Tablet,
  Smartphone,
  CheckCircle2,
  Sparkles,
  ChevronLeft,
  Layout,
  Type,
  Mail,
  Phone,
  Hash,
  AlignLeft,
  List,
  CheckSquare,
  Radio,
  Calendar,
  Clock,
  Star,
  Upload,
  Heading,
  Minus,
  FileText,
  AlertCircle,
  Inbox,
  Palette,
  ExternalLink,
  Code2,
  Loader2,
  ChevronRight,
  Layers,
  ShieldCheck,
  GripVertical,
} from 'lucide-react';
import {
  CMSForm,
  FormField,
  FormFieldType,
  FormSettings as IFormSettings,
  FormCategory,
  FormStatus,
  FormSubmissionRule,
  FormRuleType,
} from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import { PublicFormRenderer } from './PublicFormRenderer';
import { EmbedShareModal } from './EmbedShareModal';
import { FormSubmissionsStudio } from './FormSubmissionsStudio';
import { normalizeGoogleFormUrl } from '@/src/utils/googleForm';

interface Props {
  formId?: string;
  onBack?: () => void;
}

const DEFAULT_REGEX_PRESETS: Record<'name' | 'phone' | 'email', { pattern: string; message: string }> = {
  name: {
    pattern: "^[A-Za-z][A-Za-z\\s.'-]{1,79}$",
    message: 'Please enter a valid name (letters and spaces only, 2-80 characters).',
  },
  phone: {
    pattern: '^\\+?[0-9\\s\\-().]{7,20}$',
    message: 'Please enter a valid phone number (7-20 digits).',
  },
  email: {
    pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$',
    message: 'Please enter a valid email address.',
  },
};

function getDefaultRegexForField(field: Pick<FormField, 'type' | 'label' | 'name'>) {
  if (field.type === 'email') return DEFAULT_REGEX_PRESETS.email;
  if (field.type === 'phone') return DEFAULT_REGEX_PRESETS.phone;
  if (
    field.type === 'text' &&
    (/name/i.test(field.label || '') || /name/i.test(field.name || ''))
  ) {
    return DEFAULT_REGEX_PRESETS.name;
  }
  return null;
}

function withDefaultFieldValidation(field: FormField): FormField {
  if (field.validation?.pattern !== undefined) return field;
  const preset = getDefaultRegexForField(field);
  if (!preset) return field;
  return {
    ...field,
    validation: {
      ...(field.validation || {}),
      pattern: preset.pattern,
      patternMessage: field.validation?.patternMessage || preset.message,
    },
  };
}

const FIELD_PALETTE: {
  type: FormFieldType;
  label: string;
  icon: any;
  category: 'input' | 'choice' | 'advanced' | 'layout';
  description: string;
  defaultConfig: Partial<FormField>;
}[] = [
  // Standard Inputs
  {
    type: 'text',
    label: 'Short Text',
    icon: Type,
    category: 'input',
    description: 'Single-line text for names, titles, or brief input',
    defaultConfig: {
      label: 'Text Field',
      placeholder: 'Enter text...',
      required: false,
      width: 'full',
    },
  },
  {
    type: 'email',
    label: 'Email Address',
    icon: Mail,
    category: 'input',
    description: 'Email input with automatic format validation',
    defaultConfig: {
      label: 'Email Address',
      placeholder: 'user@example.com',
      required: true,
      width: 'half',
      validation: {
        pattern: DEFAULT_REGEX_PRESETS.email.pattern,
        patternMessage: DEFAULT_REGEX_PRESETS.email.message,
      },
    },
  },
  {
    type: 'phone',
    label: 'Phone Number',
    icon: Phone,
    category: 'input',
    description: 'Phone number with international format support',
    defaultConfig: {
      label: 'Phone Number',
      placeholder: '+1 (555) 000-0000',
      required: false,
      width: 'half',
      validation: {
        pattern: DEFAULT_REGEX_PRESETS.phone.pattern,
        patternMessage: DEFAULT_REGEX_PRESETS.phone.message,
      },
    },
  },
  {
    type: 'number',
    label: 'Number',
    icon: Hash,
    category: 'input',
    description: 'Numeric input for quantities, budgets, or scores',
    defaultConfig: {
      label: 'Quantity / Amount',
      placeholder: '0',
      required: false,
      width: 'half',
    },
  },
  {
    type: 'textarea',
    label: 'Long Paragraph',
    icon: AlignLeft,
    category: 'input',
    description: 'Multi-line text area for messages, notes, and comments',
    defaultConfig: {
      label: 'Message / Description',
      placeholder: 'Type detailed information here...',
      required: false,
      width: 'full',
    },
  },

  // Choices
  {
    type: 'select',
    label: 'Dropdown Select',
    icon: List,
    category: 'choice',
    description: 'Single-choice dropdown menu from custom list',
    defaultConfig: {
      label: 'Select Option',
      placeholder: 'Choose an option...',
      required: false,
      width: 'half',
      options: [
        { label: 'Option 1', value: 'option_1' },
        { label: 'Option 2', value: 'option_2' },
        { label: 'Option 3', value: 'option_3' },
      ],
    },
  },
  {
    type: 'radio',
    label: 'Single Choice (Radio)',
    icon: Radio,
    category: 'choice',
    description: 'Radio button group where only one option can be selected',
    defaultConfig: {
      label: 'Choose One',
      required: false,
      width: 'full',
      options: [
        { label: 'First Choice', value: 'choice_1' },
        { label: 'Second Choice', value: 'choice_2' },
      ],
    },
  },
  {
    type: 'checkbox',
    label: 'Multiple Checkboxes',
    icon: CheckSquare,
    category: 'choice',
    description: 'Multi-select checkboxes or single agreement toggle',
    defaultConfig: {
      label: 'Select Applicable Items',
      required: false,
      width: 'full',
      options: [
        { label: 'Feature A', value: 'feature_a' },
        { label: 'Feature B', value: 'feature_b' },
        { label: 'Feature C', value: 'feature_c' },
      ],
    },
  },

  // Advanced
  {
    type: 'rating',
    label: 'Star Rating',
    icon: Star,
    category: 'advanced',
    description: 'Interactive 1-to-5 star rating review input',
    defaultConfig: {
      label: 'Rate Your Experience',
      description: 'Click a star to rate from 1 to 5',
      required: false,
      width: 'full',
    },
  },
  {
    type: 'date',
    label: 'Date Picker',
    icon: Calendar,
    category: 'advanced',
    description: 'Calendar date picker for bookings and deadlines',
    defaultConfig: {
      label: 'Select Date',
      required: false,
      width: 'half',
    },
  },
  {
    type: 'time',
    label: 'Time Picker',
    icon: Clock,
    category: 'advanced',
    description: 'Time selector for appointments and event schedules',
    defaultConfig: {
      label: 'Select Time',
      required: false,
      width: 'half',
    },
  },
  {
    type: 'file',
    label: 'File Upload',
    icon: Upload,
    category: 'advanced',
    description: 'Attachment upload for resumes, invoices, and screenshots',
    defaultConfig: {
      label: 'Attach Document / File',
      description: 'Upload relevant PDF, image, or doc files',
      required: false,
      width: 'full',
    },
  },

  // Layout & Content
  {
    type: 'heading',
    label: 'Section Header',
    icon: Heading,
    category: 'layout',
    description: 'Visual header title dividing form sections',
    defaultConfig: {
      label: 'Section Header Title',
      description: 'Optional subheading guidance for this section',
      width: 'full',
    },
  },
  {
    type: 'divider',
    label: 'Divider Line',
    icon: Minus,
    category: 'layout',
    description: 'Clean horizontal dividing line',
    defaultConfig: {
      label: 'Divider',
      width: 'full',
    },
  },
  {
    type: 'paragraph',
    label: 'Instruction Paragraph',
    icon: FileText,
    category: 'layout',
    description: 'Helpful explanatory text or disclaimer instructions',
    defaultConfig: {
      label: 'Please fill in all details carefully. All information is kept confidential.',
      width: 'full',
    },
  },
];

export const FormBuilderStudio: React.FC<Props> = ({ formId, onBack }) => {
  const [form, setForm] = useState<CMSForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'builder' | 'preview' | 'submissions'>('builder');
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'field' | 'form'>('field');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);
  const [draggedPaletteType, setDraggedPaletteType] = useState<FormFieldType | null>(null);
  const [draggedFieldIndex, setDraggedFieldIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [isCanvasDragOver, setIsCanvasDragOver] = useState(false);
  const [newRule, setNewRule] = useState<{
    name: string;
    type: FormRuleType;
    fieldName: string;
    value: string;
    errorMessage: string;
  }>({
    name: '',
    type: 'one_per_person',
    fieldName: '',
    value: '',
    errorMessage: '',
  });

  // Form State
  const [title, setTitle] = useState('Untitled Form');
  const [slug, setSlug] = useState('untitled-form');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FormCategory>('GENERAL');
  const [status, setStatus] = useState<FormStatus>('PUBLISHED');
  const [fields, setFields] = useState<FormField[]>([]);
  const [settings, setSettings] = useState<IFormSettings>({
    submitButtonText: 'Submit',
    submittingButtonText: 'Submitting...',
    successType: 'message',
    successMessage: 'Thank you! Your submission has been received.',
    emailNotifications: true,
    autoResponder: false,
    theme: {
      accentColor: '#3b82f6',
      borderRadius: 'md',
      cardStyle: 'bordered',
    },
  });

  // Load Form Data
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (formId && formId !== 'new') {
          const loaded = await cmsService.getForm(formId);
          if (loaded) {
            setForm(loaded);
            setTitle(loaded.title);
            setSlug(loaded.slug);
            setDescription(loaded.description || '');
            setCategory(loaded.category || 'GENERAL');
            setStatus(loaded.status || 'PUBLISHED');
            const parsedFields = (
              loaded.fields || (loaded.fieldsJson ? JSON.parse(loaded.fieldsJson) : [])
            ).map(withDefaultFieldValidation);
            setFields(parsedFields);
            if (parsedFields.length > 0) setSelectedFieldId(parsedFields[0].id);
            const parsedSettings =
              loaded.settings || (loaded.settingsJson ? JSON.parse(loaded.settingsJson) : {});
            setSettings({
              ...settings,
              ...parsedSettings,
              theme: { ...settings.theme, ...(parsedSettings.theme || {}) },
            });
          }
        } else {
          // Initialize New Blank Form
          const initialFields: FormField[] = [
            {
              id: 'field_name_' + Date.now(),
              type: 'text',
              label: 'Your Full Name',
              name: 'fullName',
              placeholder: 'e.g. John Doe',
              required: true,
              width: 'half',
              validation: {
                pattern: DEFAULT_REGEX_PRESETS.name.pattern,
                patternMessage: DEFAULT_REGEX_PRESETS.name.message,
              },
            },
            {
              id: 'field_email_' + (Date.now() + 1),
              type: 'email',
              label: 'Email Address',
              name: 'email',
              placeholder: 'john@example.com',
              required: true,
              width: 'half',
              validation: {
                pattern: DEFAULT_REGEX_PRESETS.email.pattern,
                patternMessage: DEFAULT_REGEX_PRESETS.email.message,
              },
            },
            {
              id: 'field_msg_' + (Date.now() + 2),
              type: 'textarea',
              label: 'Your Message',
              name: 'message',
              placeholder: 'Write your message here...',
              required: true,
              width: 'full',
            },
          ];
          setFields(initialFields);
          setSelectedFieldId(initialFields[0].id);
        }
      } catch (err) {
        console.error('Failed to load form', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [formId]);

  const selectedField = useMemo(() => {
    return fields.find((f) => f.id === selectedFieldId) || null;
  }, [fields, selectedFieldId]);

  // Add field to canvas (optionally at a specific index via drag-and-drop)
  const handleAddField = (type: FormFieldType, insertIndex?: number) => {
    const pal = FIELD_PALETTE.find((p) => p.type === type);
    const newId = `field_${type}_${Date.now()}`;
    const newName = `${type}_${Math.random().toString(36).substring(2, 7)}`;

    const newField: FormField = withDefaultFieldValidation({
      id: newId,
      type,
      name: newName,
      label: pal?.defaultConfig.label || 'New Field',
      placeholder: pal?.defaultConfig.placeholder || '',
      description: pal?.defaultConfig.description || '',
      required: pal?.defaultConfig.required ?? false,
      width: pal?.defaultConfig.width || 'full',
      validation: pal?.defaultConfig.validation
        ? { ...pal.defaultConfig.validation }
        : undefined,
      options: pal?.defaultConfig.options
        ? JSON.parse(JSON.stringify(pal.defaultConfig.options))
        : undefined,
    });

    setFields((prev) => {
      if (insertIndex !== undefined && insertIndex >= 0 && insertIndex <= prev.length) {
        const copy = [...prev];
        copy.splice(insertIndex, 0, newField);
        return copy;
      }
      return [...prev, newField];
    });
    setSelectedFieldId(newId);
    setInspectorTab('field');
  };

  // Reorder field via drag-and-drop
  const reorderField = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    setFields((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
  };

  const resetDragState = () => {
    setDraggedPaletteType(null);
    setDraggedFieldIndex(null);
    setDropTargetIndex(null);
    setIsCanvasDragOver(false);
  };

  // Update selected field properties
  const updateSelectedField = (updates: Partial<FormField>) => {
    if (!selectedFieldId) return;
    setFields((prev) => prev.map((f) => (f.id === selectedFieldId ? { ...f, ...updates } : f)));
  };

  // Move field up/down
  const moveField = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= fields.length) return;
    setFields((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  // Duplicate field
  const duplicateField = (id: string) => {
    const original = fields.find((f) => f.id === id);
    if (!original) return;
    const newId = `field_${original.type}_${Date.now()}`;
    const clone: FormField = {
      ...JSON.parse(JSON.stringify(original)),
      id: newId,
      name: `${original.name}_copy`,
      label: `${original.label} (Copy)`,
    };
    setFields((prev) => {
      const idx = prev.findIndex((f) => f.id === id);
      const copy = [...prev];
      copy.splice(idx + 1, 0, clone);
      return copy;
    });
    setSelectedFieldId(newId);
  };

  // Delete field
  const deleteField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedFieldId === id) {
      const remaining = fields.filter((f) => f.id !== id);
      setSelectedFieldId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  // Save Form Handler
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        title,
        slug,
        description,
        category,
        status,
        fields,
        settings,
      };

      let saved: CMSForm;
      if (form?.id) {
        const res = await cmsService.updateForm(form.id, payload);
        saved = res.form;
      } else {
        const res = await cmsService.createForm(payload);
        saved = res.form;
        setForm(saved);
      }

      setSaveSuccessMessage(true);
      setTimeout(() => setSaveSuccessMessage(false), 2500);
    } catch (err: any) {
      console.error('Failed to save form', err);
      alert(err.response?.data?.message || err.message || 'Failed to save form');
    } finally {
      setSaving(false);
    }
  };

  // Options editor helpers for select/radio/checkbox
  const addOption = () => {
    if (!selectedField) return;
    const opts = selectedField.options ? [...selectedField.options] : [];
    const count = opts.length + 1;
    opts.push({ label: `Option ${count}`, value: `option_${count}` });
    updateSelectedField({ options: opts });
  };

  const updateOption = (index: number, key: 'label' | 'value', value: string) => {
    if (!selectedField || !selectedField.options) return;
    const opts = [...selectedField.options];
    opts[index] = { ...opts[index], [key]: value };
    updateSelectedField({ options: opts });
  };

  const removeOption = (index: number) => {
    if (!selectedField || !selectedField.options) return;
    const opts = selectedField.options.filter((_, i) => i !== index);
    updateSelectedField({ options: opts });
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Active form object for live preview
  const liveFormObj: CMSForm = {
    id: form?.id || 'preview-id',
    title,
    slug,
    description,
    category,
    status,
    fieldsJson: JSON.stringify(fields),
    fields,
    settingsJson: JSON.stringify(settings),
    settings,
    submissionsCount: form?.submissionsCount || 0,
    viewCount: form?.viewCount || 0,
    createdAt: form?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-120px)] space-y-4">
      {/* Studio Header Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Title & Category Info */}
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 -ml-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition"
              title="Back to Forms"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Layout className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-bold text-lg text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none px-1"
                placeholder="Form Title..."
              />
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                {category}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono px-1">/form/{slug}</p>
          </div>
        </div>

        {/* View Switcher Tabs (Builder / Live Test / Submissions) */}
        <div className="flex items-center justify-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('builder')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'builder'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Builder</span>
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Test</span>
          </button>
          {form?.id && (
            <button
              onClick={() => setActiveTab('submissions')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'submissions'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Responses ({form.submissionsCount || 0})</span>
            </button>
          )}
        </div>

        {/* Device Mode & Action Buttons */}
        <div className="flex items-center gap-2">
          {activeTab !== 'submissions' && (
            <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setDeviceView('desktop')}
                className={`p-1.5 rounded-lg text-xs transition ${
                  deviceView === 'desktop'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Desktop View"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeviceView('tablet')}
                className={`p-1.5 rounded-lg text-xs transition ${
                  deviceView === 'tablet'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Tablet View"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeviceView('mobile')}
                className={`p-1.5 rounded-lg text-xs transition ${
                  deviceView === 'mobile'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          )}

          {form?.id && (
            <button
              onClick={() => setShareModalOpen(true)}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
              title="Share & Embed Form"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-blue-500/25 transition disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : saveSuccessMessage ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Form</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Studio Body */}
      {activeTab === 'submissions' ? (
        <FormSubmissionsStudio initialFormId={form?.id} />
      ) : activeTab === 'preview' ? (
        <div className="bg-slate-100 dark:bg-slate-950/60 p-6 sm:p-12 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-center items-start min-h-[600px] overflow-y-auto">
          <div
            className={`transition-all duration-300 w-full ${
              deviceView === 'mobile'
                ? 'max-w-sm'
                : deviceView === 'tablet'
                  ? 'max-w-xl'
                  : 'max-w-2xl'
            }`}
          >
            <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm p-3 rounded-t-2xl border-t border-x border-slate-200 dark:border-slate-800 text-xs text-center font-medium text-slate-500">
              Interactive Test Mode • Responses will simulate instant feedback
            </div>
            <PublicFormRenderer form={liveFormObj} previewMode={true} />
          </div>
        </div>
      ) : (
        /* Builder View: 3-Column Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Field Elements Palette */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Add Elements
              </h3>
              <p className="text-xs text-slate-400 mb-3">
                Click any component to append it to your form.
              </p>
            </div>

            {/* Component Groups */}
            <div className="space-y-4">
              {(
                [
                  { id: 'input', title: 'Standard Fields' },
                  { id: 'choice', title: 'Choice Selectors' },
                  { id: 'advanced', title: 'Specialized & Media' },
                  { id: 'layout', title: 'Layout & Headers' },
                ] as const
              ).map((group) => (
                <div key={group.id}>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-1.5 uppercase">
                    {group.title}
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {FIELD_PALETTE.filter((p) => p.category === group.id).map((pal) => {
                      const Icon = pal.icon;
                      return (
                        <button
                          key={pal.type}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            setDraggedPaletteType(pal.type);
                            setDraggedFieldIndex(null);
                            e.dataTransfer.effectAllowed = 'copy';
                            e.dataTransfer.setData('application/x-form-palette-type', pal.type);
                          }}
                          onDragEnd={resetDragState}
                          onClick={() => handleAddField(pal.type)}
                          title="Click or drag onto canvas to add"
                          className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:border-blue-200 dark:hover:border-blue-900 text-left transition group cursor-grab active:cursor-grabbing"
                        >
                          <div className="w-7 h-7 rounded-lg bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:text-blue-600 group-hover:bg-blue-100/50 flex items-center justify-center flex-shrink-0 shadow-2xs">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block truncate group-hover:text-blue-600">
                              {pal.label}
                            </span>
                          </div>
                          <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-400 flex-shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: Form Canvas */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-slate-100/80 dark:bg-slate-950/60 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 min-h-[550px] flex justify-center items-start overflow-y-auto max-h-[calc(100vh-220px)]">
              <div
                className={`transition-all duration-300 w-full ${
                  deviceView === 'mobile'
                    ? 'max-w-sm'
                    : deviceView === 'tablet'
                      ? 'max-w-xl'
                      : 'max-w-2xl'
                } space-y-4`}
              >
                {/* Canvas Header / Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {title || 'Untitled Form'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {description ||
                      'Click Form Settings on the right panel to customize description & theme.'}
                  </p>
                </div>

                {/* Fields List (Drag & Drop Enabled) */}
                {fields.length === 0 ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsCanvasDragOver(true);
                    }}
                    onDragLeave={() => setIsCanvasDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const paletteType =
                        (e.dataTransfer.getData('application/x-form-palette-type') as FormFieldType) ||
                        draggedPaletteType;
                      if (paletteType) {
                        handleAddField(paletteType);
                      }
                      resetDragState();
                    }}
                    className={`p-12 text-center border-2 border-dashed rounded-2xl transition-colors ${
                      isCanvasDragOver
                        ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40'
                    }`}
                  >
                    <Plus className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Your form is empty
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                      Click or drag components from the left palette and drop them here to build your form.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {fields.map((field, idx) => {
                      const isSelected = selectedFieldId === field.id;
                      const pal = FIELD_PALETTE.find((p) => p.type === field.type);
                      const Icon = pal?.icon || Type;
                      const isDropTarget = dropTargetIndex === idx;
                      const isBeingDragged = draggedFieldIndex === idx;

                      return (
                        <div
                          key={field.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedFieldIndex(idx);
                            setDraggedPaletteType(null);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', String(idx));
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = draggedPaletteType ? 'copy' : 'move';
                            if (dropTargetIndex !== idx) {
                              setDropTargetIndex(idx);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const paletteType =
                              (e.dataTransfer.getData('application/x-form-palette-type') as FormFieldType) ||
                              draggedPaletteType;
                            if (paletteType) {
                              handleAddField(paletteType, idx);
                            } else if (draggedFieldIndex !== null) {
                              reorderField(draggedFieldIndex, idx);
                            }
                            resetDragState();
                          }}
                          onDragEnd={resetDragState}
                          onClick={() => {
                            setSelectedFieldId(field.id);
                            setInspectorTab('field');
                          }}
                          className={`p-4 rounded-xl border bg-white dark:bg-slate-900 transition-all cursor-pointer relative group ${
                            isBeingDragged ? 'opacity-40 scale-[0.99]' : ''
                          } ${
                            isDropTarget
                              ? 'border-blue-500 border-t-4 ring-2 ring-blue-500/20 shadow-md'
                              : isSelected
                                ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 shadow-2xs'
                          }`}
                        >
                          {/* Field Header Actions */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing"
                                title="Drag to reorder"
                              >
                                <GripVertical className="w-4 h-4" />
                              </span>
                              <div className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                                <Icon className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {field.label}
                              </span>
                              {field.required && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                                  Required
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-mono">
                                ({field.width || 'full'})
                              </span>
                            </div>

                            {/* Field Action Buttons */}
                            <div
                              className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                disabled={idx === 0}
                                onClick={() => moveField(idx, 'up')}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 disabled:opacity-20"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                disabled={idx === fields.length - 1}
                                onClick={() => moveField(idx, 'down')}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 disabled:opacity-20"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => duplicateField(field.id)}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700"
                                title="Duplicate"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteField(field.id)}
                                className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Dummy Field Preview Representation */}
                          <div className="text-xs text-slate-400 italic">
                            {field.type === 'textarea' ? (
                              <div className="h-12 border border-slate-200 dark:border-slate-800 rounded-lg p-2 bg-slate-50/50 dark:bg-slate-800/30">
                                {field.placeholder || 'Paragraph text area...'}
                              </div>
                            ) : field.type === 'select' ? (
                              <div className="py-2 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 flex justify-between items-center">
                                <span>{field.placeholder || 'Select option...'}</span>
                                <span>▼</span>
                              </div>
                            ) : field.type === 'radio' || field.type === 'checkbox' ? (
                              <div className="flex gap-2">
                                {field.options?.slice(0, 3).map((o) => (
                                  <span
                                    key={o.value}
                                    className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-[11px] not-italic text-slate-600 dark:text-slate-300"
                                  >
                                    ○ {o.label}
                                  </span>
                                ))}
                              </div>
                            ) : field.type === 'rating' ? (
                              <div className="flex gap-1 text-amber-400 not-italic">★★★★★</div>
                            ) : (
                              <div className="py-2 px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-800/30">
                                {field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {/* Bottom Drop Zone for appending via Drag & Drop */}
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsCanvasDragOver(true);
                        setDropTargetIndex(null);
                      }}
                      onDragLeave={() => setIsCanvasDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        const paletteType =
                          (e.dataTransfer.getData('application/x-form-palette-type') as FormFieldType) ||
                          draggedPaletteType;
                        if (paletteType) {
                          handleAddField(paletteType);
                        } else if (draggedFieldIndex !== null) {
                          reorderField(draggedFieldIndex, fields.length - 1);
                        }
                        resetDragState();
                      }}
                      className={`py-3 px-4 rounded-xl border-2 border-dashed text-center text-xs transition-colors ${
                        isCanvasDragOver
                          ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30 text-blue-600 font-semibold'
                          : 'border-slate-200/80 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      Drag and drop a field here to add to the end
                    </div>
                  </div>
                )}

                {/* Dummy Submit Button on Canvas */}
                <div className="pt-2">
                  <button
                    type="button"
                    style={{ backgroundColor: settings.theme?.accentColor || '#3b82f6' }}
                    className="w-full py-2.5 px-4 text-white font-semibold rounded-xl text-sm opacity-90 shadow-sm"
                  >
                    {settings.submitButtonText || 'Submit'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Inspector Panel */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto">
            {/* Inspector Tab Switcher */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 pb-2">
              <button
                onClick={() => setInspectorTab('field')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                  inspectorTab === 'field'
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Field Settings
              </button>
              <button
                onClick={() => setInspectorTab('form')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
                  inspectorTab === 'form'
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Form Settings
              </button>
            </div>

            {/* Field Inspector Tab */}
            {inspectorTab === 'field' && (
              <div>
                {!selectedField ? (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    Select a field in the canvas to configure its properties.
                  </div>
                ) : (
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Field Label
                      </label>
                      <input
                        type="text"
                        value={selectedField.label}
                        onChange={(e) => updateSelectedField({ label: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Field Key Identifier
                      </label>
                      <input
                        type="text"
                        value={selectedField.name}
                        onChange={(e) => updateSelectedField({ name: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    {selectedField.type !== 'heading' && selectedField.type !== 'divider' && (
                      <div>
                        <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                          Placeholder Text
                        </label>
                        <input
                          type="text"
                          value={selectedField.placeholder || ''}
                          onChange={(e) => updateSelectedField({ placeholder: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Help / Description Text
                      </label>
                      <input
                        type="text"
                        value={selectedField.description || ''}
                        onChange={(e) => updateSelectedField({ description: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                      />
                    </div>

                    {/* Width / Grid Span */}
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Field Width
                      </label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'full', label: 'Full (100%)' },
                          { id: 'half', label: 'Half (50%)' },
                          { id: 'third', label: 'Third (33%)' },
                        ].map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            onClick={() => updateSelectedField({ width: w.id as any })}
                            className={`py-1.5 px-2 rounded-lg text-center font-medium transition ${
                              selectedField.width === w.id ||
                              (!selectedField.width && w.id === 'full')
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {w.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Required Checkbox */}
                    {selectedField.type !== 'heading' && selectedField.type !== 'divider' && (
                      <div className="pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedField.required}
                            onChange={(e) => updateSelectedField({ required: e.target.checked })}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                          />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            Required Field
                          </span>
                        </label>
                      </div>
                    )}

                    {/* Regex & Validation Rules Editor */}
                    {(selectedField.type === 'text' ||
                      selectedField.type === 'email' ||
                      selectedField.type === 'phone' ||
                      selectedField.type === 'textarea' ||
                      selectedField.type === 'number') && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Code2 className="w-3.5 h-3.5 text-blue-600" />
                            Regex Validation Rule
                          </span>
                          <div className="flex items-center gap-1">
                            {(['name', 'phone', 'email'] as const).map((presetKey) => (
                              <button
                                key={presetKey}
                                type="button"
                                onClick={() =>
                                  updateSelectedField({
                                    validation: {
                                      ...(selectedField.validation || {}),
                                      pattern: DEFAULT_REGEX_PRESETS[presetKey].pattern,
                                      patternMessage: DEFAULT_REGEX_PRESETS[presetKey].message,
                                    },
                                  })
                                }
                                className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-600 text-[10px] font-semibold capitalize transition cursor-pointer"
                              >
                                {presetKey}
                              </button>
                            ))}
                            {selectedField.validation?.pattern && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedField({
                                    validation: {
                                      ...(selectedField.validation || {}),
                                      pattern: '',
                                      patternMessage: '',
                                    },
                                  })
                                }
                                className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 text-[10px] font-semibold transition cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-medium text-slate-500 block mb-1">
                            Regex Pattern
                          </label>
                          <input
                            type="text"
                            value={selectedField.validation?.pattern || ''}
                            onChange={(e) =>
                              updateSelectedField({
                                validation: {
                                  ...(selectedField.validation || {}),
                                  pattern: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. ^[A-Za-z\s]{2,50}$"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-[11px] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          {selectedField.validation?.pattern && (() => {
                            try {
                              new RegExp(selectedField.validation.pattern);
                              return (
                                <p className="text-[10px] text-emerald-600 mt-1">
                                  Valid regular expression
                                </p>
                              );
                            } catch {
                              return (
                                <p className="text-[10px] text-rose-600 mt-1">
                                  Invalid regular expression syntax
                                </p>
                              );
                            }
                          })()}
                        </div>

                        <div>
                          <label className="text-[11px] font-medium text-slate-500 block mb-1">
                            Custom Regex Error Message
                          </label>
                          <input
                            type="text"
                            value={selectedField.validation?.patternMessage || ''}
                            onChange={(e) =>
                              updateSelectedField({
                                validation: {
                                  ...(selectedField.validation || {}),
                                  patternMessage: e.target.value,
                                },
                              })
                            }
                            placeholder="Message shown when input does not match regex..."
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-900 dark:text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* Choice Options Editor (for select, radio, checkbox) */}
                    {(selectedField.type === 'select' ||
                      selectedField.type === 'radio' ||
                      selectedField.type === 'checkbox') && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Options List
                          </span>
                          <button
                            type="button"
                            onClick={addOption}
                            className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Option
                          </button>
                        </div>

                        <div className="space-y-1.5 max-h-48 overflow-y-auto">
                          {selectedField.options?.map((opt, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={opt.label}
                                onChange={(e) => updateOption(i, 'label', e.target.value)}
                                placeholder="Label"
                                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => removeOption(i)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Form Settings Tab */}
            {inspectorTab === 'form' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Form Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FormCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="GENERAL">General</option>
                    <option value="CONTACT">Contact & Support</option>
                    <option value="FEEDBACK">Customer Feedback</option>
                    <option value="LEAD_GEN">Lead Generation</option>
                    <option value="ORDER_INQUIRY">Wholesale / Order Inquiry</option>
                    <option value="REGISTRATION">Event Registration</option>
                    <option value="SURVEY">Survey & Poll</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Form Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as FormStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="PUBLISHED">Published (Open to Submissions)</option>
                    <option value="DRAFT">Draft (Staff Only)</option>
                    <option value="ARCHIVED">Archived (Closed)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Description / Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description displayed at top of form..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Submit Button Text
                  </label>
                  <input
                    type="text"
                    value={settings.submitButtonText || 'Submit'}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, submitButtonText: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Success Action
                  </label>
                  <select
                    value={settings.successType || 'message'}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        successType: e.target.value as any,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="message">Display Confirmation Message</option>
                    <option value="redirect">Redirect to Custom URL</option>
                  </select>
                </div>

                {settings.successType === 'redirect' ? (
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Redirect URL
                    </label>
                    <input
                      type="text"
                      placeholder="https://yourstore.com/thank-you"
                      value={settings.redirectUrl || ''}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, redirectUrl: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Success Message
                    </label>
                    <textarea
                      rows={2}
                      value={settings.successMessage || ''}
                      onChange={(e) =>
                        setSettings((prev) => ({ ...prev, successMessage: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                )}

                {/* Theme Accent Color */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Theme Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    {['#3b82f6', '#10b981', '#6366f1', '#ec4899', '#f59e0b', '#0f172a'].map(
                      (color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, accentColor: color } as any,
                            }))
                          }
                          style={{ backgroundColor: color }}
                          className={`w-6 h-6 rounded-full transition-transform ${
                            settings.theme?.accentColor === color
                              ? 'scale-125 ring-2 ring-offset-2 ring-slate-400'
                              : 'hover:scale-110'
                          }`}
                        />
                      ),
                    )}
                  </div>
                </div>

                {/* Card Style */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Card Style
                  </label>
                  <select
                    value={settings.theme?.cardStyle || 'bordered'}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        theme: { ...prev.theme, cardStyle: e.target.value as any } as any,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="bordered">Standard Bordered</option>
                    <option value="elevated">Elevated Shadow</option>
                    <option value="flat">Flat Light</option>
                    <option value="glass">Glassmorphism</option>
                  </select>
                </div>

                {/* Google Form Integration */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                      Google Form Integration
                    </span>
                    {settings.googleFormUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({
                            ...prev,
                            googleFormUrl: '',
                          }))
                        }
                        className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Disconnect
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Paste a Google Form link or embed &lt;iframe&gt; snippet to render your Google Form wherever this form is placed.
                  </p>
                  <input
                    type="text"
                    value={settings.googleFormUrl || ''}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        googleFormUrl: e.target.value,
                      }))
                    }
                    placeholder="https://docs.google.com/forms/d/e/.../viewform"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px] focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {settings.googleFormUrl && (
                    normalizeGoogleFormUrl(settings.googleFormUrl) ? (
                      <p className="text-[10px] text-emerald-600 font-medium">
                        Valid Google Form URL connected
                      </p>
                    ) : (
                      <p className="text-[10px] text-rose-600 font-medium">
                        Please enter a valid Google Forms URL (docs.google.com/forms/... or forms.gle/...)
                      </p>
                    )
                  )}
                  {settings.googleFormUrl && (
                    <div>
                      <label className="text-[11px] font-medium text-slate-500 block mb-1">
                        Embed Height (px)
                      </label>
                      <input
                        type="number"
                        min={300}
                        max={2000}
                        value={settings.googleFormHeight || 640}
                        onChange={(e) =>
                          setSettings((prev) => ({
                            ...prev,
                            googleFormHeight: Number(e.target.value) || 640,
                          }))
                        }
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Form Submission & Access Rules */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Form Submission Rules</span>
                  </div>

                  {/* Built-in: Only 1 submission per person */}
                  <label className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settings.oneSubmissionPerPerson)}
                      onChange={(e) =>
                        setSettings((prev) => ({
                          ...prev,
                          oneSubmissionPerPerson: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 mt-0.5 rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                        Only 1 submission per person
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Prevents duplicate submissions from the same email, phone, or IP address.
                      </span>
                    </div>
                  </label>

                  {/* Existing Custom Rules */}
                  {(settings.customRules || []).length > 0 && (
                    <div className="space-y-2">
                      {(settings.customRules || []).map((rule) => (
                        <div
                          key={rule.id}
                          className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                              <input
                                type="checkbox"
                                checked={rule.enabled}
                                onChange={(e) =>
                                  setSettings((prev) => ({
                                    ...prev,
                                    customRules: (prev.customRules || []).map((r) =>
                                      r.id === rule.id ? { ...r, enabled: e.target.checked } : r
                                    ),
                                  }))
                                }
                                className="w-3.5 h-3.5 rounded text-blue-600"
                              />
                              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {rule.name}
                              </span>
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setSettings((prev) => ({
                                  ...prev,
                                  customRules: (prev.customRules || []).filter((r) => r.id !== rule.id),
                                }))
                              }
                              className="p-1 text-slate-400 hover:text-rose-600 rounded"
                              title="Delete Rule"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-[10px] text-slate-500 pl-5">
                            {rule.type === 'one_per_person' && 'Limit: 1 submission per person'}
                            {rule.type === 'unique_field' && `Unique field: ${rule.fieldName || 'any'}`}
                            {rule.type === 'field_regex' && `Regex on ${rule.fieldName || 'field'}: ${rule.value}`}
                            {rule.type === 'field_blocklist' && `Blocklist on ${rule.fieldName || 'field'}: ${rule.value}`}
                            {rule.type === 'max_submissions' && `Max total submissions: ${rule.value}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Create New Custom Rule */}
                  <div className="p-2.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                      + Create Custom Rule
                    </span>
                    <input
                      type="text"
                      value={newRule.name}
                      onChange={(e) => setNewRule((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Rule name (e.g. Only 1 entry per person)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px]"
                    />
                    <select
                      value={newRule.type}
                      onChange={(e) =>
                        setNewRule((prev) => ({ ...prev, type: e.target.value as FormRuleType }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px]"
                    >
                      <option value="one_per_person">Only 1 submission per person</option>
                      <option value="unique_field">Unique value per field (no duplicates)</option>
                      <option value="field_regex">Field must match Regex pattern</option>
                      <option value="field_blocklist">Block specific words / domains</option>
                      <option value="max_submissions">Maximum total form submissions</option>
                    </select>

                    {(newRule.type === 'unique_field' ||
                      newRule.type === 'field_regex' ||
                      newRule.type === 'field_blocklist') && (
                      <select
                        value={newRule.fieldName}
                        onChange={(e) =>
                          setNewRule((prev) => ({ ...prev, fieldName: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px]"
                      >
                        <option value="">Select target field...</option>
                        {fields
                          .filter((f) => f.type !== 'heading' && f.type !== 'divider' && f.type !== 'paragraph')
                          .map((f) => (
                            <option key={f.id} value={f.name}>
                              {f.label} ({f.name})
                            </option>
                          ))}
                      </select>
                    )}

                    {(newRule.type === 'field_regex' ||
                      newRule.type === 'field_blocklist' ||
                      newRule.type === 'max_submissions') && (
                      <input
                        type="text"
                        value={newRule.value}
                        onChange={(e) => setNewRule((prev) => ({ ...prev, value: e.target.value }))}
                        placeholder={
                          newRule.type === 'max_submissions'
                            ? 'Max submissions count (e.g. 100)'
                            : newRule.type === 'field_regex'
                              ? 'Regex pattern (e.g. @company\\.com$)'
                              : 'Comma-separated blocked terms (e.g. spam, test)'
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px]"
                      />
                    )}

                    <input
                      type="text"
                      value={newRule.errorMessage}
                      onChange={(e) =>
                        setNewRule((prev) => ({ ...prev, errorMessage: e.target.value }))
                      }
                      placeholder="Error message if violated (optional)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-[11px]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        const ruleName =
                          newRule.name.trim() ||
                          (newRule.type === 'one_per_person'
                            ? 'Only 1 submission per person'
                            : `Custom ${newRule.type} rule`);
                        const created: FormSubmissionRule = {
                          id: `rule_${Date.now()}`,
                          name: ruleName,
                          type: newRule.type,
                          enabled: true,
                          fieldName: newRule.fieldName || undefined,
                          value: newRule.value.trim() || undefined,
                          errorMessage: newRule.errorMessage.trim() || undefined,
                        };
                        setSettings((prev) => ({
                          ...prev,
                          customRules: [...(prev.customRules || []), created],
                        }));
                        setNewRule({
                          name: '',
                          type: 'one_per_person',
                          fieldName: '',
                          value: '',
                          errorMessage: '',
                        });
                      }}
                      className="w-full py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] flex items-center justify-center gap-1 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Rule
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Embed / Share Modal */}
      {form && (
        <EmbedShareModal
          form={liveFormObj}
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
        />
      )}
    </div>
  );
};
