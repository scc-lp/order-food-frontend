import request from '@/utils/request'
import type { PageParams, PageResult, Dish, Category } from '@/types'

export const getDishesApi = (params: PageParams & { categoryId?: number; status?: boolean }) => {
  return request<PageResult<Dish>>({
    url: '/dishes',
    method: 'get',
    params,
  })
}

export const addDishApi = (data: Omit<Dish, 'id'>) => {
  return request({
    url: '/dishes',
    method: 'post',
    data,
  })
}

export const updateDishApi = (id: number, data: Partial<Dish>) => {
  return request({
    url: `/dishes/${id}`,
    method: 'put',
    data,
  })
}

export const deleteDishApi = (id: number) => {
  return request({
    url: `/dishes/${id}`,
    method: 'delete',
  })
}

export const toggleDishStatusApi = (id: number, status: boolean) => {
  return request({
    url: `/dishes/${id}/status`,
    method: 'put',
    data: { status },
  })
}

export const uploadImageApi = (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return request<string>({
    url: '/upload/image',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

export const getCategoriesApi = () => {
  return request<Category[]>({
    url: '/categories',
    method: 'get',
  })
}

export const addCategoryApi = (data: Omit<Category, 'id'>) => {
  return request({
    url: '/categories',
    method: 'post',
    data,
  })
}

export const updateCategoryApi = (id: number, data: Partial<Category>) => {
  return request({
    url: `/categories/${id}`,
    method: 'put',
    data,
  })
}

export const deleteCategoryApi = (id: number) => {
  return request({
    url: `/categories/${id}`,
    method: 'delete',
  })
}

export const createTestOrderApi = () => {
  return request({
    url: '/orders/test',
    method: 'post',
  })
}
