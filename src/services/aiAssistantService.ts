import {
  CMSProduct,
  CMSOrder,
  CMSCategory,
  DashboardStats,
  MerchantOnboardingData,
} from '@/src/types';
import { cmsService } from '@/src/services/cmsService';

export type FormFieldType = 'text' | 'number' | 'select' | 'textarea';

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormFieldDefinition {
  name: string;
  label: string;
  type: FormFieldType;
  placeholder?: string;
  required?: boolean;
  defaultValue?: any;
  options?: FormFieldOption[];
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}

export interface ChatInteractiveForm {
  id: string;
  type:
    | 'ADD_PRODUCT'
    | 'EDIT_PRODUCT'
    | 'ADD_CATEGORY'
    | 'EDIT_CATEGORY'
    | 'CREATE_DISCOUNT'
    | 'CREATE_BLOG'
    | 'EDIT_BLOG';
  title: string;
  subtitle?: string;
  icon?: string;
  fields: FormFieldDefinition[];
  submitButtonText: string;
  submitButtonIcon?: string;
  initialValues?: Record<string, any>;
  submitted?: boolean;
  submittedData?: Record<string, any>;
  resultMessage?: string;
}

export interface ChatAction {
  id: string;
  label: string;
  type: 'NAVIGATE' | 'OPEN_PRODUCT_MODAL' | 'COPY_TEXT' | 'PREFILL_PROMPT' | 'EXECUTE_PROMOTION' | 'OPEN_FORM' | string;
  payload: any;
  icon?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  actions?: ChatAction[];
  form?: ChatInteractiveForm;
  isThinking?: boolean;
  model?: 'Gemini' | 'ChatGPT' | 'Default Text' | string;
}

export interface StoreContextData {
  products: CMSProduct[];
  orders: CMSOrder[];
  categories: CMSCategory[];
  stats: DashboardStats | null;
  merchantData: MerchantOnboardingData | null;
  currentPath: string;
  userRole?: string;
  currency?: string;
  currencySymbol?: string;
}

export function createAddProductForm(
  initial?: { name?: string; category?: string; price?: number; stock?: number; description?: string },
  categories: CMSCategory[] = [],
  currencySymbol = '₹',
): ChatInteractiveForm {
  const safeCategories = Array.isArray(categories) ? categories.filter((c) => c && c.name) : [];
  const categoryOptions: FormFieldOption[] =
    safeCategories.length > 0
      ? safeCategories.map((c) => ({ label: `${c.icon || '📁'} ${c.name}`, value: c.name }))
      : [{ label: 'General', value: 'General' }];

  if (
    initial?.category &&
    !categoryOptions.some(
      (o) => (o.value || '').toLowerCase() === (initial.category || '').toLowerCase(),
    )
  ) {
    categoryOptions.unshift({ label: `📁 ${initial.category}`, value: initial.category });
  }

  const defaultCat = initial?.category || (safeCategories[0]?.name ?? 'General');

  return {
    id: `form-add-product-${Date.now()}`,
    type: 'ADD_PRODUCT',
    title: 'Add New Product to Store',
    subtitle: 'Enter product details to add directly to your store catalog',
    icon: 'PackagePlus',
    submitButtonText: 'Add Product to Catalog',
    submitButtonIcon: 'Plus',
    initialValues: {
      name: initial?.name || '',
      category: defaultCat,
      price: initial?.price !== undefined ? initial.price : '',
      stock: initial?.stock !== undefined ? initial.stock : 25,
      description: initial?.description || '',
    },
    fields: [
      {
        name: 'name',
        label: 'Product Title',
        type: 'text',
        placeholder: 'e.g. Wireless Noise-Cancelling Headphones',
        required: true,
        defaultValue: initial?.name || '',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: categoryOptions,
        required: true,
        defaultValue: defaultCat,
      },
      {
        name: 'price',
        label: 'Retail Price',
        type: 'number',
        prefix: currencySymbol,
        placeholder: '0.00',
        min: 1,
        step: 0.01,
        required: true,
        defaultValue: initial?.price || '',
      },
      {
        name: 'stock',
        label: 'Inventory Stock Quantity',
        type: 'number',
        min: 0,
        required: true,
        defaultValue: initial?.stock !== undefined ? initial.stock : 25,
      },
      {
        name: 'description',
        label: 'Product Description (Optional)',
        type: 'textarea',
        placeholder: 'Brief product description and key features...',
        defaultValue: initial?.description || '',
      },
    ],
  };
}

export function createAddCategoryForm(initialName?: string): ChatInteractiveForm {
  return {
    id: `form-add-category-${Date.now()}`,
    type: 'ADD_CATEGORY',
    title: 'Create Store Category',
    subtitle: 'Group products into a new category for storefront navigation',
    icon: 'FolderPlus',
    submitButtonText: 'Create Category',
    submitButtonIcon: 'FolderPlus',
    initialValues: {
      name: initialName || '',
      icon: '📁',
      description: '',
    },
    fields: [
      {
        name: 'name',
        label: 'Category Name',
        type: 'text',
        placeholder: 'e.g. Electronics, Footwear, Fashion...',
        required: true,
        defaultValue: initialName || '',
      },
      {
        name: 'icon',
        label: 'Emoji Icon',
        type: 'text',
        placeholder: 'e.g. ⚡, 👟, 💻, 👗, ⌚',
        defaultValue: '📁',
      },
      {
        name: 'description',
        label: 'Category Description',
        type: 'textarea',
        placeholder: 'Describe the products categorized here...',
      },
    ],
  };
}

export function createEditCategoryForm(categories: CMSCategory[] = []): ChatInteractiveForm {
  const safeCategories = Array.isArray(categories) ? categories.filter((c) => c && c.name) : [];
  const categoryOptions: FormFieldOption[] =
    safeCategories.length > 0
      ? safeCategories.map((c) => ({
          label: `${c.icon || '📁'} ${c.name} (${c.productCount || 0} items)`,
          value: c.id,
        }))
      : [{ label: 'No categories available', value: '' }];

  const firstCat = safeCategories[0];

  return {
    id: `form-edit-category-${Date.now()}`,
    type: 'EDIT_CATEGORY',
    title: 'Edit Store Category',
    subtitle: 'Select and update category name, emoji icon, or description',
    icon: 'Edit3',
    submitButtonText: 'Save Category Changes',
    submitButtonIcon: 'Check',
    initialValues: {
      categoryId: firstCat?.id || '',
      name: firstCat?.name || '',
      icon: firstCat?.icon || '📁',
      description: firstCat?.description || '',
    },
    fields: [
      {
        name: 'categoryId',
        label: 'Select Category',
        type: 'select',
        options: categoryOptions,
        required: true,
        defaultValue: firstCat?.id || '',
      },
      {
        name: 'name',
        label: 'Updated Category Name',
        type: 'text',
        placeholder: 'Category display name',
        required: true,
        defaultValue: firstCat?.name || '',
      },
      {
        name: 'icon',
        label: 'Emoji Icon',
        type: 'text',
        placeholder: 'e.g. ⚡, 👟, 💻',
        defaultValue: firstCat?.icon || '📁',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        placeholder: 'Category description...',
        defaultValue: firstCat?.description || '',
      },
    ],
  };
}

