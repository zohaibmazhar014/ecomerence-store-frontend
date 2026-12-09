export type ProductType = "simple" | "variable" | "digital";
export type StockStatus = "in_stock" | "out_of_stock" | "on_backorder";
export type PublishStatus = "draft" | "published" | "private";
export type Visibility = "public" | "hidden" | "password";
export type VariantStatus = "active" | "inactive";

export interface ProductAttributeValue {
  id: string;
  label: string;
}

export interface ProductAttribute {
  id: string;
  name: string;
  values: ProductAttributeValue[];
}

export interface ProductVariant {
  id: string;
  name: string;
  attributes: Record<string, string>;
  sku: string;
  barcode: string;
  quantity: number;
  lowStockAlert: number;
  allowBackorders: boolean;
  stockStatus: StockStatus;
  costPrice: number | null;
  regularPrice: number | null;
  compareAtPrice: number | null;
  salePrice: number | null;
  weight: number | null;
  image: File | null;
  imagePreview: string;
  taxClass: string;
  status: VariantStatus;
}

export interface GalleryImage {
  id: string;
  file: File | null;
  preview: string;
  altText: string;
  sortOrder: number;
}

export interface ProductForm {
  name: string;
  slug: string;
  slugManual: boolean;
  shortDescription: string;
  fullDescription: string;
  productType: ProductType;
  productCode: string;
  manufacturer: string;
  warranty: string;
  categoryId: string | number | null;
  subCategoryId: string | number | null;
  brandId: string | number | null;
  tags: (string | number)[];
  featuredImage: File | null;
  featuredImagePreview: string;
  featuredImageAlt: string;
  gallery: GalleryImage[];
  youtubeUrl: string;
  attributes: ProductAttribute[];
  variants: ProductVariant[];
  trackInventory: boolean;
  sku: string;
  barcode: string;
  quantity: number;
  lowStockAlert: number;
  allowBackorders: boolean;
  stockStatus: StockStatus;
  minOrderQty: number | null;
  maxOrderQty: number | null;
  autoGenerateSku: boolean;
  autoGenerateBarcode: boolean;
  costPrice: number | null;
  regularPrice: number | null;
  compareAtPrice: number | null;
  salePrice: number | null;
  discountStartDate: string | null;
  discountEndDate: string | null;
  taxClass: string;
  taxIncluded: boolean;
  requiresShipping: boolean;
  weight: number | null;
  length: number | null;
  width: number | null;
  height: number | null;
  shippingClass: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogImage: File | null;
  ogImagePreview: string;
  canonicalUrl: string;
  metaRobots: string;
  status: PublishStatus;
  visibility: Visibility;
  password: string;
  featuredProduct: boolean;
  publishDate: string | null;
  schedulePublishDate: string | null;
  sortOrder: number | null;
}

export interface WizardStep {
  id: number;
  key: string;
  title: string;
  description: string;
}
