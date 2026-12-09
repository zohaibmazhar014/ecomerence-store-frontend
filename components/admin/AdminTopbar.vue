<script setup lang="ts">
import { BellIcon, MenuIcon, ChevronDown, MoonIcon, SunIcon, Search } from 'lucide-vue-next'
import BaseDropdown from '@/components/base/BaseDropdown.vue'
import { useDark, useToggle } from '@vueuse/core'
import { adminDashboardService } from '~/services/admin-dashboard.service'

const auth = useAuthStore()
const isDark = useDark()
const toggleDark = useToggle(isDark)

const notificationsOpen = ref(false)
const notifications = ref<Array<{
    type: string
    title: string
    message: string
    link: string
    severity: string
}>>([])
const loadingNotifications = ref(false)
const alertCount = ref(0)

const goProfile = async () => {
    await navigateTo('/admin/profile')
}

const logout = async () => {
    await auth.logoutRemote()
    await navigateTo('/auth/login')
}

async function loadNotifications() {
    if (!auth.isAuthenticated) return
    loadingNotifications.value = true
    try {
        const response = await adminDashboardService.notifications()
        notifications.value = response.data || []
        alertCount.value = response.meta?.count ?? notifications.value.filter((n) => n.type !== 'ok').length
    } catch {
        notifications.value = []
        alertCount.value = 0
    } finally {
        loadingNotifications.value = false
    }
}

async function openNotification(link: string) {
    notificationsOpen.value = false
    await navigateTo(link)
}

onMounted(loadNotifications)

// Refresh when opening the dropdown
watch(notificationsOpen, (open) => {
    if (open) loadNotifications()
})
</script>

<template>
    <div class="topbar-container">
        <div class="topbar">
            <div class="topbar-left">
                <div class="toggle-sidebar-btn">
                    <MenuIcon />
                </div>
                <div class="search-bar">
                    <div class="search-icon">
                        <Search class="" aria-hidden="true" />
                    </div>
                    <input type="text" placeholder="Search" class="search-bar-input" />
                </div>
            </div>
            <div class="topbar-right">
                <ul class="topbar-menu">
                    <li class="topbar-menu-item">
                        <div class="topbar-menu-button" @click="toggleDark()">
                            <MoonIcon v-if="isDark" />
                            <SunIcon v-else />
                        </div>
                    </li>
                    <li class="topbar-menu-item notification-dropdown">
                        <BaseDropdown v-model="notificationsOpen" placement="bottom-end">
                            <template #trigger>
                                <div class="topbar-menu-button notification-trigger" aria-label="Notifications">
                                    <BellIcon />
                                    <span v-if="alertCount > 0" class="notification-badge">
                                        {{ alertCount > 9 ? '9+' : alertCount }}
                                    </span>
                                </div>
                            </template>

                            <div class="notification-panel">
                                <div class="notification-panel-header">
                                    <strong>Notifications</strong>
                                    <span class="muted">{{ alertCount }} alert{{ alertCount === 1 ? '' : 's' }}</span>
                                </div>

                                <div v-if="loadingNotifications" class="notification-empty muted">
                                    Loading...
                                </div>

                                <div v-else-if="!notifications.length" class="notification-empty muted">
                                    No notifications.
                                </div>

                                <div v-else class="notification-list">
                                    <button
                                        v-for="(item, index) in notifications"
                                        :key="`${item.type}-${index}`"
                                        type="button"
                                        class="notification-item"
                                        :class="item.severity"
                                        @click="openNotification(item.link)"
                                    >
                                        <strong>{{ item.title }}</strong>
                                        <span>{{ item.message }}</span>
                                    </button>
                                </div>

                                <div class="notification-panel-footer">
                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        @click="openNotification('/admin/dashboard')"
                                    >
                                        View dashboard
                                    </button>
                                </div>
                            </div>
                        </BaseDropdown>
                    </li>
                    <li class="topbar-menu-item profile-dropdown">
                        <BaseDropdown placement="bottom-end">
                            <template #trigger>
                                <div class="profile-dropdown-trigger">
                                    <div class="profile-dropdown-avatar">
                                        <img src="@/assets/images/profile.jpg" alt="Profile">
                                    </div>

                                    <div class="profile-dropdown-meta">
                                        <h3>{{ auth.user?.name || 'Admin' }}</h3>
                                        <p>{{ auth.user?.role || 'admin' }}</p>
                                    </div>

                                    <ChevronDown />
                                </div>
                            </template>

                            <div>
                                <button type="button" class="dropdown-item" @click="goProfile">
                                    Profile
                                </button>

                                <div class="dropdown-divider" />

                                <button type="button" class="dropdown-item" @click="logout()">
                                    Logout
                                </button>
                            </div>
                        </BaseDropdown>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<style scoped>
.notification-trigger {
    position: relative;
}

.notification-badge {
    position: absolute;
    top: -2px;
    right: -2px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: #e11d48;
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    display: inline-grid;
    place-items: center;
    line-height: 1;
}

.notification-panel {
    width: min(360px, 85vw);
}

.notification-panel-header,
.notification-panel-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding: 0.65rem 0.75rem;
}

.notification-panel-header {
    border-bottom: 1px solid #e5e7eb;
}

.notification-panel-footer {
    border-top: 1px solid #e5e7eb;
    padding: 0.35rem;
}

.muted {
    color: #64748b;
    font-size: 0.8rem;
}

.notification-empty {
    padding: 1.25rem 0.85rem;
    text-align: center;
}

.notification-list {
    max-height: 360px;
    overflow: auto;
    padding: 0.35rem;
    display: grid;
    gap: 0.35rem;
}

.notification-item {
    display: grid;
    gap: 0.2rem;
    width: 100%;
    text-align: left;
    border: 1px solid #e8edf5;
    border-radius: 10px;
    background: #fff;
    padding: 0.7rem 0.8rem;
    cursor: pointer;
}

.notification-item strong {
    font-size: 0.85rem;
    color: #0f172a;
}

.notification-item span {
    font-size: 0.8rem;
    color: #64748b;
}

.notification-item:hover {
    border-color: #cbd5e1;
}

.notification-item.warning {
    background: #fffbeb;
    border-color: #fde68a;
}

.notification-item.danger {
    background: #fff1f2;
    border-color: #fecdd3;
}

.notification-item.info {
    background: #eff6ff;
    border-color: #bfdbfe;
}

.notification-item.success {
    background: #ecfdf5;
    border-color: #a7f3d0;
}
</style>
