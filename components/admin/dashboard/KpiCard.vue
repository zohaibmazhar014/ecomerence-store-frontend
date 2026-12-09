<template>
  <div class="kpi-card">
    <div class="kpi-icon" :class="tone">
      <component :is="icon" :size="18" />
    </div>
    <div class="kpi-body">
      <p class="kpi-title">{{ title }}</p>
      <h3 class="kpi-value">{{ displayValue }}</h3>
      <p class="kpi-trend" :class="trendClass">
        <TrendingUp v-if="trend === 'up'" :size="14" />
        <TrendingDown v-else-if="trend === 'down'" :size="14" />
        <Minus v-else :size="14" />
        <span>{{ trendLabel }}</span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import { Minus, TrendingDown, TrendingUp } from "lucide-vue-next";

const props = defineProps<{
  title: string;
  value: number | string;
  changePercent?: number;
  trend?: "up" | "down" | "flat";
  icon: Component;
  tone?: "blue" | "green" | "amber" | "rose" | "slate";
  money?: boolean;
}>();

const displayValue = computed(() => {
  if (props.money) {
    return `Rs. ${Number(props.value || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
  }
  return Number(props.value || 0).toLocaleString("en-PK");
});

const trend = computed(() => props.trend || "flat");
const trendClass = computed(() => trend.value);
const trendLabel = computed(() => {
  const pct = Number(props.changePercent || 0);
  const abs = Math.abs(pct).toFixed(1);
  if (trend.value === "flat") return "No change";
  return `${pct > 0 ? "+" : "-"}${abs}% vs prev`;
});
</script>

<style scoped>
.kpi-card {
  background: #fff;
  border: 1px solid #e8edf5;
  border-radius: 14px;
  padding: 1rem;
  display: flex;
  gap: 0.85rem;
  align-items: flex-start;
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.kpi-icon.blue { background: #eff6ff; color: #2563eb; }
.kpi-icon.green { background: #ecfdf5; color: #059669; }
.kpi-icon.amber { background: #fffbeb; color: #d97706; }
.kpi-icon.rose { background: #fff1f2; color: #e11d48; }
.kpi-icon.slate { background: #f8fafc; color: #475569; }

.kpi-title {
  margin: 0;
  color: #64748b;
  font-size: 0.8rem;
}

.kpi-value {
  margin: 0.2rem 0;
  font-size: 1.25rem;
  color: #0f172a;
}

.kpi-trend {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #64748b;
}

.kpi-trend.up { color: #059669; }
.kpi-trend.down { color: #e11d48; }
</style>
