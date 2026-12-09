<template>
  <div class="landing">
    <section class="hero">
      <div class="hero-media" aria-hidden="true">
        <img
          class="hero-img"
          src="https://images.unsplash.com/photo-1540747913346-19e32dc3e20e?auto=format&fit=crop&w=2400&q=85"
          alt=""
        />
        <div class="hero-shade" />
        <div class="hero-vignette" />
      </div>

      <div class="hero-content">
        <p class="hero-brand">
          <span class="hero-brand-main">ZH Sports</span>
          <span class="hero-brand-line">Cricket Store</span>
        </p>
        <h1>Own every delivery.</h1>
        <p class="hero-lead">
          Match-ready bats, kit, and apparel for players who treat every session like game day.
        </p>
        <div class="hero-cta">
          <BaseButton size="lg" classes="hero-primary" @click="navigateTo('/shop')">
            Shop the Range
          </BaseButton>
          <BaseButton size="lg" variant="secondary" classes="hero-ghost" @click="scrollToFeatured">
            View Featured
          </BaseButton>
        </div>
      </div>

      <button type="button" class="hero-scroll" @click="scrollToFeatured">
        <span>Explore</span>
        <span class="hero-scroll-line" aria-hidden="true" />
      </button>
    </section>

    <section class="strip">
      <div class="strip-inner">
        <div v-for="item in trust" :key="item.title" class="strip-item">
          <strong>{{ item.title }}</strong>
          <span>{{ item.text }}</span>
        </div>
      </div>
    </section>

    <section class="categories">
      <div class="section-head">
        <h2>Shop by category</h2>
        <p>Everything you need from nets to match day.</p>
      </div>
      <div class="cat-grid">
        <NuxtLink
          v-for="(cat, i) in categories"
          :key="cat.title"
          to="/shop"
          class="cat-tile"
          :style="{ '--delay': `${i * 80}ms` }"
        >
          <img :src="cat.image" :alt="cat.title" loading="lazy" />
          <div class="cat-copy">
            <h3>{{ cat.title }}</h3>
            <span>Explore →</span>
          </div>
        </NuxtLink>
      </div>
    </section>

    <section id="featured" class="featured">
      <div class="section-head row">
        <div>
          <h2>Featured from the store</h2>
          <p>Hand-picked gear ready to ship.</p>
        </div>
        <BaseButton variant="secondary" @click="navigateTo('/shop')">View all</BaseButton>
      </div>

      <div v-if="loading" class="state">Loading gear...</div>
      <div v-else-if="error" class="state error">{{ error }}</div>
      <div v-else class="product-grid">
        <ShopProductCard
          v-for="product in featured"
          :key="product.id"
          :product="product"
        />
      </div>
    </section>

    <section class="story">
      <div class="story-copy">
        <p class="eyebrow">Why ZH Sports</p>
        <h2>Built around the game — not the hype.</h2>
        <p>
          From willow selection to protective kit, we stock what club players and serious amateurs
          actually use. Clear sizing, honest pricing, and delivery that gets you match-ready.
        </p>
        <ul>
          <li>Curated cricket-only catalog</li>
          <li>COD &amp; secure online checkout</li>
          <li>Fast nationwide shipping</li>
        </ul>
      </div>
      <div class="story-visual">
        <img
          src="https://images.unsplash.com/photo-1540747913346-19e32dc3e20e?auto=format&fit=crop&w=1400&q=80"
          alt="Cricket stadium lights"
          loading="lazy"
        />
      </div>
    </section>

    <section class="cta-band">
      <div class="cta-inner">
        <h2>Ready for the next innings?</h2>
        <p>Browse bats, pads, gloves, and apparel — all in one place.</p>
        <BaseButton size="lg" classes="cta-btn" @click="navigateTo('/shop')">
          Enter the shop
        </BaseButton>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { shopService } from "~/services/shop.service";

definePageMeta({ layout: "default" });

useSeoMeta({
  title: "ZH Sports — Cricket Store",
  description:
    "Premium cricket bats, gear, and apparel from ZH Sports. Shop the crease-ready range.",
});

const featured = ref<Record<string, any>[]>([]);
const loading = ref(true);
const error = ref("");

const trust = [
  { title: "Match-ready kit", text: "Bats, pads, gloves & more" },
  { title: "Fast delivery", text: "Nationwide across Pakistan" },
  { title: "Secure checkout", text: "COD & digital payments" },
  { title: "Player support", text: "Help when you need it" },
];

