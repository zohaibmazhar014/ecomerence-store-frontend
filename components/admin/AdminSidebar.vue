<template>
  <div class="sidebar-container">
    <aside class="sidebar">
      <div class="sidebar-header">
        <NuxtLink to="/admin/dashboard" class="sidebar-header-link">
          <span class="sidebar-header-title">Admin</span>
        </NuxtLink>
      </div>

      <nav class="sidebar-menu">
        <ul class="sidebar-menu-list">
          <li v-for="menu in menus" :key="menu.id">
            <NuxtLink
              v-if="!menu.submenus.length"
              :to="menu.path"
              class="sidebar-menu-item"
            >
              <span class="sidebar-menu-item-icon">
                <component :is="menu.icon" :size="18" />
              </span>
              <span class="sidebar-menu-item-text">{{ menu.name }}</span>
            </NuxtLink>

            <template v-else>
              <button
                type="button"
                class="sidebar-menu-item"
                :class="{ open: isOpen(menu.id) }"
                @click="toggle(menu.id)"
              >
                <span class="sidebar-menu-item-icon">
                  <component :is="menu.icon" :size="18" />
                </span>
                <span class="sidebar-menu-item-text">{{ menu.name }}</span>
                <ChevronDown
                  class="sidebar-menu-chevron"
                  :class="{ rotated: isOpen(menu.id) }"
                  :size="14"
                />
              </button>

              <ul v-show="isOpen(menu.id)" class="sidebar-menu-sublist">
                <li v-for="submenu in menu.submenus" :key="submenu.id">
                  <NuxtLink :to="submenu.path" class="sidebar-menu-item submenu">
                    <span class="sidebar-menu-item-icon">
                      <component :is="submenu.icon" :size="16" />
                    </span>
                    <span class="sidebar-menu-item-text">{{ submenu.name }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </template>
          </li>
        </ul>
      </nav>
    </aside>
  </div>
</template>

<script setup lang="ts">
import type { Component } from "vue";
import {
  BadgePercent,
  Bell,
  Boxes,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  List,
  Mail,
  Package,
  Percent,
  Receipt,
  Ruler,
  Server,
  Settings,
  Shield,
  ShoppingBag,
  Star,
  Tag,
  Tags,
  Ticket,
  Truck,
  Warehouse,
} from "lucide-vue-next";

interface SubMenu {
  id: number;
  name: string;
  path: string;
  icon: Component;
}

interface Menu {
  id: number;
  name: string;
  path: string;
  icon: Component;
  submenus: SubMenu[];
}

const menus: Menu[] = [
  {
    id: 1,
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    submenus: [],
  },
  {
    id: 8,
    name: "Orders",
    path: "",
    icon: Package,
    submenus: [
      { id: 1, name: "All Orders", path: "/admin/orders", icon: List },
    ],
  },
  {
    id: 2,
    name: "Catalog",
    path: "",
    icon: Package,
    submenus: [
      { id: 1, name: "Products", path: "/admin/product", icon: Package },
      { id: 2, name: "Categories", path: "/admin/categories", icon: FolderTree },
      { id: 3, name: "Brands", path: "/admin/brands", icon: Tag },
      { id: 4, name: "Attributes", path: "/admin/attributes", icon: List },
      {
        id: 5,
        name: "Attribute Values",
        path: "/admin/attribute-values",
        icon: Settings,
      },
      { id: 6, name: "Tags", path: "/admin/tags", icon: Tags },
      { id: 7, name: "Reviews", path: "/admin/reviews", icon: Star },
    ],
  },
  {
    id: 3,
    name: "Inventory",
    path: "",
    icon: Warehouse,
    submenus: [
      { id: 1, name: "Warehouses", path: "/admin/warehouses", icon: Warehouse },
    ],
  },
  {
    id: 4,
    name: "Shipping",
    path: "",
    icon: Truck,
    submenus: [
      {
        id: 1,
        name: "Shipping Classes",
        path: "/admin/shipping-classes",
        icon: Boxes,
      },
      {
        id: 2,
        name: "Shipping Zones",
        path: "/admin/shipping-zones",
        icon: Truck,
      },
      {
        id: 3,
        name: "Shipping Methods",
        path: "/admin/shipping-methods",
        icon: Package,
      },
      {
        id: 4,
        name: "Shipping Rules",
        path: "/admin/shipping-rules",
        icon: Settings,
      },
    ],
  },
  {
    id: 5,
    name: "Tax",
    path: "",
    icon: Percent,
    submenus: [
      { id: 1, name: "Tax Classes", path: "/admin/tax-classes", icon: Percent },
    ],
  },
  {
    id: 6,
    name: "Marketing",
    path: "",
    icon: Ticket,
    submenus: [
      { id: 1, name: "Coupons", path: "/admin/coupons", icon: Ticket },
      {
        id: 2,
        name: "Discount Rules",
        path: "/admin/discount-rules",
        icon: BadgePercent,
      },
    ],
  },
  {
    id: 7,
    name: "Settings",
    path: "",
    icon: Settings,
    submenus: [
      { id: 1, name: "General", path: "/admin/settings/general", icon: Settings },
      { id: 2, name: "Store", path: "/admin/settings/store", icon: ShoppingBag },
      { id: 3, name: "Tax", path: "/admin/settings/tax", icon: Receipt },
      { id: 4, name: "Email", path: "/admin/settings/email", icon: Mail },
      { id: 5, name: "Payment", path: "/admin/settings/payment", icon: CreditCard },
      { id: 6, name: "Shipping", path: "/admin/settings/shipping", icon: Truck },
      { id: 7, name: "Notifications", path: "/admin/settings/notifications", icon: Bell },
      { id: 8, name: "System", path: "/admin/settings/system", icon: Server },
      { id: 9, name: "Currencies", path: "/admin/currencies", icon: CircleDollarSign },
      { id: 10, name: "Units", path: "/admin/units", icon: Ruler },
      {
        id: 11,
        name: "Product Labels",
        path: "/admin/product-labels",
        icon: Shield,
      },
    ],
  },
];

const openMenus = ref<number[]>([2]);

const isOpen = (id: number) => openMenus.value.includes(id);

const toggle = (id: number) => {
  if (isOpen(id)) {
    openMenus.value = openMenus.value.filter((menuId) => menuId !== id);
  } else {
    openMenus.value = [...openMenus.value, id];
  }
};
</script>

<style scoped>
.sidebar-menu-item {
  width: 100%;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
  text-decoration: none;
}

.sidebar-menu-item.submenu {
  height: 36px;
  padding-left: 1.5rem;
  font-size: 13px;
}

.sidebar-menu-chevron {
  margin-left: auto;
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.sidebar-menu-chevron.rotated {
  transform: rotate(180deg);
}

.sidebar-menu-sublist {
  list-style: none;
  margin: 0;
  padding: 0.15rem 0 0.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
</style>
