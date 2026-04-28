<template>
  <div class="orders">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div class="filters">
            <el-button type="primary" @click="handleCreateTestOrder">测试订单</el-button>
            <el-select v-model="filterStatus" placeholder="订单状态" clearable style="width: 150px; margin-left: 10px">
              <el-option label="待制作" value="pending" />
              <el-option label="制作中" value="cooking" />
              <el-option label="已完成" value="done" />
              <el-option label="待结账" value="waiting_payment" />
              <el-option label="已结账" value="paid" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
            <el-input v-model="filterTableNo" placeholder="桌号" clearable style="width: 120px; margin-left: 10px" />
          </div>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="tableNo" label="桌号" width="100" />
        <el-table-column prop="totalAmount" label="总金额" width="120">
          <template #default="{ row }">¥{{ row.totalAmount.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
            <el-button link type="success" @click="handleSettle(row)" v-if="row.status === 'done' || row.status === 'waiting_payment'">结账</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="订单详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">{{ currentOrder?.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="桌号">{{ currentOrder?.tableNo }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentOrder?.totalAmount.toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentOrder ? getStatusType(currentOrder.status) : ''">
            {{ currentOrder ? getStatusLabel(currentOrder.status) : '' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="下单时间" :span="2">{{ currentOrder?.createdAt }}</el-descriptions-item>
      </el-descriptions>
      
      <h4 style="margin-top: 20px">菜品明细</h4>
      <el-table :data="currentOrder?.items || []" style="width: 100%">
        <el-table-column prop="dishName" label="菜品名称" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column prop="price" label="单价" width="100">
          <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { getOrdersApi, settleOrderApi } from '@/api/common'
import { createTestOrderApi } from '@/api/dish'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import type { Order } from '@/types'

const loading = ref(false)
const tableData = ref<Order[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const filterStatus = ref('')
const filterTableNo = ref('')

const detailDialogVisible = ref(false)
const currentOrder = ref<Order | null>(null)

const statusMap: Record<string, { type: string; label: string }> = {
  pending: { type: 'info', label: '待制作' },
  cooking: { type: 'warning', label: '制作中' },
  done: { type: '', label: '已完成' },
  waiting_payment: { type: 'danger', label: '待结账' },
  paid: { type: 'success', label: '已结账' },
  cancelled: { type: 'info', label: '已取消' },
}

function getStatusType(status: string) {
  return statusMap[status]?.type || ''
}

function getStatusLabel(status: string) {
  return statusMap[status]?.label || status
}

async function fetchData() {
  loading.value = true
  try {
    const data = await getOrdersApi({
      page: currentPage.value,
      pageSize: pageSize.value,
      status: filterStatus.value || undefined,
      tableNo: filterTableNo.value || undefined,
    })
    tableData.value = data.list
    total.value = data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function handleViewDetail(row: Order) {
  currentOrder.value = row
  detailDialogVisible.value = true
}

async function handleSettle(row: Order) {
  try {
    await ElMessageBox.confirm('确定要标记结账吗？', '提示', { type: 'info' })
    await settleOrderApi(row.id)
    ElMessage.success('结账成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

async function handleCreateTestOrder() {
  try {
    const result = await createTestOrderApi()
    if (result.code === 200 && !result.data) {
      ElMessage.warning(result.message || '暂无空闲桌台')
    } else {
      ElMessage.success('测试订单创建成功')
      fetchData()
    }
  } catch (error) {
    console.error(error)
  }
}

watch([currentPage, pageSize], () => {
  fetchData()
})

watch([filterStatus, filterTableNo], () => {
  currentPage.value = 1
  fetchData()
})

onMounted(fetchData)
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
