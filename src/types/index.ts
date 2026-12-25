export * from "./wordpress";
export * from "./portfolio";

// Common UI Types
export interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  openGraph?: {
    title: string;
    description: string;
    image?: string;
    type?: string;
  };
  twitter?: {
    card: string;
    title: string;
    description: string;
    image?: string;
  };
}

export interface NavigationItem {
  label: string;
  labelTh: string;
  href: string;
  isExternal?: boolean;
  subItems?: {
    label: string;
    labelTh: string;
    href: string;
  }[];
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface SiteConfig {
  title: string;
  titleTh: string;
  titleEn: string;
  description: string;
  descriptionTh: string;
  descriptionEn: string;
  author: string;
  authorTh: string;
  authorEn: string;
  url: string;
  social: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    email: string;
    phone?: string;
    phoneDisplay?: string;
  };
  api: {
    wordpress: {
      baseUrl: string;
      restBase: string;
      postsEndpoint: string;
      categoriesEndpoint: string;
      blogPostsEndpoint: string;
      blogCategoriesEndpoint: string;
    };
  };
}
