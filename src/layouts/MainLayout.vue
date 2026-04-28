<template>
  <div class="main-layout">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="aside">
      <div class="logo">
        <h2 v-if="!isCollapse">扫码点餐</h2>
        <h2 v-else>点餐</h2>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        background-color="#001529"
        text-color="#ffffff"
        active-text-color="#409eff"
        :router="true"
      >
        <el-menu-item
          v-for="menu in menus"
          :key="menu.path"
          :index="menu.path"
        >
          <el-icon><component :is="menu.icon" /></el-icon>
          <template #title>{{ menu.title }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-select
            v-if="isSuperAdmin"
            v-model="currentStoreId"
            placeholder="切换门店"
            class="store-selector"
            @change="handleStoreChange"
          >
            <el-option label="全部门店" :value="0" />
            <el-option v-for="store in storeList" :key="store.id" :label="store.name" :value="store.id" />
          </el-select>
        </div>
        <div class="header-right">
          <el-badge :value="newOrderCount" :hidden="newOrderCount === 0" class="order-badge">
            <el-icon class="order-icon" @click="goToOrders"><Bell /></el-icon>
          </el-badge>
          <el-dropdown>
            <span class="user-info">
              <el-icon><User /></el-icon>
              {{ userInfo?.realName || userInfo?.username }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'
import { ElMessage } from 'element-plus'
import { useWebSocket } from '@/composables/useWebSocket'
import { getStoresApi } from '@/api/store'
import type { Store } from '@/types'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()

const isCollapse = ref(false)
const menus = computed(() => permissionStore.menus)
const activeMenu = computed(() => route.path)
const userInfo = computed(() => userStore.userInfo)
const isSuperAdmin = computed(() => userStore.isSuperAdmin)
const currentStoreId = computed({
  get: () => userStore.currentStoreId || 0,
  set: (val: number) => userStore.setStoreId(val),
})

const storeList = ref<Store[]>([])

async function fetchStores() {
  try {
    const data = await getStoresApi({ page: 1, pageSize: 100 })
    storeList.value = data.list
  } catch (error) {
    console.error(error)
  }
}

const { newOrderCount, connect, disconnect, resetCount } = useWebSocket()

function goToOrders() {
  resetCount()
  router.push('/pc/orders')
}

function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}

function handleStoreChange(val: number) {
  userStore.setStoreId(val)
}

function handleLogout() {
  userStore.logout()
  disconnect()
  ElMessage.success('已退出登录')
  router.push('/pc/login')
}

onMounted(() => {
  connect()
  fetchStores()
})

onUnmounted(() => {
  disconnect()
})
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  width: 100%;
}

.aside {
  background-color: #001529;
  transition: width 0.3s;
  overflow: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 18px;
  border-bottom: 1px solid #002140;
}

.logo h2 {
  color: #ffffff;
  margin: 0;
}

.el-menu {
  border-right: none;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
}

.store-selector {
  width: 150px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.order-badge {
  cursor: pointer;
}

.order-icon {
  font-size: 20px;
  color: #409eff;
}

.order-icon:hover {
  color: #66b1ff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #333;
}

.main-content {
  background-color: #f0f2f5;
  padding: 20px;
}
</style>