const categories = [
  {
    title: "Bats",
    image:
      "https://images.unsplash.com/photo-1531415079811-2ac2dfc3a4d6?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Protective Gear",
    image:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e20e?auto=format&fit=crop&w=900&q=80&sat=-20",
  },
  {
    title: "Apparel",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba6851?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Accessories",
    image:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80",
  },
];

function scrollToFeatured() {
  document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" });
}

onMounted(async () => {
  try {
    const response = await shopService.listProducts({ per_page: 8 });
    featured.value = (response.data || []).slice(0, 8);
  } catch (err: any) {
    error.value = err?.response?.data?.message || "Could not load products.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped lang="scss">
.landing {
  overflow-x: clip;
}

.hero {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  align-items: center;
  color: #fff;
  isolation: isolate;
}

.hero-media {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 35%;
  transform: scale(1.12);
  animation: heroZoom 22s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  filter: saturate(1.05) contrast(1.05);
}

.hero-shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      105deg,
      rgba(7, 26, 20, 0.92) 0%,
      rgba(7, 26, 20, 0.72) 38%,
      rgba(7, 26, 20, 0.35) 68%,
      rgba(7, 26, 20, 0.55) 100%
    ),
    linear-gradient(180deg, rgba(7, 26, 20, 0.45) 0%, transparent 28%, rgba(7, 26, 20, 0.88) 100%);
}

.hero-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 70% 40%, rgba(198, 232, 74, 0.12), transparent 42%);
  pointer-events: none;
  animation: vignettePulse 8s ease-in-out infinite alternate;
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: var(--zh-max);
  width: 100%;
  margin: 0 auto;
  padding: 7.5rem 1.5rem 5.5rem;
}

.hero-brand {
  margin: 0 0 1.1rem;
  display: grid;
  gap: 0.35rem;
  animation: riseIn 0.8s ease both;
}

.hero-brand-main {
  font-family: var(--zh-font-display);
  font-size: clamp(3.4rem, 11vw, 7.2rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--zh-lime);
  line-height: 0.88;
  text-shadow: 0 10px 40px rgba(7, 26, 20, 0.35);
}

.hero-brand-line {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
}

.hero-content h1 {
  margin: 0;
  max-width: 11ch;
  font-family: var(--zh-font-display);
  font-size: clamp(1.85rem, 4.6vw, 3.15rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.02;
  text-transform: uppercase;
  color: #fff;
  animation: riseIn 0.85s ease 0.12s both;
}

.hero-lead {
  margin: 1rem 0 1.85rem;
  max-width: 34ch;
  font-size: clamp(1rem, 1.5vw, 1.12rem);
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.84);
  animation: riseIn 0.85s ease 0.22s both;
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  animation: riseIn 0.85s ease 0.32s both;
}

:deep(.hero-primary) {
  background: var(--zh-lime) !important;
  border-color: var(--zh-lime) !important;
  color: var(--zh-ink) !important;
  font-weight: 800 !important;
  min-width: 10.5rem;
}

:deep(.hero-primary:hover:not(:disabled)) {
  filter: brightness(1.05);
}

:deep(.hero-ghost) {
  background: transparent !important;
  border: 1.5px solid rgba(255, 255, 255, 0.5) !important;
  color: #fff !important;
  min-width: 10.5rem;
}

:deep(.hero-ghost:hover) {
  background: rgba(255, 255, 255, 0.1) !important;
  border-color: #fff !important;
}

.hero-scroll {
  position: absolute;
  left: 50%;
  bottom: 1.4rem;
  z-index: 2;
  transform: translateX(-50%);
  display: grid;
  justify-items: center;
  gap: 0.55rem;
  border: none;
  background: none;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  padding: 0.5rem;
  animation: riseIn 1s ease 0.55s both;
}

.hero-scroll:hover {
  color: var(--zh-lime);
}

.hero-scroll-line {
  width: 1px;
  height: 2.4rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.75), transparent);
  animation: scrollPulse 1.8s ease-in-out infinite;
}

.strip {
  background: var(--zh-pitch);
  color: #fff;
}

