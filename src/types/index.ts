export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED' | 'active' | 'draft' | 'archived';
export type PaymentStatus =
  | 'paid'
  | 'pending'
  | 'failed'
  | 'refunded'
  | 'partially_refunded'
  | 'PAID'
  | 'PENDING'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface OrderShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface OrderNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CMSOrderItem {
  productId: string;
  productName: string;
  name?: string;
  sku?: string;
  image?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  price?: number;
  subtotal?: number;
}

export interface CMSOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  totalAmount: number;
  subtotalAmount?: number;
  taxAmount?: number;
  shippingAmount?: number;
  discountAmount?: number | null;
  couponCode?: string | null;
  currency?: string;
  paymentStatus: PaymentStatus | string;
  orderStatus: OrderStatus | string;
  fulfillmentStatus?: string;
  itemsCount: number;
  createdAt: string;
  items?: CMSOrderItem[];
  shippingAddress?: OrderShippingAddress;
  carrier?: string | null;
  trackingNumber?: string | null;
  cancellationReason?: string | null;
  refundAmount?: number | null;
  refundReason?: string | null;
  platformFeePercent?: number | null;
  platformFeeAmount?: number | null;
  netMerchantAmount?: number | null;
  channelSource?: string | null;
  channelConnectionId?: string | null;
  externalOrderId?: string | null;
  channelDispatchSla?: string | null;
  channelPaymentMode?: string | null;
  channelCommission?: number | null;
  channelShippingFee?: number | null;
  channelSettlementAmount?: number | null;
  notes?: OrderNote[];
}

export interface CMSProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  compareAtPrice?: number | null;
  costPrice?: number | null;
  inventory: number;
  image?: string;
  options?: Record<string, string>;
  size?: string;
  color?: string;
  material?: string;
}

export interface CMSProduct {
  id: string;
  name: string;
  description: string;
  images: string[];
  image?: string;
  sku: string;
  price: number;
  originalPrice?: number | null;
  compareAtPrice?: number | null;
  costPrice?: number | null;
  taxRate?: number | null;
  taxable?: boolean;
  isTaxInclusive?: boolean;
  inventory: number;
  stockQuantity: number;
  weight?: number | null;
  dimensions?: string | null;
  variants?: CMSProductVariant[];
  variantsJson?: string | null;
  sizeOptions?: string[];
  colorOptions?: string[];
  material?: string | null;
  tags?: string[];
  brandName?: string | null;
  categoryName?: string | null;
  categories?: string[];
  category: string;
  collectionName?: string | null;
  collections?: string[];
  metaTitle?: string | null;
  metaDescription?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  urlSlug?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  structuredDataJson?: string | null;
  model3dUrl?: string | null;
  model3dFormat?: string | null;
  model3dPoster?: string | null;
  model3dConfigJson?: string | null;
  status: ProductStatus | string;
  createdAt: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  images?: string[];
  image?: string;
  sku: string;
  category?: string;
  price: number | string;
  originalPrice?: number | string;
  compareAtPrice?: number | string;
  costPrice?: number | string;
  taxRate?: number | string;
  taxable?: boolean;
  isTaxInclusive?: boolean;
  inventory?: number | string;
  stockQuantity?: number | string;
  weight?: number | string;
  dimensions?: string;
  variants?: CMSProductVariant[];
  variantsJson?: string | null;
  sizeOptions?: string[];
  colorOptions?: string[];
  material?: string;
  tags?: string;
  brandName?: string;
  categoryName?: string;
  categories?: string[];
  collectionName?: string;
  collections?: string[];
  metaTitle?: string;
  metaDescription?: string;
  seoTitle?: string;
  seoDescription?: string;
  urlSlug?: string;
  ogImage?: string;
  canonicalUrl?: string;
  structuredDataJson?: string;
  model3dUrl?: string;
  model3dFormat?: string;
  model3dPoster?: string;
  model3dConfigJson?: string;
  status: ProductStatus | string;
}

export interface BrandData {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  description?: string | null;
  website?: string | null;
  status: string;
  productCount?: number;
  createdAt?: string;
}

export interface BrandFormData {
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  website?: string;
  status?: string;
}

export type CollectionType = 'MANUAL' | 'AUTOMATIC';
export type RuleField =
  'title' | 'category' | 'brand' | 'tag' | 'price' | 'inventory' | 'compareAtPrice';
export type RuleOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'greater_than'
  | 'less_than'
  | 'is_set'
  | 'is_not_set';

export interface CollectionRule {
  id?: string;
  field: RuleField | string;
  operator: RuleOperator | string;
  value: string;
}

export interface CollectionData {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  description?: string | null;
  type?: CollectionType | string;
  rules?: CollectionRule[];
  ruleMatch?: 'ALL' | 'ANY' | string;
  manualProductIds?: string[];
  featured?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  productCount?: number;
  createdAt?: string;
}

export interface CollectionFormData {
  name: string;
  slug: string;
  image?: string;
  description?: string;
  type?: string;
  rules?: CollectionRule[];
  ruleMatch?: string;
  manualProductIds?: string[];
  featured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ProductReviewData {
  id: string;
  productId: string;
  productTitle?: string;
  productName?: string;
  productImage?: string;
  productSlug?: string;
  userName: string;
  userEmail?: string | null;
  rating: number;
  title?: string | null;
  comment: string;
  verified: boolean;
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'SPAM';
  adminReply?: string | null;
  adminReplyAt?: string | null;
  helpfulCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ReviewMetricsData {
  totalReviews: number;
  pendingReviews: number;
  approvedReviews: number;
  rejectedReviews: number;
  averageRating: number;
  ratingDistribution: {
    fiveStar: number;
    fourStar: number;
    threeStar: number;
    twoStar: number;
    oneStar: number;
  };
}

export interface ReviewsApiResponse {
  reviews: ProductReviewData[];
  total: number;
  reviewsEnabled?: boolean;
  metrics: ReviewMetricsData;
}

export interface CMSCategory {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  image?: string | null;
  productCount: number;
  description?: string;
  createdAt?: string;
}

export interface InventoryHealthMetrics {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  outOfStockProducts: number;
  lowStockProducts: number;
  noImagesProducts: number;
  noPriceProducts: number;
  noInventoryProducts: number;
}

export interface CustomerAnalyticsMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  repeatPurchaseRate: number;
  topCustomers: {
    name: string;
    email: string;
    orders: number;
    totalSpent: number;
  }[];
}

export interface StoreFunnelMetrics {
  visitors: number;
  sessions: number;
  pageViews: number;
  productViews: number;
  addToCart: number;
  checkoutStarted: number;
  purchases: number;
  conversionRate: number;
}

export interface MarketingAnalyticsMetrics {
  activeDiscounts: number;
  couponUsage: number;
  abandonedCartsCount: number;
  abandonedCartsValue: number;
  emailCampaignsCount: number;
  referralOrdersCount: number;
  referralSales?: number;
  referralOrders?: number;
}

export interface PaymentAnalyticsMetrics {
  successfulAmount: number;
  failedAmount: number;
  pendingAmount: number;
  refundsAmount: number;
  breakdown: {
    razorpay: number;
    stripe: number;
    cod: number;
    upi: number;
  };
}

export interface ShippingOperationsMetrics {
  awaitingShipment: number;
  shipped: number;
  delivered: number;
  failedDeliveries: number;
  returns: number;
  rto: number;
  shippingCostTotal: number;
}

export interface OnboardingChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  actionUrl?: string;
}

export interface OnboardingProgressData {
  percentage: number;
  items: OnboardingChecklistItem[];
}

export interface DashboardStats {
  // Top-level KPI cards
  totalSales?: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
  totalProducts: number;
  conversionRate: number;
  todaySales?: number;
  todayOrders?: number;
  refundsTotal?: number;
  pendingPaymentsTotal?: number;
  lowStockCount?: number;
  revenueGrowth?: number;
  ordersGrowth?: number;
  pipeline?: {
    pending: number;
    processing: number;
    shipped: number;
    readyForPickup: number;
  };
  healthAlerts?: {
    outOfStock: number;
    lowStock: number;
    unfulfilledHighValue: number;
    uncapturedPayments: number;
  };
  revenueTrend?: { date: string; revenue: number; orders: number }[];
  salesByChannel?: { channel: string; percentage: number; revenue: number }[];
  topProducts?: any[];
  salesForecast?: any;

  // Analytics sub-structures
  inventoryHealth?: InventoryHealthMetrics;
  customerAnalytics?: CustomerAnalyticsMetrics;
  storeFunnel?: StoreFunnelMetrics;
  marketingSummary?: MarketingAnalyticsMetrics;
  paymentMetrics?: PaymentAnalyticsMetrics;
  shippingOperations?: ShippingOperationsMetrics;
  onboardingProgress?: OnboardingProgressData;
}

