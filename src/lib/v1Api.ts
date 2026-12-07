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
  deleteRedirect: (id: string) => apiClient.delete(`/v1/stores/${getStoreId()}/redirects/${id}`),

  // GAP-02: Transparent Billing
  getBillingOverview: () => apiClient.get('/v1/billing/overview'),
  getBillingEstimate: () => apiClient.get('/v1/billing/estimate'),
  getBillingItems: () => apiClient.get('/v1/billing/items'),
  getBillingInvoices: () => apiClient.get('/v1/billing/invoices'),
  getBillingUsage: () => apiClient.get('/v1/billing/usage'),
  previewPlanChange: (targetPlan: string, billingCycle: 'MONTHLY' | 'ANNUAL' = 'MONTHLY') =>
    apiClient.post('/v1/billing/plan-change/preview', { targetPlan, billingCycle }),
  confirmPlanChange: (targetPlan: string, billingCycle: 'MONTHLY' | 'ANNUAL' = 'MONTHLY') =>
    apiClient.post('/v1/billing/plan-change', { targetPlan, billingCycle }),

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

  // GAP-06: Operations, Backups & Recovery
  getStoreHealth: () => apiClient.get(`/v1/stores/${getStoreId()}/health`),
  listDeployments: () => apiClient.get(`/v1/stores/${getStoreId()}/deployments`),
  createDeployment: (data?: { releaseVersion?: string }) =>
    apiClient.post(`/v1/stores/${getStoreId()}/deployments`, data || {}),
  rollbackDeployment: (id: string) => apiClient.post(`/v1/stores/${getStoreId()}/deployments/${id}/rollback`),
  listBackups: () => apiClient.get(`/v1/stores/${getStoreId()}/backups`),
  createBackup: (backupType: 'FULL' | 'CATALOG' | 'THEME_CONFIG' = 'FULL') =>
    apiClient.post(`/v1/stores/${getStoreId()}/backups`, { backupType }),
  listRestores: () => apiClient.get(`/v1/stores/${getStoreId()}/restores`),
  requestRestore: (backupJobId: string, approveImmediately = true) =>
    apiClient.post(`/v1/stores/${getStoreId()}/restores`, { backupJobId, approveImmediately }),
  listIncidents: () => apiClient.get(`/v1/stores/${getStoreId()}/operations/incidents`),
  listAuditLogs: () => apiClient.get(`/v1/stores/${getStoreId()}/audit-logs`),

  // GAP-07: B2B & Wholesale
  enableB2B: (enabled = true) => apiClient.post('/v1/b2b/enable', { enabled }),
  listCompanies: () => apiClient.get('/v1/b2b/companies'),
  createCompany: (data: any) => apiClient.post('/v1/b2b/companies', data),
  addCompanyMember: (companyId: string, data: any) =>
    apiClient.post(`/v1/b2b/companies/${companyId}/members`, data),
  listPriceLists: () => apiClient.get('/v1/b2b/price-lists'),
  createPriceList: (data: any) => apiClient.post('/v1/b2b/price-lists', data),
  listQuotes: () => apiClient.get('/v1/b2b/quotes'),
  createQuote: (data: any) => apiClient.post('/v1/b2b/quotes', data),
  listPurchaseOrders: () => apiClient.get('/v1/b2b/purchase-orders'),
  createPurchaseOrder: (data: any) => apiClient.post('/v1/b2b/purchase-orders', data),
  approvePurchaseOrder: (id: string) => apiClient.post(`/v1/b2b/purchase-orders/${id}/approve`),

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
