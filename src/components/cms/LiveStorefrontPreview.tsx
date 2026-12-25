'use client';

import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Search,
  Star,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Truck,
  ArrowUp,
  ArrowDown,
  EyeOff,
  Wand2,
} from 'lucide-react';
import { cmsService } from '@/src/services/cmsService';
import { websiteService, SectionBlock } from '@/src/services/websiteService';

interface Props {
  pageSlug?: string;
  storeIdParam?: string;
}

export function LiveStorefrontPreview({ pageSlug = '/', storeIdParam }: Props) {
  const [loading, setLoading] = useState(true);
  const [setup, setSetup] = useState<any>(null);
  const [theme, setTheme] = useState<any>(null);
  const [sections, setSections] = useState<SectionBlock[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [menus, setMenus] = useState<any[]>([]);
  const [logoFailed, setLogoFailed] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeSlug, setActiveSlug] = useState(pageSlug || '/');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);
  const [liveSyncPulse, setLiveSyncPulse] = useState(false);
  const [storefrontAiVisible, setStorefrontAiVisible] = useState<boolean | null>(null);
  const [isEmbedded, setIsEmbedded] = useState(false);
  const [visualTool, setVisualTool] = useState<'none' | 'select' | 'text' | 'style' | 'color'>('none');
  const [hoveredBox, setHoveredBox] = useState<{ top: number; left: number; width: number; height: number; tag: string } | null>(null);
  const [selectedBox, setSelectedBox] = useState<{ top: number; left: number; width: number; height: number; tag: string } | null>(null);
  const selectedElementRef = React.useRef<HTMLElement | null>(null);
  const activeSlugRef = React.useRef(activeSlug);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
  }, [activeSlug]);

  // Inject live Schema.org JSON-LD structured data into the storefront preview head
  useEffect(() => {
    if (typeof document === 'undefined' || !setup) return;
    let schemaText = theme?.seoStructuredDataJson;
    if (!schemaText) {
      schemaText = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: setup.name || 'miordr',
            ...(setup.description ? { description: setup.description } : {}),
          },
          {
            '@type': 'WebSite',
            name: theme?.seoSiteTitle || setup.name || 'miordr',
          },
        ],
      });
    }
    let scriptEl = document.head.querySelector('script[data-omnistore-schema="true"]') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.setAttribute('data-omnistore-schema', 'true');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = schemaText;

    const favUrl = setup?.favicon || theme?.favicon;
    if (favUrl) {
      let iconEl = document.head.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!iconEl) {
        iconEl = document.createElement('link');
        iconEl.rel = 'icon';
        document.head.appendChild(iconEl);
      }
      iconEl.href = favUrl;
    }
  }, [setup, theme]);

  useEffect(() => {
    setActiveSlug(pageSlug || '/');
  }, [pageSlug]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsEmbedded(window.parent !== window);
    }
  }, []);

  useEffect(() => {
    if (storeIdParam && typeof window !== 'undefined') {
      try {
        localStorage.setItem('active_store_id', storeIdParam);
      } catch {}
    }
    loadPreviewData(activeSlug);
  }, [activeSlug, storeIdParam]);

  const navigateToSlug = (nextSlug: string) => {
    const normalized = nextSlug && nextSlug.startsWith('/') ? nextSlug : `/${nextSlug || ''}`;
    setActiveSlug(normalized);
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'NAVIGATE_PAGE', pageSlug: normalized }, '*');
    }
  };

  // Listen for live real-time section/theme updates from WebsiteBuilderStudio
  useEffect(() => {
    let pulseTimer: ReturnType<typeof setTimeout> | null = null;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'LIVE_SECTIONS_UPDATE') {
        if (event.data.pageSlug && event.data.pageSlug !== activeSlugRef.current) {
          return;
        }
        if (Array.isArray(event.data.sections)) {
          setSections(event.data.sections);
        }
        if (event.data.selectedSectionId !== undefined) {
          setSelectedSectionId(event.data.selectedSectionId);
          if (event.data.scrollToSection && event.data.selectedSectionId) {
            setTimeout(() => {
              const node = document.querySelector(`[data-preview-section-id="${event.data.selectedSectionId}"]`);
              node?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 60);
          }
        }
        if (event.data.hasUnsavedChanges !== undefined) {
          setHasUnsavedDraft(Boolean(event.data.hasUnsavedChanges));
        }
        if (event.data.storefrontAiEnabled !== undefined) {
          setStorefrontAiVisible(Boolean(event.data.storefrontAiEnabled));
        }
        setLiveSyncPulse(true);
        if (pulseTimer) clearTimeout(pulseTimer);
        pulseTimer = setTimeout(() => setLiveSyncPulse(false), 1600);
      } else if (event.data?.type === 'SET_VISUAL_TOOL') {
        const nextTool = event.data.tool || 'none';
        setVisualTool(nextTool);
        if (nextTool === 'none') {
          setHoveredBox(null);
          setSelectedBox(null);
          selectedElementRef.current = null;
        }
      } else if (event.data?.type === 'APPLY_ELEMENT_EDIT') {
        const el = selectedElementRef.current;
        if (el) {
          if (typeof event.data.text === 'string') {
            el.innerText = event.data.text;
          }
          if (event.data.color) {
            el.style.color = event.data.color;
          }
          if (event.data.bgColor) {
            el.style.backgroundColor = event.data.bgColor;
          }
          if (event.data.fontSize) {
            el.style.fontSize = event.data.fontSize;
          }
          if (event.data.textAlign) {
            el.style.textAlign = event.data.textAlign;
          }
          const rect = el.getBoundingClientRect();
          setSelectedBox({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            tag: el.tagName.toLowerCase(),
          });
          setLiveSyncPulse(true);
          if (pulseTimer) clearTimeout(pulseTimer);
          pulseTimer = setTimeout(() => setLiveSyncPulse(false), 1600);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (pulseTimer) clearTimeout(pulseTimer);
    };
  }, []);

  const loadPreviewData = async (slugToLoad: string) => {
    try {
      setLoading(true);
      const [setupRes, themeRes, secRes, prodRes, catRes, menuRes] = await Promise.all([
        cmsService.getStoreSetup(true).catch(() => null),
        cmsService.getStoreTheme().catch(() => null),
        websiteService.getSections(slugToLoad).catch(() => ({ page: null, sections: [] })),
        cmsService.getProducts().catch(() => []),
        cmsService.getCategories(true).catch(() => []),
        cmsService.getMenus(true).catch(() => []),
      ]);

      setSetup(setupRes);
      setTheme(themeRes);
      setSections(Array.isArray(secRes?.sections) ? secRes.sections : []);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      setCategories(Array.isArray(catRes) ? catRes : []);
      setMenus(Array.isArray(menuRes) ? menuRes : []);
      if (themeRes && themeRes.storefrontAiEnabled !== undefined) {
        setStorefrontAiVisible(Boolean(themeRes.storefrontAiEnabled));
      }
    } catch (err) {
      console.error('Failed to load storefront preview:', err);
    } finally {
      setLoading(false);
      if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'PREVIEW_READY', pageSlug: slugToLoad }, '*');
      }
    }
  };

  const postSectionAction = (action: 'ask_ai' | 'up' | 'down' | 'hide', section: any) => {
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      if (action === 'ask_ai') {
        window.parent.postMessage(
          { type: 'ASK_AI_SECTION', sectionId: section.id, sectionName: section.name || section.type },
          '*'
        );
      } else {
        window.parent.postMessage(
          { type: 'SECTION_QUICK_ACTION', sectionId: section.id, action },
          '*'
        );
      }
    }
  };

  const selectSectionInEditor = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'SELECT_SECTION', sectionId }, '*');
    }
  };

  const resolveInspectableTarget = (rawTarget: EventTarget | null): HTMLElement | null => {
    if (!(rawTarget instanceof HTMLElement)) return null;
    if (rawTarget.closest('[data-inspector-ui="true"]')) return null;
    const match = rawTarget.closest('h1, h2, h3, h4, p, span, button, a, img, section, [data-preview-section-id], div');
    return match instanceof HTMLElement ? match : rawTarget;
  };

  const handleMainMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isEmbedded || visualTool === 'none') return;
    const target = resolveInspectableTarget(e.target);
    if (!target) {
      setHoveredBox(null);
      return;
    }
    const rect = target.getBoundingClientRect();
    setHoveredBox({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      tag: target.tagName.toLowerCase(),
    });
  };

  const handleMainClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (!isEmbedded || visualTool === 'none') return;
    const target = resolveInspectableTarget(e.target);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();

    selectedElementRef.current = target;
    const rect = target.getBoundingClientRect();
    const tagName = target.tagName.toLowerCase();
    setSelectedBox({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      tag: tagName,
    });

    const sectionEl = target.closest('[data-preview-section-id]');
    const sectionId = sectionEl?.getAttribute('data-preview-section-id') || null;
    if (sectionId) {
      setSelectedSectionId(sectionId);
    }

    const computed = window.getComputedStyle(target);
    const hasOnlyText = target.children.length === 0 || ['h1', 'h2', 'h3', 'h4', 'p', 'button', 'a', 'span'].includes(tagName);
    const text = hasOnlyText ? (target.innerText || '').trim() : '';

    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'ELEMENT_SELECTED',
          element: {
            tagName,
            text,
            sectionId,
            color: computed.color,
            bgColor: computed.backgroundColor,
            fontSize: computed.fontSize,
            textAlign: computed.textAlign,
          },
        },
        '*'
      );
    }
  };

  const sectionThemeProps = sections.find((s: any) => s?.props?.pageBgColor || s?.props?.themePrimaryColor)?.props || {};
  const primaryColor = sectionThemeProps.themePrimaryColor || theme?.themePrimaryColor || '#151413';
  const accentColor = sectionThemeProps.themeAccentColor || theme?.themeAccentColor || '#0f172a';
  const bgColor = sectionThemeProps.pageBgColor || theme?.themeBackgroundColor || '#ffffff';
  const textColor = sectionThemeProps.pageTextColor || theme?.themeTextColor || '#0f172a';
  const storeName = setup?.name || 'miordr';
  const currency = setup?.currency || 'USD';
  const currencySymbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';

  const headerMenu = menus.find((m) => {
    const loc = String(m.location || m.name || '').toLowerCase();
    return loc.includes('header') || loc.includes('main') || loc.includes('top') || loc.includes('nav');
  }) || menus[0];

  const navItems = (headerMenu?.items && headerMenu.items.length > 0)
    ? headerMenu.items
    : [
        { id: '1', label: 'Home', url: '/' },
        { id: '2', label: 'Catalog', url: '/products' },
        { id: '3', label: 'About', url: '/about' },
        { id: '4', label: 'FAQ', url: '/faq' },
      ];

  const filteredProducts = products.filter((p) => {
    const matchesSearch = !searchTerm.trim() || p.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
    const matchesCat =
      selectedCategoryFilter === 'all' ||
      String(p.category || '').toLowerCase() === selectedCategoryFilter.toLowerCase();
    return matchesSearch && matchesCat;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3 text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin text-slate-800" />
        <p className="text-xs font-medium">Rendering Live Storefront Preview...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col font-sans antialiased"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      {/* STORE NOTIFICATION BANNER */}
      {setup?.notificationBannerEnabled && setup.notificationBannerMessage && (
        <div
          className="px-4 py-2 text-center text-xs font-medium flex items-center justify-center gap-3"
          style={{ backgroundColor: primaryColor, color: '#ffffff' }}
        >
          {setup.notificationBannerBadge && (
            <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
              {setup.notificationBannerBadge}
            </span>
          )}
          <span>{setup.notificationBannerMessage}</span>
          {setup.notificationBannerButtonText && (
            <button
              type="button"
              onClick={() => setActiveSlug(setup.notificationBannerButtonLink || '/products')}
              className="underline font-bold cursor-pointer"
            >
              {setup.notificationBannerButtonText}
            </button>
          )}
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveSlug('/')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          {setup?.logo && !logoFailed ? (
            <img loading="lazy" decoding="async"
              src={setup.logo}
              alt={storeName}
              onError={() => setLogoFailed(true)}
              className="h-8 w-8 rounded-lg object-cover border border-slate-200"
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm"
              style={{ backgroundColor: primaryColor }}
            >
              {storeName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <span className="font-bold text-base tracking-tight text-slate-900">{storeName}</span>
        </button>

        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item: any, idx: number) => (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => navigateToSlug(item.url || '/')}
              className={`text-xs font-semibold transition-colors cursor-pointer ${
                activeSlug === item.url ? 'text-slate-950 underline underline-offset-4' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {item.label || item.title}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center bg-slate-100 rounded-full px-3 py-1.5 gap-1.5 border border-slate-200">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="bg-transparent text-xs text-slate-800 focus:outline-none w-28"
            />
          </div>
          <button
            type="button"
            onClick={() => navigateToSlug('/cart')}
            className="relative p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors cursor-pointer"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-slate-900 text-white text-[9px] font-bold flex items-center justify-center">
              0
            </span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main
        className={`flex-1 ${isEmbedded && visualTool !== 'none' ? 'cursor-crosshair' : ''}`}
        onMouseMove={handleMainMouseMove}
        onMouseLeave={() => setHoveredBox(null)}
        onClickCapture={handleMainClickCapture}
      >
        {activeSlug === '/cart' && (
          <section className="max-w-3xl mx-auto px-6 pt-16 pb-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-700">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Your Shopping Bag is Empty</h1>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Customers will see their cart items, applied discounts, shipping estimates, and checkout buttons here.
            </p>
            <button
              type="button"
              onClick={() => navigateToSlug('/products')}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              Browse Catalog
            </button>
          </section>
        )}

        {activeSlug === '/products' &&
          !sections.some((s) => s.isVisible !== false && (s.type === 'featured-products' || s.type === 'ProductGrid')) && (
            <section className="max-w-7xl mx-auto px-6 py-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Product Catalog</h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Showing {filteredProducts.length} live product(s) from your store inventory
                  </p>
                </div>
                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                        selectedCategoryFilter === 'all'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      All
                    </button>
                    {categories.slice(0, 6).map((cat) => (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setSelectedCategoryFilter(cat.name)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                          selectedCategoryFilter.toLowerCase() === String(cat.name).toLowerCase()
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <ProductShowcaseGrid products={filteredProducts} currencySymbol={currencySymbol} />
            </section>
          )}

        {sections.filter((s: any) => s.isVisible !== false && s.visible !== false).length === 0 && activeSlug !== '/products' && activeSlug !== '/cart' ? (
          <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
            <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">No Sections Configured for {activeSlug}</h2>
            <p className="text-sm text-slate-500">Add sections from the Design tab or ask AI to generate your page layout.</p>
          </section>
        ) : (
          sections
            .filter((s: any) => s.isVisible !== false && s.visible !== false)
            .map((sec) => {
              const p = sec.props || {};
              const isSelected = isEmbedded && selectedSectionId === sec.id;
              const wrapperClass = `cursor-pointer transition-all relative group ${
                isSelected
                  ? 'ring-2 ring-inset ring-indigo-500'
                  : 'hover:ring-2 hover:ring-inset hover:ring-indigo-400/50'
              }`;

              const renderInnerSection = () => {
                if (sec.type === 'hero' || sec.type === 'HeroBanner') {
                  const heroBg = p.bgColor || p.backgroundColor || '#0f172a';
                  const heroText = p.textColor || '#ffffff';
                  const bgImg = p.bgImageUrl || p.backgroundUrl;
                  const ctaBg = p.ctaBgColor || p.buttonColor || p.accentColor || accentColor || '#0f172a';
                  const ctaTextCol = p.ctaTextColor || p.buttonTextColor || '#ffffff';
                  const fontCls = p.fontStyle === 'serif' ? 'font-serif' : p.fontStyle === 'mono' ? 'font-mono' : '';
                  const btnRadius = p.ctaRounded === 'full' ? 'rounded-full' : p.ctaRounded === 'none' ? 'rounded-none' : 'rounded-xl';
                  return (
                    <section
                      className={`relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden flex items-center justify-center ${
                        bgImg ? 'bg-slate-900 text-white' : 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white'
                      } ${fontCls}`}
                      style={bgImg ? { backgroundColor: heroBg, color: heroText } : { color: heroText }}
                    >
                      {bgImg && (
                        <img loading="lazy" decoding="async"
                          src={bgImg}
                          alt={p.headline || p.heading || 'Hero'}
                          className="absolute inset-0 w-full h-full object-cover opacity-35"
                        />
                      )}
                      <div className="relative z-10 max-w-6xl mx-auto text-center space-y-5">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wider uppercase">
                          {p.badgeText || p.eyebrow || storeName}
                        </span>
                        <h1 className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl mx-auto leading-tight">
                          {p.headline || p.heading || `${storeName} Collection`}
                        </h1>
                        <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
                          {p.subheadline || p.subheading || 'Explore curated essentials crafted for everyday living.'}
                        </p>
                        {!p.compact && (
                          <div className="pt-2 flex flex-wrap justify-center gap-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToSlug(p.ctaUrl || '/products');
                              }}
                              className={`px-6 py-3 ${btnRadius} font-bold text-sm shadow-lg hover:opacity-95 transition cursor-pointer`}
                              style={{ backgroundColor: ctaBg, color: ctaTextCol }}
                            >
                              {p.ctaText || 'Shop Collection'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToSlug('/products');
                              }}
                              className={`px-6 py-3 ${btnRadius} bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition cursor-pointer`}
                            >
                              Browse Catalog
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'promo-banner' || sec.type === 'AnnouncementBar') {
                  const bannerBg = p.bgColor || p.backgroundColor || '#0f172a';
                  const bannerText = p.textColor || '#ffffff';
                  const badge = p.badgeText || p.badge;
                  const msg = p.message || p.text || 'Limited Time Storefront Offer';
                  const linkLabel = p.buttonText || p.linkText;
                  return (
                    <section
                      className="py-3.5 px-6 text-xs text-center transition-colors"
                      style={{ backgroundColor: bannerBg, color: bannerText }}
                    >
                      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-3">
                        {badge && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-bold uppercase tracking-wider text-[10px]">
                            {badge}
                          </span>
                        )}
                        <span className="font-medium">{msg}</span>
                        {linkLabel && (
                          <span className="underline font-bold">{linkLabel}</span>
                        )}
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'featured-products' || sec.type === 'ProductGrid') {
                  const limit = Number(p.limit || 8);
                  const cols = Number(p.columns || 4);
                  const list = filteredProducts.slice(0, limit);
                  const secBg = p.bgColor || p.backgroundColor || 'transparent';
                  const secText = p.textColor || '#0f172a';
                  const fontCls = p.fontStyle === 'serif' ? 'font-serif' : p.fontStyle === 'mono' ? 'font-mono' : '';
                  return (
                    <section
                      className={`px-6 py-14 transition-colors ${fontCls}`}
                      style={{ backgroundColor: secBg, color: secText }}
                    >
                      <div className="max-w-6xl mx-auto space-y-8">
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                            {p.title || 'Featured Collection'}
                          </h2>
                          {p.subtitle && <p className="text-sm opacity-75 mt-1">{p.subtitle}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateToSlug('/products');
                          }}
                          className="text-xs font-bold hover:underline cursor-pointer"
                        >
                          View All ({products.length}) &rarr;
                        </button>
                      </div>
                      <div className="text-center max-w-2xl mx-auto">
                        {activeSlug === '/products' && categories.length > 0 && (
                          <div className="flex flex-wrap items-center justify-center gap-2 pt-3" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setSelectedCategoryFilter('all')}
                              className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                                selectedCategoryFilter === 'all'
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              All
                            </button>
                            {categories.slice(0, 6).map((cat) => (
                              <button
                                type="button"
                                key={cat.id}
                                onClick={() => setSelectedCategoryFilter(cat.name)}
                                className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                                  selectedCategoryFilter.toLowerCase() === String(cat.name).toLowerCase()
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {cat.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <ProductShowcaseGrid products={list} columns={cols} currencySymbol={currencySymbol} />
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'brand-story' || sec.type === 'RichText') {
                  const imgLeft = p.imagePosition === 'left';
                  const storyBg = p.bgColor || p.backgroundColor || '#f8fafc';
                  const storyText = p.textColor || '#0f172a';
                  const fontCls = p.fontStyle === 'serif' ? 'font-serif' : '';
                  return (
                    <section className={`max-w-7xl mx-auto px-6 py-14 ${fontCls}`}>
                      <div
                        className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center rounded-3xl p-8 md:p-12 border border-slate-200 transition-colors"
                        style={{ backgroundColor: storyBg, color: storyText }}
                      >
                        <div className={`space-y-4 ${imgLeft ? 'md:order-2' : ''}`}>
                          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                            {p.heading || 'Rooted in Authenticity & Craft'}
                          </h2>
                          <p className="text-sm opacity-80 leading-relaxed">
                            {p.storyText || p.content || 'Thoughtfully crafted designs made to endure.'}
                          </p>
                          {p.quoteAuthor && (
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 pt-2">
                              — {p.quoteAuthor}
                            </p>
                          )}
                        </div>
                        {p.imageUrl && (
                          <div className={`aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 ${imgLeft ? 'md:order-1' : ''}`}>
                            <img loading="lazy" decoding="async" src={p.imageUrl} alt={p.heading || 'Brand Story'} className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'lookbook-grid' || sec.type === 'CategoryGrid' || sec.type === 'CollectionGrid') {
                  const imgs = [p.image1, p.image2, p.image3].filter(Boolean);
                  return (
                    <section className="max-w-7xl mx-auto px-6 py-14 space-y-8">
                      <div className="text-center max-w-2xl mx-auto space-y-2">
                        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                          {p.title || 'The Visual Lookbook'}
                        </h2>
                        {p.subtitle && <p className="text-sm text-slate-500">{p.subtitle}</p>}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {imgs.length > 0
                          ? imgs.map((img, i) => (
                              <div key={i} className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                                <img loading="lazy" decoding="async" src={img} alt={`Lookbook ${i + 1}`} className="w-full h-full object-cover" />
                              </div>
                            ))
                          : categories.slice(0, 3).map((cat) => (
                              <div key={cat.id} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                                <h3 className="font-bold text-slate-900">{cat.name}</h3>
                              </div>
                            ))}
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'testimonials' || sec.type === 'TestimonialCarousel') {
                  const quotes = [
                    { text: p.quote1, author: p.author1 },
                    { text: p.quote2, author: p.author2 },
                  ].filter((q) => q.text);
                  const testBg = p.bgColor || p.backgroundColor || '#f8fafc';
                  const testText = p.textColor || '#0f172a';
                  const cardBg = p.cardBgColor || '#ffffff';
                  const fontCls = p.fontStyle === 'serif' ? 'font-serif' : '';
                  return (
                    <section
                      className={`border-y border-slate-200/70 py-14 px-6 transition-colors ${fontCls}`}
                      style={{ backgroundColor: testBg, color: testText }}
                    >
                      <div className="max-w-5xl mx-auto space-y-8">
                        <div className="text-center space-y-2">
                          <h2 className="text-2xl font-extrabold">{p.title || 'Customer Reviews'}</h2>
                          {p.subtitle && <p className="text-sm opacity-75">{p.subtitle}</p>}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {quotes.map((q, idx) => (
                            <div
                              key={idx}
                              className="p-6 rounded-2xl border border-slate-200/70 shadow-2xs space-y-3"
                              style={{ backgroundColor: cardBg, color: testText }}
                            >
                              <div className="flex gap-1 text-amber-500">
                                {[...Array(5)].map((_, s) => (
                                  <Star key={s} className="w-3.5 h-3.5 fill-current" />
                                ))}
                              </div>
                              <p className="text-sm opacity-85 leading-relaxed">&ldquo;{q.text}&rdquo;</p>
                              <p className="text-xs font-bold">{q.author}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'faq') {
                  const faqs = [
                    { q: p.q1, a: p.a1 },
                    { q: p.q2, a: p.a2 },
                    { q: p.q3, a: p.a3 },
                  ].filter((f) => f.q);
                  return (
                    <section className="max-w-3xl mx-auto px-6 py-14 space-y-6">
                      <div className="text-center space-y-2">
                        <h2 className="text-2xl font-extrabold text-slate-900">{p.title || 'Frequently Asked Questions'}</h2>
                        {p.subtitle && <p className="text-sm text-slate-500">{p.subtitle}</p>}
                      </div>
                      <div className="space-y-3">
                        {faqs.map((item, idx) => {
                          const isOpen = openFaqIndex === idx;
                          return (
                            <div key={idx} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenFaqIndex(isOpen ? null : idx);
                                }}
                                className="w-full px-5 py-4 text-left flex items-center justify-between text-sm font-bold text-slate-900 cursor-pointer"
                              >
                                <span>{item.q}</span>
                                {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                              </button>
                              {isOpen && (
                                <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                                  {item.a}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                }

                if (sec.type === 'newsletter' || sec.type === 'NewsletterSignup') {
                  const nlBg = p.bgColor || p.backgroundColor || '#0f172a';
                  const nlText = p.textColor || '#ffffff';
                  const btnBg = p.buttonBgColor || p.ctaBgColor || '#ffffff';
                  const btnText = p.buttonTextColor || p.ctaTextColor || '#0f172a';
                  const fontCls = p.fontStyle === 'serif' ? 'font-serif' : '';
                  return (
                    <section className={`py-14 px-6 ${fontCls}`}>
                      <div
                        className="max-w-3xl mx-auto rounded-3xl p-8 md:p-12 text-center space-y-4 transition-colors shadow-md"
                        style={{ backgroundColor: nlBg, color: nlText }}
                      >
                        <h2 className="text-2xl font-extrabold">{p.headline || 'Join Our Insider Circle'}</h2>
                        <p className="text-xs md:text-sm opacity-80 max-w-md mx-auto">
                          {p.subtitle || 'Subscribe for private releases and exclusive member offers.'}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="email"
                            placeholder="you@example.com"
                            className="flex-1 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-xs placeholder:opacity-60 focus:outline-none"
                          />
                          <button
                            type="button"
                            className="px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: btnBg, color: btnText }}
                          >
                            {p.buttonText || 'Subscribe Now'}
                          </button>
                        </div>
                        {p.disclaimer && <p className="text-[11px] opacity-65">{p.disclaimer}</p>}
                      </div>
                    </section>
                  );
                }

                return (
                  <section className="max-w-5xl mx-auto px-6 py-10 text-center">
                    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{sec.type}</p>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">{sec.name}</h3>
                    </div>
                  </section>
                );
              };

              return (
                <div
                  key={sec.id}
                  data-preview-section-id={sec.id}
                  onClick={() => selectSectionInEditor(sec.id)}
                  className={wrapperClass}
                >
                  {isEmbedded && !isSelected && (
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-2.5 z-30 px-2 py-0.5 rounded-full bg-slate-900/85 text-white text-[10px] font-semibold shadow-sm pointer-events-none flex items-center gap-1">
                      <span>{sec.name}</span>
                      <span className="text-slate-300 font-normal">&middot; Click to inspect</span>
                    </div>
                  )}
                  {isSelected && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-2.5 left-2.5 right-2.5 z-30 flex items-center justify-between gap-2 pointer-events-none"
                    >
                      <div className="pointer-events-auto px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                        <span>{sec.name}</span>
                      </div>
                      <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur border border-slate-200 rounded-full px-1.5 py-0.5 shadow-lg text-slate-700">
                        <button
                          type="button"
                          onClick={() => postSectionAction('ask_ai', sec)}
                          className="px-2 py-0.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          title="Edit this section with AI"
                        >
                          <Wand2 className="w-3 h-3" />
                          <span>Ask AI</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => postSectionAction('up', sec)}
                          className="p-1 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer"
                          title="Move section up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => postSectionAction('down', sec)}
                          className="p-1 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer"
                          title="Move section down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => postSectionAction('hide', sec)}
                          className="p-1 rounded-full hover:bg-rose-50 text-slate-500 hover:text-rose-600 cursor-pointer"
                          title="Hide section"
                        >
                          <EyeOff className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}
                  {renderInnerSection()}
                </div>
              );
            })
        )}

        {/* TRUST BAR */}
        <section className="border-t border-slate-200 bg-slate-50/70 py-6 px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs text-slate-600">
            <div className="flex items-center justify-center gap-2 font-medium">
              <Truck className="w-4 h-4 text-slate-700" />
              <span>Express Worldwide Delivery</span>
            </div>
            <div className="flex items-center justify-center gap-2 font-medium">
              <ShieldCheck className="w-4 h-4 text-slate-700" />
              <span>256-Bit Encrypted Checkout</span>
            </div>
            <div className="flex items-center justify-center gap-2 font-medium">
              <Sparkles className="w-4 h-4 text-slate-700" />
              <span>Curated by {storeName}</span>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-8 px-6 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-semibold text-white">{storeName}</p>
          <p>{theme?.footerCopyright || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}</p>
        </div>
      </footer>

      {/* LIVE SYNC STATUS & STOREFRONT AI WIDGET OVERLAYS */}
      {isEmbedded && (liveSyncPulse || hasUnsavedDraft) && (
        <div className="fixed bottom-4 left-4 z-40 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-[11px] font-semibold shadow-lg backdrop-blur flex items-center gap-2 pointer-events-none">
          <span className={`w-2 h-2 rounded-full ${liveSyncPulse ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
          <span>{liveSyncPulse ? 'Live changes synced' : 'Live draft preview (unsaved)'}</span>
        </div>
      )}

      {storefrontAiVisible && (
        <div
          className="fixed bottom-4 right-4 z-40 px-3.5 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 pointer-events-none"
          title="Storefront AI Assistant is active"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Storefront AI</span>
        </div>
      )}

      {/* VISUAL ELEMENT INSPECTOR OVERLAYS */}
      {isEmbedded && visualTool !== 'none' && hoveredBox && (
        <div
          data-inspector-ui="true"
          className="fixed pointer-events-none z-50 border border-dashed border-blue-500 bg-blue-500/5 transition-all duration-75"
          style={{
            top: hoveredBox.top,
            left: hoveredBox.left,
            width: hoveredBox.width,
            height: hoveredBox.height,
          }}
        >
          <span className="absolute -top-5 left-0 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[9px] font-mono font-bold uppercase shadow-xs">
            &lt;{hoveredBox.tag}&gt;
          </span>
        </div>
      )}

      {isEmbedded && visualTool !== 'none' && selectedBox && (
        <div
          data-inspector-ui="true"
          className="fixed pointer-events-none z-50 border-2 border-blue-600 rounded-xs transition-all duration-75"
          style={{
            top: selectedBox.top,
            left: selectedBox.left,
            width: selectedBox.width,
            height: selectedBox.height,
          }}
        >
          <span className="absolute -top-5 right-0 px-1.5 py-0.5 rounded bg-blue-700 text-white text-[9px] font-mono font-bold uppercase shadow-xs">
            Selected &lt;{selectedBox.tag}&gt;
          </span>
        </div>
      )}
    </div>
  );
}

function ProductShowcaseGrid({
  products,
  columns = 4,
  currencySymbol = '$',
}: {
  products: any[];
  columns?: number;
  currencySymbol?: string;
}) {
  if (!products || products.length === 0) {
    return (
      <div className="p-10 text-center rounded-2xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
        No active products in your store catalog yet. Add products in CMS &rarr; Products to populate this grid.
      </div>
    );
  }

  const gridClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className={`grid ${gridClass} gap-6`}>
      {products.map((product) => {
        const imgUrl =
          product.image ||
          (Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '') ||
          'https://d3np7brhs8m17p.cloudfront.net/assets/unsplash/photo-1523275335684-37898b6baf30.jpg';

        return (
          <div
            key={product.id}
            className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md transition-all flex flex-col"
          >
            <div className="aspect-[4/5] bg-slate-100 overflow-hidden relative">
              <img loading="lazy" decoding="async"
                src={imgUrl}
                alt={product.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://d3np7brhs8m17p.cloudfront.net/assets/unsplash/photo-1523275335684-37898b6baf30.jpg';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  {product.category || 'Collection'}
                </p>
                <h3 className="font-bold text-sm text-slate-900 line-clamp-1 mt-0.5">{product.name}</h3>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-extrabold text-sm text-slate-900">
                  {currencySymbol}{Number(product.price || 0).toFixed(2)}
                </span>
                <span className="text-[11px] font-semibold text-slate-600">View Details</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
