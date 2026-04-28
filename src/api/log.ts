import request from '@/utils/request'
import type { PageParams, PageResult, Log } from '@/types'

export const getLogsApi = (params: PageParams) => {
  return request<PageResult<Log>>({
    url: '/logs',
    method: 'get',
    params,
  })
}
