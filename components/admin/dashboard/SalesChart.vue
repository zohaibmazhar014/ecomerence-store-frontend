<template>
  <ClientOnly>
    <Line :data="chartData" :options="options" />
  </ClientOnly>
</template>

<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "vue-chartjs";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

const props = defineProps<{
  labels: string[];
  revenue: number[];
  orders: number[];
}>();

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label: "Revenue",
      data: props.revenue,
      borderColor: "#2563eb",
      backgroundColor: "rgba(37, 99, 235, 0.12)",
      fill: true,
      tension: 0.35,
      yAxisID: "y",
    },
    {
      label: "Orders",
      data: props.orders,
      borderColor: "#059669",
      backgroundColor: "rgba(5, 150, 105, 0.08)",
      fill: true,
      tension: 0.35,
      yAxisID: "y1",
    },
  ],
}));

const options = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "index" as const, intersect: false },
  plugins: {
    legend: { position: "bottom" as const },
  },
  scales: {
    y: {
      type: "linear" as const,
      position: "left" as const,
      ticks: {
        callback: (value: string | number) => `Rs. ${value}`,
      },
    },
    y1: {
      type: "linear" as const,
      position: "right" as const,
      grid: { drawOnChartArea: false },
    },
  },
};
</script>
