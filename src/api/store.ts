import request from '@/utils/request'
import type { PageParams, PageResult, Store } from '@/types'

export const getStoresApi = (params: PageParams) => {
  return request<PageResult<Store>>({
    url: '/stores',
    method: 'get',
    params,
  })
}

export const addStoreApi = (data: Omit<Store, 'id' | 'createdAt'>) => {
  return request({
    url: '/stores',
    method: 'post',
    data,
  })
}

export const updateStoreApi = (id: number, data: Partial<Store>) => {
  return request({
    url: `/stores/${id}`,
    method: 'put',
    data,
  })
}

export const deleteStoreApi = (id: number) => {
  return request({
    url: `/stores/${id}`,
    method: 'delete',
  })
}

export const toggleStoreStatusApi = (id: number, status: boolean) => {
  return request({
    url: `/stores/${id}/status`,
    method: 'put',
    data: { status },
  })
}
