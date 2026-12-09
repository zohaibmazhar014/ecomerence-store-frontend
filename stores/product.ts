import { defineStore } from "pinia";
import { productService } from "~/services/product.service";
import type { ProductForm } from "~/types/product";
import type {
  CatalogCategory,
  CatalogOption,
  ProductRecord,
} from "~/utils/productPayload";
import { mapProductToForm } from "~/utils/productPayload";

interface ProductListMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export const useProductStore = defineStore("product", () => {
  const products = ref<ProductRecord[]>([]);
  const currentProduct = ref<ProductRecord | null>(null);
  const categories = ref<CatalogCategory[]>([]);
  const brands = ref<CatalogOption[]>([]);
  const tags = ref<CatalogOption[]>([]);
  const listMeta = ref<ProductListMeta | null>(null);

  const loading = ref(false);
  const saving = ref(false);
  const error = ref<string | null>(null);

  const subCategories = computed(() => {
    const map = new Map<number, CatalogCategory[]>();
    categories.value.forEach((category) => {
      map.set(category.id, category.children ?? []);
    });
    return map;
  });

  function setError(err: unknown, fallback = "Something went wrong.") {
    const response = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })
      ?.response?.data;

    if (response?.errors) {
      error.value = Object.values(response.errors).flat().join(" ");
      return;
    }

    error.value = response?.message || fallback;
  }

  async function fetchProducts(params: Record<string, unknown> = {}) {
    loading.value = true;
    error.value = null;
    try {
      const response = await productService.list(params);
      products.value = response.data;
      listMeta.value = response.meta;
    } catch (err) {
      setError(err, "Failed to load products.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProduct(id: number | string) {
    loading.value = true;
    error.value = null;
    try {
      currentProduct.value = await productService.get(id);
      return currentProduct.value;
    } catch (err) {
      setError(err, "Failed to load product.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function createProduct(form: ProductForm, saveMode: "draft" | "publish") {
    saving.value = true;
    error.value = null;
    try {
      const product = await productService.create(form, saveMode);
      currentProduct.value = product;
      return product;
    } catch (err) {
      setError(err, "Failed to save product.");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function updateProduct(
    id: number | string,
    form: ProductForm,
    saveMode: "draft" | "publish",
  ) {
    saving.value = true;
    error.value = null;
    try {
      const product = await productService.update(id, form, saveMode);
      currentProduct.value = product;
      return product;
    } catch (err) {
      setError(err, "Failed to update product.");
      throw err;
    } finally {
      saving.value = false;
    }
  }

  async function deleteProduct(id: number | string) {
    loading.value = true;
    error.value = null;
    try {
      await productService.remove(id);
      products.value = products.value.filter((product) => product.id !== Number(id));
    } catch (err) {
      setError(err, "Failed to delete product.");
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function fetchLookups() {
    try {
      const [categoryList, brandList, tagList] = await Promise.all([
        productService.fetchCategories(),
        productService.fetchBrands(),
        productService.fetchTags(),
      ]);
      categories.value = categoryList;
      brands.value = brandList;
      tags.value = tagList;
    } catch (err) {
      setError(err, "Failed to load catalog options.");
      throw err;
    }
  }

  function mapApiProductToForm(product: ProductRecord): ProductForm {
    return mapProductToForm(product);
  }

  function resetCurrentProduct() {
    currentProduct.value = null;
    error.value = null;
  }

  return {
    products,
    currentProduct,
    categories,
    brands,
    tags,
    subCategories,
    listMeta,
    loading,
    saving,
    error,
    fetchProducts,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    fetchLookups,
    mapApiProductToForm,
    resetCurrentProduct,
  };
});