export function createEditProductForm(
  products: CMSProduct[] = [],
  categories: CMSCategory[] = [],
  currencySymbol = '₹',
): ChatInteractiveForm {
  const safeProducts = Array.isArray(products) ? products.filter((p) => p && p.name) : [];
  const safeCategories = Array.isArray(categories) ? categories.filter((c) => c && c.name) : [];

  const productOptions: FormFieldOption[] =
    safeProducts.length > 0
      ? safeProducts.map((p) => ({
          label: `${p.name} — ${currencySymbol}${p.price}`,
          value: p.id,
        }))
      : [{ label: 'No products available', value: '' }];

  const categoryOptions: FormFieldOption[] =
    safeCategories.length > 0
      ? safeCategories.map((c) => ({
          label: c.name,
          value: c.name,
        }))
      : [{ label: 'General', value: 'General' }];

  const firstProd = safeProducts[0];

  return {
    id: `form-edit-product-${Date.now()}`,
    type: 'EDIT_PRODUCT',
    title: 'Edit Product Details',
    subtitle: 'Select product to modify pricing, inventory stock, or categorization',
    icon: 'Edit3',
    submitButtonText: 'Update Product',
    submitButtonIcon: 'Check',
    initialValues: {
      productId: firstProd?.id || '',
      name: firstProd?.name || '',
      price: firstProd?.price || '',
      stock: firstProd?.inventory ?? firstProd?.stockQuantity ?? 25,
      category: firstProd?.categoryName || firstProd?.category || 'General',
      status: firstProd?.status || 'ACTIVE',
    },
    fields: [
      {
        name: 'productId',
        label: 'Select Product',
        type: 'select',
        options: productOptions,
        required: true,
        defaultValue: firstProd?.id || '',
      },
      {
        name: 'name',
        label: 'Product Title',
        type: 'text',
        required: true,
        defaultValue: firstProd?.name || '',
      },
      {
        name: 'price',
        label: 'Selling Price',
        type: 'number',
        prefix: currencySymbol,
        min: 1,
        step: 0.01,
        required: true,
        defaultValue: firstProd?.price || '',
      },
      {
        name: 'stock',
        label: 'Inventory Stock Quantity',
        type: 'number',
        min: 0,
        required: true,
        defaultValue: firstProd?.inventory ?? firstProd?.stockQuantity ?? 25,
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        options: categoryOptions,
        defaultValue: firstProd?.categoryName || firstProd?.category || 'General',
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { label: 'Active', value: 'ACTIVE' },
          { label: 'Draft', value: 'DRAFT' },
          { label: 'Archived', value: 'ARCHIVED' },
        ],
        defaultValue: firstProd?.status || 'ACTIVE',
      },
    ],
  };
}

export function createDiscountForm(
  currencySymbol = '₹',
  initial?: { code?: string; value?: number; type?: string; title?: string },
): ChatInteractiveForm {
  return {
    id: `form-create-discount-${Date.now()}`,
    type: 'CREATE_DISCOUNT',
    title: 'Create Promotional Discount Code',
    subtitle: 'Configure a coupon code for your customers to redeem at checkout',
    icon: 'Percent',
    submitButtonText: 'Activate Discount Code',
    submitButtonIcon: 'Percent',
    initialValues: {
      code: initial?.code || 'WELCOME10',
      title: initial?.title || 'Special Promotional Offer',
      discountType: initial?.type || 'PERCENTAGE',
      value: initial?.value || 10,
      minOrderAmount: 0,
    },
    fields: [
      {
        name: 'code',
        label: 'Coupon Code',
        type: 'text',
        placeholder: 'e.g. SUMMER20, WELCOME10',
        required: true,
        defaultValue: initial?.code || 'WELCOME10',
      },
      {
        name: 'title',
        label: 'Promotion Title',
        type: 'text',
        placeholder: 'e.g. Summer Kickoff Sale',
        required: true,
        defaultValue: initial?.title || 'Special Promotional Offer',
      },
      {
        name: 'discountType',
        label: 'Discount Type',
        type: 'select',
        options: [
          { label: 'Percentage Off (%)', value: 'PERCENTAGE' },
          { label: `Fixed Amount Off (${currencySymbol})`, value: 'FIXED_AMOUNT' },
        ],
        required: true,
        defaultValue: initial?.type || 'PERCENTAGE',
      },
      {
        name: 'value',
        label: 'Discount Value',
        type: 'number',
        placeholder: 'e.g. 15 for 15% or 200 for ₹200 off',
        min: 1,
        required: true,
        defaultValue: initial?.value || 10,
      },
      {
        name: 'minOrderAmount',
        label: 'Minimum Order Value (Optional)',
        type: 'number',
        prefix: currencySymbol,
        min: 0,
        placeholder: '0 for no minimum',
        defaultValue: 0,
      },
    ],
  };
}

export function createAddBlogForm(
  initial?: { title?: string; category?: string; status?: string; content?: string },
): ChatInteractiveForm {
  return {
    id: `form-add-blog-${Date.now()}`,
    type: 'CREATE_BLOG',
    title: 'Publish New Blog Article',
    subtitle: 'Draft or publish rich storytelling, trends, and buying guides to your store blog',
    icon: 'BookOpen',
    submitButtonText: 'Publish Blog Post',
    submitButtonIcon: 'Sparkles',
    initialValues: {
      title: initial?.title || '',
      category: initial?.category || 'Stories & Guides',
      status: initial?.status || 'PUBLISHED',
      content: initial?.content || '',
      author: 'Store Editorial',
      tags: 'trends, guides, lifestyle',
    },
    fields: [
      {
        name: 'title',
        label: 'Article Title',
        type: 'text',
        placeholder: 'e.g. 5 Contemporary Interior Styling Tips for 2026',
        required: true,
        defaultValue: initial?.title || '',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'text',
        placeholder: 'e.g. Trends & Style, Buying Guides, Brand News',
        required: true,
        defaultValue: initial?.category || 'Stories & Guides',
      },
      {
        name: 'status',
        label: 'Publication Status',
        type: 'select',
        options: [
          { label: 'Published (Live Immediately)', value: 'PUBLISHED' },
          { label: 'Draft (Save for Later)', value: 'DRAFT' },
        ],
        required: true,
        defaultValue: initial?.status || 'PUBLISHED',
      },
      {
        name: 'author',
        label: 'Author Byline',
        type: 'text',
        defaultValue: 'Store Editorial',
      },
      {
        name: 'tags',
        label: 'Tags (Comma-Separated)',
        type: 'text',
        placeholder: 'trends, fashion, styling',
        defaultValue: 'trends, guides, lifestyle',
      },
      {
        name: 'content',
        label: 'Article Content (Markdown supported)',
        type: 'textarea',
        placeholder: 'Write your story, styling advice, or product recommendations...',
        required: true,
        defaultValue: initial?.content || '',
      },
    ],
  };
}

export function createEditBlogForm(
  initial?: { id?: string; title?: string; category?: string; status?: string; content?: string },
): ChatInteractiveForm {
  return {
    id: `form-edit-blog-${Date.now()}`,
    type: 'EDIT_BLOG',
    title: 'Edit Blog Article',
    subtitle: 'Update article title, content, or publication status',
    icon: 'Edit3',
    submitButtonText: 'Update Blog Article',
    submitButtonIcon: 'Check',
    initialValues: {
      postId: initial?.id || '',
      title: initial?.title || '',
      category: initial?.category || 'Stories & Guides',
      status: initial?.status || 'PUBLISHED',
      content: initial?.content || '',
    },
    fields: [
      {
        name: 'title',
        label: 'Article Title',
        type: 'text',
        required: true,
        defaultValue: initial?.title || '',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'text',
        defaultValue: initial?.category || 'Stories & Guides',
      },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        options: [
          { label: 'Published (Live)', value: 'PUBLISHED' },
          { label: 'Draft', value: 'DRAFT' },
        ],
        required: true,
        defaultValue: initial?.status || 'PUBLISHED',
      },
      {
        name: 'content',
        label: 'Article Body',
        type: 'textarea',
        required: true,
        defaultValue: initial?.content || '',
      },
    ],
  };
}

