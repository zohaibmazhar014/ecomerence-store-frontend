import Swal from "sweetalert2";
import { useDebounceFn } from "@vueuse/core";
import type {
  ProductForm,
  ProductType,
  WizardStep,
} from "~/types/product";
import {
  generateBarcode,
  generateSku,
  generateVariantsFromAttributes,
  slugify,
} from "~/utils/productWizard";

const DRAFT_KEY = "product_wizard_draft";

const ALL_STEPS: WizardStep[] = [
  { id: 1, key: "basic", title: "Basic Info", description: "Name, type & description" },
  { id: 2, key: "category", title: "Category", description: "Category, brand & tags" },
  { id: 3, key: "images", title: "Images", description: "Featured & gallery media" },
  { id: 4, key: "attributes", title: "Attributes", description: "Generate variants" },
  { id: 5, key: "inventory", title: "Inventory", description: "Stock & SKU" },
  { id: 6, key: "pricing", title: "Pricing", description: "Prices & tax" },
  { id: 7, key: "shipping", title: "Shipping", description: "Weight & dimensions" },
  { id: 8, key: "seo", title: "SEO", description: "Search optimization" },
  { id: 9, key: "publish", title: "Publish", description: "Status & visibility" },
];

export const getDefaultProductForm = (): ProductForm => ({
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
});

const serializableForm = (form: ProductForm) => {
  const { featuredImage, ogImage, gallery, variants, ...rest } = form;
  return {
    ...rest,
    featuredImage: null,
    ogImage: null,
    gallery: gallery.map(({ file, preview, ...item }) => ({
      ...item,
      file: null,
      preview: "",
    })),
    variants: variants.map(({ image, imagePreview, ...variant }) => ({
      ...variant,
      image: null,
      imagePreview: "",
    })),
  };
};

