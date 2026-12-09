<template>
  <div class="pdp">
    <div v-if="loading" class="state">Loading product...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>
    <template v-else-if="product">
      <div class="pdp-grid">
        <div class="media">
          <img
            v-if="product.featured_image"
            :src="product.featured_image"
            :alt="product.name"
          />
          <div v-else class="media-fallback">{{ product.name.slice(0, 1) }}</div>
        </div>

        <div class="info">
          <p v-if="product.brand?.name" class="brand">{{ product.brand.name }}</p>
          <h1>{{ product.name }}</h1>
          <p v-if="product.reviews_count" class="rating-line">
            ★ {{ product.average_rating || 0 }}
            <span class="muted">({{ product.reviews_count }} reviews)</span>
          </p>
          <p class="price">{{ formatMoney(unitPrice) }}</p>
          <p class="desc">{{ product.short_description }}</p>

          <div v-if="isVariable" class="field">
            <label class="form-label">Variant</label>
            <BaseMultiselect
              v-model="selectedVariantId"
              :options="variantOptions"
              label="label"
              value-prop="value"
              :searchable="false"
              :can-clear="false"
              placeholder="Select variant"
            />
          </div>

          <div class="qty-field">
            <label class="form-label">Quantity</label>
            <div class="qty-controls">
              <button type="button" @click="quantity = Math.max(1, quantity - 1)">−</button>
              <input v-model.number="quantity" type="number" min="1" />
              <button type="button" @click="quantity += 1">+</button>
            </div>
          </div>

          <BaseButton :disabled="!canAdd" @click="addToCart">Add to Cart</BaseButton>
          <p v-if="!canAdd" class="hint">Select an available variant to continue.</p>
        </div>
      </div>

      <section class="reviews-section">
        <div class="reviews-header">
          <div>
            <h2>Customer Reviews</h2>
            <p class="muted">
              {{ reviewsMeta.count || 0 }} approved reviews
              <template v-if="reviewsMeta.average_rating">
                · Average {{ reviewsMeta.average_rating }}/5
              </template>
            </p>
          </div>
        </div>

        <div class="reviews-layout">
          <div class="reviews-list">
            <div v-if="reviewsLoading" class="muted">Loading reviews...</div>
            <div v-else-if="!reviews.length" class="muted">No reviews yet. Be the first to review.</div>
            <article v-for="item in reviews" :key="item.id" class="review-card">
              <div class="review-top">
                <strong>{{ item.customer_name }}</strong>
                <span class="stars">{{ "★".repeat(item.rating) }}{{ "☆".repeat(5 - item.rating) }}</span>
              </div>
              <p>{{ item.review }}</p>
              <small class="muted">{{ formatDate(item.created_at) }}</small>
            </article>
          </div>

          <form class="review-form" @submit.prevent="submitReview">
            <h3>Write a Review</h3>
            <p class="muted">Reviews are published after admin approval.</p>

            <template v-if="!auth.isAuthenticated">
              <BaseInput v-model="reviewForm.customer_name" label="Your Name" required />
              <BaseInput v-model="reviewForm.customer_email" type="email" label="Your Email" required />
            </template>

            <div class="rating-picker">
              <label class="form-label">Rating</label>
              <div class="stars-input">
                <button
                  v-for="n in 5"
                  :key="n"
                  type="button"
                  class="star-btn"
                  :class="{ active: reviewForm.rating >= n }"
                  @click="reviewForm.rating = n"
                >
                  ★
                </button>
              </div>
            </div>

            <BaseTextarea
              v-model="reviewForm.review"
              label="Your Review"
              :rows="4"
              placeholder="Share your experience with this product..."
              required
            />

            <div v-if="reviewError" class="hint">{{ reviewError }}</div>
            <div v-if="reviewSuccess" class="success">{{ reviewSuccess }}</div>

            <BaseButton type="submit" :loading="reviewSubmitting">Submit Review</BaseButton>
          </form>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { shopService } from "~/services/shop.service";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const cart = useCartStore();
const auth = useAuthStore();

const product = ref<Record<string, any> | null>(null);
const loading = ref(true);
const error = ref("");
const selectedVariantId = ref<number | null>(null);
const quantity = ref(1);

const reviews = ref<any[]>([]);
const reviewsMeta = ref<{ count: number; average_rating: number }>({ count: 0, average_rating: 0 });
const reviewsLoading = ref(false);
const reviewSubmitting = ref(false);
const reviewError = ref("");
const reviewSuccess = ref("");

const reviewForm = reactive({
  customer_name: "",
  customer_email: "",
  rating: 5,
  review: "",
});

const isVariable = computed(() => product.value?.product_type === "variable");

const selectedVariant = computed(() =>
  product.value?.variants?.find((v: any) => v.id === selectedVariantId.value) || null,
);

const variantOptions = computed(() =>
  (product.value?.variants || [])
    .filter((v: any) => v.status === "active")
    .map((v: any) => ({
      label: `${v.name} — ${formatMoney(priceOf(v))}`,
      value: v.id,
    })),
);

const unitPrice = computed(() => {
  if (selectedVariant.value) return priceOf(selectedVariant.value);
  if (product.value) return priceOf(product.value);
  return 0;
});

const canAdd = computed(() => {
  if (!product.value) return false;
  if (isVariable.value) return Boolean(selectedVariant.value);
  return product.value.stock_status !== "out_of_stock";
});

function priceOf(row: Record<string, any>) {
  const sale = Number(row.sale_price || 0);
  const regular = Number(row.regular_price || 0);
  return sale > 0 && sale < regular ? sale : regular;
}

function formatMoney(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
}

