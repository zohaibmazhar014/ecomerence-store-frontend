import type { ProductForm, ProductVariant } from "~/types/product";

export interface ProductRecord {
  id: number;
  name: string;
  slug: string;
  product_type: string;
  status: string;
  sku?: string | null;
  regular_price?: number | null;
  featured_image?: string | null;
  category?: { id: number; name: string } | null;
  brand?: { id: number; name: string } | null;
  tags?: { id: number; name: string }[];
  variants?: ProductVariant[];
  gallery?: Array<{ id: number; path: string; alt_text?: string; sort_order: number }>;
  [key: string]: unknown;
}

export interface PaginatedProducts {
  data: ProductRecord[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface CatalogCategory {
  id: number;
  name: string;
  slug: string;
  children?: CatalogCategory[];
}

export interface CatalogOption {
  id: number;
  name: string;
  slug: string;
}

export function buildProductPayload(form: ProductForm, saveMode: "draft" | "publish") {
  return {
    save_mode: saveMode,
    name: form.name,
    slug: form.slug,
    short_description: form.shortDescription,
    full_description: form.fullDescription,
    product_type: form.productType,
    product_code: form.productCode || null,
    manufacturer: form.manufacturer || null,
    warranty: form.warranty || null,
    category_id: form.categoryId || null,
    sub_category_id: form.subCategoryId || null,
    brand_id: form.brandId || null,
    youtube_url: form.youtubeUrl || null,
    attributes: form.attributes,
    track_inventory: form.trackInventory,
    sku: form.sku || null,
    barcode: form.barcode || null,
    quantity: form.quantity,
    low_stock_alert: form.lowStockAlert,
    allow_backorders: form.allowBackorders,
    stock_status: form.stockStatus,
    min_order_qty: form.minOrderQty,
    max_order_qty: form.maxOrderQty,
    cost_price: form.costPrice,
    regular_price: form.regularPrice,
    compare_at_price: form.compareAtPrice,
    sale_price: form.salePrice,
    discount_start_date: form.discountStartDate,
    discount_end_date: form.discountEndDate,
    tax_class: form.taxClass,
    tax_included: form.taxIncluded,
    requires_shipping: form.requiresShipping,
    weight: form.weight,
    length: form.length,
    width: form.width,
    height: form.height,
    shipping_class: form.shippingClass,
    meta_title: form.metaTitle,
    meta_description: form.metaDescription,
    meta_keywords: form.metaKeywords,
    canonical_url: form.canonicalUrl || null,
    meta_robots: form.metaRobots || null,
    status: saveMode === "publish" ? (form.schedulePublishDate ? "draft" : "published") : "draft",
    visibility: form.visibility,
    password: form.visibility === "password" ? form.password : null,
    featured_product: form.featuredProduct,
    publish_date: form.publishDate,
    schedule_publish_date: form.schedulePublishDate,
    sort_order: form.sortOrder,
    featured_image_alt: form.featuredImageAlt || null,
    tags: form.tags,
    variants: form.variants.map((variant, index) => ({
      ...(typeof variant.id === "string" && /^\d+$/.test(variant.id)
        ? { id: Number(variant.id) }
        : typeof variant.id === "number"
          ? { id: variant.id }
          : {}),
      name: variant.name,
      attributes: variant.attributes,
      sku: variant.sku,
      barcode: variant.barcode,
      quantity: variant.quantity,
      low_stock_alert: variant.lowStockAlert,
      allow_backorders: variant.allowBackorders,
      stock_status: variant.stockStatus,
      cost_price: variant.costPrice,
      regular_price: variant.regularPrice,
      compare_at_price: variant.compareAtPrice,
      sale_price: variant.salePrice,
      weight: variant.weight,
      tax_class: variant.taxClass,
      status: variant.status,
      sort_order: index,
    })),
    gallery: form.gallery.map((item) => ({
      id: item.id.startsWith("existing-") ? Number(item.id.replace("existing-", "")) : undefined,
      alt_text: item.altText,
      sort_order: item.sortOrder,
    })),
    removed_gallery_ids: form.gallery
      .filter((item) => item.id.startsWith("removed-"))
      .map((item) => Number(item.id.replace("removed-", ""))),
  };
}

export function buildProductFormData(
  form: ProductForm,
  saveMode: "draft" | "publish",
): FormData {
  const payload = buildProductPayload(form, saveMode);
  const formData = new FormData();

  formData.append("payload", JSON.stringify(payload));

  if (form.featuredImage instanceof File) {
    formData.append("featured_image", form.featuredImage);
  }

  if (form.ogImage instanceof File) {
    formData.append("og_image", form.ogImage);
  }

  form.gallery.forEach((item) => {
    if (item.file instanceof File) {
      formData.append("gallery[]", item.file);
    }
  });

  form.variants.forEach((variant, index) => {
    if (variant.image instanceof File) {
      formData.append(`variant_images[${index}]`, variant.image);
    }
  });

  return formData;
}

export function mapProductToForm(product: ProductRecord): ProductForm {
  const base = getDefaultProductFormFromComposable();

  return {
    ...base,
    name: product.name ?? "",
    slug: product.slug ?? "",
    slugManual: true,
    shortDescription: (product.short_description as string) ?? "",
    fullDescription: (product.full_description as string) ?? "",
    productType: (product.product_type as ProductForm["productType"]) ?? "simple",
    productCode: (product.product_code as string) ?? "",
    manufacturer: (product.manufacturer as string) ?? "",
    warranty: (product.warranty as string) ?? "",
    categoryId: product.category_id ?? product.category?.id ?? null,
    subCategoryId: product.sub_category_id ?? null,
    brandId: product.brand_id ?? product.brand?.id ?? null,
    tags: product.tags?.map((tag) => tag.id) ?? [],
    featuredImage: null,
    featuredImagePreview: (product.featured_image as string) ?? "",
    featuredImageAlt: (product.featured_image_alt as string) ?? "",
    gallery:
      product.gallery?.map((image) => ({
        id: `existing-${image.id}`,
        file: null,
        preview: image.path,
        altText: image.alt_text ?? "",
        sortOrder: image.sort_order,
      })) ?? [],
    youtubeUrl: (product.youtube_url as string) ?? "",
    attributes: (product.attributes as ProductForm["attributes"]) ?? [],
    variants:
      (product.variants ?? []).map((variant: Record<string, unknown>) => ({
        id: String(variant.id),
        name: String(variant.name ?? ""),
        attributes: (variant.attributes as Record<string, string>) ?? {},
        sku: String(variant.sku ?? ""),
        barcode: String(variant.barcode ?? ""),
        quantity: Number(variant.quantity ?? 0),
        lowStockAlert: Number(variant.low_stock_alert ?? 5),
        allowBackorders: Boolean(variant.allow_backorders),
        stockStatus: (variant.stock_status as ProductForm["stockStatus"]) ?? "in_stock",
        costPrice: variant.cost_price != null ? Number(variant.cost_price) : null,
        regularPrice: variant.regular_price != null ? Number(variant.regular_price) : null,
        compareAtPrice: variant.compare_at_price != null ? Number(variant.compare_at_price) : null,
        salePrice: variant.sale_price != null ? Number(variant.sale_price) : null,
        weight: variant.weight != null ? Number(variant.weight) : null,
        image: null,
        imagePreview: String(variant.image ?? ""),
        taxClass: String(variant.tax_class ?? "standard"),
        status: (variant.status as ProductForm["variants"][number]["status"]) ?? "active",
      })) ?? [],
    trackInventory: Boolean(product.track_inventory),
    sku: (product.sku as string) ?? "",
    barcode: (product.barcode as string) ?? "",
    quantity: Number(product.quantity ?? 0),
    lowStockAlert: Number(product.low_stock_alert ?? 5),
    allowBackorders: Boolean(product.allow_backorders),
    stockStatus: (product.stock_status as ProductForm["stockStatus"]) ?? "in_stock",
    minOrderQty: product.min_order_qty != null ? Number(product.min_order_qty) : null,
    maxOrderQty: product.max_order_qty != null ? Number(product.max_order_qty) : null,
    costPrice: product.cost_price != null ? Number(product.cost_price) : null,
    regularPrice: product.regular_price != null ? Number(product.regular_price) : null,
    compareAtPrice: product.compare_at_price != null ? Number(product.compare_at_price) : null,
    salePrice: product.sale_price != null ? Number(product.sale_price) : null,
    discountStartDate: (product.discount_start_date as string) ?? null,
    discountEndDate: (product.discount_end_date as string) ?? null,
    taxClass: (product.tax_class as string) ?? "standard",
    taxIncluded: Boolean(product.tax_included),
    requiresShipping: Boolean(product.requires_shipping),
    weight: product.weight != null ? Number(product.weight) : null,
    length: product.length != null ? Number(product.length) : null,
    width: product.width != null ? Number(product.width) : null,
    height: product.height != null ? Number(product.height) : null,
    shippingClass: (product.shipping_class as string) ?? "Standard",
    metaTitle: (product.meta_title as string) ?? "",
    metaDescription: (product.meta_description as string) ?? "",
    metaKeywords: (product.meta_keywords as string) ?? "",
    ogImage: null,
    ogImagePreview: (product.og_image as string) ?? "",
    canonicalUrl: (product.canonical_url as string) ?? "",
    metaRobots: (product.meta_robots as string) ?? "index,follow",
    status: (product.status as ProductForm["status"]) ?? "draft",
    visibility: (product.visibility as ProductForm["visibility"]) ?? "public",
    password: "",
    featuredProduct: Boolean(product.featured_product),
    publishDate: (product.publish_date as string) ?? null,
    schedulePublishDate: (product.schedule_publish_date as string) ?? null,
    sortOrder: product.sort_order != null ? Number(product.sort_order) : null,
  };
}

function getDefaultProductFormFromComposable(): ProductForm {
  return {
    name: "",
    slug: "",
    slugManual: false,
    shortDescription: "",
    fullDescription: "",
    productType: "simple",
    productCode: "",
    manufacturer: "",
    warranty: "",
    categoryId: null,
    subCategoryId: null,
    brandId: null,
    tags: [],
    featuredImage: null,
    featuredImagePreview: "",
    featuredImageAlt: "",
    gallery: [],
    youtubeUrl: "",
    attributes: [],
    variants: [],
    trackInventory: true,
    sku: "",
    barcode: "",
    quantity: 0,
    lowStockAlert: 5,
    allowBackorders: false,
    stockStatus: "in_stock",
    minOrderQty: null,
    maxOrderQty: null,
    autoGenerateSku: true,
    autoGenerateBarcode: true,
    costPrice: null,
    regularPrice: null,
    compareAtPrice: null,
    salePrice: null,
    discountStartDate: null,
    discountEndDate: null,
    taxClass: "standard",
    taxIncluded: false,
    requiresShipping: true,
    weight: null,
    length: null,
    width: null,
    height: null,
    shippingClass: "Standard",
    metaTitle: "",
    metaDescription: "",
    metaKeywords: "",
    ogImage: null,
    ogImagePreview: "",
    canonicalUrl: "",
    metaRobots: "index,follow",
    status: "draft",
    visibility: "public",
    password: "",
    featuredProduct: false,
    publishDate: null,
    schedulePublishDate: null,
    sortOrder: null,
  };
}
