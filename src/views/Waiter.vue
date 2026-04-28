<template>
  <div class="waiter">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>服务员工作台</span>
          <el-button @click="fetchData">刷新</el-button>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="6" v-for="table in tableData" :key="table.id">
          <el-card
            class="table-card"
            :class="{ 'pending-card': table.status === 'pending' }"
            shadow="hover"
          >
            <div class="table-info">
              <h3>桌号：{{ table.tableNo }}</h3>
              <el-tag :type="getStatusType(table.status)" size="large">
                {{ getStatusLabel(table.status) }}
              </el-tag>
            </div>
            <div class="table-actions">
              <el-button
                type="primary"
                size="small"
                @click="handleConfirmPayment(table)"
                v-if="table.status === 'pending'"
              >
                确认收款
              </el-button>
              <el-button size="small" @click="handleViewDetail(table)">
                查看详情
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getWaiterTablesApi, confirmPaymentApi } from '@/api/common'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Table } from '@/types'

const tableData = ref<Table[]>([])

const statusMap: Record<Table['status'], { type: string; label: string }> = {
  free: { type: 'success', label: '空闲' },
  dining: { type: 'warning', label: '用餐中' },
  pending: { type: 'danger', label: '待结账' },
  settled: { type: 'info', label: '已结账' },
}

function getStatusType(status: Table['status']) {
  return statusMap[status]?.type || ''
}

function getStatusLabel(status: Table['status']) {
  return statusMap[status]?.label || status
}

async function fetchData() {
  try {
    const data = await getWaiterTablesApi()
    tableData.value = data
  } catch (error) {
    console.error(error)
  }
}

async function handleConfirmPayment(table: Table) {
  try {
    await ElMessageBox.confirm(`确定要确认桌号 ${table.tableNo} 的收款吗？`, '提示', { type: 'info' })
    await confirmPaymentApi(table.id)
    ElMessage.success('收款成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

function handleViewDetail(table: Table) {
  ElMessage.info(`查看桌号 ${table.tableNo} 详情`)
}

onMounted(fetchData)
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-card {
  margin-bottom: 20px;
}

.pending-card {
  border: 2px solid #f56c6c;
}

.table-info {
  text-align: center;
  padding: 10px 0;
}

.table-info h3 {
  margin-bottom: 10px;
}

.table-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 15px;
}
</style>