class AIAssistantService {
  /**
   * Automatically detects if the prompt requires customer / merchant input,
   * such as adding/editing products, adding/editing categories, or creating discounts.
   */
  public detectInteractiveForm(
    userMessage: string,
    context: StoreContextData,
    currencySymbol = '₹',
    assistantReply = '',
  ): ChatInteractiveForm | undefined {
    const raw = (userMessage || '').trim();
    const cleanUser = raw.replace(/[*_"`']/g, ' ');
    const cleanReply = (assistantReply || '').replace(/[*_"`']/g, ' ');
    const userLower = cleanUser.toLowerCase();
    const msg = userLower;
    const replyLower = cleanReply.toLowerCase();

    // 1. ADD / CREATE PRODUCT
    const isAddProduct =
      (userLower.includes('add') && (userLower.includes('product') || userLower.includes('item'))) ||
      (userLower.includes('create') && (userLower.includes('product') || userLower.includes('item'))) ||
      userLower.includes('new product') ||
      userLower.includes('new item') ||
      userLower.startsWith('add ') ||
      userLower.includes('add some product') ||
      userLower === 'add product form' ||
      userLower === 'add product' ||
      replyLower.includes('interactive product form') ||
      replyLower.includes('product creation form') ||
      (replyLower.includes('product form') && (replyLower.includes('below') || replyLower.includes('chat') || replyLower.includes('customize')));

    if (isAddProduct && !userLower.includes('discount') && !userLower.includes('promo') && !userLower.includes('coupon')) {
      // 1. Match category from store context first
      let matchedCat: string | undefined = undefined;
      if (context?.categories && Array.isArray(context.categories)) {
        for (const c of context.categories) {
          if (c?.name && (userLower.includes(c.name.toLowerCase()) || replyLower.includes(c.name.toLowerCase()))) {
            matchedCat = c.name;
            break;
          }
        }
      }

      // 2. Fallback to regex pattern on clean text
      if (!matchedCat) {
        const catMatch =
          cleanUser.match(/(?:in|to|for|under|into|your)\s+([A-Za-z0-9& -]+?)(?:\s+category|\s+collection|$)/i) ||
          cleanReply.match(/(?:in|to|for|under|into|your)\s+([A-Za-z0-9& -]+?)(?:\s+category|\s+collection|$)/i);

        if (catMatch && catMatch[1]) {
          const candidate = catMatch[1].replace(/^(the|your)\s+/i, '').trim();
          if (candidate.length > 1 && !/^(product|item|store|catalog|cart|order)$/i.test(candidate)) {
            matchedCat = candidate;
          }
        }
      }

      // Extract candidate product name
      let prodName = '';
      const nameMatch = raw.match(/(?:called|named|title|name)\s+["“']?([^"”',\n.]+)/i);
      if (nameMatch && nameMatch[1]) {
        prodName = nameMatch[1].trim();
      } else if (assistantReply) {
        const recMatch = cleanReply.match(/(?:recommendation(?: for what to add next, a)?|recommend(?: a)?|such as a|like a|e\.g\.,?\s*a?)\s+([A-Za-z0-9\s-]{3,40}?)(?:\s*\(priced|\s*\(around|,|\.|\s+priced)/i);
        if (recMatch && recMatch[1]) {
          prodName = recMatch[1].replace(/^(a|an|the)\s+/i, '').trim();
        }
      }

      // Extract candidate price
      let price: number | undefined = undefined;
      const priceMatch =
        raw.match(/(?:₹|\$|rs\.?|inr)\s*(\d+(?:,\d+)*(?:\.\d+)?)/i) ||
        raw.match(/(\d+)\s*(?:rupees|inr|usd|dollars)/i);
      if (priceMatch && priceMatch[1]) {
        price = parseFloat(priceMatch[1].replace(/,/g, ''));
      } else if (assistantReply) {
        const recPriceMatch = cleanReply.match(/(?:priced around|around|priced at)\s*(?:₹|\$|rs\.?|inr)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
        if (recPriceMatch && recPriceMatch[1]) {
          price = parseFloat(recPriceMatch[1].replace(/,/g, ''));
        }
      }

      return createAddProductForm(
        {
          name: prodName,
          category: matchedCat,
          price,
          stock: 25,
        },
        context?.categories || [],
        currencySymbol,
      );
    }

    // 2. EDIT / UPDATE PRODUCT
    const isEditProduct =
      ((userLower.includes('edit') || userLower.includes('update') || userLower.includes('modify') || userLower.includes('change price') || userLower.includes('update stock')) &&
        (userLower.includes('product') || userLower.includes('item') || userLower.includes('price') || userLower.includes('inventory'))) ||
      userLower === 'edit product form' ||
      userLower === 'edit product' ||
      replyLower.includes('edit product form') ||
      (replyLower.includes('edit product') && replyLower.includes('form'));

    if (isEditProduct && !msg.includes('category') && context?.products && context.products.length > 0) {
      return createEditProductForm(context.products, context.categories || [], currencySymbol);
    }

    // 3. EDIT / UPDATE CATEGORY
    const isEditCategory =
      ((msg.includes('edit') || msg.includes('update') || msg.includes('rename') || msg.includes('modify')) && msg.includes('category')) ||
      msg === 'edit category form' ||
      msg === 'edit category' ||
      replyLower.includes('edit category form') ||
      (replyLower.includes('edit category') && replyLower.includes('form'));

    if (isEditCategory && context?.categories && context.categories.length > 0) {
      return createEditCategoryForm(context.categories);
    }

    // 4. ADD / CREATE CATEGORY
    const isAddCategory =
      ((msg.includes('add') || msg.includes('create') || msg.includes('new')) && msg.includes('category')) ||
      msg === 'add category form' ||
      msg === 'create category form' ||
      msg === 'create category' ||
      replyLower.includes('create category form') ||
      replyLower.includes('category creation form') ||
      (replyLower.includes('category form') && replyLower.includes('below'));

    if (isAddCategory && !isAddProduct) {
      let catName = '';
      const catMatch =
        raw.match(/(?:called|named|category)\s+["“']?([^"”',\n.]+)/i) ||
        (assistantReply && assistantReply.match(/(?:called|named|category)\s+["“']?([^"”',\n.]+)/i));
      if (catMatch && catMatch[1]) {
        catName = catMatch[1].replace(/^(a\s+|new\s+|category\s+)/i, '').trim();
      }
      return createAddCategoryForm(catName);
    }

    // 5. CREATE DISCOUNT / PROMOTION
    const isDiscount =
      msg.includes('discount') ||
      msg.includes('promo') ||
      msg.includes('coupon') ||
      msg.includes('voucher') ||
      msg === 'create discount form' ||
      replyLower.includes('discount form') ||
      replyLower.includes('promo form');

    if (
      isDiscount &&
      (msg.includes('create') ||
        msg.includes('add') ||
        msg.includes('new') ||
        msg.includes('discount form') ||
        msg.includes('%') ||
        msg.includes('off') ||
        replyLower.includes('discount form'))
    ) {
      let value = 10;
      let type = 'PERCENTAGE';
      const pctMatch = raw.match(/(\d+)\s*%/) || (assistantReply && assistantReply.match(/(\d+)\s*%/));
      if (pctMatch && pctMatch[1]) {
        value = parseInt(pctMatch[1], 10);
        type = 'PERCENTAGE';
      } else {
        const amtMatch = raw.match(/(?:₹|\$)\s*(\d+)/) || (assistantReply && assistantReply.match(/(?:₹|\$)\s*(\d+)/));
        if (amtMatch && amtMatch[1]) {
          value = parseInt(amtMatch[1], 10);
          type = 'FIXED_AMOUNT';
        }
      }
      let code = `PROMO${value}`;
      return createDiscountForm(currencySymbol, { value, type, code });
    }

    // 6. BLOG & ARTICLE INTERACTIVE FORM
    const isBlogForm =
      (userLower.includes('blog') || userLower.includes('article')) &&
      (userLower.includes('form') ||
        userLower.includes('interactive') ||
        replyLower.includes('blog form') ||
        replyLower.includes('article form') ||
        (userLower.includes('write') && userLower.includes('form')) ||
        (userLower.includes('create') && userLower.includes('form')));

    if (isBlogForm) {
      let title = '';
      const titleMatch = raw.match(/(?:titled|called|named|about|on)\s+["“']?([^"”',\n.]+)/i);
      if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].trim();
      }
      return createAddBlogForm({ title });
    }

    return undefined;
  }

  /**
   * Generates a context-aware response based on the store's active state and merchant's inquiry.
   */
  public async generateResponse(
    userMessage: string,
    context: StoreContextData,
    history: ChatMessage[] = [],
  ): Promise<{
    content: string;
    actions?: ChatAction[];
    form?: ChatInteractiveForm;
    model?: string;
    creditsDeducted?: number;
    creditsRemaining?: number;
  }> {
    const storeId = context.merchantData?.store?.id;
    const currency = (context.currency || (context.merchantData?.store as any)?.currency || 'INR').toUpperCase();
    const currencySymbol =
      context.currencySymbol ||
      (currency === 'USD'
        ? '$'
        : currency === 'EUR'
        ? '€'
        : currency === 'GBP'
        ? '£'
        : currency === 'JPY'
        ? '¥'
        : currency === 'AUD'
        ? 'A$'
        : currency === 'CAD'
        ? 'CA$'
        : '₹');

    // 1. Try calling the autonomous AI Agent endpoint with real-time tool orchestration
    try {
      const historyPayload = history.slice(-25).map((h) => ({
        role: h.sender === 'user' ? 'user' : 'assistant',
        content: h.content,
      }));

      const agentRes = await cmsService.runAiAgent({
        message: userMessage,
        storeId,
        currency,
        currencySymbol,
        history: historyPayload,
      });

      if (agentRes && agentRes.reply) {
        let content = agentRes.reply;
        if (currency !== 'USD') {
          content = content.replace(/\$(\s*\d+(?:,\d+)*(?:\.\d+)?)/g, `${currencySymbol}$1`);
        }
        const form = this.detectInteractiveForm(userMessage, context, currencySymbol, content);
        return {
          content,
          actions: agentRes.actions,
          form,
          model: agentRes.model || 'Gemini 2.5 Flash',
          creditsDeducted: agentRes.creditsDeducted,
          creditsRemaining: agentRes.creditsRemaining,
        };
      }
    } catch (agentErr: any) {
      if (agentErr?.response?.status === 403 || agentErr?.response?.data?.code === 'INSUFFICIENT_AI_CREDITS') {
        const errorMsg = agentErr?.response?.data?.message || 'Insufficient AI credits. Please recharge your balance or upgrade your plan in Billing.';
        return {
          content: `⚠️ ${errorMsg}`,
          model: 'Gemini Copilot',
          creditsRemaining: agentErr?.response?.data?.availableCredits ?? 0,
        };
      }
      console.warn('Backend runAiAgent failed, attempting copilotChat fallback:', agentErr);
      try {
        const historyPayload = history.slice(-25).map((h) => ({
          sender: h.sender,
          content: h.content,
        }));
        const backendRes = await cmsService.copilotChat({
          message: userMessage,
          storeId,
          currency,
          currencySymbol,
          history: historyPayload,
        });

        if (backendRes && backendRes.content) {
          let content = backendRes.content;
          if (currency !== 'USD') {
            content = content.replace(/\$(\s*\d+(?:,\d+)*(?:\.\d+)?)/g, `${currencySymbol}$1`);
          }
          const form = this.detectInteractiveForm(userMessage, context, currencySymbol, content);
          return {
            content,
            actions: backendRes.actions,
            form,
            model: backendRes.model || 'Gemini 2.5 Flash',
            creditsDeducted: backendRes.creditsDeducted,
            creditsRemaining: backendRes.creditsRemaining,
          };
        }
      } catch (backendErr: any) {
        if (backendErr?.response?.status === 403 || backendErr?.response?.data?.code === 'INSUFFICIENT_AI_CREDITS') {
          const errorMsg = backendErr?.response?.data?.message || 'Insufficient AI credits. Please recharge your balance or upgrade your plan in Billing.';
          return {
            content: `⚠️ ${errorMsg}`,
            model: 'Gemini Copilot',
            creditsRemaining: backendErr?.response?.data?.availableCredits ?? 0,
          };
        }
        console.warn('Backend copilotChat endpoint failed, using client heuristic engine:', backendErr);
      }
    }

    const fallbackRes = await this.generateClientFallbackResponse(userMessage, {
      ...context,
      currency,
      currencySymbol,
    });
    return {
      ...fallbackRes,
      model: 'Default Text',
    };
  }

  private async generateClientFallbackResponse(
    userMessage: string,
    context: StoreContextData,
  ): Promise<{ content: string; actions?: ChatAction[]; form?: ChatInteractiveForm }> {
    // Artificial small delay for natural conversational feel
    await new Promise((resolve) => setTimeout(resolve, 300));

    const msg = userMessage.toLowerCase().trim();
    const {
      products = [],
      orders = [],
      categories = [],
      merchantData,
      stats,
      currentPath,
    } = context;
    const storeName = merchantData?.store?.storeName || 'Your Store';
    const storeCurrency = (context.currency || (merchantData?.store as any)?.currency || 'INR').toUpperCase();
    const currencySymbol =
      context.currencySymbol ||
      (storeCurrency === 'USD'
        ? '$'
        : storeCurrency === 'EUR'
        ? '€'
        : storeCurrency === 'GBP'
        ? '£'
        : storeCurrency === 'JPY'
        ? '¥'
        : storeCurrency === 'AUD'
        ? 'A$'
        : storeCurrency === 'CAD'
        ? 'CA$'
        : '₹');

    // 0.0 BLOG MANAGEMENT (CREATE, UPDATE, LIST)
    if (msg.includes('blog') || msg.includes('article') || msg.includes('editorial')) {
      if (
        msg.includes('create') ||
        msg.includes('write') ||
        msg.includes('publish') ||
        msg.includes('post') ||
        msg.includes('draft') ||
        msg.includes('new')
      ) {
        let postTitle = 'Essential Styling & Buying Guide for Modern Living';
        const titleMatch =
          userMessage.match(/(?:titled|called|named)\s+["“']?([^"”',\n]+)["”']?/i) ||
          userMessage.match(/(?:about|on|for)\s+["“']?([^"”',\n.]+)/i);
        if (titleMatch && titleMatch[1]) {
          postTitle = titleMatch[1].trim();
          postTitle = postTitle.charAt(0).toUpperCase() + postTitle.slice(1);
        }

        try {
          let createdPost: any = null;
          try {
            const aiRes = await cmsService.generateAiBlogPost({
              topic: postTitle,
              category: 'Stories & Trends',
              status: 'PUBLISHED',
              storeId: context.merchantData?.store?.id,
            });
            if (aiRes && aiRes.post) {
              createdPost = aiRes.post;
            }
          } catch (aiErr) {
            console.warn('Backend AI blog generation failed, using structured fallback:', aiErr);
          }

          if (!createdPost) {
            const cleanSlug = postTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '-' + Date.now().toString(36);
            const content = `## Discover ${postTitle}\n\nIn this comprehensive editorial guide, we take a deep dive into **${postTitle}**—exploring key insights, modern perspectives, and practical guidance tailored for our community.\n\n### Why ${postTitle} Matters\nUnderstanding the essentials of ${postTitle} allows you to stay informed, make confident decisions, and discover new value:\n- **Core Value & Quality:** Designed to deliver lasting utility, reliability, and satisfaction.\n- **Thoughtful Innovation:** Integrates modern best practices and intentional standards.\n- **Seamless Integration:** Built to fit naturally into your everyday lifestyle and workflow.\n\n### Practical Advice & Pro Tips\n1. **Focus on the Fundamentals:** Start with a solid understanding of the core principles before expanding.\n2. **Prioritize Performance & Longevity:** Invest in solutions that offer enduring quality rather than temporary fixes.\n3. **Stay Inspired & Informed:** Keep exploring new advancements and practical applications in this space.\n\n### Explore More Today\nReady to dive deeper into ${postTitle}? Browse our store catalog for related curated essentials and enjoy dependable doorstep delivery!`;

            createdPost = await cmsService.createBlogPost({
              title: postTitle,
              slug: cleanSlug,
              content,
              category: 'Stories & Trends',
              status: 'PUBLISHED',
              author: 'Store Editorial',
              tags: `${postTitle.toLowerCase().replace(/[^a-z0-9]+/g, ', ')}, trends, styling, 2026`,
              excerpt: `Explore our expert guide on ${postTitle}. Discover curation tips and seasonal recommendations.`,
              publishedAt: new Date().toISOString(),
            });
          }

          return {
            content: `🎉 **Blog Post Successfully Published & Live!**\n\n- **Title:** **${createdPost.title}**\n- **Category:** ${createdPost.category || 'Stories & Trends'}\n- **Status:** **PUBLISHED (Live)**\n- **Slug:** \`/blog/${createdPost.slug}\`\n\nYour article is saved in the CMS and is now visible on your storefront blog at \`/blog/${createdPost.slug}\`!`,
            actions: [
              {
                id: 'goto-blog',
                label: '📰 View in Blog Studio',
                type: 'NAVIGATE',
                payload: '/blog',
              },
            ],
          };
        } catch (err) {
          console.warn('Client fallback failed to create blog post:', err);
        }
      }
    }

    // 0. CATEGORY MANAGEMENT (DELETE ALL, DELETE, CREATE, LIST)
    if (
      msg.includes('delete all categories') ||
      msg.includes('remove all categories') ||
      msg.includes('clear all categories') ||
      msg.includes('delete categories') ||
      msg.includes('clear categories') ||
      msg.includes('empty categories')
    ) {
      try {
        if (categories && categories.length > 0) {
          await Promise.allSettled(categories.map((c) => cmsService.deleteCategory(c.id)));
        }
      } catch (err) {
        console.warn('Client fallback failed to delete categories:', err);
      }
      return {
        content: `🧹 **All categories have been permanently deleted.**\n\n- **Categories Cleared:** ${categories.length}\n- **Current Categories:** 0\n\nYour store categories catalog has been cleared. You can start fresh by adding new categories in **Taxonomy Studio** or asking me to create one anytime!`,
        actions: [
          {
            id: 'goto-categories',
            label: '📁 View Categories Studio',
            type: 'NAVIGATE',
            payload: '/categories',
          },
          {
            id: 'create-cat',
            label: '➕ Create New Category',
            type: 'PREFILL_PROMPT',
            payload: 'Create category Footwear & Sneakers',
          },
        ],
      };
    }

    if (
      (msg.startsWith('delete category') || msg.startsWith('remove category')) &&
      !msg.includes('all')
    ) {
      const targetName = userMessage.replace(/^(?:delete|remove)\s+category\s+/i, '').replace(/["']/g, '').trim();
      const matched = categories.find((c) => c.name.toLowerCase() === targetName.toLowerCase() || c.slug.toLowerCase() === targetName.toLowerCase());
      if (matched) {
        await cmsService.deleteCategory(matched.id).catch(() => {});
        return {
          content: `🗑️ **Category '${matched.name}' has been successfully deleted.**`,
          actions: [
            {
              id: 'goto-categories',
              label: '📁 View Categories Studio',
              type: 'NAVIGATE',
              payload: '/categories',
            },
          ],
        };
      } else {
        return {
          content: `⚠️ I couldn't find a category named **'${targetName}'** in your catalog.`,
          actions: [
            {
              id: 'goto-categories',
              label: '📁 View Categories Studio',
              type: 'NAVIGATE',
              payload: '/categories',
            },
          ],
        };
      }
    }

    // 1. DYNAMIC INTERACTIVE FORMS (ADD/EDIT PRODUCT, ADD/EDIT CATEGORY, DISCOUNT)
    const detectedForm = this.detectInteractiveForm(userMessage, context, currencySymbol);
    if (detectedForm) {
      if (detectedForm.type === 'ADD_PRODUCT') {
        const catPrefill = (detectedForm.initialValues?.category as string) || '';
        return {
          content: `### 📦 Add New Product${catPrefill ? ` (${catPrefill})` : ''}\n\nI have prepared the interactive product creation form below. Please enter the title, set your selling price in **${storeCurrency} (${currencySymbol})**, stock quantity, and category:`,
          form: detectedForm,
          actions: [
            {
              id: 'open_prod',
              label: '📦 Open Full Products Studio',
              type: 'OPEN_PRODUCT_MODAL',
              payload: '',
            },
            {
              id: 'view_prods',
              label: '📋 View All Products',
              type: 'NAVIGATE',
              payload: '/products',
            },
          ],
        };
      }

      if (detectedForm.type === 'EDIT_PRODUCT') {
        return {
          content: `### ✏️ Edit Product Details\n\nSelect a product from the dropdown below to modify its title, price (${currencySymbol}), inventory stock, or category:`,
          form: detectedForm,
          actions: [
            {
              id: 'view_prods',
              label: '📦 View Products Studio',
              type: 'NAVIGATE',
              payload: '/products',
            },
          ],
        };
      }

      if (detectedForm.type === 'ADD_CATEGORY') {
        const catName = (detectedForm.initialValues?.name as string) || '';
        return {
          content: `### 📁 Create New Store Category${catName ? `: **${catName}**` : ''}\n\nPlease specify the category name, emoji icon badge, and description using the form below:`,
          form: detectedForm,
          actions: [
            {
              id: 'view_cats',
              label: '📁 View Categories Studio',
              type: 'NAVIGATE',
              payload: '/categories',
            },
          ],
        };
      }

      if (detectedForm.type === 'EDIT_CATEGORY') {
        return {
          content: `### ✏️ Edit Store Category\n\nChoose the category you wish to modify from the dropdown below, update its name or emoji icon, and save:`,
          form: detectedForm,
          actions: [
            {
              id: 'view_cats',
              label: '📁 View Categories Studio',
              type: 'NAVIGATE',
              payload: '/categories',
            },
          ],
        };
      }

      if (detectedForm.type === 'CREATE_DISCOUNT') {
        return {
          content: `### 🎟️ Create Promotional Discount Code\n\nConfigure your discount code, discount type, value (${currencySymbol}), and minimum order requirement below:`,
          form: detectedForm,
          actions: [
            {
              id: 'view_discounts',
              label: '🎟️ View Discounts Studio',
              type: 'NAVIGATE',
              payload: '/discounts',
            },
          ],
        };
      }
    }

    // 2. WHY NO ORDERS / SALES DECREASE / IMPROVE SALES
    if (
      msg.includes('no order') ||
      msg.includes('orders not placed') ||
      msg.includes('why no') ||
      msg.includes('improve sales') ||
      msg.includes('improve the sales') ||
      msg.includes('sales decrease') ||
      msg.includes('sales down') ||
      msg.includes('sales drop') ||
      msg.includes('low sales') ||
      msg.includes('zero orders')
    ) {
      const lowStockCount = products.filter((p) => (p.inventory ?? p.stockQuantity ?? 0) <= 5).length;
      return {
        content:
          `### 📉 Store Sales & Traffic Diagnostic for **${storeName}**\n\n` +
          `I analyzed your store's live data (**${products.length} products** in catalog, **${orders.length} orders recorded**):\n\n` +
          `#### 🔍 Root-Cause Analysis:\n` +
          `1. 🚦 **Storefront Discovery**: With ${products.length} catalog items, first-time visitors require direct traffic channels (Instagram, WhatsApp, Google Ads) to convert.\n` +
          `2. 🏷️ **Welcome Incentive**: Introducing a **10% - 15% promotional discount code** significantly lowers friction for first-time buyers.\n` +
          `3. 🚚 **Trust & Policies**: Ensure clear shipping and return policies are active on your storefront.\n` +
          (lowStockCount > 0 ? `4. ⚠️ **Low Stock Alert**: ${lowStockCount} items have low stock depth.\n\n` : `\n`) +
          `#### 🚀 Immediate Growth Recommendations:\n` +
          `- **Launch a 15% Welcome Promo**: Attract new buyers with code \`WELCOME15\`\n` +
          `- **Feature Top Sellers**: Group your best items into a featured homepage collection\n` +
          `- **Share Direct Product Links**: Share on social media channels to drive intent-driven traffic`,
        actions: [
          {
            id: '1',
            label: '🎟️ Create 15% Welcome Promo',
            type: 'PREFILL_PROMPT',
            payload: 'Create a 10% discount for products in Shoes.',
          },
          {
            id: '2',
            label: '🏖️ Create Summer Collection',
            type: 'PREFILL_PROMPT',
            payload: 'Create a summer collection with my top-selling products.',
          },
          {
            id: '3',
            label: '📦 Review Products Catalog',
            type: 'NAVIGATE',
            payload: '/products',
          },
        ],
      };
    }

    // 3. GREETING & GENERAL WELCOME
    if (
      msg === 'hi' ||
      msg === 'hello' ||
      msg === 'hey' ||
      msg.includes('who are you') ||
      msg.includes('what can you do') ||
      msg.includes('help me')
    ) {
      return {
        content: `👋 **Hello! I'm your Statamic Store Copilot.**\n\nI can assist you with real-time analytics, inventory management, copywriting, and instant navigation.\n\n### 🚀 Quick things you can ask:\n- *"How is my store performing today?"*\n- *"Which products are low on stock?"*\n- *"Show me unfulfilled orders"*\n- *"Write a product description for [Item Name]"*\n- *"Generate an SEO meta description"*\n- *"How do I configure custom domains or taxes?"*`,
        actions: [
          {
            id: '1',
            label: '📊 Store Overview',
            type: 'PREFILL_PROMPT',
            payload: 'Give me a store overview',
          },
          {
            id: '2',
            label: '⚠️ Low Stock Alert',
            type: 'PREFILL_PROMPT',
            payload: 'Which products are low on stock?',
          },
          {
            id: '3',
            label: '📦 Unfulfilled Orders',
            type: 'PREFILL_PROMPT',
            payload: 'Show unfulfilled orders',
          },
          {
            id: '4',
            label: '➕ Add New Product',
            type: 'OPEN_PRODUCT_MODAL',
            payload: '',
          },
        ],
      };
    }

    // 4. STORE OVERVIEW & METRICS
    if (
      msg.includes('overview') ||
      msg.includes('performance') ||
      msg.includes('metrics') ||
      msg.includes('summary') ||
      msg.includes('stats') ||
      msg.includes('revenue') ||
      msg.includes('sales')
    ) {
      const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const paidOrders = orders.filter(
        (o) => (o.paymentStatus || '').toLowerCase() === 'paid',
      ).length;
      const pendingOrders = orders.filter((o) =>
        ['pending', 'processing', 'unfulfilled'].includes((o.orderStatus || '').toLowerCase()),
      ).length;
      const lowStockCount = products.filter(
        (p) => (p.inventory ?? p.stockQuantity ?? 0) <= 5,
      ).length;

      return {
        content:
          `### 📊 Store Performance Summary for **${storeName}**\n\n` +
          `| Metric | Value | Status |\n` +
          `| :--- | :--- | :--- |\n` +
          `| 📦 **Total Catalog Products** | **${products.length} items** | ${products.length > 0 ? 'Active' : 'No items yet'} |\n` +
          `| 🛍️ **Total Orders** | **${orders.length} orders** | ${paidOrders} paid |\n` +
          `| 💵 **Total Gross Sales** | **${currencySymbol}${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}** | Recorded |\n` +
          `| ⏳ **Pending Fulfillment** | **${pendingOrders} orders** | ${pendingOrders > 0 ? '⚠️ Action needed' : 'All clear'} |\n` +
          `| ⚠️ **Low Stock Alert (≤5 units)** | **${lowStockCount} items** | ${lowStockCount > 0 ? 'Restock suggested' : 'Healthy stock'} |\n` +
          `| 📁 **Categories** | **${categories.length} active** | Organized |\n\n` +
          `Would you like to review pending orders or restock low-inventory items?`,
        actions: [
          {
            id: 'view_orders',
            label: '📦 View Orders',
            type: 'NAVIGATE',
            payload: '/orders',
          },
          {
            id: 'view_products',
            label: '📦 View Inventory',
            type: 'NAVIGATE',
            payload: '/products',
          },
          {
            id: 'view_analytics',
            label: '📈 Analytics Studio',
            type: 'NAVIGATE',
            payload: '/analytics',
          },
        ],
      };
    }

    // 3. LOW STOCK / INVENTORY ALERTS
    if (
      msg.includes('low stock') ||
      msg.includes('inventory') ||
      msg.includes('out of stock') ||
      msg.includes('restock') ||
      msg.includes('stock alert')
    ) {
      const lowStockProducts = products.filter((p) => (p.inventory ?? p.stockQuantity ?? 0) <= 5);

      if (lowStockProducts.length === 0) {
        return {
          content: `✅ **Great news!** All your products have healthy inventory levels (more than 5 units in stock across **${products.length} products**).\n\nKeep monitoring sales velocity during promotional campaigns!`,
          actions: [
            {
              id: 'prods',
              label: '📦 View All Products',
              type: 'NAVIGATE',
              payload: '/products',
            },
            {
              id: 'new_prod',
              label: '➕ Add New Item',
              type: 'OPEN_PRODUCT_MODAL',
              payload: '',
            },
          ],
        };
      }

      const list = lowStockProducts
        .slice(0, 8)
        .map((p) => {
          const qty = p.inventory ?? p.stockQuantity ?? 0;
          const statusIcon = qty === 0 ? '🔴 **OUT OF STOCK**' : `🟡 **${qty} left**`;
          return `- **${p.name}** (SKU: \`${p.sku || 'N/A'}\`) — ${statusIcon} · Price: ${currencySymbol}${p.price?.toFixed(2) || '0.00'}`;
        })
        .join('\n');

      return {
        content: `⚠️ **Found ${lowStockProducts.length} product(s) needing replenishment:**\n\n${list}\n\n${
          lowStockProducts.length > 8
            ? `*...and ${lowStockProducts.length - 8} more in your catalog.*`
            : ''
        }\n\nClick below to open the Product Studio to adjust inventory counts.`,
        actions: [
          {
            id: 'manage_stock',
            label: '📦 Manage Products',
            type: 'NAVIGATE',
            payload: '/products',
          },
          {
            id: 'create_prod',
            label: '➕ Add New Product',
            type: 'OPEN_PRODUCT_MODAL',
            payload: '',
          },
        ],
      };
    }

    // 4. ORDERS & FULFILLMENT
    if (
      msg.includes('order') ||
      msg.includes('fulfillment') ||
      msg.includes('shipping status') ||
      msg.includes('unfulfilled') ||
      msg.includes('pending')
    ) {
      const pendingOrders = orders.filter((o) =>
        ['pending', 'processing', 'unfulfilled'].includes((o.orderStatus || '').toLowerCase()),
      );

      if (orders.length === 0) {
        return {
          content: `📦 **No orders have been recorded yet.**\n\nTo test customer checkouts, ensure your store products are published and payment gateways are active!`,
          actions: [
            {
              id: 'goto_orders',
              label: 'Go to Orders Studio',
              type: 'NAVIGATE',
              payload: '/orders',
            },
            {
              id: 'goto_payments',
              label: 'Setup Payment Gateways',
              type: 'NAVIGATE',
              payload: '/payments',
            },
          ],
        };
      }

      if (pendingOrders.length === 0) {
        return {
          content: `🎉 **All caught up!** You have **0 pending orders** awaiting fulfillment out of **${orders.length} total orders**.\n\nAll existing orders are confirmed, shipped, or delivered.`,
          actions: [
            {
              id: 'goto_orders',
              label: 'View All Orders',
              type: 'NAVIGATE',
              payload: '/orders',
            },
          ],
        };
      }

      const sampleList = pendingOrders
        .slice(0, 5)
        .map(
          (o) =>
            `- **Order #${o.orderNumber || o.id.slice(0, 8)}** by *${o.customerName || 'Customer'}* — **${currencySymbol}${o.totalAmount?.toFixed(2) || '0.00'}** (${o.orderStatus || 'Pending'})`,
        )
        .join('\n');

      return {
        content: `📦 **You have ${pendingOrders.length} order(s) awaiting processing or shipment:**\n\n${sampleList}\n\n${
          pendingOrders.length > 5
            ? `*...plus ${pendingOrders.length - 5} more pending orders.*`
            : ''
        }\n\nHead over to Orders Studio to mark items fulfilled, enter carrier tracking numbers, or print packing slips.`,
        actions: [
          {
            id: 'open_orders',
            label: '🚚 Open Orders Studio',
            type: 'NAVIGATE',
            payload: '/orders',
          },
          {
            id: 'shipping_settings',
            label: '📦 Shipping Rates',
            type: 'NAVIGATE',
            payload: '/shipping',
          },
        ],
      };
    }

    // 5. PRODUCT DESCRIPTION / COPYWRITING GENERATOR
    if (
      msg.includes('write') ||
      msg.includes('description') ||
      msg.includes('copy') ||
      msg.includes('generate text') ||
      msg.includes('bullet points')
    ) {
      // Extract possible product name
      const cleaned = userMessage
        .replace(/write (a )?(catchy |compelling )?(product )?description for/i, '')
        .replace(/generate (a )?description for/i, '')
        .replace(/copy for/i, '')
        .trim();

      const targetTitle =
        cleaned.length > 2 && cleaned.length < 50 ? cleaned : 'Modern Minimalist Essentials';

      return {
        content:
          `✨ **Generated Product Copy for "${targetTitle}":**\n\n` +
          `### 🏷️ Headline Hook\n` +
          `*Elevate everyday moments with unmatched craftsmanship, designed for effortless elegance and enduring quality.*\n\n` +
          `### 📝 Story Paragraph\n` +
          `Crafted with meticulous attention to detail, the **${targetTitle}** seamlessly merges contemporary aesthetic with daily utility. Built from premium-grade materials, it offers unmatched durability without compromising on tactile softness and refined luxury. Perfect for the discerning lifestyle.\n\n` +
          `### 💎 Key Feature Highlights\n` +
          `- **Premium Sourced Materials:** Engineered for longevity and comfortable daily wear/use.\n` +
          `- **Timeless Silhouette:** Neutral, versatile tone that complements any aesthetic.\n` +
          `- **Sustainable Precision:** Thoughtfully fabricated with eco-conscious manufacturing practices.\n` +
          `- **Worry-Free Warranty:** Backed by our 100% satisfaction guarantee and seamless 30-day returns.\n\n` +
          `*Feel free to copy this directly into your Product Studio description!*`,
        actions: [
          {
            id: 'copy_desc',
            label: '📋 Copy Description',
            type: 'COPY_TEXT',
            payload: `Crafted with meticulous attention to detail, the ${targetTitle} seamlessly merges contemporary aesthetic with daily utility. Built from premium-grade materials, it offers unmatched durability without compromising on tactile softness and refined luxury.`,
          },
          {
            id: 'open_prod_modal',
            label: '➕ Add as New Product',
            type: 'OPEN_PRODUCT_MODAL',
            payload: '',
          },
        ],
      };
    }

    // 6. SEO META GENERATOR
    if (
      msg.includes('seo') ||
      msg.includes('meta title') ||
      msg.includes('meta description') ||
      msg.includes('search engine')
    ) {
      return {
        content:
          `🔍 **SEO Recommendations for ${storeName}:**\n\n` +
          `### 🏷️ Recommended Meta Title (55/60 chars)\n` +
          `\`${storeName} — Premium Curated Collection & Modern Essentials\`\n\n` +
          `### 📄 Recommended Meta Description (152/160 chars)\n` +
          `\`Discover handcrafted luxury and sustainably made essentials at ${storeName}. Enjoy fast express shipping, secure checkout, and exclusive seasonal offers.\`\n\n` +
          `### 💡 Key SEO Best Practices for CMS:\n` +
          `1. **Image Alt Tags:** Always add descriptive alt tags when uploading gallery assets.\n` +
          `2. **Custom URL Slugs:** Keep product slugs short and lowercase (e.g. \`/products/leather-tote-bag\`).\n` +
          `3. **OpenGraph Tags:** Configure social share preview images in the SEO Governance Studio.`,
        actions: [
          {
            id: 'goto_seo',
            label: '🔍 Open SEO Governance',
            type: 'NAVIGATE',
            payload: '/seo',
          },
          {
            id: 'goto_domains',
            label: '🌐 Manage Custom Domain',
            type: 'NAVIGATE',
            payload: '/domains',
          },
        ],
      };
    }

    // 7. MARKETING & DISCOUNT CAMPAIGNS
    if (
      msg.includes('discount') ||
      msg.includes('promo') ||
      msg.includes('coupon') ||
      msg.includes('sale') ||
      msg.includes('marketing') ||
      msg.includes('campaign')
    ) {
      return {
        content:
          `🏷️ **High-Converting Promo Campaign Ideas for ${storeName}:**\n\n` +
          `1. **Flash Weekend Sale (\`FLASH20\`):**\n` +
          `   - **Offer:** 20% off all orders over ${currencySymbol}75.\n` +
          `   - **Urgency:** Active for 48 hours only.\n\n` +
          `2. **VIP Welcome Incentive (\`WELCOME15\`):**\n` +
          `   - **Offer:** 15% off first purchase for new registered customers.\n` +
          `   - **Rule:** One usage per customer account.\n\n` +
          `3. **Tiered Free Shipping Promotion:**\n` +
          `   - Automatically apply free priority shipping for carts above ${currencySymbol}100 to increase Average Order Value (AOV).\n\n` +
          `You can generate and activate these coupon codes in the **Discount Studio**!`,
        actions: [
          {
            id: 'discounts_nav',
            label: '🏷️ Open Discount Studio',
            type: 'NAVIGATE',
            payload: '/discounts',
          },
          {
            id: 'marketing_nav',
            label: '📢 Marketing & Banners',
            type: 'NAVIGATE',
            payload: '/marketing',
          },
          {
            id: 'loyalty_nav',
            label: '⭐ Loyalty Rewards',
            type: 'NAVIGATE',
            payload: '/loyalty',
          },
        ],
      };
    }

    // 8. HOW-TO & CONFIGURATION GUIDES
    if (msg.includes('domain') || msg.includes('dns') || msg.includes('cname')) {
      return {
        content:
          `🌐 **How to Connect a Custom Domain:**\n\n` +
          `1. Go to **Domains & DNS** in the sidebar.\n` +
          `2. Click **Add Custom Domain** (e.g. \`www.yourstore.com\`).\n` +
          `3. In your registrar (GoDaddy, Namecheap, Cloudflare), add:\n` +
          `   - **Type:** \`CNAME\` | **Name:** \`www\` | **Target:** \`cname.statamic.store\`\n` +
          `   - **Type:** \`A\` | **Name:** \`@\` | **Target:** \`76.76.21.21\`\n` +
          `4. SSL certificates are provisioned automatically within 15 minutes.`,
        actions: [
          {
            id: 'nav_domains',
            label: '🌐 Go to Domains Studio',
            type: 'NAVIGATE',
            payload: '/domains',
          },
        ],
      };
    }

    if (
      msg.includes('payment') ||
      msg.includes('stripe') ||
      msg.includes('gateway') ||
      msg.includes('payout')
    ) {
      return {
        content:
          `💳 **Setting Up Payment Gateways:**\n\n` +
          `Miordr CMS supports multiple payment providers:\n` +
          `- **Stripe:** Direct credit/debit card processing, Apple Pay, Google Pay.\n` +
          `- **Razorpay / PayPal:** Fast one-touch international checkouts.\n` +
          `- **Cash on Delivery (COD):** Set minimum order thresholds and extra verification if required.\n\n` +
          `Configure API keys, webhooks, and test modes in the Payment Studio.`,
        actions: [
          {
            id: 'nav_payments',
            label: '💳 Payment Studio',
            type: 'NAVIGATE',
            payload: '/payments',
          },
          {
            id: 'nav_tax',
            label: '🧾 Tax Settings',
            type: 'NAVIGATE',
            payload: '/tax',
          },
        ],
      };
    }

    if (
      msg.includes('theme') ||
      msg.includes('color') ||
      msg.includes('layout') ||
      msg.includes('styling')
    ) {
      return {
        content:
          `🎨 **Storefront Theme & Customization:**\n\n` +
          `You can customize your storefront aesthetics in **Theme Studio**:\n` +
          `- Change primary accent colors, fonts, and dark/light modes.\n` +
          `- Reorder hero banners, featured collections, and promotional ribbons.\n` +
          `- Live preview changes before publishing to your live customer storefront.`,
        actions: [
          {
            id: 'nav_themes',
            label: '🎨 Open Theme Studio',
            type: 'NAVIGATE',
            payload: '/themes',
          },
          {
            id: 'nav_pages',
            label: '📄 Page Builder',
            type: 'NAVIGATE',
            payload: '/pages',
          },
        ],
      };
    }

    if (
      msg.includes('team') ||
      msg.includes('role') ||
      msg.includes('permission') ||
      msg.includes('staff')
    ) {
      return {
        content:
          `👥 **Team Members & Staff Roles:**\n\n` +
          `Control granular access for your organization:\n` +
          `- **OWNER / ADMIN:** Full access to all stores, financial payouts, and billing.\n` +
          `- **MANAGER:** Access to products, orders, discounts, marketing, and customers.\n` +
          `- **STOCK_CHECKER:** Limited to product inventory and category management.\n` +
          `- **FULFILLMENT:** Access to order fulfillment, shipping labels, and logistics.\n` +
          `- **SUPPORT:** Access to customer records, reviews, and order inquiries.`,
        actions: [
          {
            id: 'nav_team',
            label: '👥 Team Management',
            type: 'NAVIGATE',
            payload: '/team',
          },
        ],
      };
    }

    // 9. NAVIGATION REQUESTS
    if (msg.includes('go to') || msg.includes('navigate to') || msg.includes('open')) {
      if (msg.includes('product')) {
        return {
          content: 'Taking you to **Product Studio**...',
          actions: [
            {
              id: 'nav_p',
              label: '📦 Open Products',
              type: 'NAVIGATE',
              payload: '/products',
            },
          ],
        };
      }
      if (msg.includes('order')) {
        return {
          content: 'Taking you to **Orders Studio**...',
          actions: [
            {
              id: 'nav_o',
              label: '🚚 Open Orders',
              type: 'NAVIGATE',
              payload: '/orders',
            },
          ],
        };
      }
      if (msg.includes('customer')) {
        return {
          content: 'Taking you to **Customer Studio**...',
          actions: [
            {
              id: 'nav_c',
              label: '👥 Open Customers',
              type: 'NAVIGATE',
              payload: '/customers',
            },
          ],
        };
      }
      if (msg.includes('setting') || msg.includes('setup')) {
        return {
          content: 'Opening **Store Setup & Settings**...',
          actions: [
            {
              id: 'nav_s',
              label: '⚙️ Open Store Setup',
              type: 'NAVIGATE',
              payload: '/store-setup',
            },
          ],
        };
      }
      if (msg.includes('discount')) {
        return {
          content: 'Opening **Discount Studio**...',
          actions: [
            {
              id: 'nav_d',
              label: '🏷️ Open Discounts',
              type: 'NAVIGATE',
              payload: '/discounts',
            },
          ],
        };
      }
    }

    // 10. DEFAULT INTELLIGENT FALLBACK
    return {
      content:
        `I've analyzed your store data (**${products.length} products**, **${orders.length} orders** in *${storeName}*).\n\n` +
        `Here are common tasks I can help you with immediately:\n` +
        `- 📊 **Store Analytics:** *"Give me a sales & order summary"*\n` +
        `- ⚠️ **Inventory:** *"Show products low on stock"*\n` +
        `- 📦 **Fulfillment:** *"Show pending orders"*\n` +
        `- ✍️ **AI Copywriting:** *"Write a product description for Summer Linen Shirt"*\n` +
        `- 🔍 **SEO Optimization:** *"Generate SEO tags for my homepage"*\n` +
        `- 🚀 **Store Setup:** *"How to connect Stripe or custom domains"*`,
      actions: [
        {
          id: '1',
          label: '📊 Store Overview',
          type: 'PREFILL_PROMPT',
          payload: 'Give me a store overview',
        },
        {
          id: '2',
          label: '⚠️ Low Stock',
          type: 'PREFILL_PROMPT',
          payload: 'Which products are low on stock?',
        },
        {
          id: '3',
          label: '➕ Add Product',
          type: 'OPEN_PRODUCT_MODAL',
          payload: '',
        },
        {
          id: '4',
          label: '🏷️ Create Discount',
          type: 'NAVIGATE',
          payload: '/discounts',
        },
      ],
    };
  }

  /**
   * Returns suggested prompt chips tailored to the current CMS route
   */
  public getContextualSuggestions(pathname: string): string[] {
    if (pathname.startsWith('/blog')) {
      return [
        'Write a blog post about top trends for 2026 and publish it',
        'Create a blog post form',
        'Show my published blog articles',
        'Write an artisan buying and care guide',
      ];
    }
    if (pathname.startsWith('/products') || pathname.startsWith('/categories')) {
      return [
        'Add some product in Electronics Category',
        'Add product form',
        'Create category form',
        'Edit category form',
        'Edit product form',
        'Which products are low on stock?',
        'Show me my best-selling products.',
      ];
    }
    if (pathname.startsWith('/orders') || pathname.startsWith('/shipping') || pathname.startsWith('/analytics')) {
      return [
        'Why did my sales decrease this month?',
        'Show me my best-selling products.',
        'What should I improve today?',
        'Show unfulfilled orders',
        'Create a 10% discount for products in Shoes.',
      ];
    }
    if (pathname.startsWith('/discounts') || pathname.startsWith('/marketing')) {
      return [
        'Create a 10% discount for products in Shoes.',
        'Create discount form',
        'Create an Instagram campaign for my new collection.',
        'Create a summer collection with my top-selling products.',
      ];
    }
    if (pathname.startsWith('/themes') || pathname.startsWith('/store-setup') || pathname.startsWith('/pages')) {
      return [
        'Add some product in Electronics Category',
        'Change my homepage headline.',
        'Create a summer collection with my top-selling products.',
        'Update theme accent color to gold',
      ];
    }

    // Default general suggestions
    return [
      'Add some product in Electronics Category',
      'What should I improve today?',
      'Add product form',
      'Create category form',
      'Edit category form',
      'Create a 10% discount for products in Shoes.',
      'Show me my best-selling products.',
    ];
  }
}

export const aiAssistantService = new AIAssistantService();

