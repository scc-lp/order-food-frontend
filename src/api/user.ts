import request from '@/utils/request'
import type { PageParams, PageResult, UserInfo, UserRole } from '@/types'

export const getUsersApi = (params: PageParams & { role?: UserRole; storeId?: number }) => {
  return request<PageResult<UserInfo>>({
    url: '/users',
    method: 'get',
    params,
  })
}

export const addUserApi = (data: {
  username: string
  password: string
  realName: string
  role: UserRole
  storeId?: number
}) => {
  return request({
    url: '/users',
    method: 'post',
    data,
  })
}

export const updateUserApi = (id: number, data: Partial<UserInfo>) => {
  return request({
    url: `/users/${id}`,
    method: 'put',
    data,
  })
}

export const deleteUserApi = (id: number) => {
  return request({
    url: `/users/${id}`,
    method: 'delete',
  })
}

export const resetPasswordApi = (id: number) => {
  return request({
    url: `/users/${id}/reset-password`,
    method: 'post',
  })
}

export const toggleUserStatusApi = (id: number, enabled: boolean) => {
  return request({
    url: `/users/${id}/status`,
    method: 'put',
    data: { enabled },
  })
}
