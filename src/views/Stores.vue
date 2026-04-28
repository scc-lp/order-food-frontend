<template>
  <div class="stores">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>门店管理</span>
          <el-button type="primary" @click="handleAdd">新增门店</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="门店名称" />
        <el-table-column prop="address" label="地址" />
        <el-table-column prop="phone" label="联系电话" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status ? 'success' : 'danger'">
              {{ row.status ? '营业中' : '已打烊' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-switch
              v-model="row.status"
              @change="handleToggleStatus(row)"
              style="margin: 0 8px"
            />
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑门店' : '新增门店'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="门店名称">
          <el-input v-model="form.name" placeholder="请输入门店名称" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="form.address" placeholder="请输入地址" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { getStoresApi, addStoreApi, updateStoreApi, deleteStoreApi, toggleStoreStatusApi } from '@/api/store'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Store } from '@/types'

const loading = ref(false)
const tableData = ref<Store[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref<number | null>(null)

const form = reactive({
  name: '',
  address: '',
  phone: '',
  status: true,
})

async function fetchData() {
  loading.value = true
  try {
    const data = await getStoresApi({ page: currentPage.value, pageSize: pageSize.value })
    tableData.value = data.list
    total.value = data.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

function handleAdd() {
  isEdit.value = false
  editId.value = null
  Object.assign(form, { name: '', address: '', phone: '', status: true })
  dialogVisible.value = true
}

function handleEdit(row: Store) {
  isEdit.value = true
  editId.value = row.id
  Object.assign(form, { name: row.name, address: row.address, phone: row.phone, status: row.status })
  dialogVisible.value = true
}

async function handleSubmit() {
  try {
    if (isEdit.value && editId.value) {
      await updateStoreApi(editId.value, form)
      ElMessage.success('更新成功')
    } else {
      await addStoreApi(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error(error)
  }
}

async function handleToggleStatus(row: Store) {
  try {
    await toggleStoreStatusApi(row.id, row.status)
    ElMessage.success('状态已更新')
  } catch (error) {
    row.status = !row.status
    console.error(error)
  }
}

async function handleDelete(row: Store) {
  try {
    await ElMessageBox.confirm('确定要删除该门店吗？', '提示', { type: 'warning' })
    await deleteStoreApi(row.id)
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
</style>