function formatDate(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleDateString();
}

async function loadReviews() {
  reviewsLoading.value = true;
  try {
    const response = await shopService.listReviews(String(route.params.slug));
    reviews.value = response.data || [];
    reviewsMeta.value = response.meta || { count: 0, average_rating: 0 };
  } catch {
    reviews.value = [];
  } finally {
    reviewsLoading.value = false;
  }
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    product.value = await shopService.getProduct(String(route.params.slug));
    if (product.value?.variants?.length) {
      selectedVariantId.value = product.value.variants.find((v: any) => v.status === "active")?.id ?? null;
    }
    await loadReviews();
  } catch {
    error.value = "Product not found.";
  } finally {
    loading.value = false;
  }
}

function addToCart() {
  if (!product.value || !canAdd.value) return;

  cart.addItem({
    productId: product.value.id,
    variantId: selectedVariant.value?.id ?? null,
    name: product.value.name,
    variantName: selectedVariant.value?.name ?? null,
    slug: product.value.slug,
    sku: selectedVariant.value?.sku || product.value.sku,
    image: selectedVariant.value?.image || product.value.featured_image,
    price: unitPrice.value,
    quantity: quantity.value,
    maxQty: selectedVariant.value
      ? Number(selectedVariant.value.quantity)
      : product.value.track_inventory
        ? Number(product.value.quantity)
        : null,
  });
}

async function submitReview() {
  reviewError.value = "";
  reviewSuccess.value = "";
  reviewSubmitting.value = true;
  try {
    const payload: Record<string, unknown> = {
      rating: reviewForm.rating,
      review: reviewForm.review,
    };
    if (!auth.isAuthenticated) {
      payload.customer_name = reviewForm.customer_name;
      payload.customer_email = reviewForm.customer_email;
    }
    const response = await shopService.submitReview(String(route.params.slug), payload);
    reviewSuccess.value = response.message || "Review submitted.";
    reviewForm.review = "";
    reviewForm.rating = 5;
    if (!auth.isAuthenticated) {
      reviewForm.customer_name = "";
      reviewForm.customer_email = "";
    }
  } catch (err: any) {
    reviewError.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat().join(" ") ||
      "Failed to submit review.";
  } finally {
    reviewSubmitting.value = false;
  }
}

onMounted(load);
watch(() => route.params.slug, load);
</script>

<style scoped>
.pdp {
  max-width: 1100px;
  margin: 0 auto;
  animation: fadeUp 0.45s ease both;
}

.pdp-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 2rem;
}

.media,
.media-fallback {
  border-radius: 4px;
  overflow: hidden;
  background: linear-gradient(145deg, #f3efe6, #e7efe9);
  aspect-ratio: 1;
}

.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media-fallback {
  display: grid;
  place-items: center;
  font-family: var(--zh-font-display, sans-serif);
  font-size: 4rem;
  font-weight: 700;
  color: var(--zh-leaf, #1a6b45);
}

.brand {
  margin: 0;
  color: var(--zh-leaf, #1a6b45);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.75rem;
  font-weight: 700;
}

h1 {
  margin: 0.35rem 0 0.5rem;
  font-family: var(--zh-font-display, sans-serif);
  font-size: clamp(1.8rem, 3.5vw, 2.6rem);
  letter-spacing: 0.02em;
  text-transform: uppercase;
  line-height: 1.05;
  color: var(--zh-ink, #071a14);
}

.rating-line {
  margin: 0 0 0.75rem;
  color: var(--zh-gold, #d4a017);
  font-weight: 600;
}

.price {
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0 0 0.75rem;
  color: var(--zh-pitch, #0f3d2e);
}

.desc {
  color: var(--zh-muted, #5c6b63);
  line-height: 1.65;
}

.field,
.qty-field {
  margin: 1.25rem 0;
}

.qty-controls {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border: 1px solid var(--zh-line, #e2e8f0);
  border-radius: 4px;
  padding: 0.25rem;
  background: #fff;
}

.qty-controls button,
.qty-controls input {
  border: none;
  background: transparent;
  width: 36px;
  height: 36px;
  text-align: center;
}

.state {
  padding: 3rem;
  text-align: center;
  color: var(--zh-muted, #64748b);
}

.state.error,
.hint {
  color: #b91c1c;
  font-size: 0.9rem;
}

.success {
  color: var(--zh-leaf, #059669);
  font-size: 0.9rem;
}

.muted {
  color: var(--zh-muted, #64748b);
}

.reviews-section {
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--zh-line, #e8edf5);
}

.reviews-header h2 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.reviews-layout {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.25rem;
  margin-top: 1.25rem;
  align-items: start;
}

.reviews-list {
  display: grid;
  gap: 0.85rem;
}

.review-card,
.review-form {
  background: #fff;
  border: 1px solid var(--zh-line, #e8edf5);
  border-radius: 4px;
  padding: 1rem;
}

.review-top {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.4rem;
}

.stars {
  color: var(--zh-gold, #d4a017);
  letter-spacing: 0.05em;
}

.review-form {
  display: grid;
  gap: 0.75rem;
}

.review-form h3 {
  margin: 0;
  font-family: var(--zh-font-display, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.stars-input {
  display: flex;
  gap: 0.2rem;
}

.star-btn {
  border: none;
  background: transparent;
  font-size: 1.4rem;
  color: #cbd5e1;
  cursor: pointer;
  padding: 0;
}

.star-btn.active {
  color: var(--zh-gold, #d4a017);
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 860px) {
  .pdp-grid,
  .reviews-layout {
    grid-template-columns: 1fr;
  }
}
</style>
