import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo, UserRole } from '@/types'
import { getUserInfoApi } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<UserInfo | null>(null)
  const currentStoreId = ref<number | undefined>(undefined)

  const isLoggedIn = computed(() => !!token.value)
  const role = computed<UserRole | undefined>(() => userInfo.value?.role)
  const isSuperAdmin = computed(() => userInfo.value?.role === 'super_admin')

  function setToken(newToken: string) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function setUserInfo(info: UserInfo) {
    userInfo.value = info
    currentStoreId.value = info.storeId
  }

  async function fetchUserInfo() {
    const data = await getUserInfoApi()
    userInfo.value = data as UserInfo
  }

  function setStoreId(storeId: number) {
    currentStoreId.value = storeId
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    currentStoreId.value = undefined
    localStorage.removeItem('token')
  }

  return {
    token,
    userInfo,
    currentStoreId,
    isLoggedIn,
    role,
    isSuperAdmin,
    setToken,
    setUserInfo,
    fetchUserInfo,
    setStoreId,
    logout,
  }
})