.strip-inner {
  max-width: var(--zh-max);
  margin: 0 auto;
  padding: 1.35rem 1.5rem;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.strip-item {
  display: grid;
  gap: 0.2rem;
}

.strip-item strong {
  font-family: var(--zh-font-display);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 1.05rem;
}

.strip-item span {
  font-size: 0.85rem;
  opacity: 0.75;
}

.categories,
.featured,
.story {
  max-width: var(--zh-max);
  margin: 0 auto;
  padding: 4rem 1.5rem 1rem;
}

.section-head {
  margin-bottom: 1.75rem;
}

.section-head.row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: end;
  flex-wrap: wrap;
}

.section-head h2,
.story-copy h2,
.cta-inner h2 {
  margin: 0;
  font-family: var(--zh-font-display);
  font-size: clamp(1.9rem, 4vw, 2.8rem);
  letter-spacing: 0.03em;
  text-transform: uppercase;
  line-height: 1;
  color: var(--zh-ink);
}

.section-head p,
.story-copy > p {
  margin: 0.45rem 0 0;
  color: var(--zh-muted);
  max-width: 48ch;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.cat-tile {
  position: relative;
  display: block;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: 4px;
  text-decoration: none;
  animation: riseIn 0.7s ease both;
  animation-delay: var(--delay);
}

.cat-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.cat-tile::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 40%, rgba(7, 26, 20, 0.88) 100%);
}

.cat-tile:hover img {
  transform: scale(1.06);
}

.cat-copy {
  position: absolute;
  left: 1rem;
  right: 1rem;
  bottom: 1rem;
  z-index: 1;
  color: #fff;
}

.cat-copy h3 {
  margin: 0;
  font-family: var(--zh-font-display);
  font-size: 1.55rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.cat-copy span {
  font-size: 0.85rem;
  color: var(--zh-lime);
  font-weight: 600;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.1rem;
}

.story {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 2.5rem;
  align-items: center;
  padding-bottom: 3rem;
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: var(--zh-leaf);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-size: 0.75rem;
}

.story-copy ul {
  margin: 1.25rem 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 0.55rem;
}

.story-copy li {
  position: relative;
  padding-left: 1.2rem;
  font-weight: 600;
}

.story-copy li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.55rem;
  width: 0.55rem;
  height: 0.55rem;
  background: var(--zh-lime);
  border-radius: 1px;
}

.story-visual {
  overflow: hidden;
  border-radius: 4px;
  min-height: 360px;
  animation: riseIn 1s ease both;
}

.story-visual img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  min-height: 360px;
}

.cta-band {
  margin: 1rem 0 0;
  background:
    linear-gradient(120deg, rgba(15, 61, 46, 0.94), rgba(7, 26, 20, 0.9)),
    url("https://images.unsplash.com/photo-1531415079811-2ac2dfc3a4d6?auto=format&fit=crop&w=1600&q=60")
      center / cover;
  color: #fff;
}

.cta-inner {
  max-width: var(--zh-max);
  margin: 0 auto;
  padding: 4rem 1.5rem;
  text-align: center;
}

.cta-inner h2 {
  color: #fff;
}

.cta-inner p {
  margin: 0.75rem auto 1.5rem;
  max-width: 40ch;
  color: rgba(255, 255, 255, 0.8);
}

:deep(.cta-btn) {
  background: var(--zh-lime) !important;
  border-color: var(--zh-lime) !important;
  color: var(--zh-ink) !important;
}

.state {
  padding: 2rem;
  text-align: center;
  color: var(--zh-muted);
}

.state.error {
  color: #b91c1c;
}

@keyframes heroZoom {
  from {
    transform: scale(1.12);
  }
  to {
    transform: scale(1);
  }
}

@keyframes riseIn {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes vignettePulse {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 1;
  }
}

@keyframes scrollPulse {
  0%,
  100% {
    transform: scaleY(1);
    opacity: 0.85;
  }
  50% {
    transform: scaleY(0.7);
    opacity: 0.4;
  }
}

@media (max-width: 1000px) {
  .strip-inner,
  .cat-grid,
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .story {
    grid-template-columns: 1fr;
  }

  .hero-shade {
    background:
      linear-gradient(
        180deg,
        rgba(7, 26, 20, 0.55) 0%,
        rgba(7, 26, 20, 0.72) 40%,
        rgba(7, 26, 20, 0.94) 100%
      );
  }
}

@media (max-width: 640px) {
  .strip-inner,
  .cat-grid,
  .product-grid {
    grid-template-columns: 1fr;
  }

  .hero-content {
    padding: 6.5rem 1.25rem 5rem;
    align-self: end;
  }

  .hero {
    align-items: end;
  }
}
</style>
