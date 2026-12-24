export type BrandLogoVariant = 'full' | 'dark' | 'square';

export interface BrandAssetConfig {
  variant: BrandLogoVariant;
  path: string;
  alt: string;
  purpose: string;
}

export const BRAND_IDENTITY = {
  name: 'ORVY',
  tagline: 'Learn • Practice • Grow',
  welcomeTagline: 'Learn English • Practice Regularly • Speak Confidently',
  emblemPath: '/assets/aistudio/StudyFlow_f8cbf108.jpg',
  personality: [
    'Premium',
    'Minimal',
    'Modern',
    'Professional',
    'Educational',
    'Calm and friendly',
  ],
  logoConcept: {
    book: 'Open book representing learning',
    cap: 'Graduation cap representing education',
    leaf: 'Leaf representing growth and development',
    wordmark: 'Clean, recognizable ORVY wordmark',
  },
} as const;

export const FOUNDER_PROFILE = {
  name: 'MD. MOJAHIDUR RAHMAN SAJID',
  credit: 'Founded & Created by MD. MOJAHIDUR RAHMAN SAJID',
  roleLabel: 'Founder',
  initials: 'MR',
  photoPath: '/assets/aistudio/WhatsApp_Image_2026-11-05_at_1.02.11_PM_0b01c9e4.jpeg',
} as const;

export const BRAND_ASSETS: Record<BrandLogoVariant, BrandAssetConfig> = {
  full: {
    variant: 'full',
    path: '/assets/aistudio/StudyFlow_f8cbf108.jpg',
    alt: 'ORVY — Learn • Practice • Grow',
    purpose: 'Primary full logo for light backgrounds',
  },
  dark: {
    variant: 'dark',
    path: '/assets/aistudio/StudyFlow_f8cbf108.jpg',
    alt: 'ORVY — Learn • Practice • Grow',
    purpose: 'Full logo for dark backgrounds',
  },
  square: {
    variant: 'square',
    path: '/assets/aistudio/StudyFlow_f8cbf108.jpg',
    alt: 'ORVY app icon',
    purpose: 'Square icon for compact headers, favicons, and PWA installability',
  },
};
