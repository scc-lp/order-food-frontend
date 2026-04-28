import router from './index'
import { useUserStore } from '@/stores/user'

router.beforeEach(async (to, _from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth === false) {
    if (userStore.isLoggedIn && to.path === '/pc/login') {
      next('/pc/dashboard')
    } else {
      next()
    }
    return
  }

  if (!userStore.isLoggedIn) {
    next(`/pc/login?redirect=${to.path}`)
    return
  }

  if (!userStore.userInfo) {
    try {
      await userStore.fetchUserInfo()
      next({ ...to, replace: true })
    } catch {
      userStore.logout()
      next(`/pc/login?redirect=${to.path}`)
    }
    return
  }

  if (to.meta.roles && Array.isArray(to.meta.roles)) {
    const userRole = userStore.role
    if (!userRole || !(to.meta.roles as string[]).includes(userRole)) {
      next('/pc/dashboard')
      return
    }
  }

  next()
})
