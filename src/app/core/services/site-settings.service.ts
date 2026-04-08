import { Injectable, signal } from '@angular/core';

export interface HeroSlide {
  image: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  heroSlides: HeroSlide[];
  promoTitle: string;
  promoDescription: string;
  promoButtonText: string;
  primaryColor: string;
  accentColor: string;
}

const DEFAULT_SETTINGS: SiteSettings = {
  heroSlides: [
    {
      image: 'https://static.vecteezy.com/system/resources/thumbnails/035/464/686/small/ai-generated-white-pearl-necklace-on-display-free-photo.jpg',
      title: 'Timeless Elegance',
      description: 'Discover the world of premium jewelry crafted for every special occasion.'
    },
    {
      image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=2070',
      title: 'Exquisite Pearls',
      description: 'Hand-picked freshwater pearls designed to make you shine with sophistication.'
    },
    {
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?q=80&w=2070',
      title: 'Fancy Stone Rings',
      description: 'A vibrant collection of fancy stone jewelry set in pure sterling silver.'
    }
  ],
  promoTitle: 'Custom Jewelry Design',
  promoDescription: 'Want something unique? We design bespoke pieces for your most special moments.',
  promoButtonText: 'Get a Consultation',
  primaryColor: '#2c3e50',
  accentColor: '#d4af37'
};

@Injectable({ providedIn: 'root' })
export class SiteSettingsService {
  private readonly storageKey = 'tuktak_site_settings';
  private readonly settingsSignal = signal<SiteSettings>(this.loadSettings());

  get settings() {
    return this.settingsSignal;
  }

  updateSettings(value: SiteSettings) {
    this.settingsSignal.set(value);
    localStorage.setItem(this.storageKey, JSON.stringify(value));
    this.applyTheme(value);
  }

  resetSettings() {
    this.updateSettings(DEFAULT_SETTINGS);
  }

  private loadSettings(): SiteSettings {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<SiteSettings>;
      const settings: SiteSettings = {
        heroSlides: parsed.heroSlides?.length ? parsed.heroSlides : DEFAULT_SETTINGS.heroSlides,
        promoTitle: parsed.promoTitle || DEFAULT_SETTINGS.promoTitle,
        promoDescription: parsed.promoDescription || DEFAULT_SETTINGS.promoDescription,
        promoButtonText: parsed.promoButtonText || DEFAULT_SETTINGS.promoButtonText,
        primaryColor: parsed.primaryColor || DEFAULT_SETTINGS.primaryColor,
        accentColor: parsed.accentColor || DEFAULT_SETTINGS.accentColor
      };
      this.applyTheme(settings);
      return settings;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  private applyTheme(settings: SiteSettings) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.style.setProperty('--primary-color', settings.primaryColor);
    root.style.setProperty('--accent-color', settings.accentColor);
  }
}

