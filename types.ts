
export enum WebsiteStatus {
  AVAILABLE = 'In Stock',
  SOLD = 'Sold Out'
}

export enum WebsiteCategory {
  ECOMMERCE = 'E-commerce',
  SAAS = 'SaaS',
  AGENCY = 'Agency',
  HEALTH = 'Health'
}

export interface Website {
  id: string;
  title: string;
  category: WebsiteCategory;
  shortDescription: string;
  description: string;
  technology: string;
  features: string; // Comma separated
  deliveryTime: string;
  demoUrl: string;
  price: string;
  status: WebsiteStatus;
  images: string[];
  createdAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  subject: string;
  websiteId?: string;
  websiteTitle?: string;
  message: string;
  createdAt: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  order: number;
}

export interface SiteSettings {
  siteName: string;
  whatsappNumber: string;
  whatsappMessageTemplate: string;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
  footerText: string;
  logoUrl: string;
  socialLinks: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

export interface AdminUser {
  id: string;
  email: string;
}
