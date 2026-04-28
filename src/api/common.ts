import request from '@/utils/request'
import type { PageParams, PageResult, Table, Order, DashboardStats } from '@/types'

export const getTablesApi = (params: PageParams & { status?: string }) => {
  return request<PageResult<Table>>({
    url: '/tables',
    method: 'get',
    params,
  })
}

export const addTableApi = (data: Omit<Table, 'id'>) => {
  return request({
    url: '/tables',
    method: 'post',
    data,
  })
}

export const deleteTableApi = (id: number) => {
  return request({
    url: `/tables/${id}`,
    method: 'delete',
  })
}

export const generateQrCodeApi = (tableId: number) => {
  return request<string>({
    url: `/tables/${tableId}/qrcode`,
    method: 'post',
  })
}

export const getOrdersApi = (
  params: PageParams & { status?: string; tableNo?: string }
) => {
  return request<PageResult<Order>>({
    url: '/orders',
    method: 'get',
    params,
  })
}

export const updateOrderStatusApi = (id: number, status: string) => {
  return request({
    url: `/orders/${id}/status`,
    method: 'patch',
    data: { status },
  })
}

export const settleOrderApi = (id: number) => {
  return request({
    url: `/orders/${id}/pay`,
    method: 'patch',
  })
}

export const getOrderDetailApi = (id: number) => {
  return request<Order>({
    url: `/orders/${id}`,
    method: 'get',
  })
}

export const getDashboardApi = () => {
  return request<DashboardStats>({
    url: '/dashboard',
    method: 'get',
  })
}

export const getKitchenOrdersApi = () => {
  return request<Order[]>({
    url: '/kitchen/orders',
    method: 'get',
  })
}

export const startCookingApi = (id: number) => {
  return request({
    url: `/kitchen/orders/${id}/start`,
    method: 'patch',
  })
}

export const completeCookingApi = (id: number) => {
  return request({
    url: `/kitchen/orders/${id}/complete`,
    method: 'patch',
  })
}

export const getWaiterTablesApi = () => {
  return request<Table[]>({
    url: '/waiter/tables',
    method: 'get',
  })
}

export const confirmPaymentApi = (tableId: number) => {
  return request({
    url: `/waiter/tables/${tableId}/checkout`,
    method: 'patch',
  })
}
