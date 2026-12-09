<template>
  <div class="dashboard">
    <div class="page-header">
      <div>
        <h1>Dashboard</h1>
        <p>Store performance overview and actionable insights.</p>
      </div>
      <div class="filters">
        <div class="preset-group">
          <button
            v-for="preset in presets"
            :key="preset.value"
            type="button"
            class="preset-btn"
            :class="{ active: filters.preset === preset.value }"
            @click="setPreset(preset.value)"
          >
            {{ preset.label }}
          </button>
        </div>
        <div v-if="filters.preset === 'custom'" class="custom-range">
          <BaseInput v-model="filters.date_from" type="date" label="From" />
          <BaseInput v-model="filters.date_to" type="date" label="To" />
          <BaseButton size="sm" @click="load">Apply</BaseButton>
        </div>
      </div>
    </div>

    <div v-if="loading" class="muted state">Loading dashboard...</div>
    <div v-else-if="error" class="error state">{{ error }}</div>

    <template v-else-if="data">
      <div class="kpi-grid">
        <AdminDashboardKpiCard
          title="Today's Revenue"
          :value="data.kpis.revenue.today.value"
          :change-percent="data.kpis.revenue.today.change_percent"
          :trend="data.kpis.revenue.today.trend"
          :icon="Banknote"
          tone="green"
          money
        />
        <AdminDashboardKpiCard
          title="Monthly Revenue"
          :value="data.kpis.revenue.monthly.value"
          :change-percent="data.kpis.revenue.monthly.change_percent"
          :trend="data.kpis.revenue.monthly.trend"
          :icon="Wallet"
          tone="blue"
          money
        />
        <AdminDashboardKpiCard
          title="Total Revenue"
          :value="data.kpis.revenue.total.value"
          :change-percent="data.kpis.revenue.total.change_percent"
          :trend="data.kpis.revenue.total.trend"
          :icon="CircleDollarSign"
          tone="slate"
          money
        />
        <AdminDashboardKpiCard
          title="Today's Orders"
          :value="data.kpis.orders.today.value"
          :change-percent="data.kpis.orders.today.change_percent"
          :trend="data.kpis.orders.today.trend"
          :icon="ShoppingBag"
          tone="blue"
        />
        <AdminDashboardKpiCard
          title="Pending Orders"
          :value="data.kpis.orders.pending.value"
          :change-percent="data.kpis.orders.pending.change_percent"
          :trend="data.kpis.orders.pending.trend"
          :icon="Clock3"
          tone="amber"
        />
        <AdminDashboardKpiCard
          title="Processing Orders"
          :value="data.kpis.orders.processing.value"
          :change-percent="data.kpis.orders.processing.change_percent"
          :trend="data.kpis.orders.processing.trend"
          :icon="Loader"
          tone="blue"
        />
        <AdminDashboardKpiCard
          title="Delivered Orders"
          :value="data.kpis.orders.delivered.value"
          :change-percent="data.kpis.orders.delivered.change_percent"
          :trend="data.kpis.orders.delivered.trend"
          :icon="PackageCheck"
          tone="green"
        />
        <AdminDashboardKpiCard
          title="Total Customers"
          :value="data.kpis.customers.total.value"
          :change-percent="data.kpis.customers.total.change_percent"
          :trend="data.kpis.customers.total.trend"
          :icon="Users"
          tone="slate"
        />
        <AdminDashboardKpiCard
          title="New Customers Today"
          :value="data.kpis.customers.new_today.value"
          :change-percent="data.kpis.customers.new_today.change_percent"
          :trend="data.kpis.customers.new_today.trend"
          :icon="UserPlus"
          tone="green"
        />
        <AdminDashboardKpiCard
          title="Total Products"
          :value="data.kpis.products.total.value"
          :change-percent="data.kpis.products.total.change_percent"
          :trend="data.kpis.products.total.trend"
          :icon="Package"
          tone="blue"
        />
        <AdminDashboardKpiCard
          title="Low Stock Products"
          :value="data.kpis.products.low_stock.value"
          :change-percent="data.kpis.products.low_stock.change_percent"
          :trend="data.kpis.products.low_stock.trend"
          :icon="TriangleAlert"
          tone="amber"
        />
        <AdminDashboardKpiCard
          title="Out of Stock"
          :value="data.kpis.products.out_of_stock.value"
          :change-percent="data.kpis.products.out_of_stock.change_percent"
          :trend="data.kpis.products.out_of_stock.trend"
          :icon="PackageX"
          tone="rose"
        />
      </div>

      <div class="charts-grid">
        <AdminDashboardPanel title="Sales Analytics">
          <div class="chart-filters">
            <button
              v-for="preset in chartPresets"
              :key="preset.value"
              type="button"
              class="preset-btn"
              :class="{ active: chartPreset === preset.value }"
              @click="setChartPreset(preset.value)"
            >
              {{ preset.label }}
            </button>
          </div>
          <div class="chart-box">
            <AdminDashboardSalesChart
              :labels="data.sales_chart.labels"
              :revenue="salesRevenue"
              :orders="salesOrders"
            />
          </div>
        </AdminDashboardPanel>

        <AdminDashboardPanel title="Order Status Overview">
          <div class="chart-box doughnut">
            <AdminDashboardOrderStatusChart :items="data.order_status.items" />
          </div>
          <div class="status-legend">
            <div v-for="item in data.order_status.items" :key="item.status" class="legend-row">
              <span>{{ item.label }}</span>
              <strong>{{ item.count }} ({{ item.percent }}%)</strong>
            </div>
          </div>
        </AdminDashboardPanel>
      </div>

      <div class="two-col">
        <AdminDashboardPanel title="Latest Orders" footer-link="/admin/orders" footer-label="View All Orders">
          <div class="table-wrap">
            <table class="wizard-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in data.latest_orders" :key="order.id">
                  <td>{{ order.order_number }}</td>
                  <td>{{ order.customer }}</td>
                  <td>{{ order.total_items }}</td>
                  <td>{{ money(order.grand_total) }}</td>
                  <td class="capitalize">{{ labelize(order.payment_status) }}</td>
                  <td class="capitalize">{{ labelize(order.status) }}</td>
                  <td>{{ formatDate(order.placed_at) }}</td>
                  <td>
                    <BaseButton size="sm" variant="secondary" @click="navigateTo(`/admin/orders/${order.id}`)">
                      View
                    </BaseButton>
                  </td>
                </tr>
                <tr v-if="!data.latest_orders.length">
                  <td colspan="8" class="muted">No orders yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminDashboardPanel>

        <AdminDashboardPanel title="Low Stock Products" footer-link="/admin/product" footer-label="Manage Inventory">
          <div class="table-wrap">
            <table class="wizard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Stock</th>
                  <th>Alert</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in data.low_stock_products" :key="product.id">
                  <td>
                    <div class="product-cell">
                      <img v-if="product.image" :src="product.image" alt="" />
                      <span>{{ product.name }}</span>
                    </div>
                  </td>
                  <td>{{ product.sku || "—" }}</td>
                  <td>{{ product.quantity }}</td>
                  <td>{{ product.low_stock_alert }}</td>
                  <td>
                    <BaseButton size="sm" variant="secondary" @click="navigateTo(`/admin/product/${product.id}/edit`)">
                      Edit
                    </BaseButton>
                  </td>
                </tr>
                <tr v-if="!data.low_stock_products.length">
                  <td colspan="5" class="muted">No low stock products.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminDashboardPanel>
      </div>

      <div class="two-col">
        <AdminDashboardPanel title="Top Selling Products" footer-link="/admin/product" footer-label="View Products">
          <div class="table-wrap">
            <table class="wizard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in data.top_selling_products" :key="product.id">
                  <td>
                    <div class="product-cell">
                      <img v-if="product.image" :src="product.image" alt="" />
                      <span>{{ product.name }}</span>
                    </div>
                  </td>
                  <td>{{ product.units_sold }}</td>
                  <td>{{ money(product.revenue) }}</td>
                </tr>
                <tr v-if="!data.top_selling_products.length">
                  <td colspan="3" class="muted">No sales in this period.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminDashboardPanel>

        <AdminDashboardPanel title="Recent Customers" footer-link="/admin/dashboard" footer-label="View Customers">
          <div class="table-wrap">
            <table class="wizard-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="customer in data.recent_customers" :key="customer.id">
                  <td>{{ customer.name }}</td>
                  <td>{{ customer.email }}</td>
                  <td>{{ customer.total_orders }}</td>
                  <td>{{ formatDate(customer.created_at) }}</td>
                </tr>
                <tr v-if="!data.recent_customers.length">
                  <td colspan="4" class="muted">No customers yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminDashboardPanel>
      </div>

      <div class="two-col">
        <AdminDashboardPanel title="Latest Reviews" footer-link="/admin/reviews" footer-label="View Reviews">
          <div class="table-wrap">
            <table class="wizard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="review in data.latest_reviews" :key="review.id">
                  <td>{{ review.product }}</td>
                  <td>{{ review.customer }}</td>
                  <td>{{ review.rating }}/5</td>
                  <td class="review-text">{{ review.review }}</td>
                  <td class="capitalize">{{ review.status }}</td>
                  <td>
                    <BaseButton
                      v-if="review.status === 'pending'"
                      size="sm"
                      @click="approveReview(review.id)"
                    >
                      Approve
                    </BaseButton>
                  </td>
                </tr>
                <tr v-if="!data.latest_reviews.length">
                  <td colspan="6" class="muted">No reviews yet.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </AdminDashboardPanel>

        <AdminDashboardPanel title="Notifications & Alerts">
          <div class="notify-list">
            <NuxtLink
              v-for="(item, index) in data.notifications"
              :key="index"
              :to="item.link"
              class="notify-item"
              :class="item.severity"
            >
              <strong>{{ item.title }}</strong>
              <p>{{ item.message }}</p>
            </NuxtLink>
          </div>
        </AdminDashboardPanel>
      </div>

      <div class="two-col">
        <AdminDashboardPanel title="Quick Actions">
          <div class="quick-actions">
            <NuxtLink
              v-for="action in data.quick_actions"
              :key="action.label"
              :to="action.link"
              class="quick-btn"
            >
              {{ action.label }}
            </NuxtLink>
          </div>
        </AdminDashboardPanel>

        <AdminDashboardPanel title="Recent Activities">
          <ul class="activity-list">
            <li v-for="(activity, index) in data.recent_activities" :key="index">
              <div>
                <strong>{{ activity.activity }}</strong>
                <p class="muted">{{ activity.user }}</p>
              </div>
              <small class="muted">{{ formatDate(activity.created_at) }}</small>
            </li>
            <li v-if="!data.recent_activities.length" class="muted">No recent activity.</li>
          </ul>
        </AdminDashboardPanel>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  Banknote,
  CircleDollarSign,
  Clock3,
  Loader,
  Package,
  PackageCheck,
  PackageX,
  ShoppingBag,
  TriangleAlert,
  UserPlus,
  Users,
  Wallet,
} from "lucide-vue-next";
import Swal from "sweetalert2";
import { adminDashboardService } from "~/services/admin-dashboard.service";

