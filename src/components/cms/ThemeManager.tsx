'use client';
import { useCMSContext } from '@/src/context/CMSContext';
import { getStorefrontUrl, formatStorefrontDisplay } from '@/src/utils/storefront';


import { SwipeToast } from '@/src/components/ui/SwipeToast';
import React, { useState, useEffect, useRef } from 'react';
import { StoreTemplate, ThemeConfigData, CMSForm, HomepageSection } from '@/src/types';
import { cmsService } from '@/src/services/cmsService';
import {
  HomepageSectionsCustomizer,
  DEFAULT_TEMPLATE_SECTIONS,
} from './HomepageSectionsCustomizer';
import { HomepageStudioModal } from './HomepageStudioModal';
import { AiStoreBuilderModal } from '@/src/components/ai/AiStoreBuilderModal';
import {
  Palette,
  Layout,
  Type,
  Maximize2,
  CheckCircle2,
  Sparkles,
  Wand2,
  Eye,
  Check,
  Save,
  RefreshCw,
  Sliders,
  Megaphone,
  Bell,
  Smartphone,
  Tablet as TabletIcon,
  Monitor,
  X,
  CreditCard,
  Search,
  ShoppingCart,
  Menu,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Mail,
  Share2,
  Star,
  Zap,
  Filter,
  Tag,
  ExternalLink,
  Layers,
  Heart,
  Truck,
  ShoppingBag,
  Image as ImageIcon,
  Trash2,
  RotateCcw,
  Lock,
} from 'lucide-react';
import DragDropUpload from '@/src/components/ui/DragDropUpload';
import { usePlanAccess } from '@/src/hooks/usePlanAccess';


const PRESET_PALETTES = [
  {
    name: 'Royal Indigo',
    primary: '#4F46E5',
    secondary: '#64748B',
    background: '#FFFFFF',
    text: '#0F172A',
    accent: '#EC4899',
  },
  {
    name: 'Midnight Cyber',
    primary: '#3B82F6',
    secondary: '#94A3B8',
    background: '#0F172A',
    text: '#F8FAFC',
    accent: '#8B5CF6',
  },
  {
    name: 'Emerald Botanical',
    primary: '#059669',
    secondary: '#64748B',
    background: '#F0FDF4',
    text: '#064E3B',
    accent: '#F59E0B',
  },
  {
    name: 'Sunset Coral',
    primary: '#F97316',
    secondary: '#64748B',
    background: '#FFF7ED',
    text: '#431407',
    accent: '#EC4899',
  },
  {
    name: 'Luxury Noir',
    primary: '#18181B',
    secondary: '#71717A',
    background: '#FAFAFA',
    text: '#09090B',
    accent: '#D97706',
  },
];

interface TemplateMockData {
  heroTitle: string;
  heroSubtitle: string;
  heroBadge: string;
  heroImage: string;
  categories: { name: string; count: string; image: string }[];
  products: {
    name: string;
    price: string;
    originalPrice?: string;
    rating: number;
    reviews: number;
    badge?: string;
    image: string;
    category: string;
  }[];
  lookbookTitle: string;
  lookbookDesc: string;
  lookbookImage: string;
}

const TEMPLATE_MOCK_DATA: Record<string, TemplateMockData> = {
  funo: {
    heroTitle: 'Furniture for Mindful, Calm Living',
    heroSubtitle:
      'Contemporary Scandinavian silhouettes crafted from solid European oak, natural bouclé, and artisanal ceramics.',
    heroBadge: '✨ Spring 2026 Collection Drop',
    heroImage:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Living Room',
        count: '32 Items',
        image:
          'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Bedroom Suites',
        count: '18 Items',
        image:
          'https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Dining Tables',
        count: '24 Items',
        image:
          'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Lighting & Decor',
        count: '40 Items',
        image:
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Oslo Minimalist Lounge Armchair',
        price: '$480.00',
        originalPrice: '$540.00',
        rating: 4.9,
        reviews: 142,
        badge: 'Popular',
        image:
          'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=500&q=80',
        category: 'Living',
      },
      {
        name: 'Stockholm Solid Oak Dining Table',
        price: '$890.00',
        rating: 5.0,
        reviews: 88,
        badge: 'Solid FSC',
        image:
          'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=500&q=80',
        category: 'Dining',
      },
      {
        name: 'Kobenhavn Pendant Chandelier',
        price: '$260.00',
        rating: 4.8,
        reviews: 65,
        badge: 'New',
        image:
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=500&q=80',
        category: 'Lighting',
      },
      {
        name: 'Malmo Boucle Cushion Lounge Chair',
        price: '$620.00',
        originalPrice: '$700.00',
        rating: 4.9,
        reviews: 97,
        image:
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=500&q=80',
        category: 'Living',
      },
    ],
    lookbookTitle: 'Crafted by Master Joiners in Småland',
    lookbookDesc:
      'Every dining surface and armchair is shaped by hand using traditional mortise-and-tenon joints and organic beeswax.',
    lookbookImage:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  },
  funie: {
    heroTitle: 'Furniture for Mindful, Calm Living',
    heroSubtitle:
      'Contemporary Scandinavian silhouettes crafted from solid European oak, natural bouclé, and artisanal ceramics.',
    heroBadge: '✨ Spring 2026 Collection Drop',
    heroImage:
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Living Room',
        count: '32 Items',
        image:
          'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Bedroom Suites',
        count: '18 Items',
        image:
          'https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Dining Tables',
        count: '24 Items',
        image:
          'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Lighting & Decor',
        count: '40 Items',
        image:
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Oslo Minimalist Lounge Armchair',
        price: '$480.00',
        originalPrice: '$540.00',
        rating: 4.9,
        reviews: 142,
        badge: 'Popular',
        image:
          'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=500&q=80',
        category: 'Living',
      },
      {
        name: 'Stockholm Solid Oak Dining Table',
        price: '$890.00',
        rating: 5.0,
        reviews: 88,
        badge: 'Solid FSC',
        image:
          'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=500&q=80',
        category: 'Dining',
      },
      {
        name: 'Kobenhavn Pendant Chandelier',
        price: '$260.00',
        rating: 4.8,
        reviews: 65,
        badge: 'New',
        image:
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=500&q=80',
        category: 'Lighting',
      },
      {
        name: 'Malmo Boucle Cushion Lounge Chair',
        price: '$620.00',
        originalPrice: '$700.00',
        rating: 4.9,
        reviews: 97,
        image:
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=500&q=80',
        category: 'Living',
      },
    ],
    lookbookTitle: 'Crafted by Master Joiners in Småland',
    lookbookDesc:
      'Every dining surface and armchair is shaped by hand using traditional mortise-and-tenon joints and organic beeswax.',
    lookbookImage:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  },
  'nova-tech': {
    heroTitle: 'Engineered for Peak Performance',
    heroSubtitle:
      'Next-generation audio, wearables, and precision hardware crafted with aerospace-grade materials.',
    heroBadge: '⚡ New Cyber Drop 2026',
    heroImage:
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Spatial Audio',
        count: '18 Products',
        image:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Wearables',
        count: '12 Products',
        image:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Keyboards',
        count: '9 Products',
        image:
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Optics & Drones',
        count: '14 Products',
        image:
          'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'AeroPulse Spatial Headphones',
        price: '$299.00',
        originalPrice: '$349.00',
        rating: 4.9,
        reviews: 184,
        badge: 'Best Seller',
        image:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
        category: 'Audio',
      },
      {
        name: 'Titanium OLED Smart Chrono',
        price: '$449.00',
        rating: 4.8,
        reviews: 92,
        badge: 'New',
        image:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80',
        category: 'Wearables',
      },
      {
        name: 'CyberBlade Mechanical Deck',
        price: '$189.00',
        originalPrice: '$219.00',
        rating: 5.0,
        reviews: 67,
        badge: 'Hot',
        image:
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80',
        category: 'Accessories',
      },
      {
        name: '4K Ultra-Gimbal Drone',
        price: '$799.00',
        rating: 4.7,
        reviews: 43,
        image:
          'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=500&q=80',
        category: 'Optics',
      },
    ],
    lookbookTitle: 'Precision Audio Lab Edition',
    lookbookDesc:
      '40mm custom graphene dynamic drivers with ultra-low latency wireless lossless transmission.',
    lookbookImage:
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
  },
  'velvet-luxury': {
    heroTitle: 'Haute Couture & Timeless Opulence',
    heroSubtitle:
      'Curated editorial collections crafted from fine silks, cashmere, and hand-finished Italian leather.',
    heroBadge: '✨ Maison Autumn Lookbook',
    heroImage:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Evening Wear',
        count: '24 Designs',
        image:
          'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Leather Goods',
        count: '16 Designs',
        image:
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Fine Jewelry',
        count: '31 Designs',
        image:
          'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Footwear',
        count: '12 Designs',
        image:
          'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Silk Charmeuse Evening Gown',
        price: '$890.00',
        rating: 5.0,
        reviews: 28,
        badge: 'Exclusive',
        image:
          'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=500&q=80',
        category: 'Couture',
      },
      {
        name: 'Milano Tuscan Calfskin Handbag',
        price: '$1,250.00',
        rating: 4.9,
        reviews: 45,
        badge: 'Limited',
        image:
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80',
        category: 'Leather',
      },
      {
        name: '18k Rose Gold Diamond Choker',
        price: '$2,400.00',
        rating: 5.0,
        reviews: 14,
        badge: 'Rare',
        image:
          'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=500&q=80',
        category: 'Jewelry',
      },
      {
        name: 'Handcrafted Satin Stiletto',
        price: '$680.00',
        originalPrice: '$750.00',
        rating: 4.8,
        reviews: 19,
        image:
          'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=500&q=80',
        category: 'Shoes',
      },
    ],
    lookbookTitle: 'The Autumn Solstice Editorial',
    lookbookDesc:
      'Indulge in silhouettes cut with architectural precision and draped in luminous emerald and midnight hues.',
    lookbookImage:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
  },
  'artisan-craft': {
    heroTitle: 'Handmade Objects for Mindful Living',
    heroSubtitle:
      'Ethically sourced ceramics, small-batch roast coffee, and natural botanical home essentials.',
    heroBadge: '🌿 100% Sustainable & Handcrafted',
    heroImage:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Studio Ceramics',
        count: '32 Items',
        image:
          'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Single Origin Coffee',
        count: '14 Blends',
        image:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Linen & Weaves',
        count: '19 Items',
        image:
          'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Botanical Scents',
        count: '11 Items',
        image:
          'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Terra Glazed Pour-Over Dripper',
        price: '$48.00',
        rating: 4.9,
        reviews: 112,
        badge: 'Artisan Pick',
        image:
          'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=500&q=80',
        category: 'Kitchen',
      },
      {
        name: 'Yirgacheffe Heirloom Coffee Beans',
        price: '$24.00',
        rating: 4.8,
        reviews: 88,
        badge: 'Fresh Roast',
        image:
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=500&q=80',
        category: 'Pantry',
      },
      {
        name: 'Organic Washed Linen Throw',
        price: '$92.00',
        originalPrice: '$110.00',
        rating: 5.0,
        reviews: 34,
        image:
          'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=500&q=80',
        category: 'Home',
      },
      {
        name: 'Wild Cedar & Bergamot Candle',
        price: '$36.00',
        rating: 4.7,
        reviews: 59,
        image:
          'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=500&q=80',
        category: 'Aromas',
      },
    ],
    lookbookTitle: 'Meet the Ceramicist: Studio Kiln',
    lookbookDesc:
      'Every piece is thrown on the potter wheel in small batches using local stoneware clay and wood-fired ash glazes.',
    lookbookImage:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
  },
  'pulse-streetwear': {
    heroTitle: 'Drop 04 // Future Cyber City',
    heroSubtitle:
      'Limited heavy-fleece hoodies, technical cargo vests, and experimental oversized apparel drops.',
    heroBadge: '🔥 Live Drop Countdown: 04:18:22',
    heroImage:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Graphic Hoodies',
        count: '15 Drops',
        image:
          'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Tech Cargos',
        count: '10 Drops',
        image:
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Sneakers',
        count: '8 Drops',
        image:
          'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Headwear',
        count: '12 Drops',
        image:
          'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Acid Washed Cyber Neon Hoodie',
        price: '$140.00',
        originalPrice: '$165.00',
        rating: 4.9,
        reviews: 204,
        badge: 'Selling Fast',
        image:
          'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=500&q=80',
        category: 'Hoodies',
      },
      {
        name: 'Modular Tactical Cargo Pants',
        price: '$175.00',
        rating: 4.8,
        reviews: 96,
        badge: 'Restock',
        image:
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=500&q=80',
        category: 'Bottoms',
      },
      {
        name: 'Velocity Runner X-Platform',
        price: '$220.00',
        rating: 5.0,
        reviews: 140,
        badge: 'Drop Exclusive',
        image:
          'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=500&q=80',
        category: 'Kicks',
      },
      {
        name: 'Reflective Utility Crossbody Bag',
        price: '$65.00',
        rating: 4.7,
        reviews: 52,
        image:
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=500&q=80',
        category: 'Gear',
      },
    ],
    lookbookTitle: 'Tokyo Underground Night Session',
    lookbookDesc:
      'Reflective 3M thermal fabrics engineered for motion, nightlife, and futuristic street styling.',
    lookbookImage:
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
  },
  'botanica-wellness': {
    heroTitle: 'Pure Botanical Active Skincare',
    heroSubtitle:
      'Clean clinical formulations powered by certified organic superfoods, adaptogens, and marine peptides.',
    heroBadge: '🌸 100% Clean • Vegan • Cruelty-Free',
    heroImage:
      'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=1200&q=80',
    categories: [
      {
        name: 'Facial Serums',
        count: '14 Products',
        image:
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Barrier Creams',
        count: '9 Products',
        image:
          'https://images.unsplash.com/photo-1608248597359-0027f917537b?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Clarifying Toners',
        count: '8 Products',
        image:
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=300&q=80',
      },
      {
        name: 'Glow Oils',
        count: '6 Products',
        image:
          'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=300&q=80',
      },
    ],
    products: [
      {
        name: 'Triple Peptide Barrier Hydra-Serum',
        price: '$68.00',
        originalPrice: '$78.00',
        rating: 4.9,
        reviews: 310,
        badge: 'Award Winner',
        image:
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=500&q=80',
        category: 'Serums',
      },
      {
        name: 'Cloud Ceramide Recovery Cream',
        price: '$54.00',
        rating: 4.9,
        reviews: 180,
        badge: 'Dermatologist Loved',
        image:
          'https://images.unsplash.com/photo-1608248597359-0027f917537b?auto=format&fit=crop&w=500&q=80',
        category: 'Moisturizers',
      },
      {
        name: 'Rose & Willow Bark Clarifying Mist',
        price: '$38.00',
        rating: 4.8,
        reviews: 95,
        image:
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80',
        category: 'Toners',
      },
      {
        name: 'Golden Squalane Botanical Face Oil',
        price: '$72.00',
        rating: 5.0,
        reviews: 128,
        badge: 'Glow Favorite',
        image:
          'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=500&q=80',
        category: 'Oils',
      },
    ],
    lookbookTitle: 'The 4-Step Radiant Ritual',
    lookbookDesc:
      'Clinically proven to boost skin moisture by 84% in 14 days without synthetic fragrance or silicones.',
    lookbookImage:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
  },
};

