import { defineStore } from 'pinia'
import { computed } from 'vue'
import { useUserStore } from './user'
import type { MenuItem, UserRole } from '@/types'

const menuConfig: MenuItem[] = [
  {
    path: '/pc/dashboard',
    name: 'Dashboard',
    icon: 'Monitor',
    title: '仪表盘',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/stores',
    name: 'Stores',
    icon: 'Shop',
    title: '门店管理',
    roles: ['super_admin'],
  },
  {
    path: '/pc/users',
    name: 'Users',
    icon: 'User',
    title: '用户管理',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/categories',
    name: 'Categories',
    icon: 'Menu',
    title: '分类管理',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/dishes',
    name: 'Dishes',
    icon: 'Food',
    title: '菜品管理',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/tables',
    name: 'Tables',
    icon: 'Grid',
    title: '桌台管理',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/orders',
    name: 'Orders',
    icon: 'Document',
    title: '订单管理',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/logs',
    name: 'Logs',
    icon: 'Notebook',
    title: '操作日志',
    roles: ['super_admin', 'store_manager'],
  },
  {
    path: '/pc/settings',
    name: 'Settings',
    icon: 'Setting',
    title: '系统设置',
    roles: ['super_admin', 'store_manager'],
  },
]

export const usePermissionStore = defineStore('permission', () => {
  const userStore = useUserStore()

  const menus = computed(() => {
    const userRole = userStore.role
    if (!userRole) return []
    return filterMenus(menuConfig, userRole)
  })

  const accessibleRoutes = computed(() => {
    return menus.value.map((menu) => menu.path)
  })

  function filterMenus(menus: MenuItem[], role: UserRole): MenuItem[] {
    return menus
      .filter((menu) => menu.roles.includes(role))
      .map((menu) => ({
        ...menu,
        children: menu.children
          ? filterMenus(menu.children, role)
          : undefined,
      }))
  }

  function hasPermission(routePath: string): boolean {
    return accessibleRoutes.value.includes(routePath)
  }

  return {
    menus,
    accessibleRoutes,
    hasPermission,
  }
})
