<template>
  <div class="dashboard">
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-value">{{ stats.todayOrderCount || 0 }}</div>
            <div class="stat-label">今日订单数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-value">¥{{ stats.todayRevenue?.toFixed(2) || '0.00' }}</div>
            <div class="stat-label">今日营业额</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-value">{{ diningTables.length || 0 }}</div>
            <div class="stat-label">总桌台数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-value">{{ activeTables.length || 0 }}</div>
            <div class="stat-label">进行中桌数</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <div class="card-header">
          <span>桌台状态</span>
          <el-radio-group v-model="tableFilter" size="small">
            <el-radio-button value="all">全部</el-radio-button>
            <el-radio-button value="dining">进行中</el-radio-button>
            <el-radio-button value="idle">已结束</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div class="table-grid">
        <el-tooltip
          v-for="table in filteredTables"
          :key="table.id"
          placement="top"
          :show-after="300"
        >
          <template #content>
            <div class="table-tooltip">
              <p><strong>桌号：</strong>{{ table.tableNo }}</p>
              <p><strong>状态：</strong>{{ getTableStatusLabel(table.status) }}</p>
              <template v-if="table.currentOrder">
                <p><strong>订单号：</strong>{{ table.currentOrder.orderNo }}</p>
                <p><strong>订单金额：</strong>¥{{ table.currentOrder.totalAmount.toFixed(2) }}</p>
                <p><strong>下单时间：</strong>{{ table.currentOrder.createdAt }}</p>
                <p><strong>菜品：</strong></p>
                <ul>
                  <li v-for="item in table.currentOrder.items" :key="item.id">
                    {{ item.dishName }} × {{ item.quantity }}
                  </li>
                </ul>
              </template>
              <template v-else>
                <p>暂无订单</p>
              </template>
            </div>
          </template>
          <div
            class="table-card"
            :class="{ 'is-dining': table.status === 'dining', 'is-idle': table.status === 'idle' }"
            @click="handleTableClick(table)"
          >
            <div class="table-icon">
              <el-icon :size="32"><Coffee /></el-icon>
            </div>
            <div class="table-no">{{ table.tableNo }}</div>
            <div class="table-status">{{ getTableStatusLabel(table.status) }}</div>
            <el-button
              v-if="table.status === 'dining' || table.status === 'waiting_payment'"
              class="end-order-btn"
              size="small"
              type="danger"
              @click.stop="handleEndOrder(table)"
            >
              结束订单
            </el-button>
          </div>
        </el-tooltip>
      </div>
      <el-empty v-if="filteredTables.length === 0" description="暂无桌台数据" />
    </el-card>

    <el-dialog v-model="detailDialogVisible" :title="`${selectedTable?.tableNo || ''} 订单详情`" width="600px">
      <template v-if="selectedTable?.currentOrder">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ selectedTable.currentOrder.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="桌号">{{ selectedTable.currentOrder.tableNo }}</el-descriptions-item>
          <el-descriptions-item label="桌台状态">
            <el-tag :type="selectedTable.status === 'dining' ? 'warning' : 'success'">
              {{ getTableStatusLabel(selectedTable.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="getOrderStatusType(selectedTable.currentOrder.status)">
              {{ getOrderStatusLabel(selectedTable.currentOrder.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="总金额">¥{{ selectedTable.currentOrder.totalAmount.toFixed(2) }}</el-descriptions-item>
          <el-descriptions-item label="下单时间" :span="2">{{ selectedTable.currentOrder.createdAt }}</el-descriptions-item>
        </el-descriptions>

        <div style="margin-top: 20px; display: flex; justify-content: flex-end">
          <el-button
            v-if="selectedTable.status === 'dining' || selectedTable.status === 'waiting_payment'"
            type="danger"
            @click="handleEndOrderFromDialog"
          >
            结束订单
          </el-button>
        </div>

        <h4 style="margin-top: 20px">菜品明细</h4>
        <el-table :data="selectedTable.currentOrder.items" style="width: 100%">
          <el-table-column prop="dishName" label="菜品名称" />
          <el-table-column prop="quantity" label="数量" width="80" />
          <el-table-column prop="price" label="单价" width="100">
            <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" />
        </el-table>
      </template>
      <el-empty v-else description="暂无订单" />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getDashboardApi, getTablesApi, getOrdersApi, settleOrderApi } from '@/api/common'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { DashboardStats, Table, Order } from '@/types'
import { Coffee } from '@element-plus/icons-vue'

const stats = ref<DashboardStats>({
  todayOrderCount: 0,
  todayRevenue: 0,
  diningTableCount: 0,
  pendingTableCount: 0,
  hotDishes: [],
  recentOrders: [],
})

const diningTables = ref<Table[]>([])
const tableFilter = ref('all')
const detailDialogVisible = ref(false)
const selectedTable = ref<Table | null>(null)

const activeTables = computed(() =>
  diningTables.value.filter((t) => t.status === 'dining')
)

const filteredTables = computed(() => {
  if (tableFilter.value === 'all') return diningTables.value
  return diningTables.value.filter((t) => t.status === tableFilter.value)
})

onMounted(async () => {
  try {
    const data = await getDashboardApi()
    stats.value = data

    const tableData = await getTablesApi({ page: 1, pageSize: 100 })
    diningTables.value = tableData.list

    const orders = await getOrdersApi({ page: 1, pageSize: 100 })
    const activeOrders = orders.list.filter(
      (o) => o.status !== 'paid' && o.status !== 'cancelled'
    )

    diningTables.value = diningTables.value.map((table) => {
      const order = activeOrders.find((o) => o.tableId === table.id)
      return {
        ...table,
        currentOrder: order || null,
      }
    })
  } catch (error) {
    console.error('Failed to fetch dashboard:', error)
  }
})

function getTableStatusLabel(status: string): string {
  const map: Record<string, string> = {
    idle: '已结束',
    dining: '进行中',
    waiting_payment: '待结账',
    paid: '已结账',
    cleaning: '清洁中',
  }
  return map[status] || status
}

function handleTableClick(table: Table) {
  selectedTable.value = table
  detailDialogVisible.value = true
}

function getOrderStatusType(status: string): string {
  const map: Record<string, string> = {
    pending: 'info',
    cooking: 'warning',
    done: '',
    waiting_payment: 'danger',
    paid: 'success',
    cancelled: 'info',
  }
  return map[status] || ''
}

function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: '待制作',
    cooking: '制作中',
    done: '已完成',
    waiting_payment: '待结账',
    paid: '已结账',
    cancelled: '已取消',
  }
  return map[status] || status
}

async function handleEndOrder(table: Table) {
  try {
    await ElMessageBox.confirm(`确定要结束 ${table.tableNo} 的订单吗？`, '提示', { type: 'warning' })
    if (table.currentOrder) {
      await settleOrderApi(table.currentOrder.id)
      ElMessage.success('订单已结束')
      await refreshData()
    }
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

async function handleEndOrderFromDialog() {
  if (selectedTable.value) {
    await handleEndOrder(selectedTable.value)
    detailDialogVisible.value = false
  }
}

async function refreshData() {
  try {
    const data = await getDashboardApi()
    stats.value = data

    const tableData = await getTablesApi({ page: 1, pageSize: 100 })
    diningTables.value = tableData.list

    const orders = await getOrdersApi({ page: 1, pageSize: 100 })
    const activeOrders = orders.list.filter(
      (o) => o.status !== 'paid' && o.status !== 'cancelled'
    )

    diningTables.value = diningTables.value.map((t) => {
      const order = activeOrders.find((o) => o.tableId === t.id)
      return {
        ...t,
        currentOrder: order || null,
      }
    })
  } catch (error) {
    console.error('Failed to refresh data:', error)
  }
}
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 10px 0;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  margin-top: 8px;
  color: #666;
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
  padding: 8px;
}

.table-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
  border-radius: 8px;
  background: #f0f9eb;
  border: 2px solid #e1f3d8;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.table-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.end-order-btn {
  margin-top: 8px;
  width: 100%;
}

.table-card.is-dining {
  background: #fef0f0;
  border-color: #fbc4c4;
}

.table-card.is-idle {
  background: #f0f9eb;
  border-color: #e1f3d8;
}

.table-icon {
  margin-bottom: 8px;
  color: #67c23a;
}

.is-dining .table-icon {
  color: #f56c6c;
}

.table-no {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.table-status {
  font-size: 12px;
  color: #67c23a;
}

.is-dining .table-status {
  color: #f56c6c;
}

.table-tooltip {
  min-width: 200px;
}

.table-tooltip p {
  margin: 4px 0;
  font-size: 13px;
}

.table-tooltip ul {
  margin: 4px 0;
  padding-left: 20px;
}

.table-tooltip li {
  font-size: 13px;
  margin: 2px 0;
}
</style>
