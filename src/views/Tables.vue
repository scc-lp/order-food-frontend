<template>
  <div class="tables">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>桌台管理</span>
          <el-button type="primary" @click="handleAdd">新增桌台</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="tableNo" label="桌号" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleGenerateQrCode(row)">生成二维码</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="dialogVisible" title="新增桌台" width="400px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="桌号">
          <el-input v-model="form.tableNo" placeholder="如：A1、B2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="qrDialogVisible" title="桌台二维码" width="400px">
      <div class="qr-code-container">
        <div class="qr-code">二维码占位</div>
        <p>桌号：{{ currentTable?.tableNo }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { getTablesApi, addTableApi, deleteTableApi, generateQrCodeApi } from '@/api/common'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Table } from '@/types'

const loading = ref(false)
const tableData = ref<Table[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const qrDialogVisible = ref(false)
const currentTable = ref<Table | null>(null)

const form = reactive({
  tableNo: '',
  status: 'idle' as Table['status'],
})

const statusMap: Record<Table['status'], { type: string; label: string }> = {
  idle: { type: 'success', label: '空闲' },
  dining: { type: 'warning', label: '用餐中' },
  waiting_payment: { type: 'danger', label: '待结账' },
  paid: { type: 'info', label: '已结账' },
  cleaning: { type: '', label: '清洁中' },
}

function getStatusType(status: Table['status']) {
  return statusMap[status]?.type || ''
}

function getStatusLabel(status: Table['status']) {
  return statusMap[status]?.label || status
}

async function fetchData() {
  loading.value = true
  try {
    const data = await getTablesApi({ page: currentPage.value, pageSize: pageSize.value })
    tableData.value = data.list
    total.value = data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  Object.assign(form, { tableNo: '', status: 'idle' })
  dialogVisible.value = true
}

async function handleSubmit() {
  try {
    await addTableApi(form)
    ElMessage.success('新增成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error(error)
  }
}

async function handleGenerateQrCode(row: Table) {
  try {
    await generateQrCodeApi(row.id)
    currentTable.value = row
    qrDialogVisible.value = true
  } catch (error) {
    console.error(error)
  }
}

async function handleDelete(row: Table) {
  try {
    await ElMessageBox.confirm('确定要删除该桌台吗？', '提示', { type: 'warning' })
    await deleteTableApi(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

watch([currentPage, pageSize], () => {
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

.qr-code-container {
  text-align: center;
  padding: 20px;
}

.qr-code {
  width: 200px;
  height: 200px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #ccc;
  background-color: #f5f5f5;
}
</style>
