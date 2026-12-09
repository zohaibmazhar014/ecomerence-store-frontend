import type { ProductForm } from "~/types/product";
import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
  multipartConfig,
} from "~/services/api";
import { buildProductFormData } from "~/utils/productPayload";
import type {
  CatalogCategory,
  CatalogOption,
  PaginatedProducts,
  ProductRecord,
} from "~/utils/productPayload";

export const productService = {
  async list(params: Record<string, unknown> = {}): Promise<PaginatedProducts> {
    return apiGet("/products", { params });
  },

  async get(id: number | string): Promise<ProductRecord> {
    const response = await apiGet<{ data: ProductRecord }>(`/products/${id}`);
    return response.data;
  },

  async create(form: ProductForm, saveMode: "draft" | "publish"): Promise<ProductRecord> {
    const body = buildProductFormData(form, saveMode);
    const response = await apiPost<{ data: ProductRecord }>(
      "/products",
      body,
      multipartConfig,
    );
    return response.data;
  },

  async update(
    id: number | string,
    form: ProductForm,
    saveMode: "draft" | "publish",
  ): Promise<ProductRecord> {
    const body = buildProductFormData(form, saveMode);
    const response = await apiPut<{ data: ProductRecord }>(
      `/products/${id}`,
      body,
      multipartConfig,
    );
    return response.data;
  },

  async remove(id: number | string): Promise<void> {
    await apiDelete(`/products/${id}`);
  },

  async fetchCategories(): Promise<CatalogCategory[]> {
    const response = await apiGet<{ data: CatalogCategory[] }>("/categories");
    return response.data;
  },

  async fetchBrands(): Promise<CatalogOption[]> {
    const response = await apiGet<{ data: CatalogOption[] }>("/brands");
    return response.data;
  },

  async fetchTags(): Promise<CatalogOption[]> {
    const response = await apiGet<{ data: CatalogOption[] }>("/tags");
    return response.data;
  },
};
