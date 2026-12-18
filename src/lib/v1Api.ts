import { apiClient } from './axios';

function getStoreId(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('active_store_id') || 'default';
  }
  return 'default';
}

export const v1Api = {
  // GAP-01: Migrations & Redirects
  listMigrations: () => apiClient.get(`/v1/stores/${getStoreId()}/migrations`),
  getMigration: (migrationId: string) => apiClient.get(`/v1/migrations/${migrationId}`),
  createMigration: (data: { sourcePlatform: string; sourceMode?: string; objects?: string[]; apiConfig?: any }) =>
    apiClient.post(`/v1/stores/${getStoreId()}/migrations`, data),
  uploadMigrationFile: (migrationId: string, data: { fileType: string; fileName: string; content: string }) =>
    apiClient.post(`/v1/migrations/${migrationId}/files`, data),
  inspectMigration: (migrationId: string) => apiClient.post(`/v1/migrations/${migrationId}/inspect`),
  getMigrationMapping: (migrationId: string) => apiClient.get(`/v1/migrations/${migrationId}/mapping`),
  saveMigrationMapping: (migrationId: string, mappings: any[]) =>
    apiClient.put(`/v1/migrations/${migrationId}/mapping`, { mappings }),
  validateMigration: (migrationId: string) => apiClient.post(`/v1/migrations/${migrationId}/validate`),
  startMigration: (migrationId: string) => apiClient.post(`/v1/migrations/${migrationId}/start`),
  pauseMigration: (migrationId: string) => apiClient.post(`/v1/migrations/${migrationId}/pause`),
  getMigrationErrors: (migrationId: string) => apiClient.get(`/v1/migrations/${migrationId}/errors`),
  retryMigration: (migrationId: string) => apiClient.post(`/v1/migrations/${migrationId}/retry`),
  exportStoreData: (objects: string[], format: 'json' | 'csv' = 'json') =>
    apiClient.post(`/v1/stores/${getStoreId()}/exports`, { objects, format }),
  listRedirects: () => apiClient.get(`/v1/stores/${getStoreId()}/redirects`),
  createRedirect: (data: { sourcePath: string; destinationPath: string; httpStatus?: number }) =>
    apiClient.post(`/v1/stores/${getStoreId()}/redirects`, data),
  updateRedirect: (id: string, data: { isActive?: boolean; destinationPath?: string; httpStatus?: number }) =>
    apiClient.patch(`/v1/stores/${getStoreId()}/redirects/${id}`, data),
  deleteRedirect: (id: string) => apiClient.delete(`/v1/stores/${getStoreId()}/redirects/${id}`),

  // GAP-02: Transparent Billing
  getBillingOverview: () => apiClient.get('/v1/billing/overview'),
  getBillingEstimate: () => apiClient.get('/v1/billing/estimate'),
  getBillingItems: () => apiClient.get('/v1/billing/items'),
  getBillingInvoices: () => apiClient.get('/v1/billing/invoices'),
  getBillingUsage: () => apiClient.get('/v1/billing/usage'),
  previewPlanChange: (targetPlan: string, billingCycle: 'MONTHLY' | 'ANNUAL' = 'MONTHLY') =>
    apiClient.post('/v1/billing/plan-change/preview', { targetPlan, billingCycle }),
  confirmPlanChange: (
    targetPlan: string,
    billingCycle: 'MONTHLY' | 'ANNUAL' = 'MONTHLY',
    expectedAmount?: number,
  ) => apiClient.post('/v1/billing/plan-change', { targetPlan, billingCycle, expectedAmount }),

  // GAP-04: Storefront & Theme Portability
  listThemes: () => apiClient.get(`/v1/stores/${getStoreId()}/themes`),
  previewThemeSwitch: (targetThemeSlug: string) =>
    apiClient.post(`/v1/stores/${getStoreId()}/theme-switch/preview`, { targetThemeSlug }),
  confirmThemeSwitch: (draftVersionId: string) =>
    apiClient.post(`/v1/stores/${getStoreId()}/theme-switch/confirm`, { draftVersionId }),
  listThemeVersions: () => apiClient.get(`/v1/stores/${getStoreId()}/theme-versions`),
  restoreThemeVersion: (version: string | number) =>
    apiClient.post(`/v1/stores/${getStoreId()}/theme-versions/${version}/restore`),

  // GAP-05: Analytics & Funnel
  getAnalyticsOverview: (days = 30) => apiClient.get(`/v1/analytics/overview?days=${days}`),
  getAnalyticsFunnel: (days = 30) => apiClient.get(`/v1/analytics/funnel?days=${days}`),
  getAnalyticsInsights: () => apiClient.get('/v1/analytics/insights'),
  listSegments: () => apiClient.get('/v1/analytics/segments'),
  createSegment: (data: { name: string; description?: string; definition: any }) =>
    apiClient.post('/v1/analytics/segments', data),

  // GAP-07: B2B & Wholesale
  getB2BStatus: () => apiClient.get('/v1/b2b/status'),
  enableB2B: (enabled = true) => apiClient.post('/v1/b2b/enable', { enabled }),
  listCompanies: () => apiClient.get('/v1/b2b/companies'),
  createCompany: (data: any) => apiClient.post('/v1/b2b/companies', data),
  updateCompany: (id: string, data: any) => apiClient.patch(`/v1/b2b/companies/${id}`, data),
  recordCompanyCreditPayment: (id: string, data: { amount: number; reference?: string }) =>
    apiClient.post(`/v1/b2b/companies/${id}/credit-payment`, data),
  deleteCompany: (id: string) => apiClient.delete(`/v1/b2b/companies/${id}`),
  addCompanyMember: (companyId: string, data: any) =>
    apiClient.post(`/v1/b2b/companies/${companyId}/members`, data),
  updateCompanyMember: (companyId: string, memberId: string, data: any) =>
    apiClient.patch(`/v1/b2b/companies/${companyId}/members/${memberId}`, data),
  removeCompanyMember: (companyId: string, memberId: string) =>
    apiClient.delete(`/v1/b2b/companies/${companyId}/members/${memberId}`),
  listPriceLists: () => apiClient.get('/v1/b2b/price-lists'),
  createPriceList: (data: any) => apiClient.post('/v1/b2b/price-lists', data),
  updatePriceList: (id: string, data: any) => apiClient.patch(`/v1/b2b/price-lists/${id}`, data),
  deletePriceList: (id: string) => apiClient.delete(`/v1/b2b/price-lists/${id}`),
  addPriceListItem: (priceListId: string, data: any) =>
    apiClient.post(`/v1/b2b/price-lists/${priceListId}/items`, data),
  updatePriceListItem: (priceListId: string, itemId: string, data: any) =>
    apiClient.patch(`/v1/b2b/price-lists/${priceListId}/items/${itemId}`, data),
  deletePriceListItem: (priceListId: string, itemId: string) =>
    apiClient.delete(`/v1/b2b/price-lists/${priceListId}/items/${itemId}`),
  listQuotes: () => apiClient.get('/v1/b2b/quotes'),
  createQuote: (data: any) => apiClient.post('/v1/b2b/quotes', data),
  updateQuote: (id: string, data: any) => apiClient.patch(`/v1/b2b/quotes/${id}`, data),
  convertQuote: (id: string, data?: { paymentTerms?: string }) =>
    apiClient.post(`/v1/b2b/quotes/${id}/convert`, data || {}),
  listPurchaseOrders: () => apiClient.get('/v1/b2b/purchase-orders'),
  createPurchaseOrder: (data: any) => apiClient.post('/v1/b2b/purchase-orders', data),
  approvePurchaseOrder: (id: string) => apiClient.post(`/v1/b2b/purchase-orders/${id}/approve`),
  rejectPurchaseOrder: (id: string) => apiClient.post(`/v1/b2b/purchase-orders/${id}/reject`),
  calculateB2BPricing: (data: {
    companyId?: string;
    items: Array<{ productId: string; quantity: number; variantSku?: string }>;
  }) => apiClient.post('/v1/b2b/pricing/calculate', data),
  parseBulkOrderCsv: (csvContent: string, companyId?: string) =>
    apiClient.post('/v1/b2b/bulk-order/csv', { csvContent, ...(companyId ? { companyId } : {}) }),

  // GAP-03: Core Commerce Controls
  listInventoryLocations: () => apiClient.get('/v1/commerce/inventory/locations'),
  createInventoryLocation: (data: { name: string; code: string; address?: string }) =>
    apiClient.post('/v1/commerce/inventory/locations', data),
  listOrderReturns: () => apiClient.get('/v1/commerce/orders/returns'),
  createOrderReturn: (orderId: string, data: any) =>
    apiClient.post(`/v1/commerce/orders/${orderId}/returns`, data),
  issueOrderRefund: (orderId: string, data: { amount: number; reason?: string; provider?: string; restockInventory?: boolean }) =>
    apiClient.post(`/v1/commerce/orders/${orderId}/refunds`, data),
  getCheckoutConfig: () => apiClient.get('/v1/commerce/checkout/config'),
  updateCheckoutConfig: (data: any) => apiClient.put('/v1/commerce/checkout/config', data),
  listAbandonedCheckouts: () => apiClient.get('/v1/commerce/checkout/abandoned'),
};