definePageMeta({
  layout: "admin",
  middleware: "admin",
});

const presets = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "last_7_days" },
  { label: "30 Days", value: "last_30_days" },
  { label: "90 Days", value: "last_90_days" },
  { label: "This Year", value: "this_year" },
  { label: "Custom", value: "custom" },
];

const chartPresets = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "last_7_days" },
  { label: "30 Days", value: "last_30_days" },
  { label: "12 Months", value: "last_12_months" },
];

const filters = reactive({
  preset: "last_30_days",
  date_from: "",
  date_to: "",
});

const chartPreset = ref("last_30_days");
const data = ref<any>(null);
const loading = ref(true);
const error = ref("");

const salesRevenue = computed(
  () => data.value?.sales_chart?.datasets?.find((d: any) => d.key === "revenue")?.data || [],
);
const salesOrders = computed(
  () => data.value?.sales_chart?.datasets?.find((d: any) => d.key === "orders")?.data || [],
);

function money(value: number) {
  return `Rs. ${Number(value || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;
}
function labelize(value?: string) {
  return String(value || "—").replaceAll("_", " ");
}
function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const response = await adminDashboardService.overview({
      preset: filters.preset,
      chart_preset: chartPreset.value,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
    });
    data.value = response.data;
  } catch (err: any) {
    error.value = err?.response?.data?.message || "Failed to load dashboard.";
  } finally {
    loading.value = false;
  }
}

async function setPreset(value: string) {
  filters.preset = value;
  if (value !== "custom") await load();
}

async function setChartPreset(value: string) {
  chartPreset.value = value;
  await load();
}

async function approveReview(id: number) {
  await adminDashboardService.updateReviewStatus(id, "approved");
  await load();
  Swal.fire({
    toast: true,
    icon: "success",
    title: "Review approved",
    timer: 1500,
    showConfirmButton: false,
    position: "top-end",
  });
}

onMounted(load);
</script>

<style scoped>
.dashboard {
  display: grid;
  gap: 1rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: start;
}

.page-header h1 {
  margin: 0;
}

.page-header p,
.muted {
  color: #64748b;
  margin: 0.3rem 0 0;
}

.filters,
.custom-range,
.chart-filters,
.preset-group {
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
  align-items: end;
}

.preset-btn {
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  font-size: 0.8rem;
  cursor: pointer;
  color: #475569;
}

.preset-btn.active {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 0.85rem;
}

.charts-grid,
.two-col {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 1rem;
}

.chart-box {
  height: 280px;
}

.chart-box.doughnut {
  height: 220px;
}

.status-legend {
  display: grid;
  gap: 0.35rem;
  margin-top: 0.75rem;
}

.legend-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: #475569;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.product-cell img {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  object-fit: cover;
  background: #f8fafc;
}

.review-text {
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.notify-list,
.activity-list,
.quick-actions {
  display: grid;
  gap: 0.65rem;
}

.notify-item {
  display: block;
  text-decoration: none;
  border-radius: 10px;
  padding: 0.75rem 0.85rem;
  border: 1px solid #e8edf5;
  color: inherit;
}

.notify-item p {
  margin: 0.2rem 0 0;
  color: #64748b;
  font-size: 0.85rem;
}

.notify-item.warning { background: #fffbeb; border-color: #fde68a; }
.notify-item.danger { background: #fff1f2; border-color: #fecdd3; }
.notify-item.info { background: #eff6ff; border-color: #bfdbfe; }
.notify-item.success { background: #ecfdf5; border-color: #a7f3d0; }

.quick-btn {
  display: block;
  text-align: center;
  text-decoration: none;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.75rem;
  color: #0f172a;
  font-weight: 600;
  background: #f8fafc;
}

.quick-btn:hover {
  border-color: #2563eb;
  color: #2563eb;
}

.activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.activity-list li {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.activity-list p {
  margin: 0.15rem 0 0;
}

.capitalize {
  text-transform: capitalize;
}

.state {
  padding: 2rem;
  text-align: center;
}

.error {
  color: #dc2626;
}

@media (max-width: 1100px) {
  .charts-grid,
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>
