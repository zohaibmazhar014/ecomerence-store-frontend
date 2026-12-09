import type { ProductAttribute, ProductVariant } from "~/types/product";

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

export const generateId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const generateSku = (prefix = "SKU") =>
  `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export const generateBarcode = () =>
  `${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

export const cartesianProduct = (
  attributes: ProductAttribute[],
): Record<string, string>[] => {
  if (!attributes.length) return [];

  return attributes.reduce<Record<string, string>[]>(
    (acc, attribute) => {
      if (!attribute.values.length) return acc;

      const next: Record<string, string>[] = [];
      for (const combo of acc) {
        for (const value of attribute.values) {
          next.push({
            ...combo,
            [attribute.name]: value.label,
          });
        }
      }
      return next;
    },
    [{}],
  );
};

export const buildVariantName = (attributes: Record<string, string>) =>
  Object.values(attributes).join(" / ");

export const generateVariantsFromAttributes = (
  attributes: ProductAttribute[],
  existing: ProductVariant[] = [],
): ProductVariant[] => {
  const combinations = cartesianProduct(attributes.filter((a) => a.values.length));

  return combinations.map((combo, index) => {
    const name = buildVariantName(combo);
    const found = existing.find(
      (variant) => variant.name === name,
    );

    if (found) return { ...found, attributes: combo, name };

    return {
      id: generateId(),
      name,
      attributes: combo,
      sku: generateSku("VAR"),
      barcode: generateBarcode(),
      quantity: 0,
      lowStockAlert: 5,
      allowBackorders: false,
      stockStatus: "in_stock",
      costPrice: null,
      regularPrice: null,
      compareAtPrice: null,
      salePrice: null,
      weight: null,
      image: null,
      imagePreview: "",
      taxClass: "standard",
      status: "active",
    };
  });
};
