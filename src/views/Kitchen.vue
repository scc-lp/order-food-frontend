<template>
  <div class="kitchen">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>后厨看板</span>
          <el-button @click="fetchData">刷新</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="tableNo" label="桌号" width="100" />
        <el-table-column label="菜品" width="400">
          <template #default="{ row }">
            <div v-for="item in row.items" :key="item.id" class="dish-item">
              <span>{{ item.dishName }} x{{ item.quantity }}</span>
              <span v-if="item.remark" class="remark">（{{ item.remark }}）</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'cooking' ? 'warning' : 'success'">
              {{ row.status === 'cooking' ? '制作中' : '已完成' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'cooking'"
              type="success"
              size="small"
              @click="handleComplete(row)"
            >
              已完成
            </el-button>
            <el-button
              v-else
              type="info"
              size="small"
              @click="handleCooking(row)"
            >
              制作中
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getKitchenOrdersApi, startCookingApi, completeCookingApi } from '@/api/common'
import { ElMessage } from 'element-plus'
import type { Order } from '@/types'

const loading = ref(false)
const tableData = ref<Order[]>([])

async function fetchData() {
  loading.value = true
  try {
    const data = await getKitchenOrdersApi()
    tableData.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

async function handleComplete(row: Order) {
  try {
    await completeCookingApi(row.id)
    ElMessage.success('已标记为已完成')
    fetchData()
  } catch (error) {
    console.error(error)
  }
}

async function handleCooking(row: Order) {
  try {
    await startCookingApi(row.id)
    ElMessage.success('已标记为制作中')
    fetchData()
  } catch (error) {
    console.error(error)
  }
}

onMounted(fetchData)
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dish-item {
  padding: 4px 0;
}

.remark {
  color: #f56c6c;
  font-size: 12px;
}
</style>