export interface CategoryFormData {
  name: string;
  slug: string;
  icon?: string;
  image?: string;
  description?: string;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface UserPreferences {
  language?: string;
  timezone?: string;
  currency?: string;
  defaultLandingView?: string;
  interfaceDensity?: 'comfortable' | 'compact';
  soundAlerts?: boolean;
  themeMode?: 'light' | 'dark' | 'system';
  emailOnNewOrder?: boolean;
  emailOnLowStock?: boolean;
  emailDailyDigest?: boolean;
  emailOnCustomerReview?: boolean;
}

export interface MerchantUser {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  phone?: string;
  password?: string;
  login_type?: 'NORMAL' | 'GOOGLE';
  role?: StoreMemberRole | string;
  customRoleTitle?: string | null;
  storeId?: string | null;
  onboardingCompleted?: boolean;
  preferences?: UserPreferences;
  preferencesJson?: string | null;
  googleAccessToken?: string;
  referralCode?: string;
  permissions?: {
    canManageProducts?: boolean;
    canManageInventory?: boolean;
    canManageOrders?: boolean;
    canManageCustomers?: boolean;
    canManageThemes?: boolean;
    canManageSettings?: boolean;
    canManagePayments?: boolean;
    canManageLogistics?: boolean;
    canManageAnalytics?: boolean;
    canManage3DModels?: boolean;
    canManageAiPageBuilder?: boolean;
    allowedPages?: string[];
  };
}

export interface StoreDetails {
  id?: string;
  slug?: string;
  storeName: string;
  tagline?: string;
  category?: string;
  currency: string;
  status?: string;
  supportEmail?: string;
  supportPhone?: string;
  activeTemplateSlug?: string | null;
  storeUrl?: string | null;
  customDomain?: string | null;
  domainStatus?: string;
}

export interface StoreSetupData {
  id?: string;
  name: string;
  slug: string;
  logo?: string | null;
  favicon?: string | null;
  description?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  addressStreet?: string | null;
  addressCity?: string | null;
  addressState?: string | null;
  addressZip?: string | null;
  addressCountry?: string | null;
  socialFacebook?: string | null;
  socialInstagram?: string | null;
  socialTwitter?: string | null;
  socialLinkedin?: string | null;
  socialYoutube?: string | null;
  socialTiktok?: string | null;
  socialPinterest?: string | null;
  storeUrl?: string | null;
  customDomain?: string | null;
  domainStatus?: string;
  currency: string;
  language: string;
  timezone: string;
  shippingFlatRate?: number | null;
  shippingFreeThreshold?: number | null;
  pickupEnabled?: boolean | null;
  pickupInstructions?: string | null;
  pickupAddress?: string | null;
  taxName?: string | null;
  taxRateStandard?: number | null;
  taxInclusive?: boolean | null;
  codFee?: number | null;
  maintenanceMode?: boolean | null;
  maintenanceTitle?: string | null;
  maintenanceMessage?: string | null;
  maintenanceExpectedReturn?: string | null;
  activeTemplateSlug?: string | null;
}

export interface ThemeConfigData {
  activeTemplateSlug: string;
  storefrontAiEnabled?: boolean;
  themePrimaryColor: string;
  themeSecondaryColor: string;
  themeBackgroundColor: string;
  themeTextColor: string;
  themeAccentColor: string;
  themeBackgroundImage?: string | null;
  themeHeadingFont: string;
  themeBodyFont: string;
  themeFontSize: string;
  themeBorderRadius: string;
  themeButtonStyle: string;
  themeLayoutWidth: string;
  headerStyle: string;
  headerSticky: boolean;
  headerAnnouncement: string;
  headerShowSearch: boolean;
  headerShowCurrency: boolean;
  notificationBannerEnabled?: boolean | null;
  notificationBannerType?: 'BANNER' | 'MODAL' | 'BOTH' | string | null;
  notificationBannerTitle?: string | null;
  notificationBannerMessage?: string | null;
  notificationBannerButtonText?: string | null;
  notificationBannerButtonLink?: string | null;
  notificationBannerBadge?: string | null;
  notificationBannerTheme?: string | null;
  reviewsEnabled?: boolean | null;
  footerStyle: string;
  footerCopyright: string;
  footerShowSocial: boolean;
  footerShowNewsletter: boolean;
  footerShowPaymentBadges: boolean;
  homeSectionsJson?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  logoUrl?: string | null;
  maintenanceMode?: boolean | null;
  maintenanceTitle?: string | null;
  maintenanceMessage?: string | null;
  maintenanceExpectedReturn?: string | null;
}

export interface GenerateProductContentParams {
  productName?: string;
  category?: string;
  keywords?: string | string[];
  brandName?: string;
  tone?: string;
  targetAudience?: string;
  material?: string;
  generateMode?: 'all' | 'description' | 'seo' | 'features' | 'short_description';
}

export interface GeneratedProductContent {
  name: string;
  shortDescription: string;
  description: string;
  features: string[];
  seoTitle: string;
  metaDescription: string;
  imageAltText: string;
  tags: string[];
  urlSlug: string;
  material?: string;
  suggestedPrice?: number;
  suggestedCategory?: string;
}

export type HomepageSectionType =
  | 'hero'
  | 'featured-products'
  | 'deal-countdown'
  | 'room-grid'
  | 'product-matrix'
  | 'categories'
  | 'collections'
  | 'lookbook'
  | 'testimonials'
  | 'trust-badges'
  | 'custom_form'
  | 'newsletter'
  | 'banner'
  | 'split-features'
  | 'faq-locations'
  | 'spacer';

export interface HomepageSection {
  id: string;
  type: HomepageSectionType;
  enabled: boolean;
  title?: string;
  config: {
    headline?: string;
    subheadline?: string;
    badge?: string;
    ctaLabel?: string;
    ctaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
    backgroundImage?: string;
    title?: string;
    subtitle?: string;
    limit?: number;
    category?: string;
    collection?: string;
    showAll?: boolean;
    layout?: 'grid' | 'masonry' | 'carousel';
    lookbookTitle?: string;
    lookbookDesc?: string;
    lookbookImage?: string;
    testimonials?: Array<{ name: string; rating: number; text: string; avatar?: string; role?: string }>;
    badges?: Array<{ icon: string; title: string; desc: string }>;
    formId?: string;
    formSlug?: string;
    formTitle?: string;
    description?: string;
    placeholder?: string;
    variant?: 'primary' | 'accent' | 'dark';
    height?: number;
    [key: string]: any;
  };
}

export type PageType = 'SYSTEM' | 'POLICY' | 'BRAND' | 'CUSTOM';
export type PageStatus = 'PUBLISHED' | 'DRAFT';

export interface CMSPageData {
  id: string;
  title: string;
  slug: string;
  content: string;
  pageType: PageType | string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  structuredDataJson?: string | null;
  noIndex?: boolean;
  noFollow?: boolean;
  schemaVersion?: number;
  templateId?: string | null;
  locale?: string;
  parentPageId?: string | null;
  publishedRevisionId?: string | null;
  draftRevisionId?: string | null;
  scheduledPublishAt?: string | null;
  scheduledUnpublishAt?: string | null;
  status: PageStatus | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PageFormData {
  title: string;
  slug: string;
  content: string;
  pageType: PageType | string;
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  structuredDataJson?: string;
  noIndex?: boolean;
  noFollow?: boolean;
  locale?: string;
  scheduledPublishAt?: string | null;
  scheduledUnpublishAt?: string | null;
  status: PageStatus | string;
}

export interface PageRevision {
  id: string;
  storeId: string;
  pageId: string;
  version: number;
  sectionsJson: string;
  seoJson?: string | null;
  label?: string | null;
  changeNote?: string | null;
  isAutosave?: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | string;
  createdBy?: string | null;
  publishedAt?: string | null;
  createdAt: string;
}

export interface GlobalPageBlock {
  id: string;
  storeId: string;
  name: string;
  blockType: string;
  dataJson: string;
  usageCount: number;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageBuilderTemplate {
  id: string;
  storeId?: string | null;
  name: string;
  category: string;
  niche?: string | null;
  description?: string | null;
  thumbnailUrl?: string | null;
  blocksJson: string;
  isCurated?: boolean;
  createdAt?: string;
}

export interface PageExperimentVariant {
  id: string;
  name: string;
  weight: number;
  views: number;
  conversions: number;
  blocksJson?: string;
}

export interface PageExperiment {
  id: string;
  storeId: string;
  pageId: string;
  name: string;
  status: 'DRAFT' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | string;
  goalMetric: 'CTA_CLICK' | 'ADD_TO_CART' | 'FORM_SUBMIT' | 'PURCHASE' | string;
  variantsJson: string;
  winnerVariantId?: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface StoreTemplate {
  id: string;
  slug?: string;
  name: string;
  tagline: string;
  description: string;
  previewImage: string;
  demoUrl?: string | null;
  urlLink?: string | null;
  requiredTier?: string | null;
  accentColor: string;
  badge: string;
  features: string[];
}


export interface StoreIndustryCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description?: string;
}

export interface CMSStore {
  id: string;
  name: string;
  slug: string;
  currency: string;
  status: string;
  description?: string | null;
  logoUrl?: string | null;
  activeTemplateSlug?: string | null;
  storeUrl?: string | null;
  customDomain?: string | null;
  domainStatus?: string | null;
  template?: {
    name: string;
    slug: string;
  } | null;
  createdAt?: string;
}

export interface StoreLaunchChecklistItem {
  id: string;
  title: string;
  category: string;
  description: string;
  isComplete: boolean;
  isMandatory: boolean;
  currentCount?: number;
  requiredCount?: number;
  value?: string;
  actionUrl: string;
  actionLabel: string;
}

export interface StoreLaunchReadiness {
  storeId: string;
  storeName: string;
  storeSlug: string;
  status: 'PENDING' | 'LIVE' | 'ACTIVE' | string;
  isLive: boolean;
  isReady: boolean;
  progressPercent: number;
  completedCount: number;
  totalCount: number;
  missingMandatory: string[];
  checklist: StoreLaunchChecklistItem[];
  primaryDomain: string;
}

export interface CreateStorePayload {
  name: string;
  slug: string;
  description?: string;
  currency?: string;
  templateId?: string;
  templateSlug?: string;
  categoryId?: string;
  categoryName?: string;
}

export interface MerchantOnboardingData {
  merchant: MerchantUser;
  store?: StoreDetails | null;
  selectedTemplate?: StoreTemplate;
  firstProduct?: ProductFormData;
}

export interface BackendUserResponse {
  id: string;
  email: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  role: string;
  customRoleTitle?: string | null;
  emailVerified: boolean;
  onboardingCompleted?: boolean;
  verificationToken?: string | null;
  createdAt?: string;
  stores?: CMSStore[];
  storeMemberships?: {
    id: string;
    storeId: string;
    role: string;
    customRoleTitle?: string;
    status: string;
    canManageProducts: boolean;
    canManageInventory: boolean;
    canManageOrders: boolean;
    canManageCustomers: boolean;
    canManageThemes: boolean;
    canManageSettings: boolean;
    canManagePayments: boolean;
    canManageLogistics: boolean;
    canManageAnalytics: boolean;
    canManage3DModels?: boolean;
    canManageAiPageBuilder?: boolean;
    store?: CMSStore;
  }[];
}

export interface CheckEmailResponse {
  available: boolean;
  message: string;
}

export interface RegisterResponse {
  id: string;
  email: string;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  role: string;
  storeId?: string | null;
  emailVerified: boolean;
  accessToken?: string;
  verificationToken?: string | null;
}

export interface VerifyEmailResponse {
  message: string;
  emailVerified: boolean;
  accessToken?: string;
  storeId?: string | null;
  user?: any;
}

export interface GoogleAuthResponse {
  accessToken: string;
  isNewUser?: boolean;
  requiresVerification?: boolean;
  message?: string;
  storeId?: string | null;
  verificationToken?: string | null;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    customRoleTitle?: string | null;
    phone?: string | null;
    storeId?: string | null;
    emailVerified: boolean;
  };
}

export interface MegaMenuCardItem {
  id?: string;
  label: string;
  url: string;
  description?: string;
  badge?: string;
  target?: '_self' | '_blank' | string;
}

export interface MegaMenuConfig {
  bannerImage?: string;
  headline?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  catalogTitle?: string;
  viewAllLabel?: string;
  viewAllUrl?: string;
  promoBadge?: string;
  footerLeft?: string;
  footerRight?: string;
  items?: MegaMenuCardItem[];
}

export interface CMSMenuItem {
  id: string;
  label: string;
  url: string;
  target?: '_self' | '_blank' | string;
  description?: string;
  badge?: string;
  isMegaMenu?: boolean;
  megaMenuConfig?: MegaMenuConfig;
  children?: CMSMenuItem[];
}

export interface CMSMenuData {
  id: string;
  title: string;
  handle: string;
  location: 'HEADER' | 'FOOTER' | 'MOBILE' | string;
  items: CMSMenuItem[];
  itemsJson?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginResponse {
  requiresVerification?: boolean;
  accessToken?: string;
  email?: string;
  verificationToken?: string | null;
  message?: string;
}

export interface ResendCodeResponse {
  message: string;
  email: string;
  verificationToken?: string | null;
}

export type CustomerGroup = 'NEW' | 'RETURNING' | 'VIP' | 'WHOLESALE';

export interface CustomerAddress {
  id?: string;
  label?: string;
  name: string;
  phone?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault?: boolean;
}

export interface CustomerNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CMSCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  group: CustomerGroup | string;
  tags: string[];
  address?: CustomerAddress;
  addresses?: CustomerAddress[];
  acceptsMarketing: boolean;
  acceptsSMSMarketing?: boolean;
  notes?: CustomerNote[];
  totalOrders: number;
  totalSpent: number;
  avatarUrl?: string;
  createdAt: string;
}

export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING' | 'BUY_X_GET_Y';
export type DiscountMethod = 'COUPON_CODE' | 'AUTOMATIC';
export type DiscountAppliesTo = 'ALL' | 'PRODUCTS' | 'COLLECTIONS';
export type DiscountCustomerEligibility = 'ALL' | 'GROUPS' | 'SPECIFIC';

export interface CMSDiscount {
  id: string;
  title: string;
  code?: string | null;
  discountType: DiscountType | string;
  method: DiscountMethod | string;
  value: number;
  buyQuantity?: number | null;
  getQuantity?: number | null;
  getDiscountPercent?: number | null;
  minOrderAmount?: number | null;
  appliesTo: DiscountAppliesTo | string;
  targetIds?: string[];
  customerEligibility: DiscountCustomerEligibility | string;
  targetCustomers?: string[];
  usageLimit?: number | null;
  usageCount: number;
  oncePerCustomer: boolean;
  startDate: string;
  endDate?: string | null;
  status: 'ACTIVE' | 'EXPIRED' | 'DRAFT' | string;
  createdAt?: string;
}

export type ShippingRateType = 'FLAT' | 'FREE' | 'WEIGHT_BASED' | 'PRICE_BASED';

export interface ShippingRate {
  id: string;
  name: string;
  type: ShippingRateType | string;
  price: number;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  minWeightKg?: number;
  maxWeightKg?: number;
  minOrderPrice?: number;
  maxOrderPrice?: number;
}

export interface CMSShippingZone {
  id: string;
  name: string;
  countries: string[];
  rates: ShippingRate[];
}

export interface CMSShippingProvider {
  id: string;
  name: string;
  carrierCode: 'FEDEX' | 'DHL' | 'UPS' | 'USPS' | string;
  trackingUrl: string;
  isActive: boolean;
  apiKey?: string;
}

export interface RateShoppingPolicy {
  id?: string;
  priority: 'CHEAPEST' | 'FASTEST' | 'PREFERRED';
  preferredCarrierCode: string;
  fallbackEnabled: boolean;
  codEnabled: boolean;
  codMarkupAmount: number;
  freeShippingThreshold: number;
  maxTransitDays: number;
  pickupEnabled?: boolean;
  pickupInstructions?: string;
  pickupAddress?: string;
}

export interface CarrierCredential {
  id?: string;
  carrierCode: string;
  carrierName: string;
  apiKey?: string;
  apiSecret?: string;
  accountNumber?: string;
  endpointUrl?: string;
  sandboxMode: boolean;
  isActive: boolean;
  settingsJson?: string;
}

export interface CMSShipment {
  id: string;
  orderId: string;
  orderNumber: string;
  providerId: string;
  carrierCode: string;
  carrierName: string;
  serviceType: string;
  serviceName?: string;
  awbNumber: string;
  trackingStatus:
    | 'MANIFESTED'
    | 'PICKED_UP'
    | 'IN_TRANSIT'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'RTO'
    | 'CANCELLED'
    | string;
  shippingLabelUrl?: string;
  shippingCost: number;
  codAmount: number;
  isCod: boolean;
  packageWeightKg: number;
  originPincode?: string;
  destinationPincode?: string;
  destinationCity?: string;
  destinationState?: string;
  estimatedDelivery?: string;
  timelineJson?: string;
  createdAt: string;
}

export interface CMSNdrRecord {
  id: string;
  shipmentId: string;
  orderId: string;
  orderNumber: string;
  awbNumber: string;
  carrierCode: string;
  carrierName: string;
  attemptCount: number;
  failureReason: string;
  ndrStatus: 'PENDING' | 'REATTEMPT_REQUESTED' | 'RESOLVED' | 'RTO_REQUESTED' | string;
  customerPhone?: string;
  customerAddressJson?: string;
  actionHistoryJson?: string;
  lastAttemptAt: string;
  createdAt: string;
}

export interface HsnSacCode {
  id: string;
  code: string;
  description: string;
  taxRate: number;
  type: 'HSN' | 'SAC';
}

export interface CMSTaxRegion {
  id: string;
  name: string;
  country: string;
  taxName: 'GST' | string;
  taxNumber?: string | null;
  standardRate: number;
  reducedRate?: number | null;
  isTaxInclusive: boolean;
  hsnSacCodes?: HsnSacCode[];
}

export type MarketingChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH' | 'CAMPAIGN';

export interface CMSMarketingCampaign {
  id: string;
  title: string;
  channel: MarketingChannel | string;
  status: 'ACTIVE' | 'SENT' | 'DRAFT' | 'SCHEDULED' | string;
  targetSegment: string;
  subject?: string | null;
  body?: string | null;
  templateId?: string | null;
  sentCount: number;
  clickCount: number;
  conversionCount: number;
  revenueTotal: number;
  scheduledAt?: string | null;
  createdAt?: string;
}

export interface CMSPixelConfig {
  ga4MeasurementId?: string | null;
  metaPixelId?: string | null;
  tikTokPixelId?: string | null;
  pinterestTagId?: string | null;
  adobeLaunchUrl?: string | null;
  cleverTapAccountId?: string | null;
  cleverTapToken?: string | null;
  cleverTapRegion?: string | null;
  isGa4Active?: boolean;
  isMetaActive?: boolean;
  isTikTokActive?: boolean;
  isPinterestActive?: boolean;
  isAdobeActive?: boolean;
  isCleverTapActive?: boolean;
}

export interface AbandonedCartData {
  id: string;
  source?: 'CART' | 'CHECKOUT' | string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  itemsCount: number;
  items?: { name: string; quantity: number; price: number; image?: string }[];
  cartSubtotal: number;
  abandonedAt: string;
  status: 'ABANDONED' | 'RECOVERED' | 'EMAIL_SENT' | 'WHATSAPP_SENT' | 'SMS_SENT' | string;
  recoveryDiscountCode?: string;
  recoveryToken?: string;
  recoveryUrl?: string;
}

export type StoreMemberRole =
  | 'OWNER'
  | 'ADMIN'
  | 'MANAGER'
  | 'STOCK_CHECKER'
  | 'FULFILLMENT'
  | 'SUPPORT'
  | 'EDITOR'
  | 'CUSTOM'
  | 'STAFF';

export interface CMSStoreMember {
  id: string;
  storeId: string;
  userId?: string | null;
  name: string;
  email: string;
  role: StoreMemberRole | string;
  customRoleTitle?: string | null;
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | string;
  isOwner?: boolean;
  canManageProducts: boolean;
  canManageInventory: boolean;
  canManageOrders: boolean;
  canManageCustomers: boolean;
  canManageThemes: boolean;
  canManageSettings: boolean;
  canManagePayments: boolean;
  canManageLogistics: boolean;
  canManageAnalytics: boolean;
  canManage3DModels?: boolean;
  canManageAiPageBuilder?: boolean;
  allowedPages?: string[];
  invitedAt?: string;
  acceptedAt?: string | null;
  createdAt: string;
}

export interface CreateStoreMemberPayload {
  name: string;
  email: string;
  role: StoreMemberRole | string;
  customRoleTitle?: string;
  status?: 'ACTIVE' | 'INVITED' | 'SUSPENDED';
  canManageProducts?: boolean;
  canManageInventory?: boolean;
  canManageOrders?: boolean;
  canManageCustomers?: boolean;
  canManageThemes?: boolean;
  canManageSettings?: boolean;
  canManagePayments?: boolean;
  canManageLogistics?: boolean;
  canManageAnalytics?: boolean;
  canManage3DModels?: boolean;
  canManageAiPageBuilder?: boolean;
  allowedPages?: string[];
}

export interface TransferOwnershipPayload {
  targetEmail: string;
  retainAsAdmin?: boolean;
  passwordConfirm?: string;
}

// ─── 3D AI Studio & Product Modeling Types ────────────────────────────────────
export interface ThreeDViewerSettings {
  autoRotate?: boolean;
  lighting?: 'studio' | 'sunset' | 'neutral' | 'cyberpunk' | string;
  materialFinish?: 'standard' | 'pbr-metallic' | 'matte' | 'wireframe' | string;
  background?: 'gradient-dark' | 'radial-slate' | 'studio-white' | 'transparent' | string;
  scale?: number;
  dimensions?: ProductDimensions;
}

export type ThreeDProvider = 'meshy' | 'tripo';

export interface ProductDimensions {
  widthCm: number;
  heightCm: number;
  depthCm: number;
}

export interface ThreeDProviderInfo {
  id: ThreeDProvider;
  name: string;
  description: string;
  isDefault: boolean;
  isConfigured: boolean;
  recommendedImages: string;
  outputFormats: string[];
}

export interface ARGenerationJob {
  id: string;
  storeId: string;
  productId?: string | null;
  modelName: string;
  description?: string;
  provider: ThreeDProvider;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | string;
  stageIndex: number;
  currentStageName: string;
  progressPercent: number;
  inputImages: string[];
  dimensions: ProductDimensions;
  glbUrl?: string | null;
  usdzUrl?: string | null;
  thumbnailUrl?: string | null;
  polyCount?: number;
  fileSizeBytes?: number;
  modelId?: string | null;
  error?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

export type AIAngleKey = 'front' | 'back' | 'left' | 'right' | 'isometric';

export interface GeneratedAIAngleItem {
  key: AIAngleKey;
  label: string;
  degrees: number;
  slotIndex: number;
  imageUrl: string;
  promptUsed: string;
  seed: number;
}

export interface GenerateAIAnglesPayload {
  productName?: string;
  category?: string;
  prompt?: string;
  referenceImage?: string;
  style?: 'studio-white' | 'neutral-grey' | 'luxury-dark';
  seed?: number;
  angles?: AIAngleKey[];
}

export interface GenerateAIAnglesResponse {
  success: boolean;
  productName: string;
  seed: number;
  angles: GeneratedAIAngleItem[];
  modelUsed: string;
  generationTimeMs: number;
}

export interface ThreeDModelData {
  id: string;
  name: string;
  description?: string | null;
  storeId?: string | null;
  productId?: string | null;
  sourceImages: string | string[];
  modelUrl?: string | null;
  usdzUrl?: string | null;
  thumbnailUrl?: string | null;
  status: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | string;
  creditsCost: number;
  polyCount?: number | null;
  fileSizeBytes?: number | null;
  settingsJson?: string | null;
  metadataJson?: string | null;
  settings?: ThreeDViewerSettings;
  dimensions?: ProductDimensions;
  provider?: ThreeDProvider;
  createdAt: string;
  updatedAt: string;
}

export interface ThreeDCreditPackage {
  id: string;
  name: string;
  credits: number;
  priceUsd: number;
  priceInr: number;
  badge?: string;
  description: string;
  perCreditUsd: string;
  popular?: boolean;
}

export interface ThreeDCreditTransaction {
  id: string;
  storeId: string;
  amount: number;
  type: 'PLAN_GRANT' | 'PURCHASE' | 'USAGE_DEDUCTION' | 'ADMIN_ADJUSTMENT' | 'REFUND' | string;
  description: string;
  balanceAfter: number;
  pricePaid?: number | null;
  currency?: string | null;
  paymentRef?: string | null;
  modelId?: string | null;
  createdAt: string;
}

export interface ThreeDStudioData {
  credits: {
    available: number;
    totalGranted: number;
    used: number;
    plan: string;
    monthlyAllowance: number;
  };
  packages: ThreeDCreditPackage[];
  models: ThreeDModelData[];
  transactions: ThreeDCreditTransaction[];
  providers?: ThreeDProviderInfo[];
  products: {
    id: string;
    name: string;
    images?: string | string[];
    sku?: string | null;
    price: number;
    model3dUrl?: string | null;
  }[];
}

// ─── Payment Gateway & Transaction Types ─────────────────────────────────────
export interface CMSInstalledPaymentAppSummary {
  id: string;
  appId?: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  icon?: string | null;
  badge?: string | null;
  status: 'INSTALLED' | 'CONFIGURED' | 'ACTIVE' | 'DISABLED' | string;
  isPrimary: boolean;
  lastTestedAt?: string | null;
  lastTestStatus?: 'SUCCESS' | 'FAILED' | null | string;
  lastError?: string | null;
  accountIdentifier?: string | null;
}

export interface CMSPaymentSettings {
  id: string;
  paymentStripeActive: boolean;
  paymentRazorpayActive: boolean;
  paymentPaypalActive: boolean;
  paymentCodActive: boolean;
  paymentTestMode: boolean;
  installedPaymentApps?: CMSInstalledPaymentAppSummary[];
  razorpayKeyId?: string | null;
  razorpayKeySecretMasked?: string | null;
  razorpayWebhookSecretMasked?: string | null;
  razorpayAutoCapture?: boolean;
  paypalClientId?: string | null;
  paypalClientSecretMasked?: string | null;
  paypalWebhookIdMasked?: string | null;
  paypalMode?: 'sandbox' | 'live' | string;
  stripePublishableKey?: string | null;
  stripeSecretKeyMasked?: string | null;
  stripeWebhookSecretMasked?: string | null;
  codFee?: number;
  codMinLimit?: number;
  codMaxLimit?: number;
  currencyRoutingRulesJson?: string | null;
  webhookUrls: {
    razorpay: string;
    stripe: string;
    paypal?: string;
  };
}

export interface UpdatePaymentSettingsPayload {
  paymentStripeActive?: boolean;
  paymentRazorpayActive?: boolean;
  paymentPaypalActive?: boolean;
  paymentCodActive?: boolean;
  paymentTestMode?: boolean;
  razorpayKeyId?: string | null;
  razorpayKeySecret?: string | null;
  razorpayWebhookSecret?: string | null;
  razorpayAutoCapture?: boolean;
  paypalClientId?: string | null;
  paypalClientSecret?: string | null;
  paypalWebhookId?: string | null;
  paypalMode?: 'sandbox' | 'live' | string;
  stripePublishableKey?: string | null;
  stripeSecretKey?: string | null;
  stripeWebhookSecret?: string | null;
  codFee?: number;
  codMinLimit?: number;
  codMaxLimit?: number;
  currencyRoutingRulesJson?: string | null;
  verificationCode?: string;
}

export interface PaymentVerificationResponse {
  requiresVerification?: boolean;
  success?: boolean;
  email?: string;
  expiresInMinutes?: number;
  message?: string;
  settings?: CMSPaymentSettings;
}

export interface RazorpayConnectStatus {
  isConnected: boolean;
  accountId?: string | null;
  merchantName?: string | null;
  kycStatus?: 'VERIFIED' | 'PENDING' | 'UNDER_REVIEW' | 'NOT_STARTED' | string | null;
  connectedAt?: string | null;
  mode: string;
  keyId?: string | null;
  keySecretMasked?: string | null;
  webhookSecretMasked?: string | null;
  autoCapture: boolean;
  webhookUrl: string;
  settlementCycle: string;
  supportedMethods: string[];
  features: {
    instantRefunds: boolean;
    autoCapture: boolean;
    routeSplitSettlement: boolean;
    webhookVerified: boolean;
  };
}

export interface RazorpayConnectInitiatePayload {
  redirectUri?: string;
  testMode?: boolean;
}

export interface RazorpayConnectAuthorizePayload {
  authCode?: string;
  keyId?: string;
  keySecret?: string;
  merchantName?: string;
  accountId?: string;
  testMode?: boolean;
  autoCapture?: boolean;
}

export interface StripeConnectStatus {
  isConnected: boolean;
  accountId?: string | null;
  merchantName?: string | null;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  country: string;
  defaultCurrency: string;
  connectedAt?: string | null;
  mode: string;
  publishableKey?: string | null;
  secretKeyMasked?: string | null;
  webhookSecretMasked?: string | null;
  webhookUrl: string;
  settlementCycle: string;
  supportedCurrencies: string[];
  supportedPaymentMethods: string[];
  features: {
    radarFraudProtection: boolean;
    dynamic3DSecure: boolean;
    multiCurrencyPresentment: boolean;
    instantRefunds: boolean;
    webhookVerified: boolean;
  };
}

export interface StripeConnectInitiatePayload {
  redirectUri?: string;
  testMode?: boolean;
}

export interface StripeConnectAuthorizePayload {
  authCode?: string;
  publishableKey?: string;
  secretKey?: string;
  merchantName?: string;
  accountId?: string;
  country?: string;
  testMode?: boolean;
}

export interface PaymentTransactionData {
  id: string;
  transactionNumber: string;
  orderId?: string | null;
  customerName?: string | null;
  customerEmail?: string | null;
  gateway: 'RAZORPAY' | 'STRIPE' | 'COD' | string;
  paymentMethod: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED' | string;
  amount: number;
  subtotalAmount?: number | null;
  discountAmount?: number | null;
  couponCode?: string | null;
  currency: string;
  gatewayFee: number;
  netAmount: number;
  gatewayPaymentId?: string | null;
  gatewayOrderId?: string | null;
  refundAmount?: number;
  refundReason?: string | null;
  errorMessage?: string | null;
  createdAt: string;
}

export interface PaymentTestResponse {
  success: boolean;
  gateway: 'RAZORPAY' | 'STRIPE' | 'PAYPAL';
  mode: string;
  message: string;
  supportedCurrencies: string[];
  features: string[];
}

export interface PaymentTransactionsSummary {
  totalOrdersCount: number;
  inrVolume: number;
  usdVolume: number;
  totalVolume?: number;
  netPayouts?: number;
  totalFees?: number;
  settledCount?: number;
  pendingCount?: number;
  failedCount?: number;
  currency?: string;
  successRatePercentage: number;
  razorpayEstimatedSavings?: number;
  stripeInternationalVolume?: number;
}

// ── Price Tiers & Store Billing Types ──────────────────────────────────────
export interface PriceTierData {
  id: 'STARTER' | 'GROWTH' | 'ENTERPRISE' | 'AGENCY' | 'API' | string;
  name: string;
  badge: string;
  description: string;
  priceMonthlyInr: number;
  priceMonthlyUsd: number;
  priceAnnualInr: number;
  priceAnnualUsd: number;
  priceOneTimeInr?: number;
  priceOneTimeUsd?: number;
  transactionFeePercent: number;
  maxProducts: number;
  maxStaff: number;
  customDomain: boolean;
  analyticsTier: string;
  supportTier: string;
  popular: boolean;
  features: string[];
  aiCreditsMonthly?: number;
  threeDCreditsMonthly?: number;
}

export interface StoreBillingInvoiceData {
  id: string;
  invoiceNumber: string;
  tierName: string;
  billingCycle: 'MONTHLY' | 'ANNUAL' | 'ONE_TIME' | 'LIFETIME' | string;
  amount: number;
  subtotalAmount?: number | null;
  discountAmount?: number | null;
  couponCode?: string | null;
  currency: string;
  paymentMethod: string;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED' | string;
  paidAt: string;
}

export interface AiCreditTransactionData {
  id: string;
  action: string;
  feature: string;
  credits: number;
  balanceAfter: number;
  source: 'CMS' | 'STOREFRONT' | 'ADMIN' | 'PLAN_RENEWAL';
  description?: string;
  createdAt: string;
}

export interface AiCreditStatsData {
  aiCredits: number;
  aiCreditsTotal: number;
  aiCreditsUsed: number;
  aiCreditsStorefrontUsed: number;
  aiCreditsCmsUsed: number;
  threeDCredits: number;
  threeDCreditsTotal: number;
  threeDCreditsUsed: number;
  plan: string;
  recentTransactions?: AiCreditTransactionData[];
}

export interface StoreSubscriptionData {
  storeId: string;
  storeName: string;
  plan: 'STARTER' | 'GROWTH' | 'ENTERPRISE' | string;
  planConfig: PriceTierData;
  billingCycle: 'MONTHLY' | 'ANNUAL' | 'ONE_TIME' | 'LIFETIME' | string;
  isOneTime?: boolean;
  isLifetime?: boolean;
  isTrialPlan?: boolean;
  isTrialExpired?: boolean;
  trialEndsAt?: string | null;
  trialDaysRemaining?: number;
  planStartedAt: string;
  planRenewsAt: string;
  planPaymentMethod: 'RAZORPAY_UPI' | 'RAZORPAY_CARD' | 'PAYPAL' | 'NETBANKING' | string;
  planPaymentMethodDetails: string;
  planStatus: 'ACTIVE' | 'TRIAL' | 'TRIAL_EXPIRED' | 'PAST_DUE' | 'CANCELLED' | string;
  planTransactionFeePercent: number;
  referralDiscountPercent?: number;
  usage: {
    products: {
      current: number;
      max: number;
      percent: number;
    };
    staff: {
      current: number;
      max: number;
      percent: number;
    };
    aiCredits?: {
      remaining: number;
      total: number;
      used: number;
      percent: number;
      storefrontUsed: number;
      cmsUsed: number;
    };
    threeDCredits?: {
      remaining: number;
      total: number;
      used: number;
      percent: number;
    };
  };
  invoices: StoreBillingInvoiceData[];
}

// ── Custom Domains, Origin DNS & Edge Theme Deployment Types ──────────────
export interface DnsRecordData {
  type: 'A' | 'CNAME' | 'TXT' | 'CAA' | string;
  name: string;
  value: string;
  ttl: number;
  status: 'VALID' | 'PENDING' | 'ERROR';
  description: string;
}

export interface ThemeDeploymentData {
  deployedThemeSlug: string;
  deployedThemeName: string;
  edgeCacheTtl: number;
  edgeCdnRegion: string;
  edgeDeploymentStatus: 'DEPLOYED' | 'DEPLOYING' | 'OUTDATED' | 'ERROR' | string;
  edgeDeploymentUrl: string;
  lastDeployedAt: string;
}

export interface CustomDomainData {
  id: string;
  domain: string;
  isPrimary: boolean;
  autoRedirectWww: boolean;
  sslStatus: 'SSL_ACTIVE' | 'PENDING_VALIDATION' | 'ISSUING_CERTIFICATE' | 'ERROR' | string;
  dnsStatus: 'VERIFIED' | 'PENDING' | 'PROPAGATING' | 'MISCONFIGURED' | string;
  dnsRecords: DnsRecordData[];
  themeDeployment: ThemeDeploymentData;
  lastCheckedAt: string;
  createdAt: string;
}

export interface DomainListResponse {
  storeId: string;
  storeName: string;
  primaryDomain: string;
  originConfig: {
    aRecordExpected: string;
    cnameExpected: string;
    caaRecordExpected: string;
    edgeIps: string[];
    globalCdnNodes: {
      city: string;
      code: string;
      status: string;
      latencyMs: number;
    }[];
  };
  domains: CustomDomainData[];
}

export interface NotificationConfigData {
  trigger: string;
  title: string;
  emailEnabled: boolean;
  smsEnabled: boolean;
  whatsAppEnabled: boolean;
  pushEnabled: boolean;
  subjectTemplate: string;
  emailBodyTemplate: string;
  smsBodyTemplate: string;
  whatsAppTemplate: string;
  pushBodyTemplate: string;
}

export interface ApiKeyData {
  id: string;
  name: string;
  keyMasked: string;
  fullKey?: string;
  scopes: string[];
  lastUsedAt: string;
  createdAt: string;
}

export interface WebhookData {
  id: string;
  url: string;
  events: string[];
  secret: string;
  status: 'ACTIVE' | 'PAUSED' | 'FAILED' | string;
  successRate: string;
  totalDispatches: number;
  createdAt: string;
}

export interface LoyaltyTierData {
  id: string;
  name: string;
  minSpend: number;
  multiplier: number;
  perks: string[];
  badgeColor: string;
}

export interface LoyaltyConfigData {
  isEnabled: boolean;
  pointsPerHundredSpent: number;
  pointRedemptionValueInCurrency: number;
  welcomeBonusPoints: number;
  reviewBonusPoints: number;
  minPointsToRedeem: number;
}

export interface LoyaltyMemberData {
  id: string;
  customerName: string;
  email: string;
  tier: string;
  totalSpent: number;
  pointsBalance: number;
  pointsRedeemed: number;
  joinedAt: string;
}

export interface GlobalSeoData {
  seoSiteTitle?: string | null;
  seoMetaDescription?: string | null;
  seoCanonicalUrl?: string | null;
  seoOgTitle?: string | null;
  seoOgDescription?: string | null;
  seoOgImage?: string | null;
  seoRobotsTxt?: string | null;
  seoStructuredDataJson?: string | null;
}

export interface ProductSeoData {
  id: string;
  name: string;
  description?: string;
  price: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  urlSlug?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  structuredDataJson?: string | null;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  author?: string | null;
  featuredImage?: string | null;
  category?: string | null;
  tags?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  publishedAt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  relatedProductIds?: string | null;
  storeId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPostInput {
  title: string;
  slug?: string;
  content: string;
  excerpt?: string | null;
  author?: string | null;
  featuredImage?: string | null;
  category?: string | null;
  tags?: string | null;
  status?: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
  publishedAt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImage?: string | null;
  canonicalUrl?: string | null;
  relatedProductIds?: string | null;
  storeId?: string | null;
}

export interface GiftCardTransaction {
  id: string;
  giftCardId: string;
  orderId?: string | null;
  orderNumber?: string | null;
  amount: number;
  type: 'REDEMPTION' | 'REFUND' | 'MANUAL_ADJUSTMENT' | 'INITIAL_LOAD';
  note?: string | null;
  createdAt: string;
}

export interface GiftCard {
  id: string;
  code: string;
  initialValue: number;
  currentBalance: number;
  currency: string;
  recipientEmail?: string | null;
  recipientName?: string | null;
  senderName?: string | null;
  message?: string | null;
  status: 'ACTIVE' | 'DISABLED' | 'EXPIRED' | 'DEPLETED';
  expiresAt?: string | null;
  storeId?: string | null;
  orderId?: string | null;
  customerId?: string | null;
  transactions?: GiftCardTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface GiftCardMetrics {
  totalIssuedValue: number;
  outstandingBalance: number;
  activeCount: number;
  depletedCount: number;
  disabledCount: number;
  totalRedemptions: number;
}

export interface GiftCardFormData {
  code?: string;
  initialValue: number;
  currency?: string;
  recipientEmail?: string;
  recipientName?: string;
  senderName?: string;
  message?: string;
  expiresAt?: string;
  status?: 'ACTIVE' | 'DISABLED';
  note?: string;
}

// ─── Email Template Builder Types ──────────────────────────────────────────
export type EmailBlockType =
  | 'header'
  | 'hero'
  | 'text'
  | 'button'
  | 'products'
  | 'coupon'
  | 'divider'
  | 'social'
  | 'footer'
  | 'order-summary'
  | 'tracking-card';

export interface EmailTemplateBlock {
  id: string;
  type: EmailBlockType;
  content: Record<string, any>;
  styles?: Record<string, any>;
}

export interface EmailDesignConfig {
  backgroundColor?: string;
  canvasBackgroundColor?: string;
  fontFamily?: string;
  primaryColor?: string;
  textColor?: string;
  borderRadius?: number;
  maxWidth?: number;
}

export interface EmailTemplateData {
  id: string;
  storeId?: string | null;
  name: string;
  slug: string;
  category: 'MARKETING' | 'NOTIFICATION' | 'CUSTOM' | string;
  trigger?: string | null;
  subject: string;
  previewText?: string | null;
  blocksJson: string;
  blocks?: EmailTemplateBlock[];
  htmlContent?: string | null;
  compiledHtml?: string | null;
  designConfigJson?: string | null;
  designConfig?: EmailDesignConfig;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailTemplateFormData {
  name: string;
  slug?: string;
  category: 'MARKETING' | 'NOTIFICATION' | 'CUSTOM';
  trigger?: string | null;
  subject: string;
  previewText?: string;
  blocksJson: string;
  designConfigJson?: string;
  isActive?: boolean;
}

export interface SendTestEmailPayload {
  recipientEmail: string;
  sampleData?: Record<string, any>;
  subject?: string;
  previewText?: string;
  blocks?: any[];
  designConfig?: any;
  storeId?: string;
}

export interface SendTestEmailResponse {
  success: boolean;
  message: string;
  dispatchedAt: string;
  recipientEmail: string;
  subject: string;
  previewHtml?: string;
  delivered?: boolean;
  simulated?: boolean;
  provider?: string;
  isStoreCustom?: boolean;
}

// ─── FORM BUILDER & SUBMISSIONS TYPES ──────────────────────────────────────

export type FormFieldType =
  | 'text'
  | 'email'
  | 'phone'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'time'
  | 'rating'
  | 'file'
  | 'heading'
  | 'divider'
  | 'paragraph';

export type FormCategory =
  | 'GENERAL'
  | 'CONTACT'
  | 'FEEDBACK'
  | 'LEAD_GEN'
  | 'ORDER_INQUIRY'
  | 'SURVEY'
  | 'REGISTRATION'
  | 'CUSTOM';

export type FormStatus = 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
export type FormSubmissionStatus = 'NEW' | 'REVIEWED' | 'RESOLVED' | 'SPAM' | 'ARCHIVED';

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormFieldValidation {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  patternMessage?: string;
}

export type FormRuleType =
  | 'one_per_person'
  | 'unique_field'
  | 'field_regex'
  | 'field_blocklist'
  | 'max_submissions';

export interface FormSubmissionRule {
  id: string;
  name: string;
  type: FormRuleType;
  enabled: boolean;
  fieldName?: string;
  value?: string;
  errorMessage?: string;
}

export interface FormConditionalRule {
  fieldName: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'filled';
  value?: string;
}

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  description?: string;
  name: string;
  required: boolean;
  defaultValue?: any;
  options?: FormFieldOption[];
  validation?: FormFieldValidation;
  width?: 'full' | 'half' | 'third';
  conditionalRule?: FormConditionalRule;
}

export interface FormThemeConfig {
  accentColor: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  cardStyle: 'bordered' | 'elevated' | 'flat' | 'glass';
}

export interface FormSettings {
  submitButtonText: string;
  submittingButtonText?: string;
  successType: 'message' | 'redirect';
  successMessage: string;
  redirectUrl?: string;
  emailNotifications: boolean;
  notificationEmails?: string[];
  autoResponder: boolean;
  autoResponderSubject?: string;
  autoResponderBody?: string;
  theme?: FormThemeConfig;
  closedMessage?: string;
  captchaEnabled?: boolean;
  oneSubmissionPerPerson?: boolean;
  customRules?: FormSubmissionRule[];
  googleFormUrl?: string;
  googleFormHeight?: number;
}

export interface CMSForm {
  id: string;
  storeId?: string | null;
  title: string;
  slug: string;
  description?: string | null;
  status: FormStatus;
  category: FormCategory;
  fieldsJson: string;
  fields?: FormField[];
  settingsJson: string;
  settings?: FormSettings;
  submissionsCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FormSubmission {
  id: string;
  formId: string;
  form?: Partial<CMSForm>;
  storeId?: string | null;
  dataJson: string;
  data: Record<string, any>;
  status: FormSubmissionStatus;
  submitterName?: string | null;
  submitterEmail?: string | null;
  submitterPhone?: string | null;
  submitterIp?: string | null;
  userAgent?: string | null;
  notes?: string | null;
  metadataJson?: string | null;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface FormSubmissionsResponse {
  submissions: FormSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts?: Record<string, number>;
  form?: {
    id: string;
    title: string;
    slug: string;
    fields: FormField[];
  };
}

export type ProductNotificationStatus = 'PENDING' | 'NOTIFIED' | 'CANCELLED';

export interface ProductNotification {
  id: string;
  storeId?: string | null;
  productId: string;
  productName: string;
  productSku?: string | null;
  productImage?: string | null;
  productPrice?: number | null;
  variantId?: string | null;
  variantName?: string | null;
  customerEmail: string;
  customerName?: string | null;
  customerPhone?: string | null;
  status: ProductNotificationStatus;
  notifiedAt?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  product?: {
    id: string;
    name: string;
    slug: string;
    sku?: string | null;
    price: number;
    stock: number;
    status: string;
    images?: Array<{ id: string; url: string; isThumbnail?: boolean }>;
  } | null;
}

export interface ProductNotificationStats {
  totalRequests: number;
  pendingRequests: number;
  notifiedRequests: number;
  uniqueCustomers: number;
  topProducts: Array<{
    productId: string;
    productName: string;
    productSku?: string | null;
    productImage?: string | null;
    requestCount: number;
    pendingCount: number;
  }>;
}

export interface ProductNotificationsResponse {
  items: ProductNotification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── AI STORE BUILDER TYPES ──────────────────────────────────────────────────

export interface AiStoreBuilderInput {
  prompt: string;
  industry?: string;
  brandVibe?: string;
  country?: string;
  currency?: string;
  storeName?: string;
}

export interface AiThemeBlueprint {
  templateSlug: string;
  templateName?: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  borderRadius?: string;
  buttonStyle?: string;
  layoutWidth?: string;
  headerStyle?: string;
  headerAnnouncement?: string;
  footerStyle?: string;
  footerCopyright?: string;
}

export interface AiProductBlueprint {
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  costPrice?: number | null;
  sku?: string;
  inventory?: number;
  categoryName: string;
  collectionName?: string | null;
  tags?: string;
  images?: string[];
  material?: string | null;
  seoTitle?: string;
  seoDescription?: string;
}

export interface AiCategoryBlueprint {
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

export interface AiCollectionBlueprint {
  name: string;
  slug: string;
  description?: string;
  featured?: boolean;
}

export interface AiPageBlueprint {
  title: string;
  slug: string;
  pageType?: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface AiMenuItemBlueprint {
  label: string;
  url: string;
}

export interface AiSeoBlueprint {
  siteTitle: string;
  metaDescription: string;
  ogTitle?: string;
  ogDescription?: string;
}

export interface StoreBlueprint {
  brand: {
    name: string;
    tagline: string;
    description: string;
    positioning?: string;
    suggestedSlug: string;
    currency: string;
    country?: string;
  };
  theme: AiThemeBlueprint;
  homeSections: any[];
  navigation: AiMenuItemBlueprint[];
  categories: AiCategoryBlueprint[];
  collections: AiCollectionBlueprint[];
  products: AiProductBlueprint[];
  pages: AiPageBlueprint[];
  seo: AiSeoBlueprint;
  marketingCopy?: {
    announcementBar: string;
    heroHeadline: string;
    heroSubheadline: string;
    heroCta: string;
    newsletterHeadline: string;
    newsletterSubtitle: string;
  };
}

export interface ApplyStoreBlueprintPayload {
  storeId?: string;
  blueprint: StoreBlueprint;
  overwriteProducts?: boolean;
  overwriteTheme?: boolean;
  overwritePages?: boolean;
  overwriteNavigation?: boolean;
}

export interface ApplyStoreBlueprintResponse {
  success: boolean;
  message: string;
  store: CMSStore;
}

export interface ImageEnhancementSettings {
  autoEnhance?: boolean;
  sharpness?: number;
  brightness?: number;
  contrast?: number;
  shadowIntensity?: number;
  reflection?: boolean;
}

export interface ImageStudioVariation {
  id: string;
  type: 'original' | 'white_bg' | 'studio_bg' | 'lifestyle' | 'social_media' | 'product_thumbnail' | 'custom' | string;
  title: string;
  description: string;
  url: string;
  previewUrl: string;
  width: number;
  height: number;
  aspectRatio: string;
  badge: string;
  tagline: string;
  promptUsed?: string;
  aiGenerated?: boolean;
}

export interface ProcessImageStudioPayload {
  imageUrl: string;
  productName?: string;
  productCategory?: string;
  customPrompt?: string;
  enhancements?: ImageEnhancementSettings;
  selectedStyles?: string[];
  storeId?: string;
}

export interface ProcessImageStudioResult {
  sourceImage: string;
  cutoutImage: string;
  pipelineStatus: {
    bgRemoval: string;
    enhancement: string;
    backgroundGen: string;
    variationsCount: number;
    aiProvider?: 'gemini' | 'template' | string;
  };
  productName?: string;
  category?: string;
  variations: ImageStudioVariation[];
  suggestedTags: string[];
}

export interface SaveVariationToProductPayload {
  productId: string;
  imageUrl: string;
  isCoverImage?: boolean;
  storeId?: string;
}

export interface CategoryMetricDelta {
  category: string;
  currentRevenue: number;
  previousRevenue: number;
  revenueChangePercent: number;
  currentOrders: number;
  previousOrders: number;
  ordersChangePercent: number;
  currentTraffic: number;
  previousTraffic: number;
  trafficChangePercent: number;
  currentConversionRate: number;
  previousConversionRate: number;
  conversionChangePercent: number;
}

export interface ProductMover {
  id: string;
  name: string;
  category: string;
  currentUnitsSold: number;
  previousUnitsSold: number;
  unitsChangePercent: number;
  currentRevenue: number;
  previousRevenue: number;
  revenueDelta: number;
  revenueChangePercent: number;
  currentStock: number;
  isOutOfStock: boolean;
  reason: string;
}

export interface CalculatedStoreAnalytics {
  timeRange: '7d' | '30d' | '90d' | string;
  currentPeriodLabel: string;
  previousPeriodLabel: string;
  currentRevenue: number;
  previousRevenue: number;
  revenueChangePercent: number;
  revenueDelta: number;
  currentOrders: number;
  previousOrders: number;
  ordersChangePercent: number;
  ordersDelta: number;
  currentAov: number;
  previousAov: number;
  aovChangePercent: number;
  currentSessions: number;
  previousSessions: number;
  trafficChangePercent: number;
  currentConversionRate: number;
  previousConversionRate: number;
  conversionChangePercent: number;
  conversionDeltaPctPoints: number;
  currentCartsCreated: number;
  currentAbandonedCarts: number;
  currentAbandonmentRate: number;
  previousAbandonmentRate: number;
  abandonmentChangePercent: number;
  outOfStockCount: number;
  lowStockCount: number;
  estimatedLostRevenueDueToStockouts: number;
  categories: CategoryMetricDelta[];
  topDecliners: ProductMover[];
  topGainers: ProductMover[];
  activeCampaignsCount: number;
  currencySymbol: string;
}

export interface AiAnalyticsActionPlanItem {
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  estimatedImpact: string;
  actionType: 'RESTOCK' | 'DISCOUNT' | 'EMAIL_TRIGGER' | 'MARKETING' | 'PRICING' | string;
}

export interface AiAnalyticsResult {
  question: string;
  executiveSummary: string;
  headlineMetric: string;
  status: 'positive' | 'negative' | 'neutral';
  categoryInsight: {
    primaryCategory: string;
    trafficChange: number;
    conversionChange: number;
    ordersChange: number;
    revenueChange: number;
    summaryText: string;
  };
  productDeclineDrivers: Array<{
    productName: string;
    declineReason: string;
    revenueLoss: number;
  }>;
  rootCauses: string[];
  actionPlan: AiAnalyticsActionPlanItem[];
  calculatedMetrics: CalculatedStoreAnalytics;
  aiProviderUsed?: string;
}

export interface AiAnalyticsQueryPayload {
  question?: string;
  timeRange?: '7d' | '30d' | '90d';
  storeId?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

// ── AI Sales Forecasting Types ─────────────────────────────────────────────
export interface CategoryForecastData {
  category: string;
  expectedRevenue: number;
  revenueRange: { min: number; max: number };
  expectedOrders: number;
  sharePercent: number;
  growthVsHistoricalPercent: number;
  topProducts: Array<{
    id: string;
    name: string;
    expectedUnits: number;
    expectedRevenue: number;
    currentStock: number;
    stockoutRisk: 'CRITICAL' | 'MODERATE' | 'SAFE';
    daysUntilStockout: number;
  }>;
}

export interface DailyForecastPointData {
  date: string;
  dayLabel: string;
  type: 'HISTORICAL' | 'PROJECTED';
  revenueExpected: number;
  revenueLow: number;
  revenueHigh: number;
  ordersExpected: number;
}

export interface CalculatedSalesForecastData {
  storeId: string;
  currency: string;
  currencySymbol: string;
  forecastHorizon: '30d' | '60d' | '90d';
  horizonLabel: string;
  historicalPeriodLabel: string;
  historicalTotalRevenue: number;
  historicalTotalOrders: number;
  historicalAov: number;
  historicalAvgDailyRevenue: number;
  historicalAvgDailyOrders: number;
  projectedRevenueExpected: number;
  projectedRevenueMin: number;
  projectedRevenueMax: number;
  projectedRevenueFormatted: string;
  projectedOrdersExpected: number;
  projectedOrdersMin: number;
  projectedOrdersMax: number;
  projectedOrdersFormatted: string;
  projectedAov: number;
  projectedGrowthPercent: number;
  confidenceScore: number;
  seasonalityMultiplier: number;
  promotionsImpactMultiplier: number;
  activePromotionsCount: number;
  categories: CategoryForecastData[];
  dailyTrajectory: DailyForecastPointData[];
  stockoutRisks: Array<{
    productId: string;
    productName: string;
    category: string;
    currentInventory: number;
    projectedDemandUnits: number;
    estimatedRevenueAtRisk: number;
    recommendedRestockUnits: number;
    urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  }>;
}

export interface AiForecastResult {
  question: string;
  executiveSummary: string;
  headlineExpectedRevenue: string;
  headlineExpectedOrders: string;
  projectedGrowthLabel: string;
  topExpectedCategories: Array<{
    rank: number;
    category: string;
    expectedRevenue: string;
    expectedOrders: number;
    sharePercent: number;
  }>;
  keyDrivers: string[];
  riskFactors: string[];
  actionPlan: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    title: string;
    description: string;
    timeline: string;
    estimatedImpact: string;
  }>;
  calculatedForecast: CalculatedSalesForecastData;
  aiProviderUsed?: string;
}

export interface ForecastSalesPayload {
  question?: string;
  horizon?: '30d' | '60d' | '90d';
  storeId?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

// ── AI Inventory Prediction Types ──────────────────────────────────────────
export type InventoryAlertLevel = 'CRITICAL' | 'WARNING' | 'HEALTHY';

export interface ProductInventoryPredictionData {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  currentStock: number;
  avgDailySales: number;
  velocityTrend: 'ACCELERATING' | 'STEADY' | 'DECELERATING';
  velocityChangePercent: number;
  seasonalMultiplier: number;
  promotionalMultiplier: number;
  adjustedDailySales: number;
  daysRemaining: number;
  estimatedStockoutDate: string;
  estimatedStockoutDateFormatted: string;
  supplierLeadTimeDays: number;
  reorderPointUnits: number;
  safetyStockBufferUnits: number;
  recommendedReorderUnits: number;
  recommendedReorderDate: string;
  estimatedReorderCost: number;
  alertLevel: InventoryAlertLevel;
  alertBadge: string;
  urgencyText: string;
  estimatedRevenueAtRisk: number;
}

export interface InventoryPredictionSummaryData {
  storeId: string;
  currency: string;
  currencySymbol: string;
  totalSkusAnalyzed: number;
  criticalCount: number;
  warningCount: number;
  healthyCount: number;
  totalRevenueAtRisk: number;
  totalRecommendedRestockUnits: number;
  totalEstimatedRestockCost: number;
  averageDaysOfSupply: number;
  predictions: ProductInventoryPredictionData[];
}

export interface AiInventoryPredictionResult {
  question: string;
  executiveSummary: string;
  headlineSummary: string;
  criticalAlerts: Array<{
    productName: string;
    daysRemaining: number;
    recommendedReorder: string;
    alertLevel: 'CRITICAL';
  }>;
  warningAlerts: Array<{
    productName: string;
    daysRemaining: number;
    recommendedReorder: string;
    alertLevel: 'WARNING';
  }>;
  healthyAlerts: Array<{
    productName: string;
    daysRemaining: number;
    recommendedReorder: string;
    alertLevel: 'HEALTHY';
  }>;
  keyDrivers: string[];
  actionPlan: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    productName?: string;
    title: string;
    description: string;
    replenishmentUnits: number;
    targetDeadline: string;
    estimatedCost: string;
  }>;
  summary: InventoryPredictionSummaryData;
  aiProviderUsed?: string;
}

export interface PredictInventoryPayload {
  question?: string;
  category?: string;
  supplierLeadTimeDays?: number;
  targetDaysOfCoverage?: number;
  storeId?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

export interface PricingScenarioData {
  id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  discountBadge?: string;
  unitCost: number;
  unitMarginAmount: number;
  unitMarginPercent: number;
  projectedMonthlyVolume: number;
  projectedMonthlyRevenue: number;
  projectedGrossProfit: number;
  profitDeltaVsBaseline: number;
  profitDeltaPercent: number;
  conversionRateProjected: number;
  assumptions: {
    priceElasticityFactor: number;
    expectedConversionDeltaPercent: number;
    volumeElasticityDeltaPercent: number;
    rationale: string;
  };
}

export interface ProductPricingAnalysisData {
  productId: string;
  productName: string;
  sku: string;
  category: string;
  currentPrice: number;
  costPrice: number;
  currentMarginPercent: number;
  currentMonthlyUnits: number;
  currentMonthlyRevenue: number;
  currentMonthlyProfit: number;
  priceChangeHistory?: {
    previousPrice: number;
    priceDeltaPercent: number;
    dateChanged: string;
    salesVolumeChangePercent: number;
    conversionChangePercent: number;
    diagnosis: string;
  };
  scenarios: PricingScenarioData[];
  recommendedScenarioId: string;
  recommendationReason: string;
}

export interface BundlePricingRecommendationData {
  id: string;
  title: string;
  description: string;
  primaryProduct: { id: string; name: string; regularPrice: number };
  secondaryProduct: { id: string; name: string; regularPrice: number };
  combinedRegularPrice: number;
  bundlePrice: number;
  savingsAmount: number;
  savingsPercent: number;
  combinedUnitCost: number;
  bundleMarginPercent: number;
  projectedMonthlyBundleSales: number;
  projectedAdditionalGrossProfit: number;
  suggestedDiscountCode: string;
}

export interface DiscountRecommendationData {
  id: string;
  title: string;
  productOrCategory: string;
  suggestedDiscountPercent: number;
  minOrderAmount: number;
  currentVolume: number;
  projectedVolumeWithDiscount: number;
  currentGrossProfit: number;
  projectedGrossProfit: number;
  profitImpactPercent: number;
  expectedMarginPreservation: string;
  rationale: string;
}

export interface PricingInsightsSummaryData {
  storeId: string;
  currency: string;
  currencySymbol: string;
  totalProductsAnalyzed: number;
  averageCatalogMarginPercent: number;
  potentialAnnualProfitLift: number;
  productsWithPriceElasticityOpportunities: number;
  productAnalyses: ProductPricingAnalysisData[];
  bundleRecommendations: BundlePricingRecommendationData[];
  discountRecommendations: DiscountRecommendationData[];
}

export interface AiPricingInsightsResult {
  question: string;
  executiveSummary: string;
  headlineProfitLift: string;
  primaryProductDiagnostic: {
    productName: string;
    currentPrice: string;
    identifiedProblem: string;
    salesDropPercent: number;
    conversionDropPercent: number;
  };
  scenariosComparison: Array<{
    scenarioName: string;
    price: string;
    expectedUnits: number;
    unitMargin: string;
    totalGrossProfit: string;
    profitLiftVsBaseline: string;
    underlyingAssumptions: string;
  }>;
  keyInsights: string[];
  actionPlan: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    productName?: string;
    actionType: 'PRICE_ADJUST' | 'PROMOTION' | 'BUNDLE' | 'MARGIN_GUARD';
    title: string;
    description: string;
    estimatedImpact: string;
  }>;
  summary: PricingInsightsSummaryData;
  aiProviderUsed?: string;
}

export interface QueryPricingInsightsPayload {
  question?: string;
  productId?: string;
  storeId?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

export interface PricingScenarioSimulatePayload {
  productId: string;
  simulatedPrice: number;
  costPrice?: number;
  baseUnits?: number;
}

export type CustomerSegmentType =
  | 'HIGH_VALUE'
  | 'NEW_CUSTOMERS'
  | 'REPEAT_CUSTOMERS'
  | 'AT_RISK'
  | 'ONE_TIME'
  | 'DORMANT'
  | 'VIP';

export interface SegmentCustomerProfileData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  segment: CustomerSegmentType;
  segmentLabel: string;
  segmentBadgeColor: string;
  totalOrders: number;
  totalSpent: number;
  aov: number;
  lastOrderDate: string;
  daysSinceLastOrder: number;
  topCategories: string[];
  lastPurchasedProducts: string[];
  rfmScore: {
    recency: number;
    frequency: number;
    monetary: number;
    composite: number;
  };
  predictedChurnRiskPercent: number;
  recommendedAction: string;
}

export interface SegmentGroupSummaryData {
  segment: CustomerSegmentType;
  title: string;
  description: string;
  badgeColor: string;
  customerCount: number;
  percentageOfBase: number;
  totalSegmentRevenue: number;
  averageAov: number;
  averageRecencyDays: number;
  suggestedCampaignStrategy: string;
  defaultDiscountOffer: string;
  primaryMarketingChannel: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH';
  sampleCustomers: SegmentCustomerProfileData[];
}

export interface TargetedCampaignDraftData {
  id: string;
  title: string;
  targetSegment: string;
  matchedCustomerCount: number;
  matchedCustomerEmails: string[];
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
  subjectLine: string;
  previewText?: string;
  messageContent: string;
  discountCode: string;
  discountValue: string;
  recommendedProducts: string[];
  estimatedReach: number;
  projectedOpenRate: string;
  projectedConversionRate: string;
  projectedRevenueLift: string;
  criteriaExplanation: string;
}

export interface CustomerSegmentationSummaryData {
  storeId: string;
  currency: string;
  currencySymbol: string;
  totalCustomers: number;
  activeCustomerBase: number;
  totalCatalogRevenue: number;
  averageLtv: number;
  segments: SegmentGroupSummaryData[];
  customers: SegmentCustomerProfileData[];
  topCategoryAffinities: Array<{
    category: string;
    customerCount: number;
    sharePercent: number;
  }>;
}

export interface AiCustomerSegmentationResult {
  question: string;
  executiveSummary: string;
  headlineSummary: string;
  segmentBreakdown: Array<{
    segmentName: string;
    count: number;
    share: string;
    revenue: string;
    strategy: string;
  }>;
  targetedCampaign: TargetedCampaignDraftData;
  keyInsights: string[];
  actionPlan: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    segment: string;
    title: string;
    description: string;
    estimatedImpact: string;
  }>;
  summary: CustomerSegmentationSummaryData;
  aiProviderUsed?: string;
}

export interface QueryCustomerSegmentationPayload {
  prompt?: string;
  storeId?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

export interface CreateTargetedCampaignPayload {
  title: string;
  targetSegment?: string;
  channel?: 'EMAIL' | 'SMS' | 'WHATSAPP';
  subject?: string;
  body: string;
  discountCode?: string;
  discountValue?: number;
  storeId?: string;
}

// ─── AI CAMPAIGN OPTIMIZATION & MULTI-CHANNEL GENERATOR ─────────────────────

export interface ChannelPerformanceBenchmark {
  channel: 'EMAIL' | 'WHATSAPP' | 'SMS' | 'PUSH' | 'INSTAGRAM';
  label: string;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  averageOrderValue: number;
  roiMultiple: string;
  optimalDayTime: string;
  bestAudienceSegment: string;
  historicalVolume: number;
}

export interface CampaignObservationData {
  id: string;
  type: 'CHANNEL_EFFICIENCY' | 'TIMING_SWEETSPOT' | 'OFFER_ELASTICITY' | 'SEGMENT_RESONANCE';
  title: string;
  observation: string;
  comparisonMetric: string;
  confidenceScore: number;
  recommendedNextAction: string;
}

export interface GeneratedEmailAsset {
  subjectLine: string;
  preheaderText: string;
  headerBadge: string;
  headline: string;
  bodyMarkdown: string;
  callToActionText: string;
  callToActionUrl: string;
  personalizedMergeTags: string[];
}

export interface GeneratedWhatsAppAsset {
  messageText: string;
  emojiHeader: string;
  quickReplyButtons: string[];
  broadcastListRecommendation: string;
  mediaAssetSuggestion: string;
}

export interface GeneratedPushAsset {
  title: string;
  body: string;
  deepLink: string;
  bannerImageUrl: string;
  icon: string;
  urgencyTag: string;
}

export interface GeneratedCouponAsset {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrderAmount: number;
  marginImpactExplanation: string;
  expiryHours: number;
  oncePerCustomer: boolean;
}

export interface GeneratedBundleAsset {
  bundleName: string;
  primaryProduct: string;
  pairedProduct: string;
  bundleRegularPrice: number;
  bundleOfferPrice: number;
  customerSavingsAmount: number;
  merchantMarginPercent: number;
  crossSellRationale: string;
}

export interface GeneratedSocialContentAsset {
  platform: 'INSTAGRAM' | 'FACEBOOK';
  postCaption: string;
  storyText: string;
  hashtags: string[];
  suggestedCreativeType: string;
  carouselSlideDescriptions: string[];
}

export interface GeneratedMultiChannelCampaign {
  id: string;
  title: string;
  theme: string;
  targetSegment: string;
  targetProducts: string[];
  email: GeneratedEmailAsset;
  whatsapp: GeneratedWhatsAppAsset;
  push: GeneratedPushAsset;
  coupon: GeneratedCouponAsset;
  bundle: GeneratedBundleAsset;
  social: GeneratedSocialContentAsset;
  expectedOverallRevenueLift: string;
  projectedBlendedRoas: string;
}

export interface CampaignOptimizationSummaryData {
  storeId: string;
  currency: string;
  currencySymbol: string;
  benchmarkPeriod: string;
  totalHistoricalCampaigns: number;
  topChannelByConversion: string;
  channelBenchmarks: ChannelPerformanceBenchmark[];
  activeObservations: CampaignObservationData[];
}

export interface AiCampaignOptimizationResult {
  question: string;
  executiveSummary: string;
  headlineObservation: string;
  channelComparisonMatrix: Array<{
    channel: string;
    openRate: string;
    conversionRate: string;
    roi: string;
    bestFor: string;
  }>;
  generatedCampaign: GeneratedMultiChannelCampaign;
  observations: CampaignObservationData[];
  actionPlan: Array<{
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    channel: string;
    title: string;
    description: string;
    estimatedImpact: string;
  }>;
  summary: CampaignOptimizationSummaryData;
  aiProviderUsed?: string;
}

export interface QueryCampaignOptimizationPayload {
  prompt?: string;
  storeId?: string;
  targetProduct?: string;
  aiProvider?: 'auto' | 'gemini' | 'chatgpt';
}

// ─── UNIFIED AI COMMERCE INTELLIGENCE ENGINE ────────────────────────────────

export interface OrchestratedIntelligenceStepData {
  stepIndex: number;
  engine: 'FORECASTING' | 'INVENTORY' | 'SEGMENTATION' | 'CAMPAIGN' | 'PRICING';
  title: string;
  badge: string;
  badgeColor: string;
  keyMetric: string;
  observation: string;
  dataSummary: Record<string, any>;
  actionableDecision: string;
}

export interface OrchestratedScenarioData {
  id: string;
  name: string;
  description: string;
  triggerEvent: string;
  expectedRevenueImpact: string;
  expectedMarginPreservation: string;
  riskReductionSummary: string;
  steps: OrchestratedIntelligenceStepData[];
}

export interface CommerceIntelligenceResponseData {
  architecturePrinciples: {
    dataPipeline: string[];
    roleOfMlStatisticalModels: string;
    roleOfLlm: string;
    safetyGatewayValidation: string;
  };
  headlineOrchestration: string;
  executiveSummary: string;
  activeScenario: OrchestratedScenarioData;
  availableScenarios: Array<{
    id: string;
    name: string;
    tagline: string;
    impact: string;
  }>;
  forecastSnapshot: any;
  inventorySnapshot: any;
  segmentationSnapshot: any;
  campaignSnapshot: any;
  pricingSnapshot: any;
  currencySymbol?: string;
  currency?: string;
  aiProviderUsed?: string;
  timestamp: string;
}

export interface CommerceIntelligenceExecuteResult {
  success: boolean;
  message: string;
  executedActions: Array<{
    engine: string;
    action: string;
    result: string;
  }>;
  aiProviderUsed?: string;
}

// ─── AI PAGE BUILDER ────────────────────────────────────────────────────────

export interface GenerateAiPagePayload {
  prompt: string;
  pageType?: 'LANDING_PAGE' | 'PRODUCT_LAUNCH' | 'HOLIDAY_SALE' | 'FLASH_SALE' | 'BRAND_STORY' | 'VIP_LOYALTY' | 'FAQ_SUPPORT' | 'LEAD_CAPTURE';
  themePreset?: 'minimal_luxe' | 'modern_clean' | 'vibrant_ecommerce' | 'warm_boutique' | 'cyber_neon';
  targetAudience?: string;
  tone?: 'high_conversion' | 'luxury' | 'energetic' | 'friendly' | 'urgency';
  selectedSections?: string[];
  storeId?: string;
}

export interface GeneratedAiPageResult {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  themePreset: string;
  tone: string;
  pageType: string;
  targetAudience: string;
  blocksCount: number;
  blocks: Array<{
    id: string;
    type: string;
    isVisible: boolean;
    data: Record<string, any>;
  }>;
  explanation: string;
}

export interface RewriteBlockPayload {
  blockType: string;
  currentData: Record<string, any>;
  instruction?: string;
  tone?: string;
}

export interface RewriteBlockResult {
  blockType: string;
  instruction: string;
  tone: string;
  data: Record<string, any>;
  explanation: string;
}

export interface GenerateBlockPayload {
  prompt: string;
  blockType?: string;
  themePreset?: string;
  tone?: string;
  targetAudience?: string;
  storeId?: string;
}

export interface GeneratedAiBlockResult {
  block: {
    id: string;
    type: string;
    isVisible: boolean;
    data: Record<string, any>;
  };
  blockType: string;
  explanation: string;
}

// ─── Apps & Integrations Marketplace ─────────────────────────────────────────

export interface AppConfigField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'number' | 'select' | 'boolean';
  placeholder?: string;
  description?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  defaultValue?: any;
}

export interface CMSMarketplaceApp {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  developer: string;
  icon?: string;
  badge?: string;
  websiteUrl?: string;
  docsUrl?: string;
  configFields: AppConfigField[];
  supportedEvents: string[];
  isInstalled: boolean;
  installationId?: string | null;
  installationStatus?: 'NOT_INSTALLED' | 'INSTALLED' | 'CONFIGURED' | 'ACTIVE' | 'DISABLED';
  isPrimary?: boolean;
  lastTestedAt?: string | null;
  lastTestStatus?: 'SUCCESS' | 'FAILED' | null;
}

export interface CMSInstalledApp {
  id: string;
  appId: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  icon?: string;
  status: 'INSTALLED' | 'CONFIGURED' | 'ACTIVE' | 'DISABLED';
  isPrimary: boolean;
  configFields: AppConfigField[];
  credentialsSanitized: Record<string, any>;
  settings: Record<string, any>;
  accountIdentifier?: string;
  lastTestedAt?: string | null;
  lastTestStatus?: string | null;
  lastError?: string | null;
  recentLogs?: any[];
  installedAt: string;
  updatedAt: string;
}

export interface CMSAppActivityLog {
  id: string;
  appSlug: string;
  appName: string;
  appIcon?: string;
  channel: string;
  eventTrigger: string;
  status: 'DELIVERED' | 'FAILED' | 'SIMULATED';
  recipient: string;
  externalId?: string;
  messageSnippet?: string;
  errorDetails?: string;
  createdAt: string;
}

// ==========================================
// AI WEBSITE BUILDER & VERCEL DEPLOYMENT
// ==========================================

export interface AiWebsiteThemeTokens {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  cardBg: string;
  textColor: string;
  textMuted: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  borderRadius: string;
  styleArchetype: string;
}

export interface AiWebsiteSectionSpec {
  id: string;
  name: string;
  type: string;
  title: string;
  subtitle?: string;
  enabled: boolean;
}

export interface AiWebsitePlanInput {
  brandName: string;
  industry: string;
  description: string;
  visualStyle?: 'luxe-dark' | 'neo-brutalist' | 'minimalist' | 'pastel-botanical' | 'cyber-tech' | 'clean-saas';
  features?: string[];
  primaryColor?: string;
  accentColor?: string;
  customPrompt?: string;
  storeId?: string;
}

export interface AiWebsitePlan {
  brandName: string;
  tagline: string;
  theme: AiWebsiteThemeTokens;
  sections: AiWebsiteSectionSpec[];
  features: string[];
  summary: string;
}

export interface AiWebsiteProjectFile {
  file: string;
  data: string;
  encoding?: 'utf-8' | 'base64';
}

export interface AiWebsiteProject {
  projectId: string;
  brandName: string;
  tagline: string;
  industry: string;
  theme: AiWebsiteThemeTokens;
  pages: Array<{
    slug: string;
    title: string;
    path: string;
    sections: AiWebsiteSectionSpec[];
  }>;
  files: AiWebsiteProjectFile[];
  previewHtml: string;
  apiConfig: {
    apiUrl: string;
    storeId: string;
    activeChannels: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface VercelBuildLog {
  timestamp: string;
  step: string;
  message: string;
  level: 'info' | 'success' | 'warn' | 'error';
}

export interface VercelDeploymentResult {
  deploymentId: string;
  projectName: string;
  url: string;
  alias: string[];
  readyState: 'INITIALIZING' | 'BUILDING' | 'READY' | 'ERROR';
  isSimulation: boolean;
  buildLogs: VercelBuildLog[];
  inspectUrl: string;
  creator: {
    username: string;
    email: string;
  };
  deployedAt: string;
}

export interface DeployToVercelPayload {
  projectId: string;
  customVercelToken?: string;
  customProjectName?: string;
  teamId?: string;
}

export type CMSLiveNotificationType =
  | 'CUSTOMER_REGISTERED'
  | 'ORDER_CREATED'
  | 'REFUND_INITIATED'
  | 'ORDER_CANCELLED'
  | 'LOW_STOCK'
  | 'REVIEW_SUBMITTED'
  | 'ALERT';

export interface CMSLiveNotification {
  id: string;
  storeId: string;
  type: CMSLiveNotificationType | string;
  title: string;
  message: string;
  link?: string | null;
  metadata?: string | null;
  isRead: boolean;
  createdAt: string;
  readAt?: string | null;
}








