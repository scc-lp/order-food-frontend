<template>
  <div class="settings">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>系统设置</span>
        </div>
      </template>

      <el-form :model="form" label-width="100px" style="max-width: 600px">
        <el-form-item label="门店名称">
          <el-input v-model="form.storeName" placeholder="请输入门店名称" :disabled="!isSuperAdmin" />
        </el-form-item>
        <el-form-item label="营业状态">
          <el-switch v-model="form.businessStatus" active-text="营业中" inactive-text="已打烊" :disabled="!isSuperAdmin" />
        </el-form-item>
        <el-form-item v-if="isSuperAdmin">
          <el-button type="primary" @click="handleSubmit" :loading="saving">保存设置</el-button>
        </el-form-item>
        <el-form-item v-else>
          <el-alert title="您没有权限修改门店设置，请联系超级管理员" type="info" :closable="false" />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { getStoresApi, updateStoreApi } from '@/api/store'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const isSuperAdmin = computed(() => userStore.isSuperAdmin)

const saving = ref(false)
const storeId = ref<number | null>(null)

const form = reactive({
  storeName: '',
  businessStatus: true,
})

onMounted(async () => {
  try {
    const data = await getStoresApi({ page: 1, pageSize: 1 })
    if (data.list && data.list.length > 0) {
      const store = data.list[0]
      storeId.value = store.id
      form.storeName = store.name
      form.businessStatus = store.status === 'open'
    }
  } catch (error) {
    console.error(error)
  }
})

async function handleSubmit() {
  if (!storeId.value) {
    ElMessage.warning('未找到门店信息')
    return
  }
  saving.value = true
  try {
    await updateStoreApi(storeId.value, {
      name: form.storeName,
      status: form.businessStatus ? 'open' : 'closed',
    })
    ElMessage.success('设置已保存')
  } catch (error) {
    console.error(error)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
