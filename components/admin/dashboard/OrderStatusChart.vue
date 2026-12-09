<template>
  <ClientOnly>
    <Doughnut :data="chartData" :options="options" />
  </ClientOnly>
</template>

<script setup lang="ts">
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "vue-chartjs";

ChartJS.register(ArcElement, Tooltip, Legend);

const props = defineProps<{
  items: Array<{ label: string; count: number }>;
}>();

const colors = [
  "#94a3b8",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#0ea5e9",
  "#10b981",
  "#f43f5e",
  "#f59e0b",
  "#64748b",
];

const chartData = computed(() => ({
  labels: props.items.map((item) => item.label),
  datasets: [
    {
      data: props.items.map((item) => item.count),
      backgroundColor: colors,
      borderWidth: 0,
    },
  ],
}));

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: "bottom" as const },
  },
};
</script>