export function useProductWizard(options?: {
  mode?: "create" | "edit";
  productId?: number | string | null;
}) {
  const route = useRoute();
  const router = useRouter();
  const productStore = useProductStore();
  const form = reactive<ProductForm>(getDefaultProductForm());
  const currentStepIndex = ref(0);
  const stepErrors = ref<Record<string, string>>({});
  const isDirty = ref(false);
  const isSaving = ref(false);
  const isPublishing = ref(false);
  const lastSavedAt = ref<string | null>(null);
  const editingProductId = ref<number | string | null>(options?.productId ?? null);
  const initialLoading = ref(false);
  const wizardMode = options?.mode ?? "create";

  const isVariable = computed(() => form.productType === "variable");
  const isDigital = computed(() => form.productType === "digital");
  const isSimple = computed(() => form.productType === "simple");

  const steps = computed(() =>
    ALL_STEPS.filter((step) => {
      if (step.key === "attributes") return isVariable.value;
      if (step.key === "shipping") return !isDigital.value;
      return true;
    }),
  );

  const currentStep = computed(() => steps.value[currentStepIndex.value]);
  const isFirstStep = computed(() => currentStepIndex.value === 0);
  const isLastStep = computed(
    () => currentStepIndex.value === steps.value.length - 1,
  );
  const progress = computed(() =>
    Math.round(((currentStepIndex.value + 1) / steps.value.length) * 100),
  );

  watch(
    () => form.name,
    (name) => {
      if (!form.slugManual) {
        form.slug = slugify(name);
      }
      if (!form.metaTitle) {
        form.metaTitle = name;
      }
    },
  );

  watch(
    () => form.shortDescription,
    (value) => {
      if (!form.metaDescription) {
        form.metaDescription = value;
      }
    },
  );

  watch(
    () => form.productType,
    (type) => {
      if (type === "digital") {
        form.requiresShipping = false;
      }
      if (type !== "variable") {
        form.attributes = [];
        form.variants = [];
      }
      if (currentStepIndex.value >= steps.value.length) {
        currentStepIndex.value = steps.value.length - 1;
      }
    },
  );

  const readyForAutosave = ref(false);

  watch(
    form,
    () => {
      if (!readyForAutosave.value) return;
      if (!import.meta.client) return;
      isDirty.value = true;
      debouncedAutoSave();
    },
    { deep: true },
  );

  onMounted(() => {
    if (!import.meta.client) return;
    setTimeout(() => {
      readyForAutosave.value = true;
    }, 800);
  });

  const toast = (icon: "success" | "error" | "info", title: string) => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title,
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
    });
  };

  const validateStep = (stepKey: string): boolean => {
    stepErrors.value = {};
    const errors: Record<string, string> = {};

    if (stepKey === "basic") {
      if (!form.name.trim()) errors.name = "Product name is required.";
      if (!form.slug.trim()) errors.slug = "Slug is required.";
    }

    if (stepKey === "category") {
      if (!form.categoryId) errors.categoryId = "Category is required.";
    }

    if (stepKey === "attributes" && isVariable.value) {
      if (!form.attributes.length) {
        errors.attributes = "Add at least one attribute.";
      } else if (form.attributes.some((a) => !a.values.length)) {
        errors.attributes = "Each attribute needs at least one value.";
      } else if (!form.variants.length) {
        errors.variants = "Generate variants before continuing.";
      }
    }

    if (stepKey === "inventory") {
      if (isSimple.value || isDigital.value) {
        if (form.trackInventory && !form.sku.trim()) {
          errors.sku = "SKU is required when tracking inventory.";
        }
      }
    }

    if (stepKey === "pricing") {
      if ((isSimple.value || isDigital.value) && form.regularPrice == null) {
        errors.regularPrice = "Regular price is required.";
      }
      if (isVariable.value && form.variants.some((v) => v.regularPrice == null)) {
        errors.variants = "Set regular price for all variants.";
      }
    }

    if (stepKey === "publish") {
      if (form.visibility === "password" && !form.password.trim()) {
        errors.password = "Password is required for protected products.";
      }
    }

    stepErrors.value = errors;
    return Object.keys(errors).length === 0;
  };

  const goToStep = (index: number) => {
    if (index >= 0 && index < steps.value.length) {
      currentStepIndex.value = index;
    }
  };

  const nextStep = () => {
    const step = currentStep.value;
    if (!step || !validateStep(step.key)) {
      toast("error", "Please fix validation errors.");
      return false;
    }
    if (!isLastStep.value) {
      currentStepIndex.value += 1;
    }
    return true;
  };

  const prevStep = () => {
    if (!isFirstStep.value) {
      currentStepIndex.value -= 1;
    }
  };

  const generateVariants = () => {
    if (!validateStep("attributes")) {
      toast("error", "Complete attribute setup first.");
      return;
    }
    form.variants = generateVariantsFromAttributes(
      form.attributes,
      form.variants,
    );
    toast("success", `${form.variants.length} variants generated.`);
  };

  const autoGenerateIdentifiers = () => {
    if (form.autoGenerateSku && !form.sku) {
      form.sku = generateSku("PRD");
    }
    if (form.autoGenerateBarcode && !form.barcode) {
      form.barcode = generateBarcode();
    }
    if (isVariable.value) {
      form.variants = form.variants.map((variant) => ({
        ...variant,
        sku: variant.sku || generateSku("VAR"),
        barcode: variant.barcode || generateBarcode(),
      }));
    }
  };

  const saveDraft = async (silent = false) => {
    isSaving.value = true;
    try {
      autoGenerateIdentifiers();

      // Silent autosave stays local until the product has a name.
      if (silent && !form.name.trim()) {
        persistLocalDraft();
        return null;
      }

      let product;
      if (editingProductId.value) {
        product = await productStore.updateProduct(
          editingProductId.value,
          form,
          "draft",
        );
      } else {
        if (!form.name.trim()) {
          if (!silent) toast("error", "Enter a product name before saving.");
          return null;
        }
        product = await productStore.createProduct(form, "draft");
        editingProductId.value = product.id;
        if (import.meta.client) {
          await router.replace(`/admin/product/${product.id}/edit`);
        }
      }

      lastSavedAt.value = new Date().toISOString();
      isDirty.value = false;
      localStorage.removeItem(DRAFT_KEY);
      if (!silent) toast("success", "Draft saved to server.");
      return product;
    } catch {
      if (!silent) toast("error", productStore.error || "Failed to save draft.");
      // Fall back to local draft on network/API failure
      if (silent) persistLocalDraft();
    } finally {
      isSaving.value = false;
    }
  };

  const persistLocalDraft = () => {
    if (!import.meta.client) return;
    const payload = {
      form: serializableForm(form),
      currentStepIndex: currentStepIndex.value,
      savedAt: new Date().toISOString(),
      mode: wizardMode,
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    lastSavedAt.value = payload.savedAt;
  };

  const debouncedAutoSave = useDebounceFn(() => {
    // Autosave locally; avoid creating empty products on every keystroke.
    persistLocalDraft();
    isDirty.value = true;
  }, 2000);

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      Object.assign(form, getDefaultProductForm(), parsed.form);
      currentStepIndex.value = parsed.currentStepIndex || 0;
      lastSavedAt.value = parsed.savedAt || null;
      isDirty.value = false;
      toast("info", "Draft restored.");
    } catch {
      // ignore corrupt draft
    }
  };

  const publishProduct = async () => {
    for (const step of steps.value) {
      if (!validateStep(step.key)) {
        const failedIndex = steps.value.findIndex((s) => s.key === step.key);
        currentStepIndex.value = failedIndex;
        toast("error", `Fix errors in ${step.title}.`);
        return;
      }
    }

    isPublishing.value = true;
    try {
      autoGenerateIdentifiers();
      form.status = form.schedulePublishDate ? "draft" : "published";

      let product;
      if (editingProductId.value) {
        product = await productStore.updateProduct(
          editingProductId.value,
          form,
          "publish",
        );
      } else {
        product = await productStore.createProduct(form, "publish");
      }

      localStorage.removeItem(DRAFT_KEY);
      isDirty.value = false;
      toast("success", "Product published successfully.");
      await router.push("/admin/product");
      return product;
    } catch {
      toast("error", productStore.error || "Failed to publish product.");
    } finally {
      isPublishing.value = false;
    }
  };

  const loadProduct = async (id: number | string) => {
    initialLoading.value = true;
    try {
      const product = await productStore.fetchProduct(id);
      Object.assign(form, productStore.mapApiProductToForm(product));
      editingProductId.value = product.id;
      isDirty.value = false;
    } finally {
      initialLoading.value = false;
    }
  };

  const confirmLeave = async () => {
    if (!isDirty.value) return true;
    const result = await Swal.fire({
      title: "Unsaved changes",
      text: "You have unsaved changes. Leave without saving?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Leave",
      cancelButtonText: "Stay",
    });
    return result.isConfirmed;
  };

  onBeforeRouteLeave(async () => {
    if (isDirty.value) {
      return await confirmLeave();
    }
    return true;
  });

  // Wrap in reactive so template auto-unwraps nested refs (fixes stuck loader).
  return reactive({
    form,
    steps,
    currentStep,
    currentStepIndex,
    stepErrors,
    isDirty,
    isSaving,
    isPublishing,
    lastSavedAt,
    editingProductId,
    initialLoading,
    wizardMode,
    isVariable,
    isDigital,
    isSimple,
    isFirstStep,
    isLastStep,
    progress,
    goToStep,
    nextStep,
    prevStep,
    validateStep,
    generateVariants,
    saveDraft,
    loadDraft,
    publishProduct,
    loadProduct,
    confirmLeave,
    toast,
  });
}

export const PRODUCT_WIZARD_KEY = Symbol("product-wizard");