const normalizeFontValue = (val: string | undefined | null, defaultVal: string) => {
  if (!val) return defaultVal;
  const clean = val
    .split(',')[0]
    .trim()
    .replace(/^['"]+|['"]+$/g, '');
  return clean || defaultVal;
};

const TIER_HIERARCHY: Record<string, number> = {
  ALL: 0,
  FREE: 0,
  STARTER: 1,
  GROWTH: 2,
  PRO: 3,
  AGENCY: 4,
  ENTERPRISE: 5,
};

const getTierBadgeInfo = (requiredTier?: string | null) => {
  const tier = (requiredTier || 'ALL').toUpperCase();
  switch (tier) {
    case 'ENTERPRISE':
      return { label: 'Enterprise Exclusive', color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50' };
    case 'AGENCY':
      return { label: 'Agency Tier', color: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border-fuchsia-200 dark:border-fuchsia-900/50' };
    case 'PRO':
      return { label: 'Pro Tier', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-900/50' };
    case 'GROWTH':
      return { label: 'Growth+', color: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-900/50' };
    case 'STARTER':
      return { label: 'Starter+', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50' };
    default:
      return { label: 'Free Theme', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50' };
  }
};

const isTemplateUnlocked = (userPlan: string, requiredTier?: string | null) => {
  const req = (requiredTier || 'ALL').toUpperCase();
  const user = (userPlan || 'STARTER').toUpperCase();
  const reqRank = TIER_HIERARCHY[req] ?? 0;
  const userRank = TIER_HIERARCHY[user] ?? 1;
  return userRank >= reqRank;
};

export const ThemeManager: React.FC = () => {
  const { activeStore } = useCMSContext();
  const { plan: userPlan } = usePlanAccess();
  const [templates, setTemplates] = useState<StoreTemplate[]>([]);


  console.log({ templates });
  const [themeConfig, setThemeConfig] = useState<ThemeConfigData | null>(null);
  const [initialConfig, setInitialConfig] = useState<ThemeConfigData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [publishingSlug, setPublishingSlug] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<StoreTemplate | null>(null);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop',
  );
  const [previewPage, setPreviewPage] = useState<'home' | 'plp' | 'pdp' | 'cart'>('home');
  const [activeTab, setActiveTab] = useState<
    'templates' | 'sections' | 'colors' | 'typography' | 'headerFooter' | 'notificationBanner'
  >('templates');
  const [sectionsMap, setSectionsMap] = useState<Record<string, HomepageSection[]>>({});
  const [availableForms, setAvailableForms] = useState<CMSForm[]>([]);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);
  const [livePreviewTemplate, setLivePreviewTemplate] = useState<StoreTemplate | null>(null);
  const [livePreviewPage, setLivePreviewPage] = useState<'/' | '/products' | '/cart'>('/');
  const [liveViewport, setLiveViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobileEditorView, setMobileEditorView] = useState<'editor' | 'preview'>('editor');
  const [canvasPreviewType, setCanvasPreviewType] = useState<'iframe' | 'canvas'>('iframe');
  const [isHomepageStudioOpen, setIsHomepageStudioOpen] = useState(false);
  const [isAiBuilderOpen, setIsAiBuilderOpen] = useState(false);

  const getThemePreviewUrl = (path: string, previewTemplate?: string) =>
    getStorefrontUrl(activeStore, path, previewTemplate ? { previewTemplate } : undefined);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    loadData();

    // Dynamically preload Google fonts for Theme Studio live preview
    const fontFamilies = [
      'Inter:wght@300;400;600;700;900',
      'Outfit:wght@300;400;600;700;900',
      'Playfair+Display:wght@400;600;700;900',
      'Plus+Jakarta+Sans:wght@300;400;600;700;800',
      'Space+Grotesk:wght@400;600;700',
      'Cinzel:wght@400;600;700;900',
      'Roboto:wght@300;400;500;700',
      'DM+Sans:wght@400;500;700',
      'Lora:wght@400;600;700',
    ].join('&family=');

    const linkId = 'theme-studio-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${fontFamilies}&display=swap`;
      document.head.appendChild(link);
    }
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [tmplList, themeData, formsList] = await Promise.all([
        cmsService.getStoreTemplates(),
        cmsService.getStoreTheme(),
        cmsService.getForms().catch(() => []),
      ]);
      console.log({ tmplList });
      setTemplates(tmplList);
      setThemeConfig(themeData);
      setInitialConfig(themeData);
      setAvailableForms(formsList);

      // Parse custom homepage sections if configured
      if (themeData && themeData.homeSectionsJson) {
        try {
          const parsed = JSON.parse(themeData.homeSectionsJson);
          if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed)) {
              setSectionsMap({
                [themeData.activeTemplateSlug || 'mincom']: parsed,
              });
            } else {
              setSectionsMap(parsed);
            }
          }
        } catch (e) {
          console.error('Failed to parse homeSectionsJson:', e);
        }
      }
    } catch (err) {
      console.error('Failed to load theme data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getActiveTemplateSections = (slug: string): HomepageSection[] => {
    const lowerSlug = slug.toLowerCase().trim();
    if (sectionsMap[slug] && sectionsMap[slug].length > 0) {
      return sectionsMap[slug];
    }
    if (sectionsMap[lowerSlug] && sectionsMap[lowerSlug].length > 0) {
      return sectionsMap[lowerSlug];
    }
    const ALIASES: Record<string, string[]> = {
      techno: ['techno', 'techno-template', 'marketnest', 'artisan', 'craft', 'handmade'],
      marketnest: ['marketnest', 'techno', 'artisan', 'craft', 'handmade'],
      funo: ['funo', 'funie', 'funo-furniture', 'nordic'],
      funie: ['funie', 'funo', 'funo-furniture', 'nordic'],
      mincom: ['mincom', 'mincom-furniture', 'furniture', 'artisan-craft', 'modern', 'mincom-theme'],
      'artisan-craft': ['artisan-craft', 'mincom', 'furniture', 'modern'],
      nova: ['nova', 'nova-tech', 'electronics', 'tech', 'gadgets'],
      'nova-tech': ['nova-tech', 'nova', 'electronics', 'tech', 'gadgets'],
      luxe: ['luxe', 'luxury', 'velvet-luxury', 'fashion', 'haute-couture'],
      'velvet-luxury': ['velvet-luxury', 'luxe', 'luxury', 'fashion', 'haute-couture'],
      minimal: ['minimal', 'minimalist', 'clean', 'scandinavian'],
      default: ['default', 'general', 'pulse-streetwear', 'botanica-wellness'],
      'pulse-streetwear': ['pulse-streetwear', 'default', 'streetwear'],
      'botanica-wellness': ['botanica-wellness', 'default', 'botanica', 'wellness'],
    };
    const checkKeys = ALIASES[lowerSlug] || [];
    for (const k of checkKeys) {
      if (sectionsMap[k] && sectionsMap[k].length > 0) {
        return sectionsMap[k];
      }
    }
    for (const k of [slug, lowerSlug, ...checkKeys]) {
      if (DEFAULT_TEMPLATE_SECTIONS[k] && DEFAULT_TEMPLATE_SECTIONS[k].length > 0) {
        return DEFAULT_TEMPLATE_SECTIONS[k];
      }
    }
    return (
      DEFAULT_TEMPLATE_SECTIONS['mincom'] ||
      DEFAULT_TEMPLATE_SECTIONS['default'] ||
      []
    );
  };

  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  const postSectionsToIframe = (sectionsToPost: HomepageSection[]) => {
    try {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'CMS_SECTIONS_UPDATE',
            sections: sectionsToPost,
          },
          '*',
        );
      }
    } catch (err) {
      console.warn('Failed to post sections update to preview iframe:', err);
    }
  };

  const postHighlightToIframe = (
    sectionId?: string,
    sectionType?: string,
    sectionIndex?: number,
  ) => {
    try {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'CMS_HIGHLIGHT_SECTION',
            sectionId,
            sectionType,
            sectionIndex,
          },
          '*',
        );
      }
    } catch (err) {
      console.warn('Failed to post highlight to preview iframe:', err);
    }
  };

  const postThemeToIframe = (themeToPost: ThemeConfigData) => {
    try {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'CMS_THEME_UPDATE',
            theme: themeToPost,
          },
          '*',
        );
      }
    } catch (err) {
      console.warn('Failed to post theme update to preview iframe:', err);
    }
  };

  useEffect(() => {
    const handleStorefrontMessage = (event: MessageEvent) => {
      if (event.data?.type === 'STOREFRONT_READY' && themeConfig) {
        const currentSlug = themeConfig.activeTemplateSlug || 'mincom';
        const currentSections = getActiveTemplateSections(currentSlug);
        postSectionsToIframe(currentSections);
        postThemeToIframe(themeConfig);
      }
      if (event.data?.type === 'STOREFRONT_SECTION_CLICKED') {
        const { sectionId, sectionIndex } = event.data;
        if (sectionId) {
          setSelectedSectionId(sectionId);
        } else if (typeof sectionIndex === 'number' && themeConfig) {
          const currentSlug = themeConfig.activeTemplateSlug || 'mincom';
          const currentSections = getActiveTemplateSections(currentSlug);
          if (currentSections[sectionIndex]) {
            setSelectedSectionId(currentSections[sectionIndex].id);
          }
        }
      }
    };
    window.addEventListener('message', handleStorefrontMessage);
    return () => window.removeEventListener('message', handleStorefrontMessage);
  }, [themeConfig, sectionsMap]);

  const handleSectionsChange = (newSections: HomepageSection[]) => {
    if (!themeConfig) return;
    const currentSlug = themeConfig.activeTemplateSlug || 'mincom';
    const updatedMap = {
      ...sectionsMap,
      [currentSlug]: newSections,
    };
    setSectionsMap(updatedMap);
    setThemeConfig({
      ...themeConfig,
      homeSectionsJson: JSON.stringify(updatedMap),
    });
    postSectionsToIframe(newSections);
  };

  const handleResetSectionsToDefault = () => {
    if (!themeConfig) return;
    const currentSlug = themeConfig.activeTemplateSlug || 'mincom';
    const defaultSections =
      DEFAULT_TEMPLATE_SECTIONS[currentSlug] ||
      DEFAULT_TEMPLATE_SECTIONS['mincom'] ||
      DEFAULT_TEMPLATE_SECTIONS['default'] ||
      [];
    handleSectionsChange(defaultSections);
    showToast(`Reset sections to ${currentSlug} template defaults!`, 'success');
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleConfigChange = (field: keyof ThemeConfigData, value: any) => {
    if (!themeConfig) return;
    const updated: ThemeConfigData = { ...themeConfig, [field]: value };
    setThemeConfig(updated);
    postThemeToIframe(updated);
  };

  const handleSaveTheme = async () => {
    if (!themeConfig) return;
    setIsSaving(true);
    try {
      const updated = await cmsService.updateStoreTheme(themeConfig);
      setThemeConfig(updated);
      setInitialConfig(updated);
      showToast('Theme configuration saved successfully!', 'success');
    } catch (err) {
      showToast('Failed to save theme settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishTemplate = async (slug: string) => {
    if (!themeConfig) return;
    setPublishingSlug(slug);
    try {
      await cmsService.publishTemplate(slug);
      const defaultSections =
        DEFAULT_TEMPLATE_SECTIONS[slug] ||
        DEFAULT_TEMPLATE_SECTIONS['mincom'] ||
        DEFAULT_TEMPLATE_SECTIONS['default'] ||
        [];
      const updatedMap = {
        ...sectionsMap,
        [slug]: sectionsMap[slug] && sectionsMap[slug].length > 0 ? sectionsMap[slug] : defaultSections,
      };
      setSectionsMap(updatedMap);
      const updatedConfig: ThemeConfigData = {
        ...themeConfig,
        activeTemplateSlug: slug,
        homeSectionsJson: JSON.stringify(updatedMap),
      };
      setThemeConfig(updatedConfig);
      await cmsService.updateStoreTheme(updatedConfig);
      showToast(`Template "${slug}" published and homepage sections configured!`, 'success');
    } catch (err) {
      showToast('Failed to publish template.', 'error');
    } finally {
      setPublishingSlug(null);
    }
  };

  const handleApplyPreset = (palette: (typeof PRESET_PALETTES)[0]) => {
    if (!themeConfig) return;
    setThemeConfig({
      ...themeConfig,
      themePrimaryColor: palette.primary,
      themeSecondaryColor: palette.secondary,
      themeBackgroundColor: palette.background,
      themeTextColor: palette.text,
      themeAccentColor: palette.accent,
    });
    showToast(`Applied "${palette.name}" color scheme preset!`, 'success');
  };

  if (isLoading || !themeConfig) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-bold text-slate-500 animate-pulse">
          Loading Theme & Template Studio...
        </span>
      </div>
    );
  }

  const isDirty = JSON.stringify(themeConfig) !== JSON.stringify(initialConfig);
  const activeTemplate =
    templates.find(
      (t) => t.slug === themeConfig.activeTemplateSlug || t.id === themeConfig.activeTemplateSlug,
    ) || templates[0];

  const renderTemplateLivePreview = (
    tmpl: StoreTemplate,
    config: ThemeConfigData,
    page: 'home' | 'plp' | 'pdp' | 'cart',
  ) => {
    const slugKey = tmpl.slug || 'nova-tech';
    const mock = TEMPLATE_MOCK_DATA[slugKey] || TEMPLATE_MOCK_DATA['nova-tech'];
    const primaryColor = config.themePrimaryColor || tmpl.accentColor || '#4F46E5';
    const accentColor = config.themeAccentColor || '#EC4899';
    const borderRadius =
      config.themeBorderRadius === 'none'
        ? '0px'
        : config.themeBorderRadius === 'full'
          ? '9999px'
          : '14px';

    return (
      <div
        className="min-h-full flex flex-col justify-between text-slate-900 transition-colors duration-200"
        style={{
          backgroundColor: config.themeBackgroundColor || '#FAFAFA',
          backgroundImage: config.themeBackgroundImage
            ? `url('${config.themeBackgroundImage}')`
            : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: config.themeTextColor || '#0F172A',
          fontFamily: config.themeBodyFont || 'Inter, sans-serif',
        }}
      >
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
          <div
            className="py-1.5 px-4 text-center text-xs font-semibold text-white flex flex-wrap items-center justify-between gap-2"
            style={{ backgroundColor: primaryColor }}
          >
            <div className="flex items-center gap-3 text-[11px] opacity-90 hidden sm:flex">
              <span>{config.contactPhone || '+1 555-0199'}</span>
              <span>{config.contactEmail || 'balakeerthi2710@gmail.com'}</span>
            </div>
            <div className="flex items-center gap-2 mx-auto sm:mx-0 font-extrabold text-xs">
              <span>{config.headerAnnouncement || 'Welcome to Nova Horizon Goods! Enjoy free shipping on your first order.'}</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] opacity-90 hidden sm:flex">
              <span>Wishlist (0)</span>
            </div>
          </div>
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {config.logoUrl ? (
                <img
                  src={config.logoUrl}
                  alt="Store Logo"
                  className="h-9 w-auto max-w-[120px] object-contain rounded-md"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow-md"
                  style={{ backgroundColor: primaryColor }}
                >
                  {tmpl.name.charAt(0)}
                </div>
              )}
              <div>
                <span
                  className="font-black text-lg tracking-tight block leading-tight text-slate-900"
                  style={{
                    fontFamily: config.themeHeadingFont || 'Plus Jakarta Sans, sans-serif',
                  }}
                >
                  {(config as any).storeName || (config as any).name || tmpl.name}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Official Storefront
                </span>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-700">
              <button
                type="button"
                onClick={() => setPreviewPage('home')}
                className={`transition-colors hover:text-indigo-600 ${page === 'home' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-0.5' : ''}`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => setPreviewPage('plp')}
                className={`transition-colors hover:text-indigo-600 ${page === 'plp' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-0.5' : ''}`}
              >
                All Products
              </button>
              <button
                type="button"
                onClick={() => setPreviewPage('plp')}
                className="transition-colors hover:text-indigo-600"
              >
                Collections
              </button>
              <button
                type="button"
                onClick={() => setPreviewPage('pdp')}
                className="transition-colors hover:text-indigo-600"
              >
                Wishlist
              </button>
              <button
                type="button"
                onClick={() => setPreviewPage('cart')}
                className={`transition-colors hover:text-indigo-600 ${page === 'cart' ? 'text-indigo-600 border-b-2 border-indigo-600 pb-0.5' : ''}`}
              >
                My Account
              </button>
            </nav>
            <div className="flex items-center gap-3 text-slate-600">
              <Search className="w-4 h-4 hover:text-slate-900 cursor-pointer" />
              <Heart className="w-4 h-4 hover:text-slate-900 cursor-pointer" />
              <button
                type="button"
                onClick={() => setPreviewPage('cart')}
                className="px-3 py-1.5 rounded-xl text-white flex items-center gap-1.5 text-xs font-extrabold shadow-sm transition-transform active:scale-95"
                style={{ backgroundColor: primaryColor }}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>1</span>
              </button>
            </div>
          </div>
        </header>
        <main className="flex-1">
          {page === 'home' && (
            <div className="space-y-10 pb-12">
              {getActiveTemplateSections(slugKey)
                .filter((sec) => sec.enabled)
                .map((sec, idx) => {
                  if (sec.type === 'hero') {
                    return (
                      <div
                        key={sec.id || idx}
                        className="relative overflow-hidden min-h-[480px] flex items-center text-white"
                        style={{
                          background: `linear-gradient(135deg, color-mix(in srgb, ${primaryColor} 90%, black) 0%, color-mix(in srgb, ${accentColor} 80%, black) 60%, color-mix(in srgb, ${primaryColor} 70%, black) 100%)`,
                          backgroundImage: sec.config.backgroundImage
                            ? `url(${sec.config.backgroundImage})`
                            : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      >
                        {/* Decorative circles matching storefront */}
                        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20 bg-white pointer-events-none" />
                        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10 bg-white pointer-events-none" />

                        <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 py-16 flex flex-col lg:flex-row items-center justify-between gap-8">
                          <div className="flex-1 text-center lg:text-left space-y-5">
                            <span
                              className="inline-block text-[11px] font-extrabold tracking-widest uppercase px-3.5 py-1.5 rounded-full"
                              style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#FFFFFF' }}
                            >
                              {sec.config.badge || 'NEW SEASON ARRIVALS'}
                            </span>
                            <h1
                              className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight"
                              style={{
                                fontFamily: config.themeHeadingFont || 'Plus Jakarta Sans, sans-serif',
                              }}
                            >
                              Shop the<br />
                              <span
                                className="relative inline-block mr-2"
                                style={{ WebkitTextStroke: '2px rgba(255,255,255,0.5)', color: 'transparent' }}
                              >
                                Latest
                              </span> Drops
                            </h1>
                            <p className="text-xs sm:text-sm text-white/80 max-w-lg leading-relaxed">
                              {sec.config.subheadline ||
                                'Discover thousands of products curated just for you. Free shipping on orders over $50.'}
                            </p>
                            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                              <button
                                type="button"
                                onClick={() => setPreviewPage('plp')}
                                className="px-6 py-3 rounded-xl font-bold text-xs shadow-lg transition-all hover:scale-105 active:scale-95"
                                style={{ backgroundColor: '#FFFFFF', color: primaryColor }}
                              >
                                {sec.config.ctaLabel || 'Shop Now'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPreviewPage('plp')}
                                className="px-6 py-3 rounded-xl font-bold text-xs text-white transition-all hover:scale-105 active:scale-95"
                                style={{
                                  backgroundColor: 'rgba(255,255,255,0.15)',
                                  border: '1.5px solid rgba(255,255,255,0.3)',
                                }}
                              >
                                {sec.config.secondaryCtaLabel || 'Explore Collections'}
                              </button>
                            </div>
                          </div>

                          {/* Stats on the right matching storefront */}
                          <div className="flex gap-8 lg:flex-col text-white text-center lg:text-right shrink-0 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-8">
                            <div>
                              <span className="text-3xl font-black block">10K+</span>
                              <p className="text-[10px] text-white/70 uppercase tracking-wider">Products</p>
                            </div>
                            <div>
                              <span className="text-3xl font-black block">50K+</span>
                              <p className="text-[10px] text-white/70 uppercase tracking-wider">Happy Customers</p>
                            </div>
                            <div>
                              <span className="text-3xl font-black block">4.9★</span>
                              <p className="text-[10px] text-white/70 uppercase tracking-wider">Average Rating</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'categories') {
                    return (
                      <div key={sec.id || idx} className="px-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2
                              className="text-lg font-black"
                              style={{ fontFamily: config.themeHeadingFont }}
                            >
                              {sec.config.title || 'Featured Categories'}
                            </h2>
                            {sec.config.subtitle && (
                              <p className="text-xs text-slate-400 font-medium">
                                {sec.config.subtitle}
                              </p>
                            )}
                          </div>
                          <span
                            onClick={() => setPreviewPage('plp')}
                            className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                          >
                            View All →
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {mock.categories.slice(0, sec.config.limit || 4).map((cat, catIdx) => (
                            <div
                              key={catIdx}
                              onClick={() => setPreviewPage('plp')}
                              className="group cursor-pointer p-3 rounded-2xl border border-slate-200/80 hover:border-indigo-400 bg-white shadow-xs hover:shadow-md transition-all space-y-2"
                              style={{ borderRadius }}
                            >
                              <div className="h-28 rounded-xl overflow-hidden bg-slate-100 relative">
                                <img
                                  src={cat.image}
                                  alt={cat.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div>
                                <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-indigo-600 transition-colors">
                                  {cat.name}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-semibold">{cat.count}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'featured-products') {
                    return (
                      <div key={sec.id || idx} className="px-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2
                              className="text-lg font-black"
                              style={{ fontFamily: config.themeHeadingFont }}
                            >
                              {sec.config.title || 'Trending Arrivals'}
                            </h2>
                            <p className="text-xs text-slate-400 font-medium">
                              {sec.config.subtitle || 'Handpicked essentials ready for dispatch'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setPreviewPage('plp')}
                            className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition"
                          >
                            View All Products
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                          {mock.products.slice(0, sec.config.limit || 4).map((prod, prodIdx) => (
                            <div
                              key={prodIdx}
                              onClick={() => setPreviewPage('pdp')}
                              className="group cursor-pointer rounded-2xl border border-slate-200/80 hover:border-indigo-300 bg-white p-3 space-y-3 shadow-xs hover:shadow-lg transition-all"
                              style={{ borderRadius }}
                            >
                              <div className="h-44 rounded-xl overflow-hidden bg-slate-100 relative">
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                {prod.badge && (
                                  <span
                                    className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider text-white shadow-sm"
                                    style={{ backgroundColor: accentColor }}
                                  >
                                    {prod.badge}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewPage('cart');
                                  }}
                                  className="absolute bottom-2.5 right-2.5 p-2 rounded-xl bg-white/90 text-slate-800 shadow-md hover:bg-white transition-all active:scale-90"
                                >
                                  <ShoppingCart className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                  {prod.category}
                                </span>
                                <h3 className="text-xs font-black text-slate-800 group-hover:text-indigo-600 line-clamp-1">
                                  {prod.name}
                                </h3>
                                <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  <span>{prod.rating}</span>
                                  <span className="text-slate-400 font-normal">({prod.reviews})</span>
                                </div>
                                <div className="flex items-baseline gap-2 pt-1">
                                  <span className="text-sm font-black" style={{ color: primaryColor }}>
                                    {prod.price}
                                  </span>
                                  {prod.originalPrice && (
                                    <span className="text-xs text-slate-400 line-through font-semibold">
                                      {prod.originalPrice}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'lookbook') {
                    return (
                      <div key={sec.id || idx} className="px-6">
                        <div
                          className="rounded-3xl p-8 bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl overflow-hidden relative"
                          style={{ borderRadius }}
                        >
                          <div className="space-y-3 max-w-md">
                            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-black uppercase tracking-wider border border-white/20">
                              Editorial Story
                            </span>
                            <h3
                              className="text-xl sm:text-2xl font-black"
                              style={{ fontFamily: config.themeHeadingFont }}
                            >
                              {sec.config.lookbookTitle || mock.lookbookTitle}
                            </h3>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {sec.config.lookbookDesc || mock.lookbookDesc}
                            </p>
                            <button
                              type="button"
                              onClick={() => setPreviewPage('pdp')}
                              className="px-5 py-2.5 text-xs font-bold text-slate-900 bg-white hover:bg-slate-100 transition shadow-md"
                              style={{ borderRadius }}
                            >
                              {sec.config.ctaLabel || 'Discover Story & Specs'}
                            </button>
                          </div>
                          <div className="w-full md:w-64 h-48 rounded-2xl overflow-hidden shadow-lg shrink-0">
                            <img
                              src={sec.config.lookbookImage || mock.lookbookImage}
                              alt="Lookbook"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'custom_form') {
                    return (
                      <div key={sec.id || idx} className="px-6">
                        <div
                          className="rounded-3xl p-8 bg-white border border-slate-200/90 shadow-lg space-y-6 max-w-2xl mx-auto"
                          style={{ borderRadius }}
                        >
                          <div className="text-center space-y-1.5">
                            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider inline-block">
                              Embedded Form: {sec.config.formTitle || 'Lead Capture'}
                            </span>
                            <h3
                              className="text-xl font-black text-slate-900"
                              style={{ fontFamily: config.themeHeadingFont }}
                            >
                              {sec.config.heading || 'Get in Touch with our Team'}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {sec.config.subtitle ||
                                'We respond within 24 hours to all customer inquiries.'}
                            </p>
                          </div>
                          <div className="space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-3">
                              <input
                                type="text"
                                placeholder="Your Name"
                                disabled
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500"
                              />
                              <input
                                type="email"
                                placeholder="Your Email"
                                disabled
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500"
                              />
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Your Message..."
                              disabled
                              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500"
                            />
                            <button
                              type="button"
                              className="w-full py-2.5 text-white font-bold text-xs shadow-md transition-all opacity-90"
                              style={{ backgroundColor: primaryColor, borderRadius }}
                            >
                              Submit Form →
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'trust-badges') {
                    return (
                      <div key={sec.id || idx} className="py-6 px-6 sm:px-10 bg-white border-y border-slate-100">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                          {(sec.config.badges || [
                            { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $50' },
                            { icon: '🔄', title: 'Easy Returns', desc: '30-day return policy' },
                            { icon: '🔒', title: 'Secure Payment', desc: 'SSL encrypted checkout' },
                            { icon: '💬', title: '24/7 Support', desc: 'Always here to help' },
                          ]).map((b: any, bIdx: number) => (
                            <div key={bIdx} className="flex items-center gap-3">
                              <span className="text-2xl">{b.icon}</span>
                              <div>
                                <h4 className="text-xs font-bold text-slate-900">{b.title}</h4>
                                <p className="text-[11px] text-slate-500">{b.desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'banner') {
                    return (
                      <div key={sec.id || idx} className="px-6">
                        <div
                          className="rounded-3xl p-8 text-white text-center space-y-3 shadow-lg"
                          style={{ backgroundColor: primaryColor, borderRadius }}
                        >
                          <h3 className="text-xl font-black">{sec.config.title || 'Special Promotion'}</h3>
                          <p className="text-xs text-white/80 max-w-md mx-auto">
                            {sec.config.description || 'Limited-time special offer across catalog.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => setPreviewPage('plp')}
                            className="px-6 py-2.5 rounded-xl bg-white text-slate-900 font-extrabold text-xs shadow-md hover:bg-slate-100 transition"
                          >
                            {sec.config.ctaLabel || 'Shop Now'}
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (sec.type === 'newsletter') {
                    return (
                      <div key={sec.id || idx} className="px-6">
                        <div
                          className="rounded-3xl p-8 bg-slate-900 text-white text-center space-y-4 max-w-2xl mx-auto shadow-xl"
                          style={{ borderRadius }}
                        >
                          <h3
                            className="text-xl font-black text-white"
                            style={{ fontFamily: config.themeHeadingFont }}
                          >
                            {sec.config.title || 'Join the Collective'}
                          </h3>
                          <p className="text-xs text-slate-300 max-w-md mx-auto">
                            {sec.config.description ||
                              'Subscribe for seasonal drops and member benefits.'}
                          </p>
                          <div className="flex gap-2 max-w-sm mx-auto">
                            <input
                              type="email"
                              placeholder={sec.config.placeholder || 'Enter email...'}
                              disabled
                              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300"
                            />
                            <button
                              type="button"
                              className="px-4 py-2 rounded-xl text-slate-900 font-bold text-xs bg-white hover:bg-slate-100 transition"
                            >
                              {sec.config.ctaLabel || 'Subscribe'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
            </div>
          )}
          {page === 'plp' && (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <div>
                  <h1
                    className="text-xl font-black"
                    style={{ fontFamily: config.themeHeadingFont }}
                  >
                    Full Product Catalog
                  </h1>
                  <p className="text-xs text-slate-400">
                    Showing all items curated for {tmpl.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span>Filter: In Stock</span>
                  </div>
                  <select className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700">
                    <option>Sort: Bestselling</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {mock.products.concat(mock.products).map((prod, idx) => (
                  <div
                    key={idx}
                    onClick={() => setPreviewPage('pdp')}
                    className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-3 space-y-3 shadow-xs hover:shadow-lg transition-all"
                    style={{ borderRadius }}
                  >
                    <div className="h-44 rounded-xl overflow-hidden bg-slate-100 relative">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {prod.badge && (
                        <span
                          className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-white shadow-sm"
                          style={{ backgroundColor: accentColor }}
                        >
                          {prod.badge}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        {prod.category}
                      </span>
                      <h3 className="text-xs font-black text-slate-800 truncate">{prod.name}</h3>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-black" style={{ color: primaryColor }}>
                          {prod.price}
                        </span>
                        {prod.originalPrice && (
                          <span className="text-xs text-slate-400 line-through">
                            {prod.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {page === 'pdp' && (
            <div className="p-6 max-w-4xl mx-auto space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-3">
                  <div className="h-80 rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
                    <img
                      src={mock.products[0].image}
                      alt={mock.products[0].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      mock.products[0].image,
                      mock.lookbookImage,
                      mock.heroImage,
                      mock.categories[0].image,
                    ].map((img, i) => (
                      <div
                        key={i}
                        className="h-16 rounded-xl overflow-hidden border border-slate-200 cursor-pointer hover:border-indigo-500 transition"
                      >
                        <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <span
                    className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    {mock.products[0].badge || 'Trending Choice'}
                  </span>
                  <h1
                    className="text-2xl font-black leading-snug"
                    style={{ fontFamily: config.themeHeadingFont }}
                  >
                    {mock.products[0].name}
                  </h1>
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-500">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span>4.9 / 5.0 (248 verified customer reviews)</span>
                  </div>
                  <div className="flex items-baseline gap-3 pt-2">
                    <span className="text-2xl font-black" style={{ color: primaryColor }}>
                      {mock.products[0].price}
                    </span>
                    {mock.products[0].originalPrice && (
                      <span className="text-sm text-slate-400 line-through font-bold">
                        {mock.products[0].originalPrice}
                      </span>
                    )}
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Save 15% Today
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    Crafted with premium components engineered specifically for longevity and high
                    performance. Features custom responsive ergonomics and universal compatibility.
                  </p>
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-slate-700">Select Edition:</span>
                    <div className="flex gap-2">
                      {['Midnight Matte', 'Obsidian Slate', 'Silver Frost'].map((v, i) => (
                        <button
                          key={i}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${i === 0 ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700' : 'border-slate-200 text-slate-600'}`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewPage('cart')}
                      className="flex-1 py-3.5 text-white font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2 hover:opacity-90 active:scale-95"
                      style={{ backgroundColor: primaryColor, borderRadius }}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Bag & Checkout</span>
                    </button>
                    <button
                      type="button"
                      className="p-3.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-[11px] font-bold text-slate-600">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-600" />
                      <span>Free Express Shipping</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-indigo-600" />
                      <span>30-Day Moneyback Guarantee</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {page === 'cart' && (
            <div className="p-6 max-w-4xl mx-auto space-y-6">
              <h1 className="text-xl font-black" style={{ fontFamily: config.themeHeadingFont }}>
                Shopping Bag & Tax Breakdown
              </h1>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  {mock.products.slice(0, 2).map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-4"
                      style={{ borderRadius }}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover"
                        />
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800">{item.name}</h4>
                          <span className="text-[11px] font-bold" style={{ color: primaryColor }}>
                            {item.price}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold">
                        <span>Qty: 1</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  className="lg:col-span-5 p-6 rounded-3xl border border-slate-200 bg-white shadow-lg space-y-4"
                  style={{ borderRadius }}
                >
                  <h3 className="font-black text-sm text-slate-900">Order Summary</h3>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 font-semibold flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>⚡ Automatic Promo Active: Save $20.00</span>
                  </div>
                  <div className="space-y-2.5 text-xs divide-y divide-slate-100 pt-1">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-bold text-slate-900">$347.00</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 font-bold pt-2">
                      <span>Discount</span>
                      <span>-$20.00</span>
                    </div>
                    <div className="flex justify-between text-slate-600 pt-2">
                      <span>Shipping Fee</span>
                      <span className="font-bold text-emerald-600">FREE</span>
                    </div>
                    <div className="flex justify-between text-slate-600 pt-2">
                      <span>Estimated Tax (18% GST)</span>
                      <span className="font-bold text-slate-900">+$58.86</span>
                    </div>
                    <div className="flex justify-between text-base font-black text-slate-900 pt-3">
                      <span>Estimated Total</span>
                      <span style={{ color: primaryColor }}>$385.86</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="w-full py-3.5 text-white font-black text-xs shadow-lg transition-all hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: primaryColor, borderRadius }}
                  >
                    Proceed to Secure Checkout →
                  </button>
                  <p className="text-[10px] text-center text-slate-400">
                    🔒 256-Bit Encrypted Checkout
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
        <footer className="border-t border-slate-200/80 p-6 bg-slate-900 text-slate-300 space-y-4 mt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <span className="font-bold text-white" style={{ fontFamily: config.themeHeadingFont }}>
              {tmpl.name} • Official Storefront
            </span>
            {config.footerShowSocial && (
              <div className="flex items-center gap-3 text-slate-400">
                <Share2 className="w-4 h-4 hover:text-white cursor-pointer transition" />
                <Mail className="w-4 h-4 hover:text-white cursor-pointer transition" />
              </div>
            )}
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-400 border-t border-slate-800 pt-3">
            <span>{config.footerCopyright || `© 2026 ${tmpl.name}. All rights reserved.`}</span>
            {config.footerShowPaymentBadges && (
              <div className="flex items-center gap-1.5 text-slate-500 font-bold">
                <CreditCard className="w-3.5 h-3.5" />
                <span>VISA • MASTERCARD • RAZORPAY • STRIPE</span>
              </div>
            )}
          </div>
        </footer>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {toastMessage && (
        <SwipeToast
          open={!!toastMessage}
          type={toastMessage.type}
          title={toastMessage.type === 'success' ? 'Success' : 'Error'}
          description={toastMessage.text}
          onClose={() => setToastMessage(null)}
          duration={4000}
        />
      )}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm relative overflow-hidden space-y-6">
        <div className="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-6">
          <div className="space-y-3 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-extrabold text-[11px] uppercase tracking-wider border border-indigo-200/80 dark:border-indigo-800/60">
                Multi-Template Architecture
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200/80 dark:border-emerald-800/60 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Active Theme: {activeTemplate?.name || 'Nova Tech'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-center shrink-0 shadow-xs">
                <Palette className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-foreground">
                Theme Studio & Template Publisher
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              Preview all storefront layout templates, test responsive viewports (Desktop, Tablet,
              Mobile), and customize color palettes, typography, and header/footer configurations in
              real-time.
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setIsAiBuilderOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 dark:text-indigo-300 text-xs font-black border border-indigo-200/80 dark:border-indigo-800/60 flex items-center gap-2 transition-all cursor-pointer transform active:scale-95 shadow-xs"
            >
              <Wand2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span>AI Store Builder</span>
            </button>
            <button
              type="button"
              onClick={() => setIsHomepageStudioOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-accent text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200/80 dark:border-border flex items-center gap-2 transition-all cursor-pointer transform active:scale-95 shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Customize Homepage ↗</span>
            </button>
            {isDirty && initialConfig && (
              <button
                type="button"
                onClick={() => setThemeConfig({ ...initialConfig })}
                className="px-4 py-2.5 rounded-2xl bg-white dark:bg-card hover:bg-slate-50 dark:hover:bg-accent text-slate-600 dark:text-slate-300 text-xs font-bold border border-slate-200/80 dark:border-border transition-all cursor-pointer"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveTheme}
              disabled={isSaving}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm hover:shadow flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer transform active:scale-95"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Theme Config</span>
                </>
              )}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-100/80 dark:bg-accent/40 rounded-2xl border border-slate-200/80 dark:border-border/60 overflow-x-auto no-scrollbar">
          {[
            {
              id: 'templates',
              label: '1. Templates & Preview',
              icon: Layout,
            },
            {
              id: 'sections',
              label: '2. Homepage & Sections',
              icon: Layers,
            },
            { id: 'colors', label: '3. Color Scheme', icon: Palette },
            { id: 'typography', label: '4. Typography & Fonts', icon: Type },
            {
              id: 'headerFooter',
              label: '5. Header & Footer',
              icon: Sliders,
            },
            {
              id: 'notificationBanner',
              label: '6. Notification & Banner',
              icon: Megaphone,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-card text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200/80 dark:border-border'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-foreground hover:bg-white/60 dark:hover:bg-accent/60 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-foreground flex items-center gap-2">
                <Layout className="w-5 h-5 text-indigo-600" />
                <span>All Storefront Multi-Tenant Templates</span>
              </h2>
              <p className="text-xs text-slate-500">
                Click "Live Preview" on any template below to explore its responsive desktop,
                tablet, and mobile interface with sample catalog items.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-extrabold border border-indigo-200 dark:border-indigo-800">
                {templates.length} Templates Ready
              </span>
            </div>
          </div>
          {templates?.length === 0 ? (
            <div className="py-20 px-6 text-center rounded-3xl border-2 border-dashed border-slate-200 dark:border-border/80 bg-white dark:bg-card space-y-4 max-w-xl mx-auto shadow-sm">
              <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center shadow-xs">
                <Palette className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-black text-slate-900 dark:text-foreground">
                  No Storefront Templates Available
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  There are currently 0 templates in your database catalog. New templates created in Master Admin or submitted via API will automatically appear here.
                </p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => loadData()}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-accent text-slate-800 dark:text-slate-200 text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Check Catalog</span>
                </button>
                <a
                  href="http://localhost:3002/templates"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-2 transition cursor-pointer shadow-xs"
                >
                  <span>Open Master Admin</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((tmpl) => {
                const isPublished =
                  themeConfig.activeTemplateSlug === tmpl.slug ||
                  themeConfig.activeTemplateSlug === tmpl.id;
                const isPublishing = publishingSlug === tmpl.slug || publishingSlug === tmpl.id;
                const isUnlocked = isTemplateUnlocked(userPlan, tmpl.requiredTier);
                const tierInfo = getTierBadgeInfo(tmpl.requiredTier);

                return (
                  <div
                    key={tmpl.id}
                    className={`rounded-3xl border transition-all duration-300 overflow-hidden flex flex-col justify-between bg-white dark:bg-card ${
                      isPublished
                        ? 'border-indigo-600 ring-2 ring-indigo-600/30 shadow-xl'
                        : isUnlocked
                          ? 'border-slate-200/80 dark:border-border hover:border-indigo-300 shadow-sm hover:shadow-md'
                          : 'border-slate-200/60 dark:border-border/60 shadow-sm opacity-95'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-accent group">
                        <img
                          src={tmpl.previewImage}
                          alt={tmpl.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                        
                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {isPublished ? (
                              <span className="px-3 py-1 rounded-full bg-emerald-500 text-white font-black text-[10px] uppercase tracking-wider flex items-center gap-1 shadow-md">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Active Theme</span>
                              </span>
                            ) : tmpl.badge ? (
                              <span className="px-3 py-1 rounded-full bg-slate-900/90 text-white font-extrabold text-[10px] uppercase tracking-wider backdrop-blur-xs">
                                {tmpl.badge}
                              </span>
                            ) : null}
                          </div>

                          {/* Tier Badge */}
                          <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow-xs flex items-center gap-1 ${
                            isUnlocked 
                              ? tierInfo.color 
                              : 'bg-amber-500/90 text-white border-amber-600 shadow-amber-500/20'
                          }`}>
                            {!isUnlocked && <Lock className="w-2.5 h-2.5" />}
                            <span>{tierInfo.label}</span>
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-black text-base text-slate-900 dark:text-foreground">
                              {tmpl.name}
                            </h3>
                            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                              {tmpl.tagline}
                            </p>
                          </div>
                          {(() => {
                            const demoLink = (tmpl.demoUrl && !tmpl.demoUrl.includes('demo.owntheshop.com') && !tmpl.demoUrl.includes('serene-croissant'))
                              ? tmpl.demoUrl
                              : getStorefrontUrl(activeStore, '/', { previewTemplate: tmpl.slug || tmpl.id });
                            return (
                              <a
                                href={demoLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold flex items-center gap-1 transition-all border border-indigo-200/50 dark:border-indigo-800/50"
                                title="Open live template demo site"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Live Demo</span>
                              </a>
                            );
                          })()}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {tmpl.description}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex flex-wrap sm:flex-nowrap items-center gap-2 border-t border-slate-100 dark:border-border mt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewTemplate(tmpl);
                          setPreviewPage('home');
                        }}
                        className="flex-1 min-w-[90px] py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Mock Preview</span>
                      </button>

                      {(() => {
                        const demoLink = (tmpl.demoUrl && !tmpl.demoUrl.includes('demo.owntheshop.com') && !tmpl.demoUrl.includes('serene-croissant'))
                          ? tmpl.demoUrl
                          : getStorefrontUrl(activeStore, '/', { previewTemplate: tmpl.slug || tmpl.id });
                        return (
                          <a
                            href={demoLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-black flex items-center justify-center gap-1.5 transition-all border border-emerald-200 text-center"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live Demo</span>
                          </a>
                        );
                      })()}

                      {isPublished ? (
                        <button
                          type="button"
                          disabled
                          className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-extrabold flex items-center gap-1.5 border border-emerald-200 cursor-default"
                        >
                          <Check className="w-4 h-4" />
                          <span>Published</span>
                        </button>
                      ) : !isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            showToast(
                              `Template "${tmpl.name}" requires the ${(tmpl.requiredTier || 'PRO').toUpperCase()} plan. Please upgrade your store subscription.`,
                              'error'
                            );
                          }}
                          className="flex-1 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                          title={`Requires ${tmpl.requiredTier || 'PRO'} plan`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Requires {tmpl.requiredTier || 'PRO'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePublishTemplate(tmpl.slug || tmpl.id)}
                          disabled={isPublishing}
                          className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isPublishing ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>Publish</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {activeTab !== 'templates' && (
        <div className="space-y-4">
          {/* Mobile/Tablet View Switcher (< lg) */}
          <div className="flex lg:hidden items-center justify-center p-1 bg-slate-100 dark:bg-accent rounded-2xl max-w-sm mx-auto shadow-xs">
            <button
              type="button"
              onClick={() => setMobileEditorView('editor')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mobileEditorView === 'editor'
                  ? 'bg-white dark:bg-card text-indigo-600 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Theme Controls</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileEditorView('preview')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mobileEditorView === 'preview'
                  ? 'bg-white dark:bg-card text-indigo-600 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Canvas</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div
              className={`lg:col-span-5 space-y-6 ${mobileEditorView === 'preview' ? 'hidden lg:block' : 'block'}`}
            >
              {activeTab === 'sections' && themeConfig && (
                <div className="space-y-4">
                  <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-amber-500/10 border border-amber-400/30 flex items-center justify-between gap-4 shadow-sm">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Fullscreen Visual Studio Mode</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Open in an expansive email-builder style workspace with live canvas & inspector.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsHomepageStudioOpen(true)}
                      className="px-4 py-2 rounded-xl bg-[#ffd100] hover:bg-[#ffc400] text-slate-950 text-xs font-black shrink-0 shadow-md transition transform active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      Open Fullscreen Studio ↗
                    </button>
                  </div>

                  <HomepageSectionsCustomizer
                    templateSlug={themeConfig.activeTemplateSlug || 'mincom'}
                    templateName={activeTemplate?.name || 'Store Theme'}
                    sections={getActiveTemplateSections(themeConfig.activeTemplateSlug || 'mincom')}
                    availableForms={availableForms}
                    selectedSectionId={selectedSectionId}
                    onSelectSection={(id, type, idx) => {
                      setSelectedSectionId(id);
                      postHighlightToIframe(id, type, idx);
                    }}
                    onChange={handleSectionsChange}
                    onResetToDefault={handleResetSectionsToDefault}
                  />
                </div>
              )}
              {activeTab === 'colors' && (
                <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-6">
                  <div className="border-b border-slate-100 dark:border-border pb-3">
                    <h2 className="text-base font-black text-slate-900 dark:text-foreground flex items-center gap-2">
                      <Palette className="w-5 h-5 text-indigo-600" />
                      <span>Store Color Palette</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Customize main branding, text contrast, and background colors.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      Curated Preset Palettes
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {PRESET_PALETTES.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          className="p-2.5 rounded-2xl border border-slate-200 dark:border-border hover:border-indigo-400 bg-slate-50/50 dark:bg-card text-left space-y-1.5 transition-all group"
                        >
                          <span className="text-[11px] font-extrabold text-slate-800 dark:text-foreground block truncate">
                            {preset.name}
                          </span>
                          <div className="flex items-center gap-1">
                            <span
                              className="w-3.5 h-3.5 rounded-full shadow-2xs"
                              style={{ backgroundColor: preset.primary }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full shadow-2xs"
                              style={{ backgroundColor: preset.secondary }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full shadow-2xs"
                              style={{ backgroundColor: preset.accent }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-border">
                    {[
                      {
                        field: 'themePrimaryColor',
                        label: 'Primary Brand Color',
                        desc: 'Used for main buttons, headers, & icons',
                      },
                      {
                        field: 'themeSecondaryColor',
                        label: 'Secondary Color',
                        desc: 'Used for subheadings, borders & badges',
                      },
                      {
                        field: 'themeBackgroundColor',
                        label: 'Background Color',
                        desc: 'Main canvas background fill',
                      },
                      {
                        field: 'themeTextColor',
                        label: 'Primary Text Color',
                        desc: 'Body text and heading font color',
                      },
                      {
                        field: 'themeAccentColor',
                        label: 'Accent / Highlight',
                        desc: 'Callouts, sale tags, and indicators',
                      },
                    ].map((item) => (
                      <div
                        key={item.field}
                        className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/60 dark:bg-card border border-slate-200/80"
                      >
                        <div className="space-y-0.5">
                          <label className="block text-xs font-bold text-slate-800 dark:text-foreground">
                            {item.label}
                          </label>
                          <p className="text-[10px] text-slate-400">{item.desc}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={(themeConfig as any)[item.field] || '#3B82F6'}
                            onChange={(e) => handleConfigChange(item.field as any, e.target.value)}
                            className="w-8 h-8 rounded-xl cursor-pointer border-0 bg-transparent"
                          />
                          <input
                            type="text"
                            value={(themeConfig as any)[item.field] || '#3B82F6'}
                            onChange={(e) => handleConfigChange(item.field as any, e.target.value)}
                            className="w-20 px-2 py-1 text-center font-mono text-xs font-bold border border-slate-200 rounded-xl bg-white dark:bg-accent"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'typography' && (
                <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-6">
                  <div className="border-b border-slate-100 dark:border-border pb-3">
                    <h2 className="text-base font-black text-slate-900 dark:text-foreground flex items-center gap-2">
                      <Type className="w-5 h-5 text-indigo-600" />
                      <span>Typography & Google Fonts</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Configure font pairings for headings, buttons, and body reading text.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        Heading Font Family
                      </label>
                      <select
                        value={normalizeFontValue(themeConfig.themeHeadingFont, 'Inter')}
                        onChange={(e) => handleConfigChange('themeHeadingFont', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-card text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Inter">Inter (Modern & Clean)</option>
                        <option value="Outfit">Outfit (Geometric & Tech)</option>
                        <option value="Playfair Display">
                          Playfair Display (Editorial Luxury)
                        </option>
                        <option value="Plus Jakarta Sans">Plus Jakarta Sans (High-End SaaS)</option>
                        <option value="Space Grotesk">Space Grotesk (Brutalist Streetwear)</option>
                        <option value="Cinzel">Cinzel (Regal & Classical)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        Body Copy Font Family
                      </label>
                      <select
                        value={normalizeFontValue(themeConfig.themeBodyFont, 'Inter')}
                        onChange={(e) => handleConfigChange('themeBodyFont', e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-border bg-slate-50/50 dark:bg-card text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Inter">Inter (Highly Readable)</option>
                        <option value="Roboto">Roboto (Neutral & Balanced)</option>
                        <option value="DM Sans">DM Sans (Friendly & Minimal)</option>
                        <option value="Lora">Lora (Warm & Editorial)</option>
                        <option value="Plus Jakarta Sans">
                          Plus Jakarta Sans (High-End Modern)
                        </option>
                        <option value="Outfit">Outfit (Clean & Geometric)</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        Base Font Scale
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { id: 'sm', label: 'Small (13px)' },
                          { id: 'md', label: 'Default (15px)' },
                          { id: 'lg', label: 'Large (17px)' },
                          { id: 'xl', label: 'X-Large (19px)' },
                        ].map((sz) => (
                          <button
                            key={sz.id}
                            type="button"
                            onClick={() => handleConfigChange('themeFontSize', sz.id)}
                            className={`p-2.5 rounded-2xl border text-center text-xs font-extrabold transition-all ${
                              themeConfig.themeFontSize === sz.id
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                : 'bg-slate-50 dark:bg-card text-slate-700 dark:text-slate-300 border-slate-200/80 hover:bg-slate-100'
                            }`}
                          >
                            {sz.id.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'headerFooter' && (
                <div className="space-y-6">
                  <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-foreground flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-600" />
                      <span>Header Navigation Configuration</span>
                    </h3>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          Announcement Bar Text
                        </label>
                        <input
                          type="text"
                          value={themeConfig.headerAnnouncement}
                          onChange={(e) => handleConfigChange('headerAnnouncement', e.target.value)}
                          placeholder="e.g. Free Shipping on orders over $50"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-slate-700">
                          Sticky Header on Scroll
                        </span>
                        <input
                          type="checkbox"
                          checked={themeConfig.headerSticky}
                          onChange={(e) => handleConfigChange('headerSticky', e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Show Search Bar</span>
                        <input
                          type="checkbox"
                          checked={themeConfig.headerShowSearch}
                          onChange={(e) => handleConfigChange('headerShowSearch', e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Show Currency Selector
                        </span>
                        <input
                          type="checkbox"
                          checked={themeConfig.headerShowCurrency}
                          onChange={(e) =>
                            handleConfigChange('headerShowCurrency', e.target.checked)
                          }
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div>
                          <span className="text-xs font-bold text-slate-700">Storefront AI Assistant</span>
                          <p className="text-[11px] text-slate-500">Show floating Gemini AI shopping assistant on your live storefront</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={themeConfig.storefrontAiEnabled ?? true}
                          onChange={(e) =>
                            handleConfigChange('storefrontAiEnabled', e.target.checked)
                          }
                          className="w-4 h-4 rounded text-slate-900 cursor-pointer"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <div>
                          <span className="text-xs font-bold text-slate-700">Customer Product Reviews</span>
                          <p className="text-[11px] text-slate-500">Enable or disable star ratings, customer reviews, and feedback submission across all storefront product pages</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={themeConfig.reviewsEnabled !== false}
                          onChange={(e) =>
                            handleConfigChange('reviewsEnabled', e.target.checked)
                          }
                          className="w-4 h-4 rounded text-slate-900 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-foreground flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-emerald-600" />
                      <span>Footer Section Configuration</span>
                    </h3>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          Copyright Text
                        </label>
                        <input
                          type="text"
                          value={themeConfig.footerCopyright}
                          onChange={(e) => handleConfigChange('footerCopyright', e.target.value)}
                          placeholder="© 2026 Store Name. All rights reserved."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs font-bold text-slate-700">
                          Show Social Media Links
                        </span>
                        <input
                          type="checkbox"
                          checked={themeConfig.footerShowSocial}
                          onChange={(e) => handleConfigChange('footerShowSocial', e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Show Newsletter Box
                        </span>
                        <input
                          type="checkbox"
                          checked={themeConfig.footerShowNewsletter}
                          onChange={(e) =>
                            handleConfigChange('footerShowNewsletter', e.target.checked)
                          }
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          Show Payment Method Badges
                        </span>
                        <input
                          type="checkbox"
                          checked={themeConfig.footerShowPaymentBadges}
                          onChange={(e) =>
                            handleConfigChange('footerShowPaymentBadges', e.target.checked)
                          }
                          className="w-4 h-4 rounded text-indigo-600"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'notificationBanner' && themeConfig && (
                <div className="space-y-6">
                  {/* Master Activation Card */}
                  <div className="p-6 rounded-3xl bg-white dark:bg-card border border-slate-200/80 dark:border-border shadow-sm space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                            <Megaphone className="w-5 h-5" />
                          </span>
                          <div>
                            <h3 className="text-sm font-black text-slate-900 dark:text-foreground">
                              Storefront Notification & Announcement
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Display popup entrance modals or sticky top banners to storefront visitors.
                            </p>
                          </div>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(themeConfig.notificationBannerEnabled)}
                          onChange={(e) =>
                            handleConfigChange('notificationBannerEnabled', e.target.checked)
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                      </label>
                    </div>

                    {/* Display Format Selector */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-border">
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Display Format
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'MODAL', label: 'Entrance Modal', desc: 'Prominent popup dialog on visit' },
                          { id: 'BANNER', label: 'Top Banner Bar', desc: 'Sticky announcement bar at top' },
                          { id: 'BOTH', label: 'Banner & Modal', desc: 'Display both formats together' },
                        ].map((fmt) => (
                          <button
                            key={fmt.id}
                            type="button"
                            onClick={() => handleConfigChange('notificationBannerType', fmt.id)}
                            className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                              (themeConfig.notificationBannerType || 'MODAL') === fmt.id
                                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 ring-2 ring-indigo-500/20'
                                : 'border-slate-200 dark:border-border hover:border-slate-300 bg-slate-50/50 dark:bg-accent/30 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span className="block text-xs font-black">{fmt.label}</span>
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {fmt.desc}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Theme Selector */}
                    <div className="space-y-2">
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Visual Theme Accent
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {[
                          { id: 'indigo', name: 'Royal Indigo', color: '#6366f1' },
                          { id: 'emerald', name: 'Emerald Forest', color: '#10b981' },
                          { id: 'amber', name: 'Warm Amber', color: '#f59e0b' },
                          { id: 'rose', name: 'Vibrant Rose', color: '#f43f5e' },
                          { id: 'dark', name: 'Midnight Dark', color: '#0f172a' },
                        ].map((thm) => {
                          const isSel = (themeConfig.notificationBannerTheme || 'indigo') === thm.id;
                          return (
                            <button
                              key={thm.id}
                              type="button"
                              onClick={() => handleConfigChange('notificationBannerTheme', thm.id)}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                isSel
                                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500'
                                  : 'border-slate-200 dark:border-border hover:bg-slate-50 dark:hover:bg-accent text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                                style={{ backgroundColor: thm.color }}
                              />
                              <span>{thm.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Content Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-border">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Badge Tag / Pill
                        </label>
                        <input
                          type="text"
                          value={themeConfig.notificationBannerBadge || ''}
                          onChange={(e) => handleConfigChange('notificationBannerBadge', e.target.value)}
                          placeholder="e.g. Special Offer, Limited Time, News"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Notification Title
                        </label>
                        <input
                          type="text"
                          value={themeConfig.notificationBannerTitle || ''}
                          onChange={(e) => handleConfigChange('notificationBannerTitle', e.target.value)}
                          placeholder="e.g. Special Spring Sale is Live! 🎉"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Message Content
                      </label>
                      <textarea
                        rows={3}
                        value={themeConfig.notificationBannerMessage || ''}
                        onChange={(e) => handleConfigChange('notificationBannerMessage', e.target.value)}
                        placeholder="e.g. Enjoy up to 25% off all catalog items with code SPRING25 at checkout. Free shipping on orders over ₹999."
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          CTA Button Text (Optional)
                        </label>
                        <input
                          type="text"
                          value={themeConfig.notificationBannerButtonText || ''}
                          onChange={(e) => handleConfigChange('notificationBannerButtonText', e.target.value)}
                          placeholder="e.g. Shop Now, Claim Offer"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          CTA Button Link / URL
                        </label>
                        <input
                          type="text"
                          value={themeConfig.notificationBannerButtonLink || ''}
                          onChange={(e) => handleConfigChange('notificationBannerButtonLink', e.target.value)}
                          placeholder="e.g. /products, /categories/sale, https://..."
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-border bg-slate-50 dark:bg-accent text-xs font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Live Simulation Card */}
                  <div className="p-6 rounded-3xl bg-slate-50 dark:bg-accent/40 border border-slate-200/80 dark:border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Interactive Storefront Preview</span>
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-accent text-slate-700 dark:text-slate-300">
                        {themeConfig.notificationBannerEnabled ? '🟢 Active in Storefront' : '⚪ Currently Hidden'}
                      </span>
                    </div>

                    {/* Banner Preview */}
                    {['BANNER', 'BOTH'].includes(themeConfig.notificationBannerType || 'MODAL') && (
                      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-border shadow-xs">
                        <div className="bg-slate-900 text-white px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
                          Top Announcement Bar Preview
                        </div>
                        <div
                          className="px-4 py-2.5 flex items-center justify-between gap-3 text-white text-xs font-medium"
                          style={{
                            backgroundColor:
                              themeConfig.notificationBannerTheme === 'emerald' ? '#059669' :
                              themeConfig.notificationBannerTheme === 'amber' ? '#d97706' :
                              themeConfig.notificationBannerTheme === 'rose' ? '#e11d48' :
                              themeConfig.notificationBannerTheme === 'dark' ? '#0f172a' : '#4f46e5'
                          }}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {themeConfig.notificationBannerBadge && (
                              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase tracking-wide">
                                {themeConfig.notificationBannerBadge}
                              </span>
                            )}
                            <span className="font-bold truncate">
                              {themeConfig.notificationBannerTitle || 'Store Announcement'}
                            </span>
                            {themeConfig.notificationBannerMessage && (
                              <span className="text-white/80 text-[11px] hidden sm:inline truncate">
                                — {themeConfig.notificationBannerMessage}
                              </span>
                            )}
                          </div>
                          {themeConfig.notificationBannerButtonText && (
                            <span className="px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-bold shrink-0">
                              {themeConfig.notificationBannerButtonText}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Modal Preview */}
                    {['MODAL', 'BOTH'].includes(themeConfig.notificationBannerType || 'MODAL') && (
                      <div className="rounded-2xl border border-slate-200 dark:border-border bg-white dark:bg-card p-5 shadow-sm space-y-3 max-w-md mx-auto text-center">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Entrance Popup Modal Preview
                        </div>
                        {themeConfig.notificationBannerBadge && (
                          <div className="inline-block px-3 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                            {themeConfig.notificationBannerBadge}
                          </div>
                        )}
                        <h4 className="text-base font-black text-slate-900 dark:text-foreground">
                          {themeConfig.notificationBannerTitle || 'Exclusive Offer for You'}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {themeConfig.notificationBannerMessage || 'Welcome to our store! Discover our curated collections and enjoy complimentary delivery on all qualifying purchases today.'}
                        </p>
                        <div className="pt-2 flex items-center justify-center gap-2">
                          {themeConfig.notificationBannerButtonText && (
                            <div
                              className="px-4 py-2 rounded-xl text-white text-xs font-bold shadow-xs"
                              style={{
                                backgroundColor:
                                  themeConfig.notificationBannerTheme === 'emerald' ? '#059669' :
                                  themeConfig.notificationBannerTheme === 'amber' ? '#d97706' :
                                  themeConfig.notificationBannerTheme === 'rose' ? '#e11d48' :
                                  themeConfig.notificationBannerTheme === 'dark' ? '#0f172a' : '#4f46e5'
                              }}
                            >
                              {themeConfig.notificationBannerButtonText}
                            </div>
                          )}
                          <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-border text-xs font-bold text-slate-500">
                            Dismiss
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div
              className={`lg:col-span-7 static lg:sticky lg:top-6 space-y-3 ${mobileEditorView === 'editor' ? 'hidden lg:block' : 'block'}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-foreground flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-indigo-600" />
                    <span>Live Theme Canvas ({activeTemplate?.name || 'Default'})</span>
                  </span>
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-accent p-0.5 rounded-lg text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setCanvasPreviewType('iframe')}
                      className={`px-2 py-0.5 rounded-md transition ${canvasPreviewType === 'iframe' ? 'bg-white dark:bg-card text-indigo-600 shadow-2xs font-extrabold' : 'text-slate-500'}`}
                    >
                      🌐 Live Store Engine
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvasPreviewType('canvas')}
                      className={`px-2 py-0.5 rounded-md transition ${canvasPreviewType === 'canvas' ? 'bg-white dark:bg-card text-indigo-600 shadow-2xs font-extrabold' : 'text-slate-500'}`}
                    >
                      ⚡ Rapid Canvas
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-accent p-1 rounded-xl">
                  {[
                    { id: 'home', label: 'Home' },
                    { id: 'plp', label: 'Catalog' },
                    { id: 'pdp', label: 'Product' },
                    { id: 'cart', label: 'Cart' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreviewPage(p.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all ${
                        previewPage === p.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {canvasPreviewType === 'iframe' ? (
                <div className="rounded-3xl border border-slate-200/80 dark:border-border shadow-2xl overflow-hidden bg-slate-950 flex flex-col min-h-[660px]">
                  {/* Browser Bar */}
                  <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex gap-1.5 shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                      <div className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-0.5 text-[10px] font-mono text-slate-300 truncate max-w-xs sm:max-w-sm">
                        🔒 {formatStorefrontDisplay(getThemePreviewUrl(previewPage === 'home' ? '' : previewPage === 'plp' ? '/products' : previewPage === 'pdp' ? '/products' : '/cart', themeConfig.activeTemplateSlug || activeTemplate?.slug || 'default'))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={getThemePreviewUrl(previewPage === 'home' ? '' : previewPage === 'plp' ? '/products' : previewPage === 'pdp' ? '/products' : '/cart', themeConfig.activeTemplateSlug || activeTemplate?.slug || 'default')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black flex items-center gap-1 transition"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open Live Site ↗</span>
                      </a>
                    </div>
                  </div>
                  <iframe
                    ref={iframeRef}
                    key={`${themeConfig.activeTemplateSlug || 'default'}-${previewPage}`}
                    src={getThemePreviewUrl(previewPage === 'home' ? '' : previewPage === 'plp' ? '/products' : previewPage === 'pdp' ? '/products' : '/cart', themeConfig.activeTemplateSlug || activeTemplate?.slug || 'default')}
                    onLoad={() => {
                      if (themeConfig) {
                        const currentSlug = themeConfig.activeTemplateSlug || 'mincom';
                        const currentSections = getActiveTemplateSections(currentSlug);
                        postSectionsToIframe(currentSections);
                        postThemeToIframe(themeConfig);
                      }
                    }}
                    className="w-full h-[620px] border-0 bg-white"
                    title="Live Template Preview"
                  />
                </div>
              ) : (
                <div className="rounded-3xl border border-slate-200/80 dark:border-border shadow-xl overflow-hidden min-h-[560px]">
                  {renderTemplateLivePreview(activeTemplate, themeConfig, previewPage)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ── LIVE HOSTED SITE PREVIEW MODAL ─────────────────────────────── */}
      {livePreviewTemplate && (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-lg flex flex-col animate-in fade-in">
          {/* Top bar */}
          <div className="h-14 px-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-full bg-emerald-600 font-black text-[10px] uppercase tracking-wider">
                🌐 Live Hosted Preview
              </span>
              <div>
                <h3 className="font-black text-sm leading-tight">{livePreviewTemplate.name}</h3>
                <p className="text-[10px] text-emerald-400">{livePreviewTemplate.tagline}</p>
              </div>
            </div>

            {/* Page Switcher */}
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              {[
                { path: '/', label: '🏠 Home' },
                { path: '/products', label: '🛍️ Products' },
                { path: '/cart', label: '🛒 Cart' },
              ].map((p) => (
                <button
                  key={p.path}
                  type="button"
                  onClick={() => setLivePreviewPage(p.path as any)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    livePreviewPage === p.path
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Viewport Switcher */}
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl border border-slate-700">
              {[
                {
                  id: 'desktop',
                  icon: Monitor,
                  label: 'Desktop',
                  width: 'w-full max-w-none',
                },
                { id: 'tablet', icon: TabletIcon, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ].map((vp) => {
                const Icon = vp.icon;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setLiveViewport(vp.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      liveViewport === vp.id
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:block">{vp.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {/* Open in new tab */}
              <a
                href={getThemePreviewUrl(livePreviewPage, livePreviewTemplate.slug || livePreviewTemplate.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold border border-slate-700 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:block">Open Tab</span>
              </a>
              {/* Publish button */}
              <button
                type="button"
                disabled={publishingSlug !== null}
                onClick={async () => {
                  await handlePublishTemplate(livePreviewTemplate.slug || livePreviewTemplate.id);
                  setLivePreviewTemplate(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {publishingSlug === (livePreviewTemplate.slug || livePreviewTemplate.id) ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>{publishingSlug === (livePreviewTemplate.slug || livePreviewTemplate.id) ? 'Publishing...' : 'Publish Template'}</span>
              </button>
              <button
                type="button"
                disabled={publishingSlug !== null}
                onClick={() => setLivePreviewTemplate(null)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Iframe canvas */}
          <div className="flex-1 overflow-hidden bg-slate-950 flex justify-center items-start p-4 sm:p-8">
            <div
              className={`bg-white overflow-hidden shadow-2xl rounded-2xl border border-slate-800 transition-all duration-300 h-full ${
                liveViewport === 'desktop'
                  ? 'w-full'
                  : liveViewport === 'tablet'
                    ? 'w-[768px]'
                    : 'w-[390px]'
              }`}
            >
              {/* Simulated browser bar */}
              <div className="h-9 bg-slate-100 border-b border-slate-200 flex items-center px-3 gap-2 shrink-0">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex-1 bg-white border border-slate-300 rounded-md px-3 py-0.5 text-[10px] font-mono text-slate-500 truncate">
                  🔒 {formatStorefrontDisplay(getThemePreviewUrl(livePreviewPage, livePreviewTemplate.slug || livePreviewTemplate.id))}
                </div>
              </div>
              <iframe
                key={`${livePreviewTemplate.id}-${livePreviewPage}`}
                src={getThemePreviewUrl(livePreviewPage, livePreviewTemplate.slug || livePreviewTemplate.id)}
                className="w-full border-0"
                style={{ height: 'calc(100% - 36px)' }}
                title={`${livePreviewTemplate.name} live preview`}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      )}

      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col animate-in fade-in">
          <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-indigo-600 font-black text-xs">
                Previewing Template
              </span>
              <div>
                <h3 className="font-black text-base leading-tight">{previewTemplate.name}</h3>
                <p className="text-[11px] text-indigo-300 font-medium">{previewTemplate.tagline}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800 p-1.5 rounded-2xl border border-slate-700">
              {[
                { id: 'home', label: '🏠 Homepage' },
                { id: 'plp', label: '🛍️ Catalog' },
                { id: 'pdp', label: '🔎 Product Detail' },
                { id: 'cart', label: '🛒 Cart & Taxes' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPreviewPage(p.id as any)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                    previewPage === p.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 bg-slate-800 p-1 rounded-xl border border-slate-700">
              {[
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: TabletIcon, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ].map((vp) => {
                const Icon = vp.icon;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setPreviewViewport(vp.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      previewViewport === vp.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{vp.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={publishingSlug !== null}
                onClick={async () => {
                  await handlePublishTemplate(previewTemplate.slug || previewTemplate.id);
                  setPreviewTemplate(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {publishingSlug === (previewTemplate.slug || previewTemplate.id) ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>{publishingSlug === (previewTemplate.slug || previewTemplate.id) ? 'Publishing...' : 'Publish This Template'}</span>
              </button>
              <button
                type="button"
                disabled={publishingSlug !== null}
                onClick={() => setPreviewTemplate(null)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-4 sm:p-8 flex justify-center items-start bg-slate-950">
            <div
              className={`bg-white rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 border border-slate-800 ${
                previewViewport === 'desktop'
                  ? 'w-full max-w-6xl min-h-[750px]'
                  : previewViewport === 'tablet'
                    ? 'w-[768px] min-h-[650px]'
                    : 'w-[390px] min-h-[600px]'
              }`}
            >
              {renderTemplateLivePreview(previewTemplate, themeConfig, previewPage)}
            </div>
          </div>
        </div>
      )}
      {/* ── FULLSCREEN HOMEPAGE STUDIO MODAL (Email Template Builder Studio Style) ── */}
      {isHomepageStudioOpen && themeConfig && (
        <HomepageStudioModal
          isOpen={isHomepageStudioOpen}
          onClose={() => setIsHomepageStudioOpen(false)}
          templateSlug={themeConfig.activeTemplateSlug || 'mincom'}
          templateName={activeTemplate?.name || 'Store Theme'}
          sections={getActiveTemplateSections(themeConfig.activeTemplateSlug || 'mincom')}
          availableForms={availableForms}
          themeConfig={themeConfig}
          selectedSectionId={selectedSectionId}
          onSelectSection={(id, type, idx) => {
            setSelectedSectionId(id);
            postHighlightToIframe(id, type, idx);
          }}
          onChange={handleSectionsChange}
          onResetToDefault={handleResetSectionsToDefault}
          onSave={handleSaveTheme}
          isSaving={isSaving}
        />
      )}

      {/* ── AI STORE BUILDER MODAL ── */}
      {isAiBuilderOpen && (
        <AiStoreBuilderModal
          isOpen={isAiBuilderOpen}
          onClose={() => setIsAiBuilderOpen(false)}
          onBlueprintApplied={async () => {
            await loadData();
            setIsAiBuilderOpen(false);
            setToastMessage({
              text: '✨ AI Store Blueprint applied! Your storefront has been upgraded.',
              type: 'success',
            });
            setTimeout(() => setToastMessage(null), 4000);
          }}
        />
      )}
    </div>
  );
};
