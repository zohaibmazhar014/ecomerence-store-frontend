import { defineStore } from "pinia";

export interface CartItem {
  key: string;
  productId: number;
  variantId: number | null;
  name: string;
  variantName: string | null;
  slug: string;
  sku: string | null;
  image: string | null;
  price: number;
  quantity: number;
  maxQty: number | null;
}

const STORAGE_KEY = "store_cart_v1";

function lineKey(productId: number, variantId: number | null) {
  return `${productId}:${variantId ?? 0}`;
}

function loadCart(): CartItem[] {
  if (!import.meta.client) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export const useCartStore = defineStore("cart", () => {
  const items = ref<CartItem[]>([]);
  const isOpen = ref(false);
  const hydrated = ref(false);

  const count = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  );

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  function persist() {
    if (!import.meta.client) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value));
  }

  function hydrate() {
    if (hydrated.value || !import.meta.client) return;
    items.value = loadCart();
    hydrated.value = true;
  }

  function open() {
    isOpen.value = true;
  }

  function close() {
    isOpen.value = false;
  }

  function toggle() {
    isOpen.value = !isOpen.value;
  }

  function addItem(payload: Omit<CartItem, "key">) {
    hydrate();
    const key = lineKey(payload.productId, payload.variantId);
    const existing = items.value.find((item) => item.key === key);

    if (existing) {
      const nextQty = existing.quantity + payload.quantity;
      existing.quantity =
        payload.maxQty != null ? Math.min(nextQty, payload.maxQty) : nextQty;
    } else {
      items.value.push({ ...payload, key });
    }

    persist();
    isOpen.value = true;
  }

  function updateQuantity(key: string, quantity: number) {
    const item = items.value.find((row) => row.key === key);
    if (!item) return;

    const qty = Math.max(1, quantity);
    item.quantity = item.maxQty != null ? Math.min(qty, item.maxQty) : qty;
    persist();
  }

  function removeItem(key: string) {
    items.value = items.value.filter((item) => item.key !== key);
    persist();
  }

  function clear() {
    items.value = [];
    persist();
  }

  function checkoutPayload() {
    return items.value.map((item) => ({
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
    }));
  }

  return {
    items,
    isOpen,
    hydrated,
    count,
    subtotal,
    hydrate,
    open,
    close,
    toggle,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    checkoutPayload,
  };
});
