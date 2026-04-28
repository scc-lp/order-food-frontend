<template>
  <div class="users">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-button type="primary" @click="handleAdd">新增用户</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="realName" label="姓名" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag>{{ getRoleLabel(row.role) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="storeName" label="所属门店" width="120" />
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'">
              {{ row.enabled ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="warning" @click="handleResetPassword(row)">重置密码</el-button>
            <el-switch v-if="isSuperAdmin" v-model="row.enabled" @change="handleToggleStatus(row)" style="margin: 0 8px" />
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑用户' : '新增用户'" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="密码" v-if="!isEdit">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="角色" v-if="isSuperAdmin">
          <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="超级管理员" value="super_admin" />
            <el-option label="店长" value="store_manager" />
          </el-select>
        </el-form-item>
        <el-form-item label="门店" v-if="isSuperAdmin">
          <el-select v-model="form.storeId" placeholder="请选择门店" style="width: 100%">
            <el-option label="门店A" :value="1" />
            <el-option label="门店B" :value="2" />
          </el-select>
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
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { getUsersApi, addUserApi, updateUserApi, deleteUserApi, resetPasswordApi, toggleUserStatusApi } from '@/api/user'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UserInfo, UserRole } from '@/types'

const userStore = useUserStore()
const isSuperAdmin = computed(() => userStore.isSuperAdmin)

const loading = ref(false)
const tableData = ref<UserInfo[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref<number | null>(null)

const form = reactive({
  username: '',
  password: '',
  realName: '',
  role: 'store_manager' as UserRole,
  storeId: undefined as number | undefined,
})

const roleMap: Record<UserRole, string> = {
  super_admin: '超级管理员',
  store_manager: '店长',
}

function getRoleLabel(role: UserRole) {
  return roleMap[role] || role
}

async function fetchData() {
  loading.value = true
  try {
    const data = await getUsersApi({ page: currentPage.value, pageSize: pageSize.value })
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
  Object.assign(form, { username: '', password: '', realName: '', role: 'store_manager', storeId: undefined })
  dialogVisible.value = true
}

function handleEdit(row: UserInfo) {
  isEdit.value = true
  editId.value = row.id
  Object.assign(form, { username: row.username, realName: row.realName, role: row.role, storeId: row.storeId })
  dialogVisible.value = true
}

async function handleSubmit() {
  try {
    if (isEdit.value && editId.value) {
      await updateUserApi(editId.value, form)
      ElMessage.success('更新成功')
    } else {
      await addUserApi(form)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    console.error(error)
  }
}

async function handleResetPassword(row: UserInfo) {
  try {
    await ElMessageBox.confirm('确定要重置该用户密码吗？', '提示', { type: 'warning' })
    await resetPasswordApi(row.id)
    ElMessage.success('密码已重置为默认密码')
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

async function handleToggleStatus(row: UserInfo) {
  try {
    await toggleUserStatusApi(row.id, row.enabled)
    ElMessage.success('状态已更新')
  } catch (error) {
    row.enabled = !row.enabled
    console.error(error)
  }
}

async function handleDelete(row: UserInfo) {
  try {
    await ElMessageBox.confirm('确定要删除该用户吗？', '提示', { type: 'warning' })
    await deleteUserApi(row.id)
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
