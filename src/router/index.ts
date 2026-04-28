import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const Layout = () => import('@/layouts/MainLayout.vue')

const routes: RouteRecordRaw[] = [
  {
    path: '/pc/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false, title: '登录' },
  },
  {
    path: '/pc',
    component: Layout,
    redirect: '/pc/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '仪表盘', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'stores',
        name: 'Stores',
        component: () => import('@/views/Stores.vue'),
        meta: { title: '门店管理', roles: ['super_admin'] },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue'),
        meta: { title: '用户管理', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'categories',
        name: 'Categories',
        component: () => import('@/views/Categories.vue'),
        meta: { title: '分类管理', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'dishes',
        name: 'Dishes',
        component: () => import('@/views/Dishes.vue'),
        meta: { title: '菜品管理', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'tables',
        name: 'Tables',
        component: () => import('@/views/Tables.vue'),
        meta: { title: '桌台管理', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/Orders.vue'),
        meta: { title: '订单管理', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'logs',
        name: 'Logs',
        component: () => import('@/views/Logs.vue'),
        meta: { title: '操作日志', roles: ['super_admin', 'store_manager'] },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/Settings.vue'),
        meta: { title: '系统设置', roles: ['super_admin', 'store_manager'] },
      },
    ],
  },
  {
    path: '/',
    redirect: '/pc/dashboard',
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/pc/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
