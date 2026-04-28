import { ref } from 'vue'
import { ElNotification } from 'element-plus'
import { useUserStore } from '@/stores/user'

const ws = ref<WebSocket | null>(null)
const newOrderCount = ref(0)

export function useWebSocket() {
  const userStore = useUserStore()

  function connect() {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      return
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.hostname
    const port = '3001'
    const wsUrl = `${protocol}//${host}:${port}`

    ws.value = new WebSocket(wsUrl)

    ws.value.onopen = () => {
      const userInfo = userStore.userInfo
      if (userInfo) {
        ws.value?.send(JSON.stringify({
          type: 'auth',
          userId: userInfo.id,
          storeId: userInfo.storeId || null,
          role: userInfo.role,
        }))
      }
    }

    ws.value.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'new_order') {
          const order = data.data
          newOrderCount.value++
          ElNotification({
            title: '新订单',
            message: `${order.tableNo}桌来新订单了！订单号：${order.orderNo}，金额：¥${order.totalAmount.toFixed(2)}`,
            type: 'success',
            duration: 2000,
          })
        }
      } catch (error) {
        console.error('WebSocket message parse error:', error)
      }
    }

    ws.value.onclose = () => {
      setTimeout(() => {
        connect()
      }, 3000)
    }

    ws.value.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
  }

  function disconnect() {
    if (ws.value) {
      ws.value.close()
      ws.value = null
    }
  }

  function resetCount() {
    newOrderCount.value = 0
  }

  return {
    newOrderCount,
    connect,
    disconnect,
    resetCount,
  }
}
