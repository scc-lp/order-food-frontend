export type UserRole = 'super_admin' | 'store_manager'

export interface UserInfo {
  id: number
  username: string
  realName: string
  role: UserRole
  storeId?: number
  storeName?: string
  enabled: boolean
}

export interface Store {
  id: number
  name: string
  address: string
  phone: string
  status: 'open' | 'closed' | boolean
  createdAt: string
}

export interface Category {
  id: number
  name: string
  sort: number
  dishCount?: number
}

export interface Dish {
  id: number
  name: string
  image: string
  price: number
  categoryId: number
  categoryName: string
  status: boolean
  description?: string
}

export interface Table {
  id: number
  tableNo: string
  status: 'idle' | 'dining' | 'waiting_payment' | 'paid' | 'cleaning'
  qrCode?: string
  currentOrder?: Order | null
}

export interface Order {
  id: number
  orderNo: string
  tableNo: string
  tableId: number
  storeId: number
  totalAmount: number
  status: 'pending' | 'cooking' | 'done' | 'waiting_payment' | 'paid' | 'cancelled'
  items: OrderItem[]
  createdAt: string
  remark?: string
}

export interface OrderItem {
  id: number
  dishName: string
  quantity: number
  price: number
  remark?: string
}

export interface Log {
  id: number
  username: string
  action: string
  ip: string
  createdAt: string
}

export interface DashboardStats {
  todayOrderCount: number
  todayRevenue: number
  diningTableCount: number
  pendingTableCount: number
  hotDishes: { name: string; count: number }[]
  recentOrders: Order[]
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: UserInfo
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageParams {
  page: number
  pageSize: number
}

export interface PageResult<T = any> {
  list: T[]
  total: number
}

export interface MenuItem {
  path: string
  name: string
  icon: string
  title: string
  roles: UserRole[]
  children?: MenuItem[]
}
