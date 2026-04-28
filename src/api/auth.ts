import request from '@/utils/request'
import type { LoginRequest, LoginResponse } from '@/types'

export const loginApi = (data: LoginRequest) => {
  return request<LoginResponse>({
    url: '/auth/login',
    method: 'post',
    data,
  })
}

export const getUserInfoApi = () => {
  return request({
    url: '/auth/me',
    method: 'get',
  })
}

export const logoutApi = () => {
  return request({
    url: '/auth/logout',
    method: 'post',
  })
}
